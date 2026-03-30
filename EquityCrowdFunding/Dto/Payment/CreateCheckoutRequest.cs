namespace EquityCrowdFunding.Dto.Payment
{
    public class CreateCheckoutRequest
    {
        public Guid CampaignId { get; set; }
        public decimal Amount { get; set; }
    }
}