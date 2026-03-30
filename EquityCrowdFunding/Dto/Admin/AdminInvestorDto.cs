namespace EquityCrowdFunding.Dto.Admin
{
    public class AdminInvestorDto
    {
        public Guid UserId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }

        public List<ShareAllocationDto> Allocations { get; set; } = new();
    }

    public class ShareAllocationDto
    {
        public Guid AllocationId { get; set; }
        public Guid CampaignId { get; set; }
        public string CampaignTitle { get; set; } = string.Empty;
        public long SharesAllocated { get; set; }
        public decimal AmountEffective { get; set; }
        public decimal SharePrice { get; set; }
        public DateTime AllocatedAt { get; set; }
    }
}