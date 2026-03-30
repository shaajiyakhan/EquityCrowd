namespace EquityCrowdFunding.Dto.Payment
{
    public class PaymentHistoryResponse
    {
        public Guid PaymentId { get; set; }
        public Guid CampaignId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string GatewayOrderId { get; set; } = string.Empty;
        public string? GatewayTxnId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ConfirmedAt { get; set; }
    }
}