using Dapper;
using EquityCrowdFunding.Data.Connection;
using EquityCrowdFunding.Data.Interfaces;
using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public UserRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        private const string SelectColumns = @"
            user_id       AS UserId,
            email         AS Email,
            full_name     AS FullName,
            password_hash AS PasswordHash,
            role          AS Role,
            status        AS Status,
            created_at    AS CreatedAt,
            updated_at    AS UpdatedAt";

        public async Task<User?> GetByEmailAsync(string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = $@"
                SELECT {SelectColumns}
                FROM auth.[User]
                WHERE email = @Email";

            return await connection.QuerySingleOrDefaultAsync<User>(
                sql, new { Email = email });
        }

        public async Task<User?> GetByIdAsync(Guid userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = $@"
                SELECT {SelectColumns}
                FROM auth.[User]
                WHERE user_id = @UserId";

            return await connection.QuerySingleOrDefaultAsync<User>(
                sql, new { UserId = userId });
        }

        public async Task<User> CreateAsync(User user)
        {
            user.UserId = Guid.NewGuid();

            using var connection = _connectionFactory.CreateConnection();

            const string sql = @"
                INSERT INTO auth.[User]
                    (user_id, email, full_name, password_hash, role, status, created_at, updated_at)
                OUTPUT
                    INSERTED.user_id       AS UserId,
                    INSERTED.email         AS Email,
                    INSERTED.full_name     AS FullName,
                    INSERTED.password_hash AS PasswordHash,
                    INSERTED.role          AS Role,
                    INSERTED.status        AS Status,
                    INSERTED.created_at    AS CreatedAt,
                    INSERTED.updated_at    AS UpdatedAt
                VALUES
                    (@UserId, @Email, @FullName, @PasswordHash, @Role, @Status, @CreatedAt, @UpdatedAt)";

            return await connection.QuerySingleAsync<User>(sql, user);
        }

        public async Task<IEnumerable<User>> GetAllAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = $@"
                SELECT {SelectColumns}
                FROM auth.[User]
                ORDER BY created_at DESC";

            return await connection.QueryAsync<User>(sql);
        }
    }
}