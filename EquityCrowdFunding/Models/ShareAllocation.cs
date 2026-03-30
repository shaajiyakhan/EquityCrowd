namespace EquityCrowdFunding.Models
{
    public class ShareAllocation
    {
        public Guid AllocationId { get; set; }
        public Guid UserId { get; set; }
        public Guid CampaignId { get; set; }
        public Guid PaymentId { get; set; }
        public long SharesAllocated { get; set; }
        public decimal AmountEffective { get; set; }
        public decimal SharePrice { get; set; }
        public DateTime AllocatedAt { get; set; }

        // Navigation
        public User? User { get; set; }
    }
}