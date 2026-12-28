import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MessageSquare, Smartphone } from "lucide-react";
import { clientPortalService } from "../../services/clientPortalService";
import { useClientAuthStore } from "../../store/clientAuthStore";
import "../../styles/client-portal.css";

function ClientLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useClientAuthStore((s) => s.isAuthenticated);
  const expiredMsg = useClientAuthStore((s) => s.sessionExpiredMessage);
  const clearExpiredMessage = useClientAuthStore((s) => s.clearExpiredMessage);

  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState("SMS");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  const inFlightRef = useRef(false);
  const redirectTo = location.state?.from || "/client/dashboard";

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isAuthenticated()) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    if (inFlightRef.current || loading || phone.trim().length < 7) return;
    inFlightRef.current = true;
    setLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);
    clearExpiredMessage();

    try {
      const res = await clientPortalService.requestOtp(phone.trim(), channel);
      setOtpSent(true);
      setInfoMessage(res?.message || `OTP requested via ${channel}.`);
      setCooldown(res?.resendCooldownSeconds ?? 60);
    } catch (err) {
      setErrorMessage(
        err?.message || "OTP service is currently unavailable. Please contact the workshop."
      );
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || loading || otp.trim().length !== 6) return;
    inFlightRef.current = true;
    setLoading(true);
    setErrorMessage(null);

    try {
      await clientPortalService.verifyOtp(phone.trim(), otp.trim());
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  };

  const handleResetPhone = () => {
    setOtpSent(false);
    setOtp("");
    setErrorMessage(null);
    setInfoMessage(null);
    setCooldown(0);
  };

  return (
    <main className="fw-portal-page">
      <div className="fw-portal-container fw-portal-auth-wrap">
        <section className="fw-portal-card fw-portal-auth-card" aria-labelledby="client-login-heading">
          <span className="fw-portal-eyebrow">CLIENT PORTAL</span>
          <h1 id="client-login-heading" className="fw-portal-title" style={{ fontSize: "30px" }}>
            Rider Sign In
          </h1>
          <p className="fw-portal-subtitle" style={{ marginBottom: "22px" }}>
            Sign in with your registered workshop phone number to view bicycles, service status,
            invoices, and appointments.
          </p>

          {(errorMessage || expiredMsg) && (
            <div className="fw-portal-alert fw-portal-alert--error" role="alert">
              {errorMessage || expiredMsg}
            </div>
          )}

          {infoMessage && (
            <div className="fw-portal-alert fw-portal-alert--info" role="status">
              {infoMessage}
            </div>
          )}

          <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} noValidate>
            <div className="fw-portal-field">
              <label htmlFor="fw-client-phone">Registered Phone Number *</label>
              <input
                id="fw-client-phone"
                className="fw-portal-input"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={otpSent || loading}
                placeholder="+91 98765 43210"
                required
              />
            </div>

            <fieldset className="fw-portal-field" style={{ border: "none", padding: 0, margin: "0 0 18px" }}>
              <legend>OTP Delivery Channel *</legend>
              <div className="fw-portal-channel-grid">
                <button
                  type="button"
                  className={`fw-portal-channel-btn${channel === "SMS" ? " is-active" : ""}`}
                  aria-pressed={channel === "SMS"}
                  title="SMS provider may be unavailable until configured"
                  disabled={loading}
                  onClick={() => setChannel("SMS")}
                >
                  <Smartphone size={15} /> SMS
                </button>
                <button
                  type="button"
                  className={`fw-portal-channel-btn${channel === "WhatsApp" ? " is-active" : ""}`}
                  aria-pressed={channel === "WhatsApp"}
                  disabled={loading}
                  onClick={() => setChannel("WhatsApp")}
                >
                  <MessageSquare size={15} /> WhatsApp
                </button>
              </div>
            </fieldset>

            {!otpSent ? (
              <button
                type="submit"
                className="fw-portal-btn fw-portal-btn--primary fw-portal-btn--full"
                disabled={loading || phone.trim().length < 7}
              >
                {loading ? "Requesting OTP..." : "Send OTP"}
              </button>
            ) : (
              <>
                <div className="fw-portal-field">
                  <label htmlFor="fw-client-otp">6-Digit OTP *</label>
                  <input
                    id="fw-client-otp"
                    className="fw-portal-input fw-portal-mono"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    disabled={loading}
                    placeholder="Enter 6-digit OTP"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="fw-portal-btn fw-portal-btn--primary fw-portal-btn--full"
                  disabled={loading || otp.trim().length !== 6}
                >
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </button>

                <div className="fw-appt-helper-row">
                  <button type="button" className="fw-portal-link-btn" onClick={handleResetPhone}>
                    Change phone
                  </button>
                  <button
                    type="button"
                    className="fw-portal-link-btn"
                    disabled={cooldown > 0 || loading}
                    onClick={handleRequestOtp}
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                  </button>
                </div>
              </>
            )}
          </form>

          <div
            style={{
              marginTop: "24px",
              paddingTop: "16px",
              borderTop: "1px solid var(--color-border, #2b2b2b)",
              textAlign: "center",
              fontSize: "12px",
              color: "var(--color-muted, #9b9b9b)",
            }}
          >
            Want to book a workshop slot as a guest?{" "}
            <Link to="/appointment" className="fw-portal-link-btn">
              Book Appointment
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ClientLogin;
