namespace EquityCrowdFunding.Models
{
    public class Payment
    {
        public Guid PaymentId { get; set; }
        public Guid UserId { get; set; }
        public Guid CampaignId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "INR";
        public string Status { get; set; } = "CREATED";
        public string Gateway { get; set; } = "RAZORPAY";
        public string GatewayOrderId { get; set; } = string.Empty;
        public string? GatewayTxnId { get; set; }
        public bool SignatureValid { get; set; } = false;
        public string? FailureReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public DateTime? AuthorizedAt { get; set; }
        public DateTime? ConfirmedAt { get; set; }
        public DateTime? AllocatedAt { get; set; }
    }
}