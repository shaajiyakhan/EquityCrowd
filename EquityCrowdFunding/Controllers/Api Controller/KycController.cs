using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Features.Kyc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EquityCrowdFunding.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KycController : ControllerBase
    {
        private readonly IIssuerRepository _issuerRepository;

        // ✅ Removed IKycAutoApprovalService injection
        public KycController(IIssuerRepository issuerRepository)
        {
            _issuerRepository = issuerRepository;
        }

        [Authorize(Roles = "ISSUER")]
        [HttpGet("status")]
        public async Task<IActionResult> GetStatus()
        {
            var userId = GetCurrentUserId();
            var profile = await _issuerRepository.GetByUserIdAsync(userId);

            if (profile is null)
                return NotFound(new { error = "Issuer profile not found." });

            return Ok(new { kycStatus = profile.KycStatus });
        }

        [Authorize(Roles = "ISSUER")]
        [HttpPost("apply")]
        public async Task<IActionResult> Apply([FromBody] KycApplyRequest request)
        {
            var userId = GetCurrentUserId();
            var profile = await _issuerRepository.GetByUserIdAsync(userId);

            if (profile is null)
                return NotFound(new { error = "Issuer profile not found." });

            if (profile.KycStatus == "APPROVED")
                return BadRequest(new { error = "KYC already approved." });

            await _issuerRepository.UpdateCompanyDetailsAsync(
                userId, request.CompanyName, request.ContactPhone, request.Country);

            await _issuerRepository.UpdateKycStatusAsync(userId, "PENDING");

            // ✅ Static call, no injection needed
            KycAutoApprovalService.Enqueue(userId);

            return Ok(new { message = "KYC application submitted. Approval in ~30 seconds." });
        }

        [Authorize(Roles = "ISSUER")]
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var userId = GetCurrentUserId();
            var profile = await _issuerRepository.GetByUserIdAsync(userId);

            if (profile is null)
                return NotFound(new { error = "Issuer profile not found." });

            return Ok(new
            {
                userId = profile.UserId,
                fullName = profile.FullName,
                email = profile.Email,
                companyName = profile.CompanyName,
                contactPhone = profile.ContactPhone,
                country = profile.Country,
                kycStatus = profile.KycStatus
            });
        }

        private Guid GetCurrentUserId()
        {
            var raw = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(raw) || !Guid.TryParse(raw, out var id))
                throw new UnauthorizedAccessException("Invalid or missing user ID.");
            return id;
        }
    }

    public class KycApplyRequest
    {
        public string CompanyName { get; set; } = string.Empty;
        public string? ContactPhone { get; set; }
        public string? Country { get; set; }
        public string PanNumber { get; set; } = string.Empty;
        public string AadhaarNumber { get; set; } = string.Empty;
    }
}