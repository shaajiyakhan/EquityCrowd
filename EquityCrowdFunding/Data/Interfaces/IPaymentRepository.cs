using EquityCrowdFunding.Models;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IPaymentRepository
    {
        // Payment CRUD
        Task<Guid> CreatePaymentAsync(Payment payment);
        Task<Payment?> GetPaymentByIdAsync(Guid paymentId);
        Task<Payment?> GetPaymentByGatewayOrderIdAsync(string gatewayOrderId);
        Task UpdatePaymentStatusAsync(Guid paymentId, string status, string? gatewayTxnId, bool signatureValid, string? failureReason);

        // Investor history
        Task<IEnumerable<Payment>> GetPaymentsByUserIdAsync(Guid userId);

        // Share Allocations
        Task CreateShareAllocationAsync(ShareAllocation allocation);
        Task<IEnumerable<ShareAllocation>> GetAllocationsByUserIdAsync(Guid userId);
        Task<bool> AllocationExistsForPaymentAsync(Guid paymentId);
    }
}