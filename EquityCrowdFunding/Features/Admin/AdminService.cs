using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dto.Admin;

namespace EquityCrowdFunding.Features.Admin
{
    public class AdminService : IAdminService
    {
        private readonly IAdminRepository _adminRepository;

        public AdminService(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public Task<IEnumerable<AdminCampaignDto>> GetAllCampaignsAsync(string? statusFilter)
            => _adminRepository.GetAllCampaignsAsync(statusFilter);

        public Task<IEnumerable<AdminIssuerDto>> GetAllIssuersAsync()
            => _adminRepository.GetAllIssuersAsync();

        public Task<AdminIssuerDetailDto?> GetIssuerByIdAsync(Guid userId)
            => _adminRepository.GetIssuerByIdAsync(userId);

        public Task<IEnumerable<AdminInvestorDto>> GetAllInvestorsAsync()
            => _adminRepository.GetAllInvestorsAsync();
    }
}