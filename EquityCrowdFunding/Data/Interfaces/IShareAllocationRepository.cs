using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IShareAllocationRepository
    {
        Task<IEnumerable<ShareAllocation>> GetByCampaignIdAsync(Guid campaignId);
    }
}