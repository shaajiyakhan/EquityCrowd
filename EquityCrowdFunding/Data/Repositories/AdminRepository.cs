using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dto.Admin;

namespace EquityCrowdFunding.Data.Repositories
{
    public class AdminRepository : IAdminRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public AdminRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        // ── GET ALL CAMPAIGNS (with optional status filter) ──────────────────
        public async Task<IEnumerable<AdminCampaignDto>> GetAllCampaignsAsync(string? statusFilter)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT
                    c.campaign_id       AS CampaignId,
                    c.title             AS Title,
                    c.description       AS Description,
                    c.sector            AS Sector,
                    c.goal_amount       AS GoalAmount,
                    c.min_success_amount AS MinSuccessAmount,
                    c.share_price       AS SharePrice,
                    c.total_shares_offered AS TotalSharesOffered,
                    c.min_investment    AS MinInvestment,
                    c.max_investment    AS MaxInvestment,
                    c.start_at          AS StartAt,
                    c.end_at            AS EndAt,
                    c.status            AS Status,
                    c.thumbnail_url     AS ThumbnailUrl,
                    c.created_at        AS CreatedAt,
                    c.updated_at        AS UpdatedAt,
                    u.user_id           AS IssuerUserId,
                    u.email             AS IssuerEmail
                FROM core.Campaign c
                INNER JOIN auth.[User] u ON u.user_id = c.owner_user_id
                WHERE (@StatusFilter IS NULL OR c.status = @StatusFilter)
                ORDER BY c.created_at DESC";

            return await connection.QueryAsync<AdminCampaignDto>(sql, new
            {
                StatusFilter = string.IsNullOrWhiteSpace(statusFilter) ? null : statusFilter.ToUpper()
            });
        }

        // ── GET ALL ISSUERS ───────────────────────────────────────────────────
        public async Task<IEnumerable<AdminIssuerDto>> GetAllIssuersAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT
                    u.user_id           AS UserId,
                    u.email             AS Email,
                    u.status            AS Status,
                    u.created_at        AS CreatedAt,
                    ip.company_name     AS CompanyName,
                    ip.contact_phone    AS ContactPhone,
                    ip.country          AS Country,
                    ip.kyc_status       AS KycStatus,
                    COUNT(c.campaign_id) AS CampaignCount
                FROM auth.[User] u
                LEFT JOIN auth.IssuerProfile ip ON ip.user_id = u.user_id
                LEFT JOIN core.Campaign c ON c.owner_user_id = u.user_id
                WHERE u.role = 'ISSUER'
                GROUP BY
                    u.user_id, u.email, u.status, u.created_at,
                    ip.company_name, ip.contact_phone, ip.country, ip.kyc_status
                ORDER BY u.created_at DESC";

            return await connection.QueryAsync<AdminIssuerDto>(sql);
        }

        // ── GET SINGLE ISSUER DETAIL WITH CAMPAIGNS ───────────────────────────
        public async Task<AdminIssuerDetailDto?> GetIssuerByIdAsync(Guid userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // First get the issuer base info
            var issuerSql = @"
                SELECT
                    u.user_id           AS UserId,
                    u.email             AS Email,
                    u.status            AS Status,
                    u.created_at        AS CreatedAt,
                    ip.company_name     AS CompanyName,
                    ip.contact_phone    AS ContactPhone,
                    ip.country          AS Country,
                    ip.kyc_status       AS KycStatus
                FROM auth.[User] u
                LEFT JOIN auth.IssuerProfile ip ON ip.user_id = u.user_id
                WHERE u.user_id = @UserId AND u.role = 'ISSUER'";

            var issuer = await connection.QueryFirstOrDefaultAsync<AdminIssuerDetailDto>(
                issuerSql, new { UserId = userId });

            if (issuer == null) return null;

            // Then get all their campaigns
            var campaignSql = @"
                SELECT
                    c.campaign_id           AS CampaignId,
                    c.title                 AS Title,
                    c.description           AS Description,
                    c.sector                AS Sector,
                    c.goal_amount           AS GoalAmount,
                    c.min_success_amount    AS MinSuccessAmount,
                    c.share_price           AS SharePrice,
                    c.total_shares_offered  AS TotalSharesOffered,
                    c.min_investment        AS MinInvestment,
                    c.max_investment        AS MaxInvestment,
                    c.start_at              AS StartAt,
                    c.end_at                AS EndAt,
                    c.status                AS Status,
                    c.thumbnail_url         AS ThumbnailUrl,
                    c.created_at            AS CreatedAt,
                    c.updated_at            AS UpdatedAt,
                    u.user_id               AS IssuerUserId,
                    u.email                 AS IssuerEmail
                FROM core.Campaign c
                INNER JOIN auth.[User] u ON u.user_id = c.owner_user_id
                WHERE c.owner_user_id = @UserId
                ORDER BY c.created_at DESC";

            var campaigns = await connection.QueryAsync<AdminCampaignDto>(
                campaignSql, new { UserId = userId });

            issuer.Campaigns = campaigns.ToList();

            return issuer;
        }

        // ── GET ALL INVESTORS WITH ALLOCATIONS ────────────────────────────────
        public async Task<IEnumerable<AdminInvestorDto>> GetAllInvestorsAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            // Get all investors first
            var investorSql = @"
                SELECT
                    u.user_id       AS UserId,
                    u.email         AS Email,
                    u.status        AS Status,
                    u.created_at    AS CreatedAt
                FROM auth.[User] u
                WHERE u.role = 'INVESTOR'
                ORDER BY u.created_at DESC";

            var investors = (await connection.QueryAsync<AdminInvestorDto>(investorSql)).ToList();

            if (!investors.Any()) return investors;

            // Get all allocations for all investors in one query
            var allocationSql = @"
                SELECT
                    sa.allocation_id        AS AllocationId,
                    sa.user_id              AS UserId,
                    sa.campaign_id          AS CampaignId,
                    c.title                 AS CampaignTitle,
                    sa.shares_allocated     AS SharesAllocated,
                    sa.amount_effective     AS AmountEffective,
                    sa.share_price          AS SharePrice,
                    sa.allocated_at         AS AllocatedAt
                FROM pay.ShareAllocation sa
                INNER JOIN core.Campaign c ON c.campaign_id = sa.campaign_id
                WHERE sa.user_id IN @UserIds
                ORDER BY sa.allocated_at DESC";

            var userIds = investors.Select(i => i.UserId).ToList();
            var allocations = (await connection.QueryAsync<AllocationWithUserId>(
                allocationSql, new { UserIds = userIds })).ToList();

            // Map allocations to their investors
            var allocationLookup = allocations.GroupBy(a => a.UserId)
                .ToDictionary(g => g.Key, g => g.ToList());

            foreach (var investor in investors)
            {
                if (allocationLookup.TryGetValue(investor.UserId, out var investorAllocations))
                {
                    investor.Allocations = investorAllocations.Select(a => new ShareAllocationDto
                    {
                        AllocationId = a.AllocationId,
                        CampaignId = a.CampaignId,
                        CampaignTitle = a.CampaignTitle,
                        SharesAllocated = a.SharesAllocated,
                        AmountEffective = a.AmountEffective,
                        SharePrice = a.SharePrice,
                        AllocatedAt = a.AllocatedAt
                    }).ToList();
                }
            }

            return investors;
        }
    }

    // Private helper class to hold allocation rows with UserId for grouping
    file class AllocationWithUserId
    {
        public Guid AllocationId { get; set; }
        public Guid UserId { get; set; }
        public Guid CampaignId { get; set; }
        public string CampaignTitle { get; set; } = string.Empty;
        public long SharesAllocated { get; set; }
        public decimal AmountEffective { get; set; }
        public decimal SharePrice { get; set; }
        public DateTime AllocatedAt { get; set; }
    }
}