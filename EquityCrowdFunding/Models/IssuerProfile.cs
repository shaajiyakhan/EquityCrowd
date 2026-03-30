namespace EquityCrowdFunding.Models
{
    public class IssuerProfile
    {
        public Guid UserId { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string? ContactPhone { get; set; }
        public string? Country { get; set; }
        public string KycStatus { get; set; } = "PENDING";
        public string? FullName { get; set; }
        public string? Email { get; set; }
    }
}