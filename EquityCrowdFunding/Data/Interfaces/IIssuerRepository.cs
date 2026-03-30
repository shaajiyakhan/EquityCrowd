using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IIssuerRepository
    {
        Task CreateProfileAsync(IssuerProfile profile);
        Task<IssuerProfile?> GetByUserIdAsync(Guid userId);
        Task UpdateKycStatusAsync(Guid userId, string status);
        Task UpdateCompanyDetailsAsync(Guid userId, string companyName, string? phone, string? country);
    }
}