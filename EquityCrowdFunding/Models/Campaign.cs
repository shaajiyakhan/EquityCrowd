using System.ComponentModel.DataAnnotations;

namespace EquityCrowdFunding.Models
{
    public class Campaign
    {
        [Key]
        public Guid CampaignId { get; set; }

        [Required]
        public Guid OwnerUserId { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        [MaxLength(100)]
        public string? Sector { get; set; }

        [Required]
        public decimal GoalAmount { get; set; }

        [Required]
        public decimal MinSuccessAmount { get; set; }

        [Required]
        public decimal SharePrice { get; set; }

        [Required]
        public long TotalSharesOffered { get; set; }

        [Required]
        public decimal MinInvestment { get; set; }

        public decimal? MaxInvestment { get; set; }

        [Required]
        public DateTime StartAt { get; set; }

        [Required]
        public DateTime EndAt { get; set; }

        [Required]
        public string Status { get; set; } = "DRAFT";

        public DateTime? LockedAt { get; set; }

        public string? ThumbnailUrl { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}