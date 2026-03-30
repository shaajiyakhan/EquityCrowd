namespace EquityCrowdFunding.Dto.Admin
{
    public class AdminIssuerDto
    {
        public Guid UserId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }

        // From IssuerProfile
        public string? CompanyName { get; set; }
        public string? ContactPhone { get; set; }
        public string? Country { get; set; }
        public string? KycStatus { get; set; }

        // Aggregated
        public int CampaignCount { get; set; }
    }
}