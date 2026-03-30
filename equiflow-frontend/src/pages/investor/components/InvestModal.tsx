import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  createCheckout,
  verifyPayment,
  fetchMyAllocations,
  fetchMyPayments,
  type PublicCampaign,
} from "../../../features/investor/investorSlice";

interface Props {
  campaign: PublicCampaign;
  onClose: () => void;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}
interface RazorpayOptions {
  key: string; amount: number; currency: string; order_id: string;
  name: string; description: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
}
interface RazorpayInstance { open(): void; }
interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

type Step = "input" | "processing" | "success" | "failed";

export default function InvestModal({ campaign, onClose }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { paymentLoading, error } = useSelector((s: RootState) => s.investor);

  const [shares, setShares] = useState<number>(1);
  const [step, setStep]     = useState<Step>("input");
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const totalAmount = shares * campaign.sharePrice;
  const minShares   = Math.ceil(campaign.minInvestment / campaign.sharePrice);
  const maxShares   = campaign.maxInvestment
    ? Math.floor(campaign.maxInvestment / campaign.sharePrice)
    : campaign.totalSharesOffered;

  const handleInvest = async () => {
    setErrMsg(null);
    if (shares < minShares) { setErrMsg(`Minimum ${minShares} shares (₹${campaign.minInvestment})`); return; }
    if (shares > maxShares) { setErrMsg(`Maximum ${maxShares} shares`); return; }
    setStep("processing");

    const checkoutResult = await dispatch(
      createCheckout({ campaignId: campaign.campaignId, amount: totalAmount })
    );
    if (createCheckout.rejected.match(checkoutResult)) {
      setErrMsg(checkoutResult.payload as string);
      setStep("input");
      return;
    }

    const checkout = checkoutResult.payload;
    const options: RazorpayOptions = {
      key:         checkout.keyId,
      amount:      checkout.amount * 100,
      currency:    checkout.currency,
      order_id:    checkout.razorpayOrderId,
      name:        "EquiFlow",
      description: `Investing in ${campaign.title}`,
      handler: async (response: RazorpayResponse) => {
        const verifyResult = await dispatch(verifyPayment({
          razorpayOrderId:   response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        }));
        if (verifyPayment.fulfilled.match(verifyResult)) {
          setStep("success");
          dispatch(fetchMyAllocations());
          dispatch(fetchMyPayments());
        } else {
          setErrMsg(verifyResult.payload as string);
          setStep("failed");
        }
      },
      theme: { color: "#0F766E" },
      modal: { ondismiss: () => setStep("input") },
    };
    new window.Razorpay(options).open();
  };

  return (
    <div className="im-overlay" onClick={onClose}>
      <div className="im-card" onClick={(e) => e.stopPropagation()}>

        <div className="im-header">
          <h3 className="im-header-title">Invest in {campaign.title}</h3>
          <button className="im-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* INPUT */}
        {step === "input" && (
          <div className="im-body">
            <div className="im-info-row">
              <span>Share Price</span>
              <strong>₹{campaign.sharePrice.toLocaleString()}</strong>
            </div>
            <div className="im-info-row">
              <span>Min Investment</span>
              <strong>₹{campaign.minInvestment.toLocaleString()} ({minShares} shares)</strong>
            </div>
            {campaign.maxInvestment && (
              <div className="im-info-row">
                <span>Max Investment</span>
                <strong>₹{campaign.maxInvestment.toLocaleString()} ({maxShares} shares)</strong>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label className="im-stepper-label">Number of Shares</label>
              <div className="im-stepper">
                <button
                  className="im-stepper-btn"
                  onClick={() => setShares((s) => Math.max(minShares, s - 1))}
                >−</button>
                <input
                  type="number"
                  value={shares}
                  min={minShares}
                  max={maxShares}
                  onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 1))}
                  className="im-stepper-input"
                />
                <button
                  className="im-stepper-btn"
                  onClick={() => setShares((s) => Math.min(maxShares, s + 1))}
                >+</button>
              </div>
            </div>

            <div className="im-total-box">
              <span className="im-total-label">Total Amount</span>
              <strong className="im-total-value">₹{totalAmount.toLocaleString()}</strong>
            </div>

            {errMsg && <div className="im-error">⚠️ {errMsg}</div>}

            <button
              className="im-pay-btn"
              onClick={handleInvest}
              disabled={paymentLoading}
            >
              {paymentLoading ? "Processing..." : `💰 Pay ₹${totalAmount.toLocaleString()}`}
            </button>
          </div>
        )}

        {/* PROCESSING */}
        {step === "processing" && (
          <div className="im-centered">
            <div className="im-spinner" />
            <p className="im-spinner-text">Opening payment gateway…</p>
          </div>
        )}

        {/* SUCCESS */}
        {step === "success" && (
          <div className="im-centered">
            <div className="im-success-icon">✅</div>
            <h4 className="im-result-title">Payment Successful!</h4>
            <p className="im-result-text">
              You purchased <strong>{shares} shares</strong> in{" "}
              <strong>{campaign.title}</strong> for{" "}
              <strong>₹{totalAmount.toLocaleString()}</strong>.
            </p>
            <button className="im-close-success-btn" onClick={onClose}>Close</button>
          </div>
        )}

        {/* FAILED */}
        {step === "failed" && (
          <div className="im-centered">
            <div className="im-success-icon">❌</div>
            <h4 className="im-result-title">Payment Failed</h4>
            <p className="im-result-text">{errMsg || error || "Something went wrong."}</p>
            <button className="im-retry-btn" onClick={() => setStep("input")}>Try Again</button>
          </div>
        )}

      </div>
    </div>
  );
}