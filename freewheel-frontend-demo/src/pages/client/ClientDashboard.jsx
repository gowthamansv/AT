import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarPlus, Download, LogOut, RefreshCw } from "lucide-react";
import { clientPortalService } from "../../services/clientPortalService";
import { useClientAuthStore } from "../../store/clientAuthStore";
import "../../styles/client-portal.css";

const TABS = [
  { id: "services", label: "Services & Status", route: "/client/services" },
  { id: "bicycles", label: "Bicycles", route: "/client/bicycles" },
  { id: "history", label: "Service History", route: "/client/services" },
  { id: "invoices", label: "Invoices", route: "/client/invoices" },
  { id: "payments", label: "Payments", route: "/client/invoices" },
  { id: "appointments", label: "Appointments", route: "/client/appointments" },
  { id: "notifications", label: "Notifications & Reminders", route: "/client/dashboard" },
  { id: "profile", label: "Profile", route: "/client/dashboard" },
];

const formatDate = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString("en-IN", { dateStyle: "medium" });
};

const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const formatCurrency = (val) => {
  const num = Number(val ?? 0);
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

function ClientDashboard({ initialTab = "services" }) {
  const navigate = useNavigate();
  const customerName = useClientAuthStore((s) => s.customerName);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [dashboard, setDashboard] = useState(null);
  const [services, setServices] = useState([]);
  const [bicycles, setBicycles] = useState([]);
  const [history, setHistory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [serviceCenters, setServiceCenters] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  // Appointment request modal
  const [apptOpen, setApptOpen] = useState(false);
  const [apptCycleId, setApptCycleId] = useState("");
  const [apptCenterId, setApptCenterId] = useState("");
  const [apptDate, setApptDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [apptTime, setApptTime] = useState("10:00");
  const [apptDetails, setApptDetails] = useState("");
  const [apptNotes, setApptNotes] = useState("");
  const [apptSubmitting, setApptSubmitting] = useState(false);
  const [apptError, setApptError] = useState(null);

  // Feedback modal
  const [fbOpen, setFbOpen] = useState(false);
  const [fbTicketId, setFbTicketId] = useState("");
  const [fbRating, setFbRating] = useState(5);
  const [fbComments, setFbComments] = useState("");
  const [fbSubmitting, setFbSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadTabData = useCallback(async (tab, force = false) => {
    setLoading(true);
    setError(null);
    try {
      if (tab === "services") {
        const res = await clientPortalService.getServices({ force });
        setServices(res?.items || []);
      } else if (tab === "bicycles") {
        const res = await clientPortalService.getBicycles({ force });
        setBicycles(res?.items || []);
      } else if (tab === "history") {
        const res = await clientPortalService.getServiceHistory({ force });
        setHistory(res?.items || []);
      } else if (tab === "invoices") {
        const res = await clientPortalService.getInvoices({ force });
        setInvoices(res?.items || []);
      } else if (tab === "payments") {
        const res = await clientPortalService.getPayments({ force });
        setPayments(res?.payments || []);
        setAdvances(res?.advances || []);
      } else if (tab === "appointments") {
        const res = await clientPortalService.getAppointments({ force });
        setAppointments(res?.items || []);
        setServiceCenters(res?.serviceCenters || []);
      } else if (tab === "notifications") {
        const res = await clientPortalService.getNotifications({ force });
        setNotifications(res?.notifications || []);
        setReminders(res?.reminders || []);
      } else if (tab === "profile") {
        const res = await clientPortalService.getProfile({ force });
        setProfile(res || null);
      }
    } catch (err) {
      if (err?.status === 401) {
        navigate("/client/login", { replace: true });
        return;
      }
      setError(err?.message || "Unable to load data. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [dash, bikes] = await Promise.all([
          clientPortalService.getDashboard(),
          clientPortalService.getBicycles(),
        ]);
        if (!active) return;
        setDashboard(dash || null);
        setBicycles(bikes?.items || []);
      } catch (err) {
        if (err?.status === 401 && active) {
          navigate("/client/login", { replace: true });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab, loadTabData]);

  const handleOpenAppt = async () => {
    setApptError(null);
    setApptOpen(true);
    let centers = serviceCenters;
    if (centers.length === 0) {
      try {
        const res = await clientPortalService.getAppointments();
        centers = res?.serviceCenters || [];
        setServiceCenters(centers);
        setAppointments(res?.items || []);
      } catch {
        // leave empty, user will see message
      }
    }
    setApptCenterId((prev) => prev || centers[0]?.id || "");
    setApptCycleId((prev) => prev || bicycles[0]?.id || "");
  };

  const handleSubmitAppointment = async (e) => {
    e.preventDefault();
    if (apptSubmitting || !apptCycleId || !apptDetails.trim()) return;
    setApptSubmitting(true);
    setApptError(null);
    try {
      await clientPortalService.createAppointment({
        serviceCenterId: apptCenterId || undefined,
        cycleId: apptCycleId,
        appointmentDate: apptDate,
        appointmentTime: apptTime.length === 5 ? `${apptTime}:00` : apptTime,
        serviceDetails: apptDetails.trim(),
        notes: apptNotes.trim() || null,
        idempotencyKey: `react-portal-appt-${Date.now()}`,
      });
      setApptOpen(false);
      setApptDetails("");
      setApptNotes("");
      setNotice("Appointment request submitted.");
      const dash = await clientPortalService.getDashboard({ force: true });
      setDashboard(dash || null);
      setActiveTab("appointments");
      await loadTabData("appointments", true);
    } catch (err) {
      setApptError(err?.message || "Could not submit appointment request.");
    } finally {
      setApptSubmitting(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (fbSubmitting || fbRating < 1) return;
    setFbSubmitting(true);
    setError(null);
    try {
      await clientPortalService.submitFeedback({
        ticketId: fbTicketId,
        overallRating: Number(fbRating),
        comments: fbComments.trim() || null,
      });
      setFbOpen(false);
      setNotice("Thank you for your feedback.");
      await loadTabData("history", true);
    } catch (err) {
      setError(err?.message || "Could not submit feedback.");
    } finally {
      setFbSubmitting(false);
    }
  };

  const handleDownloadInvoice = async (inv) => {
    setError(null);
    try {
      const blob = await clientPortalService.downloadInvoicePdf(inv.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${inv.invoiceNumber || inv.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || "Unable to download invoice PDF.");
    }
  };

  const handleLogout = async () => {
    await clientPortalService.logout();
    navigate("/client/login", { replace: true });
  };

  const counts = dashboard?.counts || {};

  return (
    <main className="fw-portal-page">
      <div className="fw-portal-container">
        <header className="fw-portal-header">
          <div>
            <span className="fw-portal-eyebrow">CLIENT PORTAL</span>
            <h1 className="fw-portal-title">Welcome, {customerName || "Rider"}</h1>
            <p className="fw-portal-subtitle">
              Your registered bicycles, active service jobs, invoices, payments, appointments, and reminders.
            </p>
          </div>
          <div className="fw-portal-actions">
            <button type="button" className="fw-portal-btn fw-portal-btn--primary" onClick={handleOpenAppt}>
              <CalendarPlus size={15} /> Book Appointment
            </button>
            <button type="button" className="fw-portal-btn fw-portal-btn--secondary" onClick={handleLogout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </header>

        <section className="fw-portal-stats" aria-label="Account summary">
          <div className="fw-portal-stat">
            <div className="fw-portal-stat-label">My Bicycles</div>
            <div className="fw-portal-stat-value">{counts.bicycleCount ?? 0}</div>
          </div>
          <div className="fw-portal-stat">
            <div className="fw-portal-stat-label">Active Services</div>
            <div className="fw-portal-stat-value">{counts.activeServiceCount ?? 0}</div>
          </div>
          <div className="fw-portal-stat">
            <div className="fw-portal-stat-label">Completed Services</div>
            <div className="fw-portal-stat-value">{counts.completedServiceCount ?? 0}</div>
          </div>
          <div className="fw-portal-stat">
            <div className="fw-portal-stat-label">Pending Invoices</div>
            <div className="fw-portal-stat-value">{counts.pendingInvoiceCount ?? 0}</div>
          </div>
        </section>

        {notice && (
          <div className="fw-portal-alert fw-portal-alert--info" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div className="fw-portal-alert fw-portal-alert--error" role="alert">
            {error}{" "}
            <button type="button" className="fw-portal-link-btn" onClick={() => loadTabData(activeTab, true)}>
              Retry
            </button>
          </div>
        )}

        <section className="fw-portal-card">
          <div className="fw-portal-tabs" role="tablist" aria-label="Client portal sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className={`fw-portal-tab${activeTab === t.id ? " is-active" : ""}`}
                onClick={() => {
                  setNotice(null);
                  setActiveTab(t.id);
                }}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              className="fw-portal-tab"
              aria-label="Refresh current tab"
              onClick={() => loadTabData(activeTab, true)}
            >
              <RefreshCw size={12} />
            </button>
          </div>

          {loading ? (
            <div className="fw-portal-empty">Loading...</div>
          ) : activeTab === "services" ? (
            <div className="fw-portal-table-wrap">
              <table className="fw-portal-table">
                <thead>
                  <tr><th>Ticket #</th><th>Bicycle</th><th>Service Centre</th><th>Status</th><th>Created</th></tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr><td colSpan={5} className="fw-portal-empty">No service tickets found.</td></tr>
                  ) : services.map((s) => (
                    <tr key={s.id || s.ticketNumber}>
                      <td className="fw-portal-mono">{s.ticketNumber || "—"}</td>
                      <td>{s.brand} {s.model}</td>
                      <td>{s.serviceCenterName || "—"}</td>
                      <td><span className="fw-portal-badge fw-portal-badge--accent">{s.status}</span></td>
                      <td>{formatDate(s.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "bicycles" ? (
            <div className="fw-portal-table-wrap">
              <table className="fw-portal-table">
                <thead>
                  <tr><th>Brand</th><th>Model</th><th>Serial #</th><th>Next Service Due</th></tr>
                </thead>
                <tbody>
                  {bicycles.length === 0 ? (
                    <tr><td colSpan={4} className="fw-portal-empty">No bicycles registered.</td></tr>
                  ) : bicycles.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.brand}</strong></td>
                      <td>{b.model}</td>
                      <td className="fw-portal-mono">{b.serialNumber || "—"}</td>
                      <td>{b.nextServiceDueDate ? formatDate(b.nextServiceDueDate) : "Not scheduled"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "history" ? (
            <div className="fw-portal-table-wrap">
              <table className="fw-portal-table">
                <thead>
                  <tr><th>Ticket #</th><th>Bicycle</th><th>Work Performed</th><th>Amount</th><th>Completed</th><th>Feedback</th></tr>
                </thead>
                <tbody>
                  {history.length === 0 ? (
                    <tr><td colSpan={6} className="fw-portal-empty">No completed services yet.</td></tr>
                  ) : history.map((h) => (
                    <tr key={h.ticketId || h.ticketNumber}>
                      <td className="fw-portal-mono">{h.ticketNumber}</td>
                      <td>{h.cycleBrand} {h.cycleModel}</td>
                      <td>{h.workPerformed || "—"}</td>
                      <td className="fw-portal-mono">{formatCurrency(h.finalAmount)}</td>
                      <td>{formatDate(h.completedAt)}</td>
                      <td>
                        {h.hasFeedback ? (
                          <span className="fw-portal-badge fw-portal-badge--accent">{h.overallRating} / 5</span>
                        ) : (
                          <button
                            type="button"
                            className="fw-portal-btn fw-portal-btn--secondary fw-portal-btn--sm"
                            onClick={() => {
                              setFbTicketId(h.ticketId);
                              setFbRating(5);
                              setFbComments("");
                              setFbOpen(true);
                            }}
                          >
                            Rate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "invoices" ? (
            <div className="fw-portal-table-wrap">
              <table className="fw-portal-table">
                <thead>
                  <tr><th>Invoice #</th><th>Centre</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th><th>PDF</th></tr>
                </thead>
                <tbody>
                  {invoices.length === 0 ? (
                    <tr><td colSpan={7} className="fw-portal-empty">No issued invoices.</td></tr>
                  ) : invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="fw-portal-mono">{inv.invoiceNumber}</td>
                      <td>{inv.serviceCenterName || "—"}</td>
                      <td className="fw-portal-mono">{formatCurrency(inv.grandTotal)}</td>
                      <td className="fw-portal-mono">{formatCurrency(inv.paidAmount)}</td>
                      <td className="fw-portal-mono">{formatCurrency(inv.dueAmount)}</td>
                      <td><span className={`fw-portal-badge${inv.invoiceStatus === "Paid" ? " fw-portal-badge--accent" : ""}`}>{inv.invoiceStatus}</span></td>
                      <td>
                        <button
                          type="button"
                          className="fw-portal-btn fw-portal-btn--secondary fw-portal-btn--sm"
                          onClick={() => handleDownloadInvoice(inv)}
                        >
                          <Download size={13} /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "payments" ? (
            <>
              <div className="fw-portal-table-wrap">
                <table className="fw-portal-table">
                  <thead>
                    <tr><th>Invoice #</th><th>Method</th><th>Amount</th><th>Status</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr><td colSpan={5} className="fw-portal-empty">No payments recorded.</td></tr>
                    ) : payments.map((p) => (
                      <tr key={p.id || `${p.invoiceNumber}-${p.paidAt}`}>
                        <td className="fw-portal-mono">{p.invoiceNumber}</td>
                        <td>{p.paymentMethod}</td>
                        <td className="fw-portal-mono">{formatCurrency(p.amount)}</td>
                        <td><span className="fw-portal-badge fw-portal-badge--accent">{p.paymentStatus}</span></td>
                        <td>{formatDateTime(p.paidAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {advances.length > 0 && (
                <div style={{ marginTop: "24px" }}>
                  <h3 style={{ fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-muted)" }}>
                    Advance Payments
                  </h3>
                  <div className="fw-portal-table-wrap">
                    <table className="fw-portal-table">
                      <thead><tr><th>Ticket #</th><th>Method</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                      <tbody>
                        {advances.map((a) => (
                          <tr key={a.id}>
                            <td className="fw-portal-mono">{a.ticketNumber || "—"}</td>
                            <td>{a.paymentMethod}</td>
                            <td className="fw-portal-mono">{formatCurrency(a.amount)}</td>
                            <td><span className="fw-portal-badge">{a.status}</span></td>
                            <td>{formatDateTime(a.receivedAt || a.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : activeTab === "appointments" ? (
            <div className="fw-portal-table-wrap">
              <table className="fw-portal-table">
                <thead>
                  <tr><th>Appt #</th><th>Date</th><th>Time</th><th>Centre</th><th>Bicycle</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr><td colSpan={6} className="fw-portal-empty">No appointments yet.</td></tr>
                  ) : appointments.map((a) => (
                    <tr key={a.id || a.appointmentNumber}>
                      <td className="fw-portal-mono">{a.appointmentNumber}</td>
                      <td>{formatDate(a.appointmentDate)}</td>
                      <td>{a.appointmentTime || "—"}</td>
                      <td>{a.serviceCenterName || "—"}</td>
                      <td>{a.brand} {a.model}</td>
                      <td><span className="fw-portal-badge fw-portal-badge--accent">{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === "notifications" ? (
            <>
              {reminders.length > 0 && (
                <div style={{ marginBottom: "24px" }}>
                  <h3 style={{ fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent)" }}>
                    Upcoming Service Reminders
                  </h3>
                  <div className="fw-portal-table-wrap">
                    <table className="fw-portal-table">
                      <thead><tr><th>Bicycle</th><th>Next Service Due</th></tr></thead>
                      <tbody>
                        {reminders.map((r, i) => (
                          <tr key={r.cycleId || i}>
                            <td>{r.brand} {r.model}</td>
                            <td>{formatDate(r.nextServiceDueDate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              <div className="fw-portal-table-wrap">
                <table className="fw-portal-table">
                  <thead>
                    <tr><th>Channel</th><th>Type</th><th>Subject</th><th>Status</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {notifications.length === 0 ? (
                      <tr><td colSpan={5} className="fw-portal-empty">No notifications.</td></tr>
                    ) : notifications.map((n) => (
                      <tr key={n.id || `${n.createdAt}-${n.subject}`}>
                        <td>{n.channel}</td>
                        <td>{n.notificationType}</td>
                        <td>{n.subject || "—"}</td>
                        <td><span className="fw-portal-badge">{n.status}</span></td>
                        <td>{formatDateTime(n.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : activeTab === "profile" ? (
            profile ? (
              <div className="fw-portal-profile-grid">
                <div><div className="fw-portal-stat-label">Name</div><div style={{ marginTop: "4px", fontWeight: 600 }}>{profile.name}</div></div>
                <div><div className="fw-portal-stat-label">Phone (Read-Only)</div><div className="fw-portal-mono" style={{ marginTop: "4px" }}>{profile.phoneNumber}</div></div>
                <div><div className="fw-portal-stat-label">Email</div><div style={{ marginTop: "4px" }}>{profile.email || "—"}</div></div>
                <div><div className="fw-portal-stat-label">Address</div><div style={{ marginTop: "4px" }}>{profile.address || "—"}</div></div>
              </div>
            ) : (
              <div className="fw-portal-empty">Profile details unavailable.</div>
            )
          ) : null}
        </section>

        {apptOpen && (
          <div className="fw-portal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="fw-appt-modal-title">
            <form className="fw-portal-modal" onSubmit={handleSubmitAppointment}>
              <h2 id="fw-appt-modal-title">Request Appointment</h2>
              {apptError && <div className="fw-portal-alert fw-portal-alert--error">{apptError}</div>}
              <div className="fw-portal-field">
                <label htmlFor="modal-cycle">Bicycle *</label>
                <select id="modal-cycle" className="fw-portal-select" value={apptCycleId} onChange={(e) => setApptCycleId(e.target.value)} required>
                  <option value="">Select bicycle</option>
                  {bicycles.map((b) => (
                    <option key={b.id} value={b.id}>{b.brand} {b.model}</option>
                  ))}
                </select>
              </div>
              <div className="fw-portal-field">
                <label htmlFor="modal-center">Service Centre *</label>
                <select id="modal-center" className="fw-portal-select" value={apptCenterId} onChange={(e) => setApptCenterId(e.target.value)}>
                  {serviceCenters.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </select>
              </div>
              <div className="fw-appt-row-2">
                <div className="fw-portal-field">
                  <label htmlFor="modal-date">Date *</label>
                  <input id="modal-date" type="date" className="fw-portal-input" value={apptDate} onChange={(e) => setApptDate(e.target.value)} required />
                </div>
                <div className="fw-portal-field">
                  <label htmlFor="modal-time">Time (IST) *</label>
                  <input id="modal-time" type="time" className="fw-portal-input" value={apptTime} onChange={(e) => setApptTime(e.target.value)} required />
                </div>
              </div>
              <div className="fw-portal-field">
                <label htmlFor="modal-details">Service Details *</label>
                <input id="modal-details" type="text" className="fw-portal-input" value={apptDetails} onChange={(e) => setApptDetails(e.target.value)} placeholder="e.g. Brake bleed & chain lube" required />
              </div>
              <div className="fw-portal-field">
                <label htmlFor="modal-notes">Notes (Optional)</label>
                <textarea id="modal-notes" className="fw-portal-textarea" value={apptNotes} onChange={(e) => setApptNotes(e.target.value)} placeholder="Additional instructions" />
              </div>
              <div className="fw-portal-modal-footer">
                <button type="button" className="fw-portal-btn fw-portal-btn--secondary" onClick={() => setApptOpen(false)}>Cancel</button>
                <button type="submit" className="fw-portal-btn fw-portal-btn--primary" disabled={apptSubmitting || !apptCycleId || !apptDetails.trim()}>
                  {apptSubmitting ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        )}

        {fbOpen && (
          <div className="fw-portal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="fw-fb-modal-title">
            <form className="fw-portal-modal" onSubmit={handleSubmitFeedback}>
              <h2 id="fw-fb-modal-title">Rate Completed Service</h2>
              <div className="fw-portal-field">
                <label htmlFor="modal-rating">Overall Rating (1–5) *</label>
                <select id="modal-rating" className="fw-portal-select" value={fbRating} onChange={(e) => setFbRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </div>
              <div className="fw-portal-field">
                <label htmlFor="modal-comments">Comments</label>
                <textarea id="modal-comments" className="fw-portal-textarea" value={fbComments} onChange={(e) => setFbComments(e.target.value)} placeholder="Optional feedback" />
              </div>
              <div className="fw-portal-modal-footer">
                <button type="button" className="fw-portal-btn fw-portal-btn--secondary" onClick={() => setFbOpen(false)}>Cancel</button>
                <button type="submit" className="fw-portal-btn fw-portal-btn--primary" disabled={fbSubmitting}>
                  {fbSubmitting ? "Saving..." : "Submit Feedback"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}

export default ClientDashboard;
