using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Repositories
{
    public class PaymentRepository : IPaymentRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public PaymentRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        // ── Create a new payment record ──────────────────────────────────────
        public async Task<Guid> CreatePaymentAsync(Payment payment)
        {
            const string sql = """
                INSERT INTO pay.Payment
                    (user_id, campaign_id, amount, currency, status,
                     gateway, gateway_order_id, signature_valid, created_at, updated_at)
                OUTPUT INSERTED.payment_id
                VALUES
                    (@UserId, @CampaignId, @Amount, @Currency, @Status,
                     @Gateway, @GatewayOrderId, @SignatureValid, SYSUTCDATETIME(), SYSUTCDATETIME())
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.ExecuteScalarAsync<Guid>(sql, payment);
        }

        // ── Get payment by internal ID ───────────────────────────────────────
        public async Task<Payment?> GetPaymentByIdAsync(Guid paymentId)
        {
            const string sql = """
                SELECT
                    payment_id      AS PaymentId,
                    user_id         AS UserId,
                    campaign_id     AS CampaignId,
                    amount          AS Amount,
                    currency        AS Currency,
                    status          AS Status,
                    gateway         AS Gateway,
                    gateway_order_id AS GatewayOrderId,
                    gateway_txn_id  AS GatewayTxnId,
                    signature_valid AS SignatureValid,
                    failure_reason  AS FailureReason,
                    created_at      AS CreatedAt,
                    updated_at      AS UpdatedAt,
                    authorized_at   AS AuthorizedAt,
                    confirmed_at    AS ConfirmedAt,
                    allocated_at    AS AllocatedAt
                FROM pay.Payment
                WHERE payment_id = @PaymentId
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.QuerySingleOrDefaultAsync<Payment>(sql, new { PaymentId = paymentId });
        }

        // ── Get payment by Razorpay Order ID ─────────────────────────────────
        public async Task<Payment?> GetPaymentByGatewayOrderIdAsync(string gatewayOrderId)
        {
            const string sql = """
                SELECT
                    payment_id      AS PaymentId,
                    user_id         AS UserId,
                    campaign_id     AS CampaignId,
                    amount          AS Amount,
                    currency        AS Currency,
                    status          AS Status,
                    gateway         AS Gateway,
                    gateway_order_id AS GatewayOrderId,
                    gateway_txn_id  AS GatewayTxnId,
                    signature_valid AS SignatureValid,
                    failure_reason  AS FailureReason,
                    created_at      AS CreatedAt,
                    updated_at      AS UpdatedAt,
                    authorized_at   AS AuthorizedAt,
                    confirmed_at    AS ConfirmedAt,
                    allocated_at    AS AllocatedAt
                FROM pay.Payment
                WHERE gateway_order_id = @GatewayOrderId
                  AND gateway = 'RAZORPAY'
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.QuerySingleOrDefaultAsync<Payment>(sql, new { GatewayOrderId = gatewayOrderId });
        }

        // ── Update payment status after verification ──────────────────────────
        public async Task UpdatePaymentStatusAsync(
            Guid paymentId,
            string status,
            string? gatewayTxnId,
            bool signatureValid,
            string? failureReason)
        {
            const string sql = """
                UPDATE pay.Payment
                SET
                    status          = @Status,
                    gateway_txn_id  = @GatewayTxnId,
                    signature_valid = @SignatureValid,
                    failure_reason  = @FailureReason,
                    updated_at      = SYSUTCDATETIME(),
                    authorized_at   = CASE WHEN @Status = 'AUTHORIZED' THEN SYSUTCDATETIME() ELSE authorized_at END,
                    confirmed_at    = CASE WHEN @Status = 'CONFIRMED'  THEN SYSUTCDATETIME() ELSE confirmed_at  END,
                    allocated_at    = CASE WHEN @Status = 'CONFIRMED'   THEN SYSUTCDATETIME() ELSE allocated_at  END
                WHERE payment_id = @PaymentId
                """;

            using var conn = _connectionFactory.CreateConnection();
            await conn.ExecuteAsync(sql, new
            {
                PaymentId = paymentId,
                Status = status,
                GatewayTxnId = gatewayTxnId,
                SignatureValid = signatureValid,
                FailureReason = failureReason
            });
        }

        // ── Get all payments for an investor ─────────────────────────────────
        public async Task<IEnumerable<Payment>> GetPaymentsByUserIdAsync(Guid userId)
        {
            const string sql = """
                SELECT
                    payment_id      AS PaymentId,
                    user_id         AS UserId,
                    campaign_id     AS CampaignId,
                    amount          AS Amount,
                    currency        AS Currency,
                    status          AS Status,
                    gateway         AS Gateway,
                    gateway_order_id AS GatewayOrderId,
                    gateway_txn_id  AS GatewayTxnId,
                    signature_valid AS SignatureValid,
                    failure_reason  AS FailureReason,
                    created_at      AS CreatedAt,
                    updated_at      AS UpdatedAt,
                    authorized_at   AS AuthorizedAt,
                    confirmed_at    AS ConfirmedAt,
                    allocated_at    AS AllocatedAt
                FROM pay.Payment
                WHERE user_id = @UserId
                ORDER BY created_at DESC
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.QueryAsync<Payment>(sql, new { UserId = userId });
        }

        // ── Create share allocation after successful payment ──────────────────
        public async Task CreateShareAllocationAsync(ShareAllocation allocation)
        {
            const string sql = """
                INSERT INTO pay.ShareAllocation
                    (user_id, campaign_id, payment_id,
                     shares_allocated, amount_effective, share_price, allocated_at)
                VALUES
                    (@UserId, @CampaignId, @PaymentId,
                     @SharesAllocated, @AmountEffective, @SharePrice, SYSUTCDATETIME())
                """;

            using var conn = _connectionFactory.CreateConnection();
            await conn.ExecuteAsync(sql, allocation);
        }

        // ── Get all share allocations for an investor ─────────────────────────
        public async Task<IEnumerable<ShareAllocation>> GetAllocationsByUserIdAsync(Guid userId)
        {
            const string sql = """
                SELECT
                    allocation_id    AS AllocationId,
                    user_id          AS UserId,
                    campaign_id      AS CampaignId,
                    payment_id       AS PaymentId,
                    shares_allocated AS SharesAllocated,
                    amount_effective AS AmountEffective,
                    share_price      AS SharePrice,
                    allocated_at     AS AllocatedAt
                FROM pay.ShareAllocation
                WHERE user_id = @UserId
                ORDER BY allocated_at DESC
                """;

            using var conn = _connectionFactory.CreateConnection();
            return await conn.QueryAsync<ShareAllocation>(sql, new { UserId = userId });
        }

        // ── Check if allocation already exists for a payment (idempotency) ────
        public async Task<bool> AllocationExistsForPaymentAsync(Guid paymentId)
        {
            const string sql = """
                SELECT COUNT(1)
                FROM pay.ShareAllocation
                WHERE payment_id = @PaymentId
                """;

            using var conn = _connectionFactory.CreateConnection();
            var count = await conn.ExecuteScalarAsync<int>(sql, new { PaymentId = paymentId });
            return count > 0;
        }
    }
}