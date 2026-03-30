using System.ComponentModel.DataAnnotations;

namespace EquityCrowdFunding.Dtos
{
    public class RegisterRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [StringLength(100, MinimumLength = 8,
            ErrorMessage = "Password must be at least 8 characters.")]
        public string Password { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = "INVESTOR";

        // Only required when Role = ISSUER
        public string? CompanyName { get; set; }
        public string? ContactPhone { get; set; }
        public string? Country { get; set; }
    }
}