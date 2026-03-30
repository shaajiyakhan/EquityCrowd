namespace EquityCrowdFunding.Dto.Admin
{
    public class AdminIssuerDetailDto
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

        // All their campaigns
        public List<AdminCampaignDto> Campaigns { get; set; } = new();
    }
}