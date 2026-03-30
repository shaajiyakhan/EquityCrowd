using Dapper;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Models;
using Microsoft.Data.SqlClient;

namespace EquityCrowdFunding.Data.Repositories
{
    public class ShareAllocationRepository : IShareAllocationRepository
    {
        private readonly string _connectionString;

        public ShareAllocationRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public async Task<IEnumerable<ShareAllocation>> GetByCampaignIdAsync(Guid campaignId)
        {
            const string sql = @"
                SELECT
                    sa.allocation_id    AS AllocationId,
                    sa.user_id          AS UserId,
                    sa.campaign_id      AS CampaignId,
                    sa.payment_id       AS PaymentId,
                    sa.shares_allocated AS SharesAllocated,
                    sa.amount_effective AS AmountEffective,
                    sa.share_price      AS SharePrice,
                    sa.allocated_at     AS AllocatedAt,
                    u.full_name         AS FullName,
                    u.email             AS Email
                FROM pay.ShareAllocation sa
                INNER JOIN auth.[User] u
                    ON u.user_id = sa.user_id
                WHERE sa.campaign_id = @CampaignId
                ORDER BY sa.allocated_at DESC;";

            using var conn = new SqlConnection(_connectionString);

            var rows = await conn.QueryAsync<ShareAllocationRow>(
                sql,
                new { CampaignId = campaignId }
            );

            return rows.Select(row => new ShareAllocation
            {
                AllocationId = row.AllocationId,
                UserId = row.UserId,
                CampaignId = row.CampaignId,
                PaymentId = row.PaymentId,
                SharesAllocated = row.SharesAllocated,
                AmountEffective = row.AmountEffective,
                SharePrice = row.SharePrice,
                AllocatedAt = row.AllocatedAt,
                User = new User
                {
                    UserId = row.UserId,
                    FullName = row.FullName ?? string.Empty,
                    Email = row.Email ?? string.Empty
                }
            }).ToList();
        }

        private sealed class ShareAllocationRow
        {
            public Guid AllocationId { get; set; }
            public Guid UserId { get; set; }
            public Guid CampaignId { get; set; }
            public Guid PaymentId { get; set; }
            public long SharesAllocated { get; set; }
            public decimal AmountEffective { get; set; }
            public decimal SharePrice { get; set; }
            public DateTime AllocatedAt { get; set; }
            public string? FullName { get; set; }
            public string? Email { get; set; }
        }
    }
}