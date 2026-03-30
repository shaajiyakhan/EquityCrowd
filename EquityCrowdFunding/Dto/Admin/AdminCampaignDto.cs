namespace EquityCrowdFunding.Dto.Admin
{
    public class AdminCampaignDto
    {
        public Guid CampaignId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Sector { get; set; }
        public decimal GoalAmount { get; set; }
        public decimal MinSuccessAmount { get; set; }
        public decimal SharePrice { get; set; }
        public long TotalSharesOffered { get; set; }
        public decimal MinInvestment { get; set; }
        public decimal? MaxInvestment { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime EndAt { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // Issuer info joined from User table
        public Guid IssuerUserId { get; set; }
        public string IssuerEmail { get; set; } = string.Empty;
    }
}