namespace EquityCrowdFunding.Dtos.Campaign
{
    public class CampaignInvestorResponse
    {
        public Guid AllocationId { get; set; }
        public Guid UserId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public long SharesAllocated { get; set; }
        public decimal AmountEffective { get; set; }
        public decimal SharePrice { get; set; }
        public DateTime AllocatedAt { get; set; }
    }
}

