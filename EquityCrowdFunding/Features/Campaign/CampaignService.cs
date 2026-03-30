using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dtos.Campaign;
using CampaignEntity = EquityCrowdFunding.Models.Campaign;

namespace EquityCrowdFunding.Features.Campaign
{
    public class CampaignService : ICampaignService
    {
        private readonly ICampaignRepository _campaignRepository;
        private readonly IUserRepository _userRepository;

        // Statuses that mean a campaign is still "active/ongoing"
        private static readonly string[] ActiveStatuses =
            { "DRAFT", "SUBMITTED", "APPROVED", "UPCOMING", "LIVE" };

        // Valid transitions: who can move from X to Y
        private static readonly Dictionary<string, string[]> IssuerTransitions = new()
        {
            { "DRAFT",     new[] { "SUBMITTED" } },
            { "SUBMITTED", new[] { "DRAFT" } }
        };

        private static readonly Dictionary<string, string[]> AdminTransitions = new()
        {
            { "SUBMITTED", new[] { "APPROVED", "DRAFT" } },
            { "APPROVED",  new[] { "LIVE" } },
            { "LIVE",      new[] { "CLOSED" } },
        };

        public CampaignService(
            ICampaignRepository campaignRepository,
            IUserRepository userRepository)
        {
            _campaignRepository = campaignRepository;
            _userRepository = userRepository;
        }

        // ── CREATE ────────────────────────────────────────────────────────────────

        public async Task<CampaignResponse> CreateAsync(
            Guid ownerUserId, CreateCampaignRequest request)
        {
            var owner = await _userRepository.GetByIdAsync(ownerUserId);
            if (owner == null)
                throw new InvalidOperationException("User not found.");

            if (owner.Role != "ISSUER")
                throw new UnauthorizedAccessException(
                    "Only ISSUER users can create campaigns.");

            // Block if issuer already has an ongoing campaign
            // (DRAFT, SUBMITTED, APPROVED, UPCOMING, or LIVE)
            var existing = await _campaignRepository.GetByOwnerUserIdAsync(ownerUserId);
            var hasActive = existing.Any(c => ActiveStatuses.Contains(c.Status));
            if (hasActive)
                throw new InvalidOperationException(
                    "You already have an active campaign in progress. " +
                    "You can only create a new campaign once your current one is " +
                    "CLOSED, SUCCESSFUL, or UNSUCCESSFUL.");

            ValidateCampaignFields(
                request.GoalAmount, request.MinSuccessAmount, request.SharePrice,
                request.TotalSharesOffered, request.MinInvestment, request.MaxInvestment,
                request.StartAt, request.EndAt);

            var campaign = new CampaignEntity
            {
                CampaignId = Guid.NewGuid(),
                OwnerUserId = ownerUserId,
                Title = request.Title,
                Description = request.Description,
                Sector = request.Sector,
                GoalAmount = request.GoalAmount,
                MinSuccessAmount = request.MinSuccessAmount,
                SharePrice = request.SharePrice,
                TotalSharesOffered = request.TotalSharesOffered,
                MinInvestment = request.MinInvestment,
                MaxInvestment = request.MaxInvestment,
                StartAt = request.StartAt,
                EndAt = request.EndAt,
                Status = "DRAFT",
                ThumbnailUrl = request.ThumbnailUrl,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var created = await _campaignRepository.CreateAsync(campaign); // ✅ fixed missing semicolon
            return MapToResponse(created);
        }

        // ── GET ALL ───────────────────────────────────────────────────────────────

        public async Task<IEnumerable<CampaignResponse>> GetAllAsync(string callerRole)
        {
            // Admin sees everything, no filter applied
            if (callerRole == "ADMIN")
            {
                var all = await _campaignRepository.GetAllAsync(null);
                return all.Select(MapToResponse);
            }

            // Everyone else only sees LIVE, APPROVED, UPCOMING — filtered at DB level
            var publicStatuses = new[] { "LIVE", "APPROVED", "UPCOMING" };
            var campaigns = await _campaignRepository.GetAllAsync(publicStatuses);
            return campaigns.Select(MapToResponse);
        }

        // ── GET BY ID ─────────────────────────────────────────────────────────────

        public async Task<CampaignResponse?> GetByIdAsync(Guid campaignId, string callerRole)
        {
            var campaign = await _campaignRepository.GetByIdAsync(campaignId);
            if (campaign is null) return null;

            // Non-admins cannot see DRAFT or SUBMITTED campaigns via this endpoint
            // Issuers use GET /api/campaign/mine for their own campaigns
            var hiddenStatuses = new[] { "DRAFT", "SUBMITTED" };
            if (callerRole != "ADMIN" && hiddenStatuses.Contains(campaign.Status))
                return null;

            return MapToResponse(campaign);
        }

        // ── GET MY CAMPAIGNS (ISSUER) ─────────────────────────────────────────────

        public async Task<IEnumerable<CampaignResponse>> GetMyCampaignsAsync(Guid ownerUserId)
        {
            var campaigns = await _campaignRepository.GetByOwnerUserIdAsync(ownerUserId);
            return campaigns.Select(MapToResponse);
        }

        // ── UPDATE ────────────────────────────────────────────────────────────────

        public async Task<CampaignResponse> UpdateAsync(
            Guid campaignId, Guid currentUserId, UpdateCampaignRequest request)
        {
            var campaign = await _campaignRepository.GetByIdAsync(campaignId);
            if (campaign is null)
                throw new InvalidOperationException("Campaign not found.");

            if (campaign.OwnerUserId != currentUserId)
                throw new UnauthorizedAccessException(
                    "You can only update your own campaign.");

            ValidateCampaignFields(
                request.GoalAmount, request.MinSuccessAmount, request.SharePrice,
                request.TotalSharesOffered, request.MinInvestment, request.MaxInvestment,
                request.StartAt, request.EndAt);

            campaign.Title = request.Title;
            campaign.Description = request.Description;
            campaign.Sector = request.Sector;
            campaign.GoalAmount = request.GoalAmount;
            campaign.MinSuccessAmount = request.MinSuccessAmount;
            campaign.SharePrice = request.SharePrice;
            campaign.TotalSharesOffered = request.TotalSharesOffered;
            campaign.MinInvestment = request.MinInvestment;
            campaign.MaxInvestment = request.MaxInvestment;
            campaign.StartAt = request.StartAt;
            campaign.EndAt = request.EndAt;
            campaign.ThumbnailUrl = request.ThumbnailUrl;
            campaign.UpdatedAt = DateTime.UtcNow;

            var updated = await _campaignRepository.UpdateAsync(campaign);
            return MapToResponse(updated);
        }

        // ── UPDATE STATUS ─────────────────────────────────────────────────────────

        public async Task<CampaignResponse> UpdateStatusAsync(
            Guid campaignId, Guid currentUserId, string currentUserRole, string newStatus)
        {
            var campaign = await _campaignRepository.GetByIdAsync(campaignId);
            if (campaign is null)
                throw new InvalidOperationException("Campaign not found.");

            var currentStatus = campaign.Status;
            newStatus = newStatus.ToUpperInvariant();

            if (currentUserRole == "ISSUER")
            {
                if (campaign.OwnerUserId != currentUserId)
                    throw new UnauthorizedAccessException(
                        "You can only change the status of your own campaign.");

                if (!IssuerTransitions.TryGetValue(currentStatus, out var allowed)
                    || !allowed.Contains(newStatus))
                    throw new InvalidOperationException(
                        $"Cannot move campaign from '{currentStatus}' to '{newStatus}'. " +
                        $"Allowed transitions: " +
                        $"{string.Join(", ", IssuerTransitions.GetValueOrDefault(currentStatus) ?? Array.Empty<string>())}");
            }
            else if (currentUserRole == "ADMIN")
            {
                if (!AdminTransitions.TryGetValue(currentStatus, out var allowed)
                    || !allowed.Contains(newStatus))
                    throw new InvalidOperationException(
                        $"Cannot move campaign from '{currentStatus}' to '{newStatus}'. " +
                        $"Allowed transitions: " +
                        $"{string.Join(", ", AdminTransitions.GetValueOrDefault(currentStatus) ?? Array.Empty<string>())}");

                // Lock financial fields when admin approves
                if (newStatus == "APPROVED")
                    campaign.LockedAt = DateTime.UtcNow;
            }
            else
            {
                throw new UnauthorizedAccessException(
                    "Only ISSUER or ADMIN can change campaign status.");
            }

            campaign.Status = newStatus;
            campaign.UpdatedAt = DateTime.UtcNow;

            var updated = await _campaignRepository.UpdateAsync(campaign);
            return MapToResponse(updated);
        }

        // ── PRIVATE HELPERS ───────────────────────────────────────────────────────

        private static void ValidateCampaignFields(
            decimal goalAmount, decimal minSuccessAmount, decimal sharePrice,
            long totalSharesOffered, decimal minInvestment, decimal? maxInvestment,
            DateTime startAt, DateTime endAt)
        {
            if (goalAmount <= 0)
                throw new ArgumentException("Goal amount must be greater than zero.");

            if (minSuccessAmount <= 0)
                throw new ArgumentException("Min success amount must be greater than zero.");

            if (minSuccessAmount > goalAmount)
                throw new ArgumentException("Min success amount cannot exceed goal amount.");

            if (sharePrice <= 0)
                throw new ArgumentException("Share price must be greater than zero.");

            if (totalSharesOffered <= 0)
                throw new ArgumentException("Total shares offered must be greater than zero.");

            if (minInvestment <= 0)
                throw new ArgumentException("Min investment must be greater than zero.");

            if (maxInvestment.HasValue && maxInvestment.Value < minInvestment)
                throw new ArgumentException(
                    "Max investment must be greater than or equal to min investment.");

            if (endAt <= startAt)
                throw new ArgumentException("End date must be after start date.");

            // Implied goal must match within 1% tolerance
            var impliedGoal = totalSharesOffered * sharePrice;
            if (goalAmount != 0 &&
                Math.Abs(impliedGoal - goalAmount) / goalAmount > 0.01m)
                throw new ArgumentException(
                    $"Goal amount ({goalAmount:N2}) should equal " +
                    $"TotalSharesOffered × SharePrice ({impliedGoal:N2}). ");
        }

        // ✅ Only change: DateTime.SpecifyKind applied to all DateTime fields
        private static CampaignResponse MapToResponse(CampaignEntity c) => new()
        {
            CampaignId = c.CampaignId,
            OwnerUserId = c.OwnerUserId,
            Title = c.Title,
            Description = c.Description,
            Sector = c.Sector,
            GoalAmount = c.GoalAmount,
            MinSuccessAmount = c.MinSuccessAmount,
            SharePrice = c.SharePrice,
            TotalSharesOffered = c.TotalSharesOffered,
            MinInvestment = c.MinInvestment,
            MaxInvestment = c.MaxInvestment,
            StartAt = DateTime.SpecifyKind(c.StartAt, DateTimeKind.Utc),
            EndAt = DateTime.SpecifyKind(c.EndAt, DateTimeKind.Utc),
            Status = c.Status,
            ThumbnailUrl = c.ThumbnailUrl,
            CreatedAt = DateTime.SpecifyKind(c.CreatedAt, DateTimeKind.Utc),
            UpdatedAt = DateTime.SpecifyKind(c.UpdatedAt, DateTimeKind.Utc),
        };

        public async Task<CampaignEntity?> GetRawByIdAsync(Guid campaignId)
        {
            return await _campaignRepository.GetByIdAsync(campaignId);
        }
    }
}