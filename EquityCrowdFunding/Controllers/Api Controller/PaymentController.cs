using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using System;
using System.Security.Claims;
using Microsoft.Extensions.Configuration;
using EquityCrowdFunding.Features.Payment;
using EquityCrowdFunding.Dto.Payment;
using Microsoft.AspNetCore.Authorization;

namespace EquityCrowdFunding.Controllers.ApiController
{
    [ApiController]
    [Route("api/payment")]
    public class PaymentController : ControllerBase
    {
        private readonly PaymentService _paymentService;

        public PaymentController(PaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        // ── 1. Investor initiates checkout ─────────────────────────────────────
        [HttpPost("checkout")]
        [Authorize(Roles = "INVESTOR")]
        public async Task<IActionResult> Checkout([FromBody] CreateCheckoutRequest request)
        {
            try
            {
                var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdStr, out Guid userId))
                    return Unauthorized();

                var response = await _paymentService.CreateCheckoutAsync(userId, request);
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // ── 2. Webhook endpoint for Razorpay (no auth, signature verification) ──
        [HttpPost("webhook")]
  
        public async Task<IActionResult> Webhook([FromBody] VerifyPaymentRequest request)
        {
            try
            {
                bool verified = await _paymentService.VerifyPaymentAsync(request);
                if (verified)
                    return Ok(new { status = "success" });
                else
                    return BadRequest(new { status = "failed", message = "Signature verification failed" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // ── 3. Get payment history for logged-in investor ─────────────────────
        [HttpGet("my-payments")]
        [Authorize(Roles = "INVESTOR")]
        public async Task<IActionResult> GetMyPayments()
        {
            try
            {
                var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdStr, out Guid userId))
                    return Unauthorized();

                var payments = await _paymentService.GetPaymentHistoryAsync(userId);
                return Ok(payments);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // ── 4. Get share allocations for logged-in investor ───────────────────
        [HttpGet("my-allocations")]
        [Authorize(Roles = "INVESTOR")]
        public async Task<IActionResult> GetMyAllocations()
        {
            try
            {
                var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdStr, out Guid userId))
                    return Unauthorized();

                var allocations = await _paymentService.GetAllocationsAsync(userId);
                return Ok(allocations);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}