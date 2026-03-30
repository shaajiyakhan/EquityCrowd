using EquityCrowdFunding.Dtos.Campaign;
using CampaignEntity = EquityCrowdFunding.Models.Campaign;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface ICampaignService
    {
        Task<CampaignResponse> CreateAsync(Guid ownerUserId, CreateCampaignRequest request);
        Task<IEnumerable<CampaignResponse>> GetAllAsync(string callerRole);
        Task<CampaignResponse?> GetByIdAsync(Guid campaignId, string callerRole);
        Task<IEnumerable<CampaignResponse>> GetMyCampaignsAsync(Guid ownerUserId);
        Task<CampaignResponse> UpdateAsync(Guid campaignId, Guid currentUserId, UpdateCampaignRequest request);
        Task<CampaignResponse> UpdateStatusAsync(Guid campaignId, Guid currentUserId, string currentUserRole, string newStatus);
        Task<CampaignEntity?> GetRawByIdAsync(Guid campaignId);
    }
}