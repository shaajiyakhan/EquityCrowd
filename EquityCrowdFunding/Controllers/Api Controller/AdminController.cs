using EquityCrowdFunding.Features.Admin;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EquityCrowdFunding.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = "ADMIN")]
    public class AdminController : ControllerBase
    {
        private readonly AdminService _adminService;

        public AdminController(AdminService adminService)
        {
            _adminService = adminService;
        }

        // GET /api/admin/campaigns?status=SUBMITTED
        // GET /api/admin/campaigns         ← returns all statuses
        [HttpGet("campaigns")]
        public async Task<IActionResult> GetAllCampaigns([FromQuery] string? status)
        {
            var campaigns = await _adminService.GetAllCampaignsAsync(status);
            return Ok(campaigns);
        }

        // GET /api/admin/issuers
        [HttpGet("issuers")]
        public async Task<IActionResult> GetAllIssuers()
        {
            var issuers = await _adminService.GetAllIssuersAsync();
            return Ok(issuers);
        }

        // GET /api/admin/issuers/{id}
        [HttpGet("issuers/{id:guid}")]
        public async Task<IActionResult> GetIssuerById(Guid id)
        {
            var issuer = await _adminService.GetIssuerByIdAsync(id);
            if (issuer == null)
                return NotFound(new { message = "Issuer not found." });

            return Ok(issuer);
        }

        // GET /api/admin/investors
        [HttpGet("investors")]
        public async Task<IActionResult> GetAllInvestors()
        {
            var investors = await _adminService.GetAllInvestorsAsync();
            return Ok(investors);
        }
    }
}