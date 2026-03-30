using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Repositories
{
    public class CampaignRepository : ICampaignRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public CampaignRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        private const string SelectColumns = @"
            campaign_id          AS CampaignId,
            owner_user_id        AS OwnerUserId,
            title                AS Title,
            description          AS Description,
            sector               AS Sector,
            goal_amount          AS GoalAmount,
            min_success_amount   AS MinSuccessAmount,
            share_price          AS SharePrice,
            total_shares_offered AS TotalSharesOffered,
            min_investment       AS MinInvestment,
            max_investment       AS MaxInvestment,
            start_at             AS StartAt,
            end_at               AS EndAt,
            status               AS Status,
            locked_at            AS LockedAt,
            thumbnail_url        AS ThumbnailUrl,
            created_at           AS CreatedAt,
            updated_at           AS UpdatedAt";

        private async Task SyncCampaignStatusesAsync(System.Data.IDbConnection connection)
        {
            const string sql = @"
        UPDATE core.Campaign
        SET
            status = CASE
                        WHEN status IN ('APPROVED', 'LIVE') AND end_at <= SYSUTCDATETIME() THEN 'CLOSED'
                        ELSE status
                     END,
            updated_at = SYSUTCDATETIME()
        WHERE
            (status IN ('APPROVED', 'LIVE') AND end_at <= SYSUTCDATETIME())
            OR
            (status = 'APPROVED' AND start_at <= SYSUTCDATETIME() AND end_at > SYSUTCDATETIME());";

            await connection.ExecuteAsync(sql);
        }

        public async Task<Campaign> CreateAsync(Campaign campaign)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                INSERT INTO core.Campaign
                (
                    campaign_id, owner_user_id, title, description, sector,
                    goal_amount, min_success_amount, share_price, total_shares_offered,
                    min_investment, max_investment, start_at, end_at, status,
                    thumbnail_url, created_at, updated_at
                )
                OUTPUT
                    INSERTED.campaign_id          AS CampaignId,
                    INSERTED.owner_user_id        AS OwnerUserId,
                    INSERTED.title                AS Title,
                    INSERTED.description          AS Description,
                    INSERTED.sector               AS Sector,
                    INSERTED.goal_amount          AS GoalAmount,
                    INSERTED.min_success_amount   AS MinSuccessAmount,
                    INSERTED.share_price          AS SharePrice,
                    INSERTED.total_shares_offered AS TotalSharesOffered,
                    INSERTED.min_investment       AS MinInvestment,
                    INSERTED.max_investment       AS MaxInvestment,
                    INSERTED.start_at             AS StartAt,
                    INSERTED.end_at               AS EndAt,
                    INSERTED.status               AS Status,
                    INSERTED.locked_at            AS LockedAt,
                    INSERTED.thumbnail_url        AS ThumbnailUrl,
                    INSERTED.created_at           AS CreatedAt,
                    INSERTED.updated_at           AS UpdatedAt
                VALUES
                (
                    @CampaignId, @OwnerUserId, @Title, @Description, @Sector,
                    @GoalAmount, @MinSuccessAmount, @SharePrice, @TotalSharesOffered,
                    @MinInvestment, @MaxInvestment, @StartAt, @EndAt, @Status,
                    @ThumbnailUrl, @CreatedAt, @UpdatedAt
                );";

            return await connection.QuerySingleAsync<Campaign>(sql, campaign);
        }

        public async Task<IEnumerable<Campaign>> GetAllAsync(IEnumerable<string>? statusFilter = null)
        {
            using var connection = _connectionFactory.CreateConnection();

            await SyncCampaignStatusesAsync(connection);

            if (statusFilter == null)
            {
                var sql = $@"
                    SELECT {SelectColumns}
                    FROM core.Campaign
                    ORDER BY created_at DESC;";

                return await connection.QueryAsync<Campaign>(sql);
            }
            else
            {
                var sql = $@"
                    SELECT {SelectColumns}
                    FROM core.Campaign
                    WHERE status IN @StatusFilter
                    ORDER BY created_at DESC;";

                return await connection.QueryAsync<Campaign>(sql, new { StatusFilter = statusFilter });
            }
        }

        public async Task<Campaign?> GetByIdAsync(Guid campaignId)
        {
            using var connection = _connectionFactory.CreateConnection();

            await SyncCampaignStatusesAsync(connection);

            var sql = $@"
                SELECT {SelectColumns}
                FROM core.Campaign
                WHERE campaign_id = @CampaignId;";

            return await connection.QuerySingleOrDefaultAsync<Campaign>(
                sql, new { CampaignId = campaignId });
        }

        public async Task<IEnumerable<Campaign>> GetByOwnerUserIdAsync(Guid ownerUserId)
        {
            using var connection = _connectionFactory.CreateConnection();

            await SyncCampaignStatusesAsync(connection);

            var sql = $@"
                SELECT {SelectColumns}
                FROM core.Campaign
                WHERE owner_user_id = @OwnerUserId
                ORDER BY created_at DESC;";

            return await connection.QueryAsync<Campaign>(sql, new { OwnerUserId = ownerUserId });
        }

        public async Task<Campaign> UpdateAsync(Campaign campaign)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                UPDATE core.Campaign
                SET
                    title                = @Title,
                    description          = @Description,
                    sector               = @Sector,
                    goal_amount          = @GoalAmount,
                    min_success_amount   = @MinSuccessAmount,
                    share_price          = @SharePrice,
                    total_shares_offered = @TotalSharesOffered,
                    min_investment       = @MinInvestment,
                    max_investment       = @MaxInvestment,
                    start_at             = @StartAt,
                    end_at               = @EndAt,
                    status               = @Status,
                    locked_at            = @LockedAt,
                    thumbnail_url        = @ThumbnailUrl,
                    updated_at           = @UpdatedAt
                OUTPUT
                    INSERTED.campaign_id          AS CampaignId,
                    INSERTED.owner_user_id        AS OwnerUserId,
                    INSERTED.title                AS Title,
                    INSERTED.description          AS Description,
                    INSERTED.sector               AS Sector,
                    INSERTED.goal_amount          AS GoalAmount,
                    INSERTED.min_success_amount   AS MinSuccessAmount,
                    INSERTED.share_price          AS SharePrice,
                    INSERTED.total_shares_offered AS TotalSharesOffered,
                    INSERTED.min_investment       AS MinInvestment,
                    INSERTED.max_investment       AS MaxInvestment,
                    INSERTED.start_at             AS StartAt,
                    INSERTED.end_at               AS EndAt,
                    INSERTED.status               AS Status,
                    INSERTED.locked_at            AS LockedAt,
                    INSERTED.thumbnail_url        AS ThumbnailUrl,
                    INSERTED.created_at           AS CreatedAt,
                    INSERTED.updated_at           AS UpdatedAt
                WHERE campaign_id = @CampaignId;";

            return await connection.QuerySingleAsync<Campaign>(sql, campaign);
        }
    }
}