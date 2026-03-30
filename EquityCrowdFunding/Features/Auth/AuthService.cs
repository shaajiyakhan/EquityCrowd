using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Dtos;
using EquityCrowdFunding.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace EquityCrowdFunding.Features.Auth
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IIssuerRepository _issuerRepository;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;

        public AuthService(
            IUserRepository userRepository,
            IIssuerRepository issuerRepository,
            IPasswordHasher<User> passwordHasher,
            IConfiguration configuration)
        {
            _userRepository = userRepository;
            _issuerRepository = issuerRepository;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
        {
            var existingUser = await _userRepository.GetByEmailAsync(request.Email);
            if (existingUser != null)
                throw new InvalidOperationException("Email already in use.");

            var normalizedRole = request.Role.ToUpperInvariant();
            if (!new[] { "INVESTOR", "ISSUER", "ADMIN" }.Contains(normalizedRole))
                throw new ArgumentException("Invalid role. Must be INVESTOR, ISSUER, or ADMIN.");

            // ISSUER must provide company details
            if (normalizedRole == "ISSUER")
            {
                if (string.IsNullOrWhiteSpace(request.CompanyName))
                    throw new ArgumentException("Company name is required for ISSUER registration.");
                if (string.IsNullOrWhiteSpace(request.ContactPhone))
                    throw new ArgumentException("Contact phone is required for ISSUER registration.");
                if (string.IsNullOrWhiteSpace(request.Country))
                    throw new ArgumentException("Country is required for ISSUER registration.");
            }

            var user = new User
            {
                UserId = Guid.NewGuid(),
                Email = request.Email,
                FullName = request.FullName,
                Role = normalizedRole,
                Status = "ACTIVE",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            var createdUser = await _userRepository.CreateAsync(user);

            if (normalizedRole == "ISSUER")
            {
                var profile = new IssuerProfile
                {
                    UserId = createdUser.UserId,
                    FullName = request.FullName,
                    Email = request.Email,
                    CompanyName = request.CompanyName!,
                    ContactPhone = request.ContactPhone,
                    Country = request.Country,
                    KycStatus = "PENDING"
                };
                await _issuerRepository.CreateProfileAsync(profile);
            }

            return new RegisterResponse
            {
                UserId = createdUser.UserId,
                Email = createdUser.Email
            };
        }

        public async Task<LoginResponse> LoginAsync(LoginRequest request)
        {
            var user = await _userRepository.GetByEmailAsync(request.Email);
            if (user == null)
                throw new UnauthorizedAccessException("Invalid email or password.");

            var result = _passwordHasher.VerifyHashedPassword(
                user, user.PasswordHash, request.Password);

            if (result == PasswordVerificationResult.Failed)
                throw new UnauthorizedAccessException("Invalid email or password.");

            var token = GenerateJwtToken(user);

            return new LoginResponse
            {
                Token = token,
                UserId = user.UserId,
                Email = user.Email,
                Role = user.Role
            };
        }

        private string GenerateJwtToken(User user)
        {
            var jwtSettings = _configuration.GetSection("Jwt").Get<JwtSettings>();
            if (jwtSettings == null)
                throw new InvalidOperationException("JWT settings not found.");

            if (string.IsNullOrWhiteSpace(jwtSettings.Key))
                throw new InvalidOperationException("JWT Key is missing.");

            if (string.IsNullOrWhiteSpace(jwtSettings.Issuer))
                throw new InvalidOperationException("JWT Issuer is missing.");

            if (string.IsNullOrWhiteSpace(jwtSettings.Audience))
                throw new InvalidOperationException("JWT Audience is missing.");

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings.Key));

            var credentials = new SigningCredentials(
                securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Name,           user.Email),
                new Claim(ClaimTypes.Email,          user.Email),
                new Claim(ClaimTypes.Role,           user.Role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings.Issuer,
                audience: jwtSettings.Audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(jwtSettings.ExpiryMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}