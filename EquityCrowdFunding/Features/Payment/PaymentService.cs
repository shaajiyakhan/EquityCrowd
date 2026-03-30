using System.Security.Cryptography;
using System.Text;
using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dto.Payment;
using Microsoft.Extensions.Configuration;
using Razorpay.Api;

namespace EquityCrowdFunding.Features.Payment
{
    public class PaymentService : IPaymentService
    {
        private readonly IPaymentRepository _paymentRepository;
        private readonly IDbConnectionFactory _connectionFactory;
        private readonly string _keyId;
        private readonly string _keySecret;
        private readonly string _currency;

        public PaymentService(
            IPaymentRepository paymentRepository,
            IDbConnectionFactory connectionFactory,
            IConfiguration configuration)
        {
            _paymentRepository = paymentRepository;
            _connectionFactory = connectionFactory;
            _keyId = configuration["Razorpay:KeyId"] ?? throw new Exception("Razorpay KeyId missing");
            _keySecret = configuration["Razorpay:KeySecret"] ?? throw new Exception("Razorpay KeySecret missing");
            _currency = configuration["Razorpay:Currency"] ?? "INR";
        }

        // ── Step 1: Create Razorpay Order & save Payment record ──────────────
        public async Task<CheckoutResponse> CreateCheckoutAsync(Guid userId, CreateCheckoutRequest request)
        {
            // 1. Validate campaign exists and is LIVE
            var campaign = await GetCampaignAsync(request.CampaignId);
            if (campaign is null)
                throw new Exception("Campaign not found.");

            if (campaign.Status != "LIVE")
                throw new Exception("Campaign is not currently accepting investments.");

            // 2. Validate amount against campaign min/max
            if (request.Amount < campaign.MinInvestment)
                throw new Exception($"Minimum investment is {campaign.MinInvestment} {_currency}.");

            if (campaign.MaxInvestment.HasValue && request.Amount > campaign.MaxInvestment.Value)
                throw new Exception($"Maximum investment is {campaign.MaxInvestment} {_currency}.");

            // 3. Create Razorpay order
            // Razorpay expects amount in paise (1 INR = 100 paise)
            var client = new RazorpayClient(_keyId, _keySecret);
            var options = new Dictionary<string, object>
            {
                { "amount",   (int)(request.Amount * 100) },
                { "currency", _currency },
                { "receipt",  $"rcpt_{Guid.NewGuid():N}" },
                { "payment_capture", 1 }
            };

            var razorpayOrder = client.Order.Create(options);
            string gatewayOrderId = razorpayOrder["id"].ToString()!;

            // 4. Save payment record in DB
            var payment = new Models.Payment
            {
                UserId = userId,
                CampaignId = request.CampaignId,
                Amount = request.Amount,
                Currency = _currency,
                Status = "CREATED",
                Gateway = "RAZORPAY",
                GatewayOrderId = gatewayOrderId,
                SignatureValid = false
            };

            var paymentId = await _paymentRepository.CreatePaymentAsync(payment);

            // 5. Return response to frontend
            return new CheckoutResponse
            {
                PaymentId = paymentId,
                RazorpayOrderId = gatewayOrderId,
                Amount = request.Amount,
                Currency = _currency,
                KeyId = _keyId
            };
        }

        // ── Step 2: Verify Razorpay signature after payment ──────────────────
        public async Task<bool> VerifyPaymentAsync(VerifyPaymentRequest request)
        {
            // 1. Get payment record from DB
            var payment = await _paymentRepository
                .GetPaymentByGatewayOrderIdAsync(request.RazorpayOrderId);

            if (payment is null)
                throw new Exception("Payment record not found.");

            if (payment.Status == "CONFIRMED")
                throw new Exception("Payment already confirmed.");

            // 2. Verify Razorpay signature
            // Signature = HMAC-SHA256(order_id + "|" + payment_id, key_secret)
            bool isValid = VerifySignature(
                request.RazorpayOrderId,
                request.RazorpayPaymentId,
                request.RazorpaySignature);

            if (!isValid)
            {
                // Mark as failed
                await _paymentRepository.UpdatePaymentStatusAsync(
                    payment.PaymentId,
                    "FAILED",
                    request.RazorpayPaymentId,
                    false,
                    "Signature verification failed");

                return false;
            }

            // 3. Update payment to CONFIRMED
            await _paymentRepository.UpdatePaymentStatusAsync(
                payment.PaymentId,
                "CONFIRMED",
                request.RazorpayPaymentId,
                true,
                null);

            // 4. Allocate shares (idempotent)
            await AllocateSharesAsync(payment);

            return true;
        }

        // ── Step 3: Allocate shares after successful payment ─────────────────
        private async Task AllocateSharesAsync(Models.Payment payment)
        {
            // Check if already allocated (idempotency guard)
            bool alreadyAllocated = await _paymentRepository
                .AllocationExistsForPaymentAsync(payment.PaymentId);

            if (alreadyAllocated) return;

            // Get campaign share price
            var campaign = await GetCampaignAsync(payment.CampaignId);
            if (campaign is null) return;

            long sharesAllocated = (long)(payment.Amount / campaign.SharePrice);
            if (sharesAllocated <= 0) return;

            var allocation = new Models.ShareAllocation
            {
                UserId = payment.UserId,
                CampaignId = payment.CampaignId,
                PaymentId = payment.PaymentId,
                SharesAllocated = sharesAllocated,
                AmountEffective = sharesAllocated * campaign.SharePrice,
                SharePrice = campaign.SharePrice
            };

            await _paymentRepository.CreateShareAllocationAsync(allocation);
        }

        // ── Get payment history for investor ─────────────────────────────────
        public async Task<IEnumerable<PaymentHistoryResponse>> GetPaymentHistoryAsync(Guid userId)
        {
            var payments = await _paymentRepository.GetPaymentsByUserIdAsync(userId);

            return payments.Select(p => new PaymentHistoryResponse
            {
                PaymentId = p.PaymentId,
                CampaignId = p.CampaignId,
                Amount = p.Amount,
                Currency = p.Currency,
                Status = p.Status,
                GatewayOrderId = p.GatewayOrderId,
                GatewayTxnId = p.GatewayTxnId,
                CreatedAt = p.CreatedAt,
                ConfirmedAt = p.ConfirmedAt
            });
        }

        // ── Get share allocations for investor ────────────────────────────────
        public async Task<IEnumerable<ShareAllocationResponse>> GetAllocationsAsync(Guid userId)
        {
            var allocations = await _paymentRepository.GetAllocationsByUserIdAsync(userId);

            return allocations.Select(a => new ShareAllocationResponse
            {
                AllocationId = a.AllocationId,
                CampaignId = a.CampaignId,
                PaymentId = a.PaymentId,
                SharesAllocated = a.SharesAllocated,
                AmountEffective = a.AmountEffective,
                SharePrice = a.SharePrice,
                AllocatedAt = a.AllocatedAt
            });
        }

        // ── Signature verification helper ─────────────────────────────────────
        private bool VerifySignature(string orderId, string paymentId, string signature)
        {
            string payload = $"{orderId}|{paymentId}";
            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_keySecret));
            byte[] hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
            string expected = BitConverter.ToString(hash).Replace("-", "").ToLower();
            return expected == signature;
        }

        // ── Fetch campaign details from DB ────────────────────────────────────
        private async Task<CampaignInfo?> GetCampaignAsync(Guid campaignId)
        {
            const string sql = """
                SELECT
                    campaign_id     AS CampaignId,
                    status          AS Status,
                    share_price     AS SharePrice,
                    min_investment  AS MinInvestment,
                    max_investment  AS MaxInvestment
                FROM core.Campaign
                WHERE campaign_id = @CampaignId
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.QuerySingleOrDefaultAsync<CampaignInfo>(sql, new { CampaignId = campaignId });
        }

        // ── Internal lightweight campaign model ───────────────────────────────
        private class CampaignInfo
        {
            public Guid CampaignId { get; set; }
            public string Status { get; set; } = string.Empty;
            public decimal SharePrice { get; set; }
            public decimal MinInvestment { get; set; }
            public decimal? MaxInvestment { get; set; }
        }
    }
}