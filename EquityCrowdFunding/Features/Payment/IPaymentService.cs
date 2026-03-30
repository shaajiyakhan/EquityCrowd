using EquityCrowdFunding.Dto.Payment;

namespace EquityCrowdFunding.Data.Interfaces
{
    public interface IPaymentService
    {
        Task<CheckoutResponse> CreateCheckoutAsync(Guid userId, CreateCheckoutRequest request);
        Task<bool> VerifyPaymentAsync(VerifyPaymentRequest request);
        Task<IEnumerable<PaymentHistoryResponse>> GetPaymentHistoryAsync(Guid userId);
        Task<IEnumerable<ShareAllocationResponse>> GetAllocationsAsync(Guid userId);
    }
}