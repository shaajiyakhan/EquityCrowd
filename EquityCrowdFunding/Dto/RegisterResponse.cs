namespace EquityCrowdFunding.Dtos
{
    public class RegisterResponse
    {
        public Guid UserId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Message { get; set; } = "User registered successfully";
    }
}