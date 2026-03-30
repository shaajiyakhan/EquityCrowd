namespace EquityCrowdFunding.Dto.Payment
{
    public class CheckoutResponse
    {
        public Guid PaymentId { get; set; }
        public string RazorpayOrderId { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "INR";
        public string KeyId { get; set; } = string.Empty;
    }
}