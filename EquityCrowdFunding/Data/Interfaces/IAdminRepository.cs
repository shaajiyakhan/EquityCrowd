using EquityCrowdFunding.Dto.Admin;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IAdminRepository
    {
        Task<IEnumerable<AdminCampaignDto>> GetAllCampaignsAsync(string? statusFilter);
        Task<IEnumerable<AdminIssuerDto>> GetAllIssuersAsync();
        Task<AdminIssuerDetailDto?> GetIssuerByIdAsync(Guid userId);
        Task<IEnumerable<AdminInvestorDto>> GetAllInvestorsAsync();
    }
}