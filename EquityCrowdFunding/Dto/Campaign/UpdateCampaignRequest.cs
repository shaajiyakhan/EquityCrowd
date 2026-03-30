using System.ComponentModel.DataAnnotations;

namespace EquityCrowdFunding.Dtos.Campaign
{
    // Issuer can only edit these fields, and only when campaign is in DRAFT status.
    // Financial fields (SharePrice, TotalSharesOffered) are intentionally included
    // because the campaign hasn't been approved yet.
    // Once SUBMITTED or beyond, the PUT endpoint will reject changes.
    public class UpdateCampaignRequest
    {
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

        public string? ThumbnailUrl { get; set; }
    }
}