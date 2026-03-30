using System.ComponentModel.DataAnnotations;

namespace EquityCrowdFunding.Dtos.Campaign
{
    public class UpdateCampaignStatusRequest
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }
}