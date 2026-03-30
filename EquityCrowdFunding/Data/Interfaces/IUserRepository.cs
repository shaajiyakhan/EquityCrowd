using EquityCrowdFunding.Models;
using System.Threading.Tasks;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IUserRepository
    {
        Task<IEnumerable<User>> GetAllAsync();
        Task<User?> GetByEmailAsync(string email);
        Task<User> CreateAsync(User user);
        Task<User?> GetByIdAsync(Guid userId);
        // Add more later: UpdateAsync, GetAllAsync, etc.
    }
}