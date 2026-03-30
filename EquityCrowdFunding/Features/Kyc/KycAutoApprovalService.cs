using EquityCrowdFunding.Data.Interfaces;

namespace EquityCrowdFunding.Features.Kyc
{
    public class KycAutoApprovalService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<KycAutoApprovalService> _logger;

        // In-memory queue: userId → time when KYC was submitted
        private static readonly Dictionary<Guid, DateTime> _pendingApprovals = new();
        private static readonly object _lock = new();

        public KycAutoApprovalService(
            IServiceScopeFactory scopeFactory,
            ILogger<KycAutoApprovalService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        // Called from KycController to enqueue auto-approval
        public static void Enqueue(Guid userId)
        {
            lock (_lock)
            {
                _pendingApprovals[userId] = DateTime.UtcNow;
            }
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await Task.Delay(5000, stoppingToken); // check every 5 seconds

                List<Guid> toApprove = new();

                lock (_lock)
                {
                    var now = DateTime.UtcNow;
                    foreach (var kvp in _pendingApprovals)
                    {
                        if ((now - kvp.Value).TotalSeconds >= 30)
                            toApprove.Add(kvp.Key);
                    }
                    foreach (var id in toApprove)
                        _pendingApprovals.Remove(id);
                }

                if (toApprove.Count == 0) continue;

                using var scope = _scopeFactory.CreateScope();
                var issuerRepo = scope.ServiceProvider
                    .GetRequiredService<IIssuerRepository>();

                foreach (var userId in toApprove)
                {
                    await issuerRepo.UpdateKycStatusAsync(userId, "APPROVED");
                    _logger.LogInformation(
                        "KYC auto-approved for user {UserId}", userId);
                }
            }
        }
    }
}