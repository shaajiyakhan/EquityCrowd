using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dtos.Campaign;
using EquityCrowdFunding.Features.Campaign;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EquityCrowdFunding.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class CampaignController : ControllerBase
    {
        private readonly CampaignService _campaignService;

        private readonly IShareAllocationRepository _shareAllocationRepository;

        public CampaignController(
            CampaignService campaignService,
            IShareAllocationRepository shareAllocationRepository)
        {
            _campaignService = campaignService;
            _shareAllocationRepository = shareAllocationRepository;
        }

        // POST /api/campaign
        [Authorize(Roles = "ISSUER")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateCampaignRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var result = await _campaignService.CreateAsync(userId, request);
                return CreatedAtAction(nameof(GetById), new { id = result.CampaignId }, result);
            }
            catch (ArgumentException ex) { return BadRequest(new { Error = ex.Message }); }
            catch (UnauthorizedAccessException) { return Forbid(); }
            catch (InvalidOperationException ex) { return BadRequest(new { Error = ex.Message }); }
            catch { return StatusCode(500, new { Error = "Failed to create campaign." }); }
        }

        // GET /api/campaign
        // No [Authorize] — public access, role extracted from token if present
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;
            var campaigns = await _campaignService.GetAllAsync(role);
            return Ok(campaigns);
        }

        // GET /api/campaign/mine
        // Returns ALL campaigns belonging to this issuer (any status)
        [Authorize(Roles = "ISSUER")]
        [HttpGet("mine")]
        public async Task<IActionResult> GetMyCampaigns()
        {
            var userId = GetCurrentUserId();
            var campaigns = await _campaignService.GetMyCampaignsAsync(userId);
            return Ok(campaigns);
        }

        // GET /api/campaign/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;
            var campaign = await _campaignService.GetByIdAsync(id, role);

            if (campaign is null)
                return NotFound(new { Error = "Campaign not found." });

            return Ok(campaign);
        }

        // PUT /api/campaign/{id}
        [Authorize(Roles = "ISSUER")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCampaignRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var result = await _campaignService.UpdateAsync(id, userId, request);
                return Ok(result);
            }
            catch (ArgumentException ex) { return BadRequest(new { Error = ex.Message }); }
            catch (UnauthorizedAccessException) { return Forbid(); }
            catch (InvalidOperationException ex) { return BadRequest(new { Error = ex.Message }); }
            catch { return StatusCode(500, new { Error = "Failed to update campaign." }); }
        }

        // PATCH /api/campaign/{id}/status
        [Authorize(Roles = "ISSUER,ADMIN")]
        [HttpPatch("{id:guid}/status")]
        public async Task<IActionResult> UpdateStatus(
            Guid id, [FromBody] UpdateCampaignStatusRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;
                var result = await _campaignService.UpdateStatusAsync(
                    id, userId, userRole, request.Status);
                return Ok(result);
            }
            catch (UnauthorizedAccessException) { return Forbid(); }
            catch (InvalidOperationException ex) { return BadRequest(new { Error = ex.Message }); }
            catch { return StatusCode(500, new { Error = "Failed to update status." }); }
        }

        private Guid GetCurrentUserId()
        {
            var raw = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(raw) || !Guid.TryParse(raw, out var id))
                throw new UnauthorizedAccessException("Invalid or missing user ID in token.");
            return id;
        }

        [Authorize(Roles = "ISSUER")]
        [HttpGet("{id:guid}/investors")]
        public async Task<IActionResult> GetInvestors(Guid id)
        {
            try
            {
                var userId = GetCurrentUserId();

                // Verify this campaign belongs to the calling issuer
                var campaign = await _campaignService.GetRawByIdAsync(id);
                if (campaign is null)
                    return NotFound(new { Error = "Campaign not found." });

                if (campaign.OwnerUserId != userId)
                    return Forbid();

                var allocations = await _shareAllocationRepository.GetByCampaignIdAsync(id);

                var response = allocations.Select(a => new CampaignInvestorResponse
                {
                    AllocationId = a.AllocationId,
                    UserId = a.UserId,
                    FullName = a.User?.FullName ?? "Unknown",
                    Email = a.User?.Email ?? "",
                    SharesAllocated = a.SharesAllocated,
                    AmountEffective = a.AmountEffective,
                    SharePrice = a.SharePrice,
                    AllocatedAt = a.AllocatedAt
                });

                return Ok(response);
            }
            catch (UnauthorizedAccessException) { return Forbid(); }
            catch { return StatusCode(500, new { Error = "Failed to fetch investors." }); }
        }
    }
}