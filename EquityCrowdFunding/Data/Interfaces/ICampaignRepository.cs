using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface ICampaignRepository
    {
        Task<Campaign> CreateAsync(Campaign campaign);
        Task<IEnumerable<Campaign>> GetAllAsync(IEnumerable<string>? statusFilter = null);
        Task<Campaign?> GetByIdAsync(Guid campaignId);
        Task<IEnumerable<Campaign>> GetByOwnerUserIdAsync(Guid ownerUserId);
        Task<Campaign> UpdateAsync(Campaign campaign);
    }
}