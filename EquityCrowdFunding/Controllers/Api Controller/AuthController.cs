using EquityCrowdFunding.Dtos;
using EquityCrowdFunding.Features.Auth;
using EquityCrowdFunding.Data.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace EquityCrowdFunding.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _authService;
        private readonly IUserRepository _userRepository;

        public AuthController(AuthService authService, IUserRepository userRepository)
        {
            _authService = authService;
            _userRepository = userRepository;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                var response = await _authService.RegisterAsync(request);
                return Ok(response);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
            catch
            {
                return StatusCode(500, new { Error = "An error occurred during registration." });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var response = await _authService.LoginAsync(request);
                return Ok(response);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { Error = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { Error = ex.Message });
            }
            catch
            {
                return StatusCode(500, new { Error = "An error occurred during login." });
            }
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            try
            {
                var userIdString =
                    User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                    ?? User.FindFirst("nameid")?.Value
                    ?? User.FindFirst("sub")?.Value;

                if (string.IsNullOrWhiteSpace(userIdString))
                    return Unauthorized(new { Error = "User ID claim missing from token." });

                if (!Guid.TryParse(userIdString, out var userId))
                    return BadRequest(new { Error = "Invalid user ID in token." });

                var user = await _userRepository.GetByIdAsync(userId);
                if (user == null)
                    return NotFound(new { Error = "User not found." });

                return Ok(new
                {
                    UserId = user.UserId,
                    Email = user.Email,
                    Role = user.Role,
                    Status = user.Status
                });
            }
            catch
            {
                return StatusCode(500, new { Error = "Failed to fetch user data." });
            }
        }
    }
}