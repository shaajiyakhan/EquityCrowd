using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Repositories
{
    public class IssuerRepository : IIssuerRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public IssuerRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task CreateProfileAsync(IssuerProfile profile)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                INSERT INTO auth.IssuerProfile
                    (user_id, full_name, email, company_name, contact_phone, country, kyc_status)
                VALUES
                    (@UserId, @FullName, @Email, @CompanyName, @ContactPhone, @Country, @KycStatus)";

            await connection.ExecuteAsync(sql, profile);
        }

        public async Task<IssuerProfile?> GetByUserIdAsync(Guid userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                SELECT
                    user_id       AS UserId,
                    full_name     AS FullName,
                    email         AS Email,
                    company_name  AS CompanyName,
                    contact_phone AS ContactPhone,
                    country       AS Country,
                    kyc_status    AS KycStatus
                FROM auth.IssuerProfile
                WHERE user_id = @UserId";

            return await connection.QuerySingleOrDefaultAsync<IssuerProfile>(
                sql, new { UserId = userId });
        }

        public async Task UpdateKycStatusAsync(Guid userId, string status)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                UPDATE auth.IssuerProfile
                SET kyc_status = @Status
                WHERE user_id = @UserId";

            await connection.ExecuteAsync(sql, new { UserId = userId, Status = status });
        }

        public async Task UpdateCompanyDetailsAsync(
            Guid userId, string companyName, string? phone, string? country)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                UPDATE auth.IssuerProfile
                SET company_name  = @CompanyName,
                    contact_phone = @Phone,
                    country       = @Country
                WHERE user_id = @UserId";

            await connection.ExecuteAsync(sql, new
            {
                UserId = userId,
                CompanyName = companyName,
                Phone = phone,
                Country = country
            });
        }
    }
}