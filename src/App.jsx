import { useState, useEffect, useCallback, useRef } from "react";
import {
  Heart, Users, FolderOpen, Search, UserCircle, FileText, Pill, Bell, Plus,
  Calendar, Activity, TrendingUp, ShieldCheck, Clock, LogOut, Mic, Square,
  Camera, Upload, X, Trash2, Pencil, Droplet, Stethoscope, Syringe,
  AlertTriangle, CheckCircle2, ChevronRight, Sparkles, Phone, Eye, EyeOff,
  Mail, Lock, ArrowRight, Volume2, Languages, MapPin, Menu, LayoutDashboard,
  ClipboardList, BarChart3, Siren, Settings, Ruler, Weight,
} from "lucide-react";

/* ── MOCK API ─────────────────────────────────────────────────────────── */
let mockWallets = [
  {
    walletId: 1, familyName: "Sharma Family", city: "Hyderabad",
    insuranceProvider: "Star Health", emergencyContact: "9876543210",
    emergencyContacts: [{ name: "Rahul Sharma", phone: "9876543210", address: "" }],
    bloodGroup: "O+", lastCheckupDate: "01-07-2026", nextCheckupDate: "01-08-2026",
    members: [
      { memberId: 101, name: "Rahul Sharma", dob: "1981-03-12", gender: "Male", relation: "Father", bloodGroup: "O+", height: "175", weight: "78", allergies: ["Dust", "Peanuts"], medicines: ["BP Tablet", "Vitamin D"], vaccinations: ["COVID-19", "Tetanus", "Hepatitis B"], medicalReports: ["Blood Test.pdf", "ECG Report.pdf"], prescriptions: ["Cardiologist Prescription.pdf"], hospitalBills: ["Apollo Hospital Bill.pdf"] },
      { memberId: 102, name: "Anita Sharma", dob: "1985-07-22", gender: "Female", relation: "Mother", bloodGroup: "A+", height: "162", weight: "60", allergies: ["None"], medicines: ["Iron Supplement"], vaccinations: ["COVID-19", "Tetanus"], medicalReports: ["Thyroid Panel.pdf"], prescriptions: [], hospitalBills: [] },
    ],
  },
];

let mockIdCounter = 6;
let memberIdCounter = 200;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const mock = {
  addWallet: async (data) => { await delay(500); const w = { ...data, walletId: mockIdCounter++, members: [], insuranceProvider: "", emergencyContact: "", emergencyContacts: [] }; mockWallets.push(w); return w; },
  getById: async (id) => { await delay(350); const w = mockWallets.find((x) => x.walletId === parseInt(id)); if (!w) throw new Error("Wallet not found"); return w; },
  getByName: async (name) => {
    await delay(350);
    const term = name.trim().toLowerCase();
    const results = [];
    mockWallets.forEach((w) => {
      if (w.familyName.toLowerCase().includes(term)) results.push({ wallet: w, member: null });
      (w.members || []).forEach((m) => { if (m.name.toLowerCase().includes(term)) results.push({ wallet: w, member: m }); });
    });
    return results;
  },
  getAll: async () => { await delay(250); return [...mockWallets]; },
  addMember: async (walletId, memberData) => {
    await delay(400);
    const w = mockWallets.find((x) => x.walletId === parseInt(walletId));
    if (!w) throw new Error("Wallet not found — check the ID");
    const newMember = { memberId: memberIdCounter++, ...memberData, allergies: splitList(memberData.allergies), medicines: splitList(memberData.medicines), vaccinations: splitList(memberData.vaccinations), medicalReports: [], prescriptions: [], hospitalBills: [] };
    w.members = [...(w.members || []), newMember];
    return newMember;
  },
  updateMember: async (walletId, memberId, memberData) => {
    await delay(400);
    const w = mockWallets.find((x) => x.walletId === parseInt(walletId));
    if (!w) throw new Error("Wallet not found — check the ID");
    w.members = w.members.map((m) => m.memberId === memberId ? { ...m, ...memberData, allergies: splitList(memberData.allergies), medicines: splitList(memberData.medicines), vaccinations: splitList(memberData.vaccinations) } : m);
    return w;
  },
  deleteMember: async (walletId, memberId) => { await delay(300); const w = mockWallets.find((x) => x.walletId === parseInt(walletId)); if (!w) throw new Error("Wallet not found"); w.members = w.members.filter((m) => m.memberId !== memberId); return w; },
  login: async (email, password) => { await delay(600); if (password.length < 3) throw new Error("Invalid credentials"); return { token: "mock.jwt.token", user: { name: email.split("@")[0], email } }; },
  signup: async (name, email, password) => { await delay(600); return { token: "mock.jwt.token", user: { name, email } }; },
};

const splitList = (str) => (str || "").split(",").map((s) => s.trim()).filter(Boolean);

/* ── HELPERS ──────────────────────────────────────────────────────────── */
const daysUntil = (dateStr) => {
  if (!dateStr) return 999;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return 999;
  const [d, m, y] = parts.map(Number);
  const target = new Date(y, m - 1, d);
  return Math.ceil((target - new Date()) / (1000 * 60 * 60 * 24));
};

const calcAge = (dobStr) => {
  if (!dobStr) return "—";
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return "—";
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

const calcBMI = (heightCm, weightKg) => {
  const h = parseFloat(heightCm), w = parseFloat(weightKg);
  if (!h || !w) return null;
  const m = h / 100;
  return (w / (m * m)).toFixed(1);
};

const toTitleCase = (str) => (str || "").trim().split(/\s+/).map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w)).join(" ");

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif";
const DISPLAY_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif";

/* ── BRAND PALETTE ────────────────────────────────────────────────────── */
const PRIMARY = "#007AFF", SECONDARY = "#5AC8FA", ACCENT = "#34C759", BG = "#F2F2F7";
const CARD = "#FFFFFF", INK = "#1C1C1E", SLATE = "#8E8E93", SLATE_LIGHT = "#C7C7CC";
const BORDER = "#E5E5EA", PRIMARY_LIGHT = "#E8F2FF", ACCENT_LIGHT = "#E4F9E9";
const AMBER = "#FF9500", AMBER_LIGHT = "#FFF3E0", RED = "#FF3B30", RED_LIGHT = "#FFEBEA";
const VIOLET = "#AF52DE";
const BTN_GRADIENT = `linear-gradient(135deg, ${PRIMARY}, #0066D6)`;
const GLASS_BG = "rgba(255,255,255,0.72)", GLASS_BORDER = "rgba(255,255,255,0.5)";
const SIDEBAR_BG = "#1C1C1E";
const SIDEBAR_INK = "#AEAEB2";

const GLOBAL_STYLES = `
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body { -webkit-font-smoothing: antialiased; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes slideUpSheet { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes fadeUp { from { transform: translateY(14px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes pulseRing { 0% { box-shadow: 0 0 0 0 rgba(239,68,68,0.35); } 70% { box-shadow: 0 0 0 10px rgba(239,68,68,0); } 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); } }
  @keyframes floatBlob { 0%, 100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-10px, 10px) scale(1.05); } }
  input:focus, select:focus, textarea:focus { outline: none; border-color: ${PRIMARY} !important; box-shadow: 0 0 0 4px rgba(37,99,235,0.12) !important; }
  button:disabled { opacity: 0.6; cursor: not-allowed !important; }
  button { font-family: ${FONT_STACK}; -webkit-tap-highlight-color: transparent; }
  ::selection { background: rgba(37,99,235,0.18); }
  .glass-card { background: ${GLASS_BG}; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid ${GLASS_BORDER}; }
  .tap { transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease; }
  .tap:active { transform: scale(0.97); }
  .scroll-thin::-webkit-scrollbar { display: none; }
  .scroll-thin { scrollbar-width: none; -ms-overflow-style: none; }
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .sidebar-item:hover { background: rgba(255,255,255,0.06) !important; }
`;

const HospitalLogo = ({ size = 40, rounded = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hwLogoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={SECONDARY} />
        <stop offset="100%" stopColor={PRIMARY} />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx={rounded} fill="url(#hwLogoGrad)" />
    <path d="M21 11h6a2 2 0 0 1 2 2v6h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-6h-6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h6v-6a2 2 0 0 1 2-2z" fill="rgba(255,255,255,0.94)" />
    <path d="M9 24h6l2.4-5 3 10 2.6-6.5L25 24h14" stroke={ACCENT} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const Toast = ({ msg, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  const config = { success: { color: ACCENT, bg: ACCENT_LIGHT, Icon: CheckCircle2 }, error: { color: RED, bg: RED_LIGHT, Icon: AlertTriangle }, info: { color: PRIMARY, bg: PRIMARY_LIGHT, Icon: Sparkles } };
  const c = config[type] || config.info;
  return (
    <div style={{ position: "fixed", left: 16, right: 16, bottom: 24, zIndex: 9999,background: "rgba(242,242,247,0.72)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: `1px solid ${BORDER}`, borderLeft: `4px solid ${c.color}`, borderRadius: 14, padding: "13px 16px", boxShadow: "0 16px 40px rgba(17,24,39,0.18)", display: "flex", alignItems: "center", gap: 12, maxWidth: 440, margin: "0 auto", animation: "slideIn 0.35s cubic-bezier(0.34,1.56,0.64,1)", fontFamily: FONT_STACK }}>
      <span style={{ width: 28, height: 28, borderRadius: 9, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <c.Icon size={15} color={c.color} strokeWidth={2.4} />
      </span>
      <span style={{ fontSize: 13, fontWeight: 600, color: INK, lineHeight: 1.4 }}>{msg}</span>
    </div>
  );
};

const Spinner = ({ size = 26 }) => (
  <div style={{ display: "flex", justifyContent: "center", padding: 32 }}>
    <div style={{ width: size, height: size, border: "3px solid #e7ebef", borderTop: `3px solid ${PRIMARY}`, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
  </div>
);

const GenderSelect = ({ value, onChange, name = "gender" }) => {
  const options = [{ id: "Male", label: "Male" }, { id: "Female", label: "Female" }, { id: "Other", label: "Other" }];
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {options.map((g) => {
        const active = value === g.id;
        return (
          <label key={g.id} className="tap" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "11px 8px", borderRadius: 10, border: `1.5px solid ${active ? PRIMARY : BORDER}`, background: active ? PRIMARY_LIGHT : "#fff", color: active ? PRIMARY : "#3d4552", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: FONT_STACK }}>
            <input type="radio" name={name} value={g.id} checked={active} onChange={(e) => onChange(e.target.value)} style={{ accentColor: PRIMARY, width: 14, height: 14, cursor: "pointer", margin: 0 }} />
            {g.label}
          </label>
        );
      })}
    </div>
  );
};

const DateField = ({ value, onChange, max, placeholder, style }) => {
  const ref = useRef(null);
  return (
    <div style={{ position: "relative" }}>
      <input
        ref={ref}
        type="date"
        value={value || ""}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => e.target.showPicker && e.target.showPicker()}
        placeholder={placeholder}
        style={style}
      />
    </div>
  );
};

/* ── AUTH SCREEN ──────────────────────────────────────────────────────── */
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.6 20.5H42V20.4H24v7.2h11.3C33.7 31.9 29.3 35 24 35c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.1-5.1C33.9 6.1 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.3-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l5.9 4.3C13.7 15.5 18.5 12 24 12c3.1 0 5.9 1.2 8 3.1l5.1-5.1C33.9 6.1 29.2 4 24 4c-7.6 0-14.1 4.3-17.4 10.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.4 26.7 36.3 24 36.3c-5.3 0-9.7-3.1-11.3-7.5l-6.1 4.7C9.8 39.6 16.4 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20.4H24v7.2h11.3c-.8 2.4-2.3 4.4-4.3 5.7l6.2 5.2C40.9 35.6 44 30.3 44 24c0-1.3-.1-2.7-.4-3.5z" />
  </svg>
);

const labelStyle = { fontSize: 11.5, fontWeight: 700, color: "#475467", display: "block", marginBottom: 6 };
const iconLeftStyle = { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" };
const authInput = { width: "100%", padding: "12px 14px", background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 11, color: INK, fontSize: 15, fontFamily: FONT_STACK };

const AuthScreen = ({ onAuth }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async () => {
    setErr(""); setLoading(true);
    try {
      let res;
      if (mode === "login") res = await mock.login(form.email, form.password);
      else res = await mock.signup(form.name, form.email, form.password);
      onAuth(res.user, res.token, mode === "signup" || false);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  const googleSignIn = async () => {
    setGoogleLoading(true);
    await delay(900);
    onAuth({ name: "priya sharma", email: "priya.sharma@gmail.com" }, "mock.google.token", true);
    setGoogleLoading(false);
  };



  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `radial-gradient(900px 500px at 20% -10%, rgba(37,99,235,0.10), transparent 60%), radial-gradient(800px 500px at 100% 10%, rgba(16,185,129,0.09), transparent 55%), ${BG}`, fontFamily: FONT_STACK, padding: "28px 18px", position: "relative", overflow: "hidden" }}>
      <style>{GLOBAL_STYLES}</style>
      <div style={{ position: "absolute", top: "6%", left: "8%", width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.14) 0%, transparent 70%)", animation: "floatBlob 9s ease-in-out infinite", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "4%", right: "6%", width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.13) 0%, transparent 70%)", animation: "floatBlob 11s ease-in-out infinite 1s", pointerEvents: "none" }} />

      <div style={{ textAlign: "center", marginBottom: 22, animation: "fadeUp 0.5s ease", position: "relative" }}>
        <div style={{ margin: "0 auto 14px", filter: "drop-shadow(0 10px 22px rgba(37,99,235,0.28))", display: "inline-block" }}>
          <HospitalLogo size={56} rounded={17} />
        </div>
        <h1 style={{ fontFamily: DISPLAY_FONT, fontWeight: 800, color: INK, fontSize: 24, margin: "0 0 5px", letterSpacing: "-0.02em" }}>Family Health Wallet</h1>
        <p style={{ color: SLATE, fontSize: 13, margin: 0 }}>Your family's health in one secure place</p>
      </div>

      <div className="glass-card" style={{ borderRadius: 22, padding: "26px 22px", width: 420, maxWidth: "100%", boxShadow: "0 20px 60px rgba(17,24,39,0.10)", animation: "fadeUp 0.5s ease 0.05s backwards", position: "relative" }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 19, color: INK, marginBottom: 4 }}>{mode === "login" ? "Welcome back" : "Create your account"}</div>
          <div style={{ fontSize: 12.5, color: SLATE }}>{mode === "login" ? "Sign in to your family account" : "Set up a new family health wallet"}</div>
        </div>



        {mode === "signup" && (
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Full name</label>
            <div style={{ position: "relative" }}>
              <UserCircle size={16} color={SLATE_LIGHT} style={iconLeftStyle} />
              <input placeholder="Rajesh Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ ...authInput, paddingLeft: 40 }} />
            </div>
          </div>
        )}

        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle}>Email address</label>
          <div style={{ position: "relative" }}>
            <Mail size={16} color={SLATE_LIGHT} style={iconLeftStyle} />
            <input placeholder="rajesh.sharma@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={{ ...authInput, paddingLeft: 40 }} />
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <label style={labelStyle}>Password</label>
          <div style={{ position: "relative" }}>
            <Lock size={16} color={SLATE_LIGHT} style={iconLeftStyle} />
            <input type={showPw ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} onKeyDown={(e) => e.key === "Enter" && submit()} style={{ ...authInput, paddingLeft: 40, paddingRight: 42 }} />
            <button type="button" onClick={() => setShowPw((s) => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: SLATE, display: "flex" }} aria-label="Toggle password visibility">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {mode === "login" && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: SLATE, cursor: "pointer" }}>
              <input type="checkbox" style={{ accentColor: PRIMARY }} />
              Remember me
            </label>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: 12, color: PRIMARY, fontWeight: 600, textDecoration: "none" }}>Forgot password?</a>
          </div>
        )}

        {err && (
          <div style={{ background: RED_LIGHT, border: "1px solid #fecdca", color: "#b42318", fontSize: 12, padding: "10px 12px", borderRadius: 10, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={14} /> {err}
          </div>
        )}

        <button className="tap" onClick={submit} disabled={loading} style={{ width: "100%", padding: "14px", background: BTN_GRADIENT, border: "none", borderRadius: 12, color: "#fff", fontSize: 14.5, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, fontFamily: FONT_STACK, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 8px 20px rgba(37,99,235,0.28)" }}>
          {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          {!loading && <ArrowRight size={16} />}
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
          <div style={{ flex: 1, height: 1, background: BORDER }} />
          <span style={{ fontSize: 11, color: SLATE, fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: BORDER }} />
        </div>

        <button className="tap" onClick={googleSignIn} disabled={loading || googleLoading} style={{ width: "100%", padding: "12px", background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 12, color: INK, fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontFamily: FONT_STACK, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {googleLoading ? (
            <>
              <span style={{ width: 15, height: 15, border: "2px solid #e4e7ec", borderTop: `2px solid ${PRIMARY}`, borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
              Connecting to Google…
            </>
          ) : (
            <>
              <GoogleIcon />
              Continue with Google
            </>
          )}
        </button>

        <p style={{ textAlign: "center", fontSize: 12.5, color: SLATE, marginTop: 20, marginBottom: 0 }}>
          {mode === "login" ? (
            <>New to Family Health?{" "}
              <a href="#" onClick={(e) => { e.preventDefault(); setMode("signup"); setErr(""); }} style={{ color: PRIMARY, fontWeight: 700, textDecoration: "none" }}>Create account</a>
            </>
          ) : (
            <>Already have an account?{" "}
              <a href="#" onClick={(e) => { e.preventDefault(); setMode("login"); setErr(""); }} style={{ color: PRIMARY, fontWeight: 700, textDecoration: "none" }}>Sign in</a>
            </>
          )}
        </p>
      </div>

      <div style={{ marginTop: 20, fontSize: 11, color: "#9aa4b2", textAlign: "center", display: "flex", alignItems: "center", gap: 6 }}>
        <ShieldCheck size={12} /> Secured with 256-bit encryption · HIPAA compliant
      </div>
    </div>
  );
};

/* ── ONBOARDING WIZARD ────────────────────────────────────────────────── */
const OnboardingWizard = ({ user, onFinish }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 5;
  const [error, setError] = useState("");
  const [data, setData] = useState({
    fullName: user?.name || "", familyName: "", memberCount: "",
    contacts: [{ name: "", phone: "", address: "" }],
    notifyMedicine: true, notifyAppointments: true, notifyVaccination: true, notifyDigest: false,
  });

  const update = (patch) => setData((d) => ({ ...d, ...patch }));

  const updateContact = (idx, field, value) =>
    setData((d) => ({
      ...d,
      contacts: d.contacts.map((c, i) => (i === idx ? { ...c, [field]: value } : c)),
    }));

  const addContact = () =>
    setData((d) => ({ ...d, contacts: [...d.contacts, { name: "", phone: "", address: "" }] }));

  const removeContact = (idx) =>
    setData((d) => ({ ...d, contacts: d.contacts.filter((_, i) => i !== idx) }));

  const validateStep = () => {
    if (step === 1 && !data.fullName.trim()) return "Please enter your full name to continue.";
    if (step === 2) {
      if (!data.familyName.trim()) return "Please enter a family name.";
      if (!data.memberCount) return "Please select how many family members you have.";
    }
    if (step === 3) {
      const first = data.contacts[0];
      if (!first?.name?.trim()) return "Please enter an emergency contact's name.";
      if (!first?.phone?.trim()) return "Please enter an emergency contact's phone number.";
    }
    return "";
  };

  const next = () => { const msg = validateStep(); if (msg) { setError(msg); return; } setError(""); setStep((s) => Math.min(totalSteps, s + 1)); };
  const back = () => { setError(""); setStep((s) => Math.max(1, s - 1)); };

  const wizardCard = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 22, padding: "28px 22px", width: 440, maxWidth: "100%", boxShadow: "0 20px 60px rgba(17,24,39,0.10)" };
  const stepInput = { ...authInput };

  const Toggle = ({ label, icon: Icon, checked, onChange }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: `1px solid ${BORDER}`, borderRadius: 12, marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: PRIMARY_LIGHT, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={15} color={PRIMARY} />
        </span>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{label}</span>
      </div>
      <button type="button" className="tap" onClick={() => onChange(!checked)} style={{ width: 40, height: 22, borderRadius: 99, border: "none", background: checked ? BTN_GRADIENT : "#e4e7ec", position: "relative", cursor: "pointer", flexShrink: 0 }} aria-label={`Toggle ${label}`}>
        <span style={{ position: "absolute", top: 2, left: checked ? 20 : 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
      </button>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `radial-gradient(900px 500px at 15% -10%, rgba(37,99,235,0.10), transparent 60%), ${BG}`, fontFamily: FONT_STACK, padding: "28px 18px" }}>
      <style>{GLOBAL_STYLES}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 18 }}>
        {Array.from({ length: totalSteps }).map((_, i) => {
          const idx = i + 1; const done = idx < step; const current = idx === step;
          return (
            <div key={idx} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 700, background: done ? ACCENT : current ? BTN_GRADIENT : "#e4e7ec", color: done || current ? "#fff" : "#98a2b3" }}>
                {done ? <CheckCircle2 size={14} /> : idx}
              </div>
              {idx < totalSteps && <div style={{ width: 20, height: 2, background: done ? ACCENT : "#e4e7ec" }} />}
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: SLATE, fontWeight: 600, marginBottom: 16, letterSpacing: "0.02em" }}>STEP {step} OF {totalSteps} · WELCOME</div>

      <div style={{ ...wizardCard, animation: "fadeUp 0.4s ease" }} key={step}>
        {step === 1 && (
          <>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 19, color: INK, marginBottom: 6 }}>Your full name</div>
            <div style={{ fontSize: 12.5, color: SLATE, marginBottom: 20 }}>Let's personalize your Family Health Wallet.</div>
            <label style={labelStyle}>Your full name *</label>
            <input placeholder="e.g. Rajesh Sharma" value={data.fullName} onChange={(e) => update({ fullName: e.target.value })} style={{ ...stepInput, marginBottom: 20 }} />
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 19, color: INK, marginBottom: 6 }}>Set up your family</div>
            <div style={{ fontSize: 12.5, color: SLATE, marginBottom: 20 }}>You can edit or add family member profiles anytime.</div>
            <label style={labelStyle}>Family name</label>
            <input placeholder="e.g. The Sharma Family" value={data.familyName} onChange={(e) => update({ familyName: e.target.value })} style={{ ...stepInput, marginBottom: 18 }} />
            <label style={labelStyle}>Number of family members</label>
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {["1", "2", "3", "4", "5+"].map((n) => (
                <button key={n} type="button" className="tap" onClick={() => update({ memberCount: n })} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: `1.5px solid ${data.memberCount === n ? PRIMARY : BORDER}`, background: data.memberCount === n ? BTN_GRADIENT : "#fff", color: data.memberCount === n ? "#fff" : INK, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: FONT_STACK }}>
                  {n}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 19, color: INK, marginBottom: 6 }}>Emergency contacts</div>
            <div style={{ fontSize: 12.5, color: SLATE, marginBottom: 20 }}>These contacts can be notified if you press SOS.</div>

            {data.contacts.map((c, idx) => (
              <div key={idx} style={{ border: `1px solid ${BORDER}`, borderRadius: 14, padding: 15, marginBottom: 16, position: "relative" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 11 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "#7d8a99", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Contact {idx + 1}
                  </div>
                  {data.contacts.length > 1 && (
                    <button
                      type="button"
                      className="tap"
                      onClick={() => removeContact(idx)}
                      aria-label={`Remove contact ${idx + 1}`}
                      style={{ background: RED_LIGHT, border: "none", borderRadius: 7, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    >
                      <X size={12} color={RED} />
                    </button>
                  )}
                </div>
                <label style={labelStyle}>Full name</label>
                <input placeholder="Contact's name" value={c.name} onChange={(e) => updateContact(idx, "name", e.target.value)} style={{ ...stepInput, marginBottom: 12 }} />
                <label style={labelStyle}>Phone number</label>
                <input placeholder="Phone number" value={c.phone} onChange={(e) => updateContact(idx, "phone", e.target.value)} style={{ ...stepInput, marginBottom: 12 }} />
                <label style={labelStyle}>Home address</label>
                <input placeholder="Full address for emergency responders" value={c.address} onChange={(e) => updateContact(idx, "address", e.target.value)} style={stepInput} />
              </div>
            ))}

            <button
              type="button"
              className="tap"
              onClick={addContact}
              style={{ width: "100%", padding: "10px", border: `1.5px dashed ${BORDER}`, borderRadius: 10, background: "#fff", color: PRIMARY, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: FONT_STACK, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
            >
              <Plus size={14} /> Add another contact
            </button>
          </>
        )}

        {step === 4 && (
          <>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 19, color: INK, marginBottom: 6 }}>Stay notified</div>
            <div style={{ fontSize: 12.5, color: SLATE, marginBottom: 20 }}>Choose what you'd like reminders for. Change these later in Settings.</div>
            <Toggle label="Medicine reminders" icon={Pill} checked={data.notifyMedicine} onChange={(v) => update({ notifyMedicine: v })} />
            <Toggle label="Appointment reminders" icon={Calendar} checked={data.notifyAppointments} onChange={(v) => update({ notifyAppointments: v })} />
            <Toggle label="Vaccination alerts" icon={Syringe} checked={data.notifyVaccination} onChange={(v) => update({ notifyVaccination: v })} />
            <Toggle label="Weekly health digest" icon={FileText} checked={data.notifyDigest} onChange={(v) => update({ notifyDigest: v })} />
          </>
        )}

        {step === 5 && (
          <div style={{ textAlign: "center" }}>
            <div style={{ margin: "0 auto 16px", display: "inline-block", filter: "drop-shadow(0 10px 22px rgba(37,99,235,0.28))" }}>
              <HospitalLogo size={58} rounded={18} />
            </div>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 20, color: INK, marginBottom: 8 }}>You're all set!</div>
            <div style={{ fontSize: 13, color: SLATE, marginBottom: 22, lineHeight: 1.5 }}>Your Family Health Wallet is ready. Start by adding your first family member's health profile.</div>
            <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 8, marginBottom: 4 }}>
              {[[Users, "Add family member profiles"], [Pill, "Set up medicine schedules"], [Calendar, "Book your next appointment"]].map(([Icon, label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#f7f9fb", borderRadius: 12 }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: PRIMARY_LIGHT, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={14} color={PRIMARY} />
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#3d4552" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div style={{ background: RED_LIGHT, border: "1px solid #fecdca", color: "#b42318", fontSize: 12, padding: "9px 12px", borderRadius: 10, marginTop: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          {step > 1 && step < totalSteps && (
            <button type="button" className="tap" onClick={back} style={{ padding: "13px 18px", background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 11, color: "#3d4552", fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: FONT_STACK }}>← Back</button>
          )}
          <button type="button" className="tap" onClick={step === totalSteps ? () => onFinish(data) : next} style={{ flex: 1, padding: "14px", background: BTN_GRADIENT, border: "none", borderRadius: 11, color: "#fff", fontWeight: 700, fontSize: 14.5, cursor: "pointer", fontFamily: FONT_STACK, boxShadow: "0 8px 20px rgba(37,99,235,0.28)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {step === totalSteps ? "Go to Dashboard" : "Continue"}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <label style={{ fontSize: 11, fontWeight: 700, color: "#7d8a99", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>{label}</label>
    {children}
  </div>
);

const BottomSheet = ({ open, onClose, children, title, icon, subtitle }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000, animation: "fadeIn 0.2s ease" }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 -20px 60px rgba(17,24,39,0.28)", animation: "slideUpSheet 0.3s cubic-bezier(.2,.9,.3,1)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }} className="scroll-thin">
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px" }}>
          <div style={{ width: 36, height: 4, borderRadius: 99, background: "#e4e7ec" }} />
        </div>
        <div style={{ padding: "10px 20px 28px" }}>
          {title && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {icon}
                <div>
                  <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 17, color: INK }}>{title}</div>
                  {subtitle && <div style={{ fontSize: 12, color: SLATE, marginTop: 2 }}>{subtitle}</div>}
                </div>
              </div>
              <button className="tap" onClick={onClose} style={{ background: "#f4f6f8", border: "none", borderRadius: 9, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }} aria-label="Close">
                <X size={16} color={SLATE} />
              </button>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
};

/* ── MAIN APP ──────────────────────────────────────────────────────────── */
export default function App() {
  const [user, setUser] = useState(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [wallets, setWallets] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfileSheet, setShowProfileSheet] = useState(false);
  const [securitySettings, setSecuritySettings] = useState({
    biometric: true, pinLock: false, pin: "", autoLogout: true, autoLogoutMinutes: "15", twoFactor: false,
  });

  const [addForm, setAddForm] = useState({ familyName: "", city: "", bloodGroup: "", lastCheckupDate: "", nextCheckupDate: "" });
  const [searchName, setSearchName] = useState("");
  const [nameResults, setNameResults] = useState(null);

  const [editingMember, setEditingMember] = useState(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const emptyMemberForm = { walletId: "", name: "", dob: "", gender: "", relation: "", bloodGroup: "", height: "", weight: "", allergies: "", medicines: "", vaccinations: "" };
  const [memberForm, setMemberForm] = useState(emptyMemberForm);

  const [reports, setReports] = useState([]);
  const [reportForm, setReportForm] = useState({ walletId: "", memberName: "", reportName: "", reportType: "", reportDate: "", doctorName: "" });
  const [reportFile, setReportFile] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionForm, setPrescriptionForm] = useState({ walletId: "", memberName: "", doctorName: "", notes: "" });
  const [prescAudio, setPrescAudio] = useState(null);
  const [prescTranscript, setPrescTranscript] = useState("");
  const [prescIsRecording, setPrescIsRecording] = useState(false);
  const [prescIsTranscribing, setPrescIsTranscribing] = useState(false);
  const [prescRecordSeconds, setPrescRecordSeconds] = useState(0);
  const prescMediaRecorderRef = useRef(null);
  const prescAudioChunksRef = useRef([]);
  const prescRecordTimerRef = useRef(null);
  const speechRecognitionRef = useRef(null);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const loadAll = useCallback(async () => {
    const data = await mock.getAll();
    const fixedData = data.map((w) => ({ ...w, bloodGroup: w.bloodGroup || "N/A", lastCheckupDate: w.lastCheckupDate || "01-01-2026", nextCheckupDate: w.nextCheckupDate || "01-01-2027", members: w.members || [], emergencyContacts: w.emergencyContacts || [] }));
    setWallets(fixedData);
  }, []);

  useEffect(() => { if (user) loadAll(); }, [user]);

  if (!user)
    return <AuthScreen onAuth={(u, token, isNewUser) => { setUser({ ...u, name: toTitleCase(u.name) }); setNeedsOnboarding(!!isNewUser); }} />;

  if (needsOnboarding)
    return (
      <OnboardingWizard
        user={user}
        onFinish={async (onboardingData) => {
          const validContacts = (onboardingData.contacts || []).filter((c) => c.name?.trim() && c.phone?.trim());
          if (mockWallets[0] && validContacts.length) {
            mockWallets[0].emergencyContacts = [...(mockWallets[0].emergencyContacts || []), ...validContacts];
            if (!mockWallets[0].emergencyContact) mockWallets[0].emergencyContact = validContacts[0].phone;
          }
          setNeedsOnboarding(false);
          await loadAll();
        }}
      />
    );

  const stats = {
    total: wallets.length,
    members: wallets.reduce((sum, w) => sum + (w.members?.length || 0), 0),
    reminders: wallets.filter((w) => daysUntil(w.nextCheckupDate) <= 30).length,
  };

  const allMembersFlat = wallets.flatMap((w) => (w.members || []).map((m) => ({ ...m, walletId: w.walletId, familyName: w.familyName })));

  /* Sidebar nav — matches provided design reference */
  const navItems = [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { id: "members", label: "Family Members", Icon: Users },
    { id: "records", label: "Health Records", Icon: ClipboardList },
    { id: "reports", label: "Medical Reports", Icon: FileText },
    { id: "prescriptions", label: "Medicines", Icon: Pill, badge: prescriptions.length || undefined },
    { id: "reminders", label: "Appointments", Icon: Calendar, badge: stats.reminders || undefined },
    { id: "analytics", label: "Health Analytics", Icon: BarChart3 },
    { id: "emergency", label: "Emergency", Icon: Siren },
  ];
  const bottomNavItems = [
    { id: "search", label: "Find by Name", Icon: UserCircle },
    { id: "settings", label: "Settings", Icon: Settings },
  ];
  const tabTitle = {
    dashboard: "Dashboard", members: "Family Members", records: "Health Records", reports: "Medical Reports",
    prescriptions: "Medicines", reminders: "Appointments", analytics: "Health Analytics", emergency: "Emergency",
    search: "Find by Name", settings: "Settings",
  };

  const inputStyle = { width: "100%", padding: "12px 14px", border: `1.5px solid ${BORDER}`, borderRadius: 11, fontSize: 15, fontFamily: FONT_STACK, color: INK, background: "#fff", transition: "border-color 0.15s" };
  const selectStyle = { ...inputStyle, appearance: "auto", cursor: "pointer" };
  const btnPrimary = { padding: "12px 24px", background: BTN_GRADIENT, border: "none", borderRadius: 11, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: FONT_STACK, boxShadow: "0 6px 16px rgba(37,99,235,0.24)", display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "center" };
  const btnSecondary = { padding: "10px 15px", background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 9, color: "#3d4552", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: FONT_STACK, display: "inline-flex", alignItems: "center", gap: 6 };
  const btnDanger = { padding: "10px 15px", background: RED_LIGHT, border: "1.5px solid #f3c8c8", borderRadius: 9, color: "#c23f3f", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: FONT_STACK, display: "inline-flex", alignItems: "center", gap: 6 };
  const card = { background: CARD, borderRadius: 24, border: "none", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", padding: 20 };
  const glassCard = { borderRadius: 24, padding: 20, boxShadow: "0 8px 28px rgba(17,24,39,0.06)" };
  const sectionTitle = { fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 16.5, color: INK, margin: "0 0 18px", display: "flex", alignItems: "center", gap: 10 };
  const iconBadge = (bg) => ({ width: 34, height: 34, borderRadius: 11, background: bg, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 });


  /* ── Handlers ──────────────────────────────────────────────────────── */
  const handleAdd = async () => {
    if (!addForm.familyName || !addForm.city || !addForm.bloodGroup) return showToast("Please fill all required fields", "error");
    setLoading(true);
    try {
      await mock.addWallet(addForm);
      await loadAll();
      setAddForm({ familyName: "", city: "", bloodGroup: "", lastCheckupDate: "", nextCheckupDate: "" });
      showToast(`Wallet created for ${addForm.familyName}`);
      setActiveTab("dashboard");
    } catch (e) { showToast(e.message, "error"); }
    setLoading(false);
  };

  const handleSearchByName = async () => {
    if (!searchName.trim()) return showToast("Enter a name to search", "error");
    setLoading(true);
    try {
      const res = await mock.getByName(searchName);
      setNameResults(res);
      if (res.length === 0) showToast("No matches found", "info");
    } catch (e) { showToast(e.message, "error"); }
    setLoading(false);
  };

  const handleReportFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setReportFile({ name: file.name, url, kind: file.type.startsWith("image/") ? "image" : "file" });
    showToast(`Attached "${file.name}"`);
    e.target.value = "";
  };
  const removeReportFile = () => setReportFile(null);

  const handleAddReport = () => {
    if (!reportForm.walletId || !reportForm.memberName || !reportForm.reportName) return showToast("Fill wallet, member and report name", "error");
    setReports([...reports, { reportId: Date.now(), ...reportForm, attachment: reportFile }]);
    setReportForm({ walletId: "", memberName: "", reportName: "", reportType: "", reportDate: "", doctorName: "" });
    setReportFile(null);
    showToast("Medical report added");
  };

  const startPrescAudioRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      prescAudioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      prescMediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) prescAudioChunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(prescAudioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setPrescAudio({ name: `Prescription audio ${new Date().toLocaleTimeString()}`, url });
        stream.getTracks().forEach((t) => t.stop());
        showToast("Voice note recorded");
      };
      recorder.start();
      setPrescIsRecording(true);
      setPrescRecordSeconds(0);
      prescRecordTimerRef.current = setInterval(() => setPrescRecordSeconds((s) => s + 1), 1000);
    } catch (err) { showToast("Microphone access denied or unavailable", "error"); }
  };
  const stopPrescAudioRecording = () => { prescMediaRecorderRef.current?.stop(); setPrescIsRecording(false); clearInterval(prescRecordTimerRef.current); };

  const startPrescTranscription = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return showToast("Speech-to-text isn't supported in this browser", "error");
    if (prescIsTranscribing) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalText = prescTranscript ? prescTranscript + " " : "";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += chunk + " ";
        else interim += chunk;
      }
      setPrescTranscript((finalText + interim).trim());
    };
    recognition.onerror = (e) => {
      showToast(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone access is blocked — check browser permissions"
          : "Couldn't hear that clearly — try again",
        "error"
      );
      setPrescIsTranscribing(false);
    };
    recognition.onend = () => setPrescIsTranscribing(false);
    speechRecognitionRef.current = recognition;

    try {
      recognition.start();
      setPrescIsTranscribing(true);
    } catch (err) {
      showToast("Couldn't start speech recognition — try again", "error");
      setPrescIsTranscribing(false);
    }
  };
  const stopPrescTranscription = () => { speechRecognitionRef.current?.stop(); setPrescIsTranscribing(false); };
  const removePrescAudio = () => setPrescAudio(null);
  const clearPrescTranscript = () => setPrescTranscript("");
  const formatSeconds = (s) => { const m = Math.floor(s / 60).toString().padStart(2, "0"); const sec = (s % 60).toString().padStart(2, "0"); return `${m}:${sec}`; };

  const handleAddPrescription = () => {
    if (!prescriptionForm.walletId || !prescriptionForm.memberName || !prescriptionForm.doctorName) return showToast("Select wallet, member and doctor", "error");
    if (!prescAudio && !prescTranscript && !prescriptionForm.notes) return showToast("Add a voice note, transcript, or notes", "error");
    setPrescriptions([...prescriptions, { prescriptionId: Date.now(), ...prescriptionForm, audio: prescAudio, transcript: prescTranscript, date: new Date().toLocaleDateString() }]);
    setPrescriptionForm({ walletId: "", memberName: "", doctorName: "", notes: "" });
    setPrescAudio(null);
    setPrescTranscript("");
    showToast("Prescription saved");
  };

  const handleAddMember = async () => {
    if (!memberForm.walletId || !memberForm.name || !memberForm.dob) return showToast("Wallet ID, name and date of birth are required", "error");
    setLoading(true);
    try {
      await mock.addMember(memberForm.walletId, memberForm);
      await loadAll();
      setMemberForm(emptyMemberForm);
      setShowMemberModal(false);
      showToast(`${memberForm.name} added to wallet #${memberForm.walletId}`);
    } catch (e) { showToast(e.message, "error"); }
    setLoading(false);
  };

  const handleEditMember = (walletId, member) => {
    setEditingMember({ walletId, memberId: member.memberId });
    setMemberForm({
      walletId: String(walletId), name: member.name || "", dob: member.dob || "", gender: member.gender || "",
      relation: member.relation || "", bloodGroup: member.bloodGroup || "", height: member.height || "", weight: member.weight || "",
      allergies: (member.allergies || []).join(", "), medicines: (member.medicines || []).join(", "),
      vaccinations: (member.vaccinations || []).join(", "),
    });
    setActiveTab("members");
    setShowMemberModal(true);
  };

  const handleUpdateMember = async () => {
    if (!memberForm.name || !memberForm.dob) return showToast("Name and date of birth are required", "error");
    setLoading(true);
    try {
      await mock.updateMember(editingMember.walletId, editingMember.memberId, memberForm);
      await loadAll();
      setEditingMember(null);
      setMemberForm(emptyMemberForm);
      setShowMemberModal(false);
      showToast("Member updated");
    } catch (e) { showToast(e.message, "error"); }
    setLoading(false);
  };

  const handleDeleteMember = (walletId, member) => {
    setDeleteTarget({ walletId, memberId: member.memberId, name: member.name });
  };

  const confirmDeleteMember = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    try { await mock.deleteMember(deleteTarget.walletId, deleteTarget.memberId); await loadAll(); showToast("Member deleted"); }
    catch (e) { showToast(e.message, "error"); }
    setLoading(false);
    setDeleteTarget(null);
  };

  const cancelMemberEdit = () => {
    setEditingMember(null);
    setMemberForm(emptyMemberForm);
    setShowMemberModal(false);
  };

  /* ── Render helpers ──────────────────────────────────────────────────── */
  const MemberChip = ({ label, value }) =>
    value && value.length && !(value.length === 1 && value[0] === "None") ? (
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 10.5, fontWeight: 700, color: "#9aa4b2", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
          {value.map((v, i) => (
            <span key={i} style={{ background: "#f4f6f8", color: "#3d4552", fontSize: 11.5, padding: "3px 9px", borderRadius: 7, border: `1px solid ${BORDER}` }}>{v}</span>
          ))}
        </div>
      </div>
    ) : null;

  const WalletCard = ({ w }) => {
    const days = daysUntil(w.nextCheckupDate);
    return (
      <div className="tap" style={{ ...card, borderLeft: `4px solid ${PRIMARY}`, marginTop: 4 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: DISPLAY_FONT, fontSize: 17, fontWeight: 700, color: INK }}>{w.familyName}</div>
            <div style={{ color: "#7d8a99", fontSize: 12.5, marginTop: 2 }}>#{w.walletId} · {w.city}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 4 }}>
          {[["Blood group", w.bloodGroup], ["Last checkup", w.lastCheckupDate], ["Next checkup", w.nextCheckupDate], ["Members", w.members?.length || 0]].map(([label, val]) => (
            <div key={label} style={{ background: "#f7f9fb", borderRadius: 11, padding: "9px 11px" }}>
              <div style={{ fontSize: 10, color: "#9aa4b2", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: INK }}>{val}</div>
            </div>
          ))}
        </div>
        {days <= 30 && (
          <div style={{ marginTop: 12, background: AMBER_LIGHT, border: "1px solid #fbdca0", borderRadius: 11, padding: "9px 13px", fontSize: 12.5, color: "#8a5a0a", fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={14} /> Checkup in {days} day{days !== 1 ? "s" : ""}
          </div>
        )}
        {(w.insuranceProvider || w.emergencyContact) && (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #f0f2f5" }}>
            {w.insuranceProvider && (
              <div style={{ fontSize: 12.5, color: "#57626f", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={13} color={SLATE} /><strong style={{ color: INK }}>Insurance:</strong> {w.insuranceProvider}
              </div>
            )}
            {w.emergencyContact && (
              <div style={{ fontSize: 12.5, color: "#57626f", display: "flex", alignItems: "center", gap: 6 }}>
                <Phone size={13} color={SLATE} /><strong style={{ color: INK }}>Emergency contact:</strong> {w.emergencyContact}
              </div>
            )}
          </div>
        )}
        {w.members?.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #f0f2f5" }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "#7d8a99", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>Family members ({w.members.length})</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {w.members.map((m) => (
                <div key={m.memberId} style={{ border: `1px solid ${BORDER}`, borderRadius: 13, padding: 13, background: "#fcfdfe" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, flexWrap: "wrap", gap: 4 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{m.name}</div>
                    <div style={{ fontSize: 11, color: "#9aa4b2" }}>{m.relation} · {calcAge(m.dob)}y · {m.gender} · {m.bloodGroup}</div>
                  </div>
                  <MemberChip label="Allergies" value={m.allergies} />
                  <MemberChip label="Medicines" value={m.medicines} />
                  <MemberChip label="Vaccinations" value={m.vaccinations} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  /* ── Tab content ─────────────────────────────────────────────────────── */
  const renderContent = () => {
    if (activeTab === "dashboard") {
      const memberDist = [
        { label: "Fathers", count: allMembersFlat.filter((m) => (m.relation || "").toLowerCase() === "father").length, color: SECONDARY },
        { label: "Mothers", count: allMembersFlat.filter((m) => (m.relation || "").toLowerCase() === "mother").length, color: ACCENT },
        { label: "Children", count: allMembersFlat.filter((m) => !["father", "mother"].includes((m.relation || "").toLowerCase())).length, color: VIOLET },
      ];
      const distTotal = Math.max(1, memberDist.reduce((a, b) => a + b.count, 0));
      let cumulative = 0;
      const donutSegments = memberDist.map((d) => {
        const start = (cumulative / distTotal) * 360;
        cumulative += d.count;
        const end = (cumulative / distTotal) * 360;
        return { ...d, start, end };
      });

      const statCards = [
        { label: "Total wallets", val: stats.total, Icon: FolderOpen, grad: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})` },
        { label: "Family members", val: stats.members, Icon: Users, grad: `linear-gradient(135deg, ${ACCENT}, #0ea472)` },
        { label: "Checkups due soon", val: stats.reminders, Icon: Clock, grad: `linear-gradient(135deg, ${AMBER}, #f97316)` },
      ];

      /* Quick actions bar — mirrors the reference dashboard image */
      const quickActions = [
        { label: "Add Report", Icon: FileText, color: PRIMARY, bg: PRIMARY_LIGHT, action: () => setActiveTab("reports") },
        { label: "Book Doctor", Icon: Calendar, color: ACCENT, bg: ACCENT_LIGHT, action: () => setActiveTab("reminders") },
        { label: "Add Medicine", Icon: Pill, color: AMBER, bg: AMBER_LIGHT, action: () => setActiveTab("prescriptions") },
        { label: "SOS Emergency", Icon: Siren, color: RED, bg: RED_LIGHT, action: () => setActiveTab("emergency") },
      ];

      const upcomingWallet = wallets.slice().sort((a, b) => daysUntil(a.nextCheckupDate) - daysUntil(b.nextCheckupDate))[0];

      return (
        <div>
          {/* Greeting hero — "Good morning" style banner */}
          <div style={{ background: `linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%)`, borderRadius: 22, padding: "24px 22px", marginBottom: 18, position: "relative", overflow: "hidden", boxShadow: "0 16px 44px rgba(37,99,235,0.24)", animation: "fadeUp 0.5s ease" }}>
            <div style={{ position: "absolute", top: -50, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.24) 0%, transparent 70%)", animation: "floatBlob 10s ease-in-out infinite" }} />
            <div style={{ position: "absolute", bottom: -70, left: "22%", width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)", animation: "floatBlob 12s ease-in-out infinite 0.6s" }} />
            <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
              <div>
                <div style={{ fontSize: 13, color: "#e8f4ff", fontWeight: 600, marginBottom: 4 }}>
                  👋 Good Evening
                </div>
                <div style={{ fontFamily: DISPLAY_FONT, fontSize: 22, fontWeight: 700, color: "#fff" }}>{user.name}</div>
                <div style={{ fontSize: 12, color: "#e0edff", marginTop: 6, fontStyle: "italic" }}>"Care smarter. Live healthier."</div>
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <span style={{ background: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "5px 11px", borderRadius: 99, display: "flex", alignItems: "center", gap: 5 }}>
                    <Users size={12} /> {stats.members} Members
                  </span>
                  <span style={{ background: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "5px 11px", borderRadius: 99, display: "flex", alignItems: "center", gap: 5 }}>
                    <Calendar size={12} /> {stats.reminders} Appointment{stats.reminders !== 1 ? "s" : ""} Today
                  </span>
                </div>
              </div>
              <div style={{ width: 56, height: 56, borderRadius: 17, background: "rgba(255,255,255,0.16)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.22)", flexShrink: 0 }}>
                <Heart size={26} color="#fff" strokeWidth={1.8} fill="rgba(255,255,255,0.2)" />
              </div>
            </div>
          </div>

          {/* Quick actions — 4 tappable cards, from reference design */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
            {quickActions.map((qa, i) => (
              <button key={qa.label} className="tap" onClick={qa.action} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: "14px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer", boxShadow: "0 2px 8px rgba(17,24,39,0.04)", animation: `fadeUp 0.4s ease ${i * 0.05}s backwards` }}>
                <span style={{ width: 38, height: 38, borderRadius: 12, background: qa.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <qa.Icon size={17} color={qa.color} strokeWidth={2} />
                </span>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#3d4552", textAlign: "center", lineHeight: 1.25 }}>{qa.label}</span>
              </button>
            ))}
          </div>

          {/* Stat cards — horizontal scroll */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20, overflowX: "auto", paddingBottom: 2, marginLeft: -2, paddingLeft: 2 }} className="no-scrollbar">
            {statCards.map((s, i) => (
              <div key={s.label} className="glass-card tap" style={{ borderRadius: 18, padding: "16px 18px", boxShadow: "0 8px 24px rgba(17,24,39,0.07)", minWidth: 148, flex: "0 0 auto", animation: `fadeUp 0.45s ease ${i * 0.06}s backwards` }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: s.grad, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12, boxShadow: "0 6px 14px rgba(37,99,235,0.2)" }}>
                  <s.Icon size={18} color="#fff" strokeWidth={2} />
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: INK, fontFamily: DISPLAY_FONT, lineHeight: 1 }}>{s.val}</div>
                <div style={{ fontSize: 11.5, color: "#667085", marginTop: 7, fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Today's alerts */}
          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 14.5, color: INK }}>
                <Bell size={16} color={AMBER} /> Today's alerts
              </div>
              <button onClick={() => setActiveTab("reminders")} style={{ background: "none", border: "none", color: PRIMARY, fontSize: 11.5, fontWeight: 700, cursor: "pointer", fontFamily: FONT_STACK }}>View all</button>
            </div>
            {upcomingWallet ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: AMBER_LIGHT, borderRadius: 11 }}>
                  <span style={iconBadge("#fde7c4")}><Pill size={14} color="#8a5a0a" /></span>
                  <span style={{ fontSize: 12.5, color: "#3d4552", flex: 1 }}>Medicine reminder pending review</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: PRIMARY_LIGHT, borderRadius: 11 }}>
                  <span style={iconBadge("#d7e6ff")}><Calendar size={14} color={PRIMARY} /></span>
                  <span style={{ fontSize: 12.5, color: "#3d4552", flex: 1 }}>{upcomingWallet.familyName}'s checkup — {upcomingWallet.nextCheckupDate}</span>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "12px 0", color: "#9aa4b2", fontSize: 12.5 }}>No alerts right now.</div>
            )}
          </div>

          {/* Donut chart */}
          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 14.5, color: INK, marginBottom: 16 }}>
              <Users size={16} color={ACCENT} /> Family composition
            </div>
            {distTotal <= 1 && memberDist.every((d) => d.count === 0) ? (
              <div style={{ textAlign: "center", padding: "20px 0", color: "#9aa4b2", fontSize: 12.5 }}>Add family members to see this chart.</div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
                <svg width="120" height="120" viewBox="0 0 140 140">
                  {donutSegments.map((seg) => {
                    if (seg.count === 0) return null;
                    const r = 55, cx = 70, cy = 70;
                    const toXY = (deg) => { const rad = ((deg - 90) * Math.PI) / 180; return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]; };
                    const [x1, y1] = toXY(seg.start);
                    const [x2, y2] = toXY(seg.end);
                    const largeArc = seg.end - seg.start > 180 ? 1 : 0;
                    return <path key={seg.label} d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`} fill={seg.color} opacity={0.9} />;
                  })}
                  <circle cx="70" cy="70" r="32" fill="#fff" />
                  <text x="70" y="66" textAnchor="middle" fontSize="20" fontWeight="800" fill={INK} fontFamily={DISPLAY_FONT}>{allMembersFlat.length}</text>
                  <text x="70" y="80" textAnchor="middle" fontSize="9" fill={SLATE} fontFamily={FONT_STACK}>members</text>
                </svg>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {memberDist.map((d) => (
                    <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, display: "inline-block" }} />
                      <span style={{ fontSize: 12, color: "#3d4552", fontWeight: 600 }}>{d.label}</span>
                      <span style={{ fontSize: 12, color: "#9aa4b2" }}>{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      );
    }

    if (activeTab === "search")
      return (
        <div>
          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><UserCircle size={16} color={PRIMARY} /></span>Find by name</div>
            <p style={{ fontSize: 12.5, color: "#7d8a99", marginTop: -12, marginBottom: 16 }}>Search across family names and individual member names.</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              <div style={{ position: "relative", flex: 1 }}>
                <UserCircle size={16} color={SLATE_LIGHT} style={iconLeftStyle} />
                <input placeholder="Enter a name…" value={searchName} onChange={(e) => setSearchName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearchByName()} style={{ ...inputStyle, paddingLeft: 40 }} />
              </div>
              <button className="tap" onClick={handleSearchByName} disabled={loading} style={btnPrimary}>{loading ? "…" : "Find"}</button>
            </div>
            {nameResults && nameResults.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {nameResults.map((r, i) => {
                  if (r.member) {
                    const m = r.member;
                    const bmi = calcBMI(m.height, m.weight);
                    return (
                      <div key={i} className="tap" style={{ ...card, borderLeft: `4px solid ${VIOLET}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, gap: 10 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                            <div style={{ width: 44, height: 44, borderRadius: "50%", background: `linear-gradient(135deg, ${VIOLET}, ${SECONDARY})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 17, color: "#fff", flexShrink: 0 }}>
                              {(m.name || "?").charAt(0).toUpperCase()}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontFamily: DISPLAY_FONT, fontSize: 16, fontWeight: 700, color: INK }}>{toTitleCase(m.name)}</div>
                              <div style={{ fontSize: 11.5, color: "#7d8a99", marginTop: 2 }}>{m.relation || "Member"} · {r.wallet.familyName} · Wallet #{r.wallet.walletId}</div>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
                          {[["Age", `${calcAge(m.dob)}y`], ["Gender", m.gender || "—"], ["Blood", m.bloodGroup || "—"], ["BMI", bmi || "—"]].map(([label, val]) => (
                            <div key={label} style={{ background: "#f7f9fb", borderRadius: 10, padding: "8px 4px", textAlign: "center" }}>
                              <div style={{ fontSize: 12.5, fontWeight: 700, color: INK }}>{val}</div>
                              <div style={{ fontSize: 9.5, color: "#9aa4b2", marginTop: 3, fontWeight: 600 }}>{label}</div>
                            </div>
                          ))}
                        </div>

                        <MemberChip label="Allergies" value={m.allergies} />
                        <MemberChip label="Medicines" value={m.medicines} />
                        <MemberChip label="Vaccinations" value={m.vaccinations} />

                        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                          <button className="tap" style={{ ...btnSecondary, flex: 1, justifyContent: "center" }} onClick={() => handleEditMember(r.wallet.walletId, m)}><Pencil size={13} /> Edit</button>
                          <button className="tap" style={{ ...btnDanger, flex: 1, justifyContent: "center" }} onClick={() => handleDeleteMember(r.wallet.walletId, m)}><Trash2 size={13} /> Delete</button>
                        </div>
                      </div>
                    );
                  }
                  // Matched on family name only — no specific member, show a minimal family summary
                  return (
                    <div key={i} className="tap" style={{ ...card, borderLeft: `4px solid ${PRIMARY}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontFamily: DISPLAY_FONT, fontSize: 15, fontWeight: 700, color: INK }}>{r.wallet.familyName}</div>
                        <div style={{ fontSize: 11.5, color: "#7d8a99", marginTop: 2 }}>#{r.wallet.walletId} · {r.wallet.city} · {r.wallet.members?.length || 0} members</div>
                      </div>
                      <ChevronRight size={16} color={SLATE_LIGHT} />
                    </div>
                  );
                })}
              </div>
            )}
            {nameResults && nameResults.length === 0 && <div style={{ textAlign: "center", padding: 24, color: "#9aa4b2", fontSize: 13 }}>No matches found</div>}
          </div>
        </div>
      );

    if (activeTab === "records") {
      return (
        <div>
          <div className="glass-card" style={{ ...glassCard, textAlign: "center", padding: 24, marginBottom: 16 }}>
            <ClipboardList size={22} color="#bcd" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 12.5, color: "#9aa4b2" }}>Health records combine reports, prescriptions and vaccination history — add more from the Medical Reports and Medicines tabs.</div>
          </div>

          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><FileText size={16} color={PRIMARY} /></span>Medical reports ({reports.length})</div>
            {reports.length === 0 ? (
              <div style={{ textAlign: "center", padding: 22, color: "#9aa4b2", fontSize: 13 }}>No reports saved yet — add one from the Medical Reports tab.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {reports.map((r) => (
                  <div key={r.reportId} style={{ border: `1px solid ${BORDER}`, borderRadius: 13, padding: 13, background: "#fcfdfe" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{r.reportName}</div>
                        <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 2 }}>#{r.walletId} · {r.memberName} · {r.reportType || "General"} · {r.reportDate || "no date"}</div>
                        {r.doctorName && <div style={{ fontSize: 11.5, color: "#7d8a99", marginTop: 2 }}>Dr. {r.doctorName}</div>}
                      </div>
                      {r.attachment && (
                        <a href={r.attachment.url} target="_blank" rel="noreferrer" style={{ color: PRIMARY, fontWeight: 600, fontSize: 12, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0 }}><Eye size={12} /> View</a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><Pill size={16} color={ACCENT} /></span>Prescriptions ({prescriptions.length})</div>
            {prescriptions.length === 0 ? (
              <div style={{ textAlign: "center", padding: 22, color: "#9aa4b2", fontSize: 13 }}>No prescriptions saved yet — add one from the Medicines tab.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {prescriptions.map((p) => (
                  <div key={p.prescriptionId} style={{ border: `1px solid ${BORDER}`, borderRadius: 13, padding: 14, background: "#fcfdfe" }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{p.memberName}</div>
                    <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 2 }}>Wallet #{p.walletId} · Dr. {p.doctorName} · {p.date}</div>
                    {p.transcript && <p style={{ fontSize: 13, color: "#3d4552", marginTop: 10, marginBottom: 0, lineHeight: 1.5, background: "#f7f9fb", borderRadius: 9, padding: 10 }}>{p.transcript}</p>}
                    {p.notes && <p style={{ fontSize: 12.5, color: "#7d8a99", marginTop: 8, marginBottom: 0 }}>{p.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === "analytics") {
      const heights = allMembersFlat.filter((m) => m.height && m.weight);
      const maxBmiScale = 40;
      const bmiRanges = [
        { label: "Underweight", range: "< 18.5", color: SECONDARY },
        { label: "Normal", range: "18.5 – 24.9", color: ACCENT },
        { label: "Overweight", range: "25 – 29.9", color: AMBER },
        { label: "Obese", range: "30+", color: RED },
      ];
      return (
        <div>
          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><BarChart3 size={16} color={PRIMARY} /></span>BMI chart</div>
            {heights.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: "#9aa4b2", fontSize: 13 }}>Add height and weight to family members to see the BMI chart here.</div>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 180, padding: "0 4px", overflowX: "auto" }} className="no-scrollbar">
                  {heights.map((m) => {
                    const bmi = parseFloat(calcBMI(m.height, m.weight));
                    const bmiColor = bmi < 18.5 ? SECONDARY : bmi < 25 ? ACCENT : bmi < 30 ? AMBER : RED;
                    const barHeightPct = Math.min(100, (bmi / maxBmiScale) * 100);
                    return (
                      <div key={m.memberId} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 0 auto", width: 46 }}>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: bmiColor, marginBottom: 6 }}>{bmi}</div>
                        <div style={{ width: 26, height: 130, background: "#f0f2f5", borderRadius: 8, display: "flex", alignItems: "flex-end", overflow: "hidden" }}>
                          <div style={{ width: "100%", height: `${barHeightPct}%`, background: `linear-gradient(180deg, ${bmiColor}, ${bmiColor}cc)`, borderRadius: "8px 8px 0 0", transition: "height 0.4s ease" }} />
                        </div>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: "#3d4552", marginTop: 8, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 46 }}>{m.name}</div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18, paddingTop: 16, borderTop: "1px solid #f0f2f5" }}>
                  {bmiRanges.map((r) => (
                    <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 9, height: 9, borderRadius: 3, background: r.color, display: "inline-block" }} />
                      <span style={{ fontSize: 11, color: "#3d4552", fontWeight: 600 }}>{r.label}</span>
                      <span style={{ fontSize: 10.5, color: "#9aa4b2" }}>({r.range})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><BarChart3 size={16} color={ACCENT} /></span>Family BMI overview</div>
            {heights.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: "#9aa4b2", fontSize: 13 }}>Add height and weight to family members to see BMI trends here.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {heights.map((m) => {
                  const bmi = calcBMI(m.height, m.weight);
                  const bmiColor = bmi < 18.5 ? SECONDARY : bmi < 25 ? ACCENT : bmi < 30 ? AMBER : RED;
                  return (
                    <div key={m.memberId} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: `1px solid ${BORDER}`, borderRadius: 13, background: "#fcfdfe" }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{m.name}</div>
                        <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 2 }}>{m.height}cm · {m.weight}kg</div>
                      </div>
                      <span style={{ background: `${bmiColor}18`, color: bmiColor, fontWeight: 800, fontSize: 13, padding: "6px 13px", borderRadius: 99 }}>BMI {bmi}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === "emergency") {
      const anyContacts = wallets.some((w) => w.emergencyContact || (w.emergencyContacts || []).length > 0);
      return (
        <div>
          <div className="glass-card" style={{ ...glassCard, background: RED_LIGHT, border: "1.5px solid #f3c8c8" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={iconBadge("#fce2e2")}><Siren size={18} color={RED} /></span>
              <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 16, color: "#8f1f1f" }}>Emergency contacts</div>
            </div>

            {wallets.map((w) => {
              const contacts = w.emergencyContacts?.length
                ? w.emergencyContacts
                : w.emergencyContact
                ? [{ name: w.familyName, phone: w.emergencyContact, address: "" }]
                : [];
              return contacts.map((c, i) => (
                <a key={`${w.walletId}-${i}`} href={`tel:${c.phone}`} className="tap" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: "#fff", borderRadius: 13, marginBottom: 8, textDecoration: "none" }}>
                  <span style={iconBadge(RED_LIGHT)}><Phone size={14} color={RED} /></span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: INK }}>{c.name || w.familyName}</div>
                    <div style={{ fontSize: 12, color: SLATE }}>{c.phone}{c.address ? ` · ${c.address}` : ""}</div>
                    <div style={{ fontSize: 10.5, color: "#9aa4b2", marginTop: 1 }}>{w.familyName}</div>
                  </div>
                </a>
              ));
            })}

            {!anyContacts && <div style={{ textAlign: "center", padding: 20, color: "#9aa4b2", fontSize: 13 }}>No emergency contacts saved yet.</div>}
          </div>
        </div>
      );
    }

    if (activeTab === "settings") {
      const secToggle = (label, desc, Icon, key) => (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: `1px solid ${BORDER}`, borderRadius: 13, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
            <span style={iconBadge(PRIMARY_LIGHT)}><Icon size={15} color={PRIMARY} /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: INK }}>{label}</div>
              {desc && <div style={{ fontSize: 11.5, color: SLATE, marginTop: 1 }}>{desc}</div>}
            </div>
          </div>
          <button type="button" className="tap" onClick={() => setSecuritySettings((s) => ({ ...s, [key]: !s[key] }))} style={{ width: 40, height: 22, borderRadius: 99, border: "none", background: securitySettings[key] ? BTN_GRADIENT : "#e4e7ec", position: "relative", cursor: "pointer", flexShrink: 0 }} aria-label={`Toggle ${label}`}>
            <span style={{ position: "absolute", top: 2, left: securitySettings[key] ? 20 : 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
          </button>
        </div>
      );

      return (
        <div>
          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><ShieldCheck size={16} color={PRIMARY} /></span>Privacy &amp; Security</div>

            {secToggle("Face ID / Fingerprint", "Use biometrics to unlock the app", Eye, "biometric")}
            {secToggle("PIN lock", "Require a 4-digit PIN on launch", Lock, "pinLock")}

            {securitySettings.pinLock && (
              <div style={{ border: `1px dashed ${BORDER}`, borderRadius: 12, padding: "10px 14px", marginBottom: 10, marginTop: -2, background: "#f7f9fb" }}>
                <div style={{ fontSize: 11.5, color: SLATE, marginBottom: 8 }}>Set a 4-digit PIN</div>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="••••"
                  value={securitySettings.pin}
                  onChange={(e) => setSecuritySettings((s) => ({ ...s, pin: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                  style={{ ...inputStyle, letterSpacing: 6, width: 100, textAlign: "center" }}
                />
              </div>
            )}

            {secToggle("Auto logout", "Sign out automatically after inactivity", Clock, "autoLogout")}
            {securitySettings.autoLogout && (
              <div style={{ marginBottom: 10, marginTop: -2 }}>
                <Field label="Auto logout after">
                  <select
                    value={securitySettings.autoLogoutMinutes}
                    onChange={(e) => setSecuritySettings((s) => ({ ...s, autoLogoutMinutes: e.target.value }))}
                    style={selectStyle}
                  >
                    {["1", "5", "15", "30", "60"].map((m) => (
                      <option key={m} value={m}>{m} minute{m !== "1" ? "s" : ""}</option>
                    ))}
                  </select>
                </Field>
              </div>
            )}

            {secToggle("Two-factor authentication", "Extra verification step at sign in", ShieldCheck, "twoFactor")}
          </div>

          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><Clock size={16} color={ACCENT} /></span>Login history</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { device: "iPhone 15 Pro · Safari", loc: "Hyderabad, IN", time: "Today, 09:41 AM", current: true },
                { device: "Chrome · Windows", loc: "Hyderabad, IN", time: "Yesterday, 07:12 PM" },
                { device: "Chrome · macOS", loc: "Hyderabad, IN", time: "3 days ago, 11:05 AM" },
              ].map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 13px", background: "#fcfdfe", border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span style={iconBadge(l.current ? ACCENT_LIGHT : "#f4f6f8")}>{l.current ? <CheckCircle2 size={14} color={ACCENT} /> : <Clock size={14} color={SLATE} />}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: INK }}>{l.device}{l.current && <span style={{ color: ACCENT, fontWeight: 700 }}> · Current</span>}</div>
                      <div style={{ fontSize: 11, color: SLATE, marginTop: 1 }}>{l.loc} · {l.time}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ ...glassCard, marginBottom: 16 }}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><Users size={16} color={PRIMARY} /></span>Trusted devices</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { device: "iPhone 15 Pro", added: "Added Jul 02, 2026", current: true },
                { device: "MacBook Pro (Work)", added: "Added Jun 18, 2026" },
              ].map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 13px", background: "#fcfdfe", border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: INK }}>{d.device}{d.current && <span style={{ color: ACCENT, fontWeight: 700 }}> · This device</span>}</div>
                    <div style={{ fontSize: 11, color: SLATE, marginTop: 1 }}>{d.added}</div>
                  </div>
                  {!d.current && (
                    <button className="tap" style={{ ...btnDanger, padding: "6px 11px", fontSize: 11.5 }} onClick={() => showToast(`${d.device} removed`)}>
                      <X size={12} /> Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><ShieldCheck size={16} color={ACCENT} /></span>Data encryption status</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 15px", background: ACCENT_LIGHT, border: "1px solid #b7ecd6", borderRadius: 13 }}>
              <span style={{ width: 36, height: 36, borderRadius: 11, background: "#d5f7e8", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ShieldCheck size={18} color={ACCENT} />
              </span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0f6b3f" }}>All data encrypted</div>
                <div style={{ fontSize: 11.5, color: "#2f7d5c", marginTop: 2 }}>256-bit AES encryption at rest · TLS 1.3 in transit · HIPAA compliant</div>
              </div>
            </div>
          </div>
        </div>
      );
    }


    if (activeTab === "members") {
      const healthScoreFor = (m) => {
        let score = 88;
        score -= (m.allergies || []).filter((a) => a && a !== "None").length * 4;
        score -= (m.medicines || []).filter(Boolean).length * 3;
        score -= (m.memberId || 0) % 7;
        return Math.max(52, Math.min(97, score));
      };
      const avatarGradients = [
        `linear-gradient(135deg, ${SECONDARY}, ${ACCENT})`,
        `linear-gradient(135deg, ${ACCENT}, ${VIOLET})`,
        `linear-gradient(135deg, ${VIOLET}, ${SECONDARY})`,
        `linear-gradient(135deg, ${AMBER}, ${ACCENT})`,
      ];

      return (
        <div>
          <div className="glass-card" style={{ ...glassCard, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 15.5, color: INK, display: "flex", alignItems: "center", gap: 9 }}>
              <span style={iconBadge(ACCENT_LIGHT)}><Users size={16} color={ACCENT} /></span>
              Family ({allMembersFlat.length})
            </div>
            <button className="tap" style={{ ...btnPrimary, padding: "10px 16px" }} onClick={() => { setEditingMember(null); setMemberForm(emptyMemberForm); setShowMemberModal(true); }}>
              <Plus size={15} /> Add
            </button>
          </div>

          {allMembersFlat.length === 0 ? (
            <div className="glass-card" style={{ ...glassCard, textAlign: "center", padding: 40, color: "#9aa4b2" }}>
              <Users size={26} color="#bcd" style={{ marginBottom: 10 }} />
              <div style={{ fontSize: 13 }}>No family members added yet — tap "Add" to get started.</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
              {allMembersFlat.map((m, i) => {
                const score = healthScoreFor(m);
                const activeAllergies = (m.allergies || []).filter((a) => a && a !== "None");
                const grad = avatarGradients[i % avatarGradients.length];
                const bmi = calcBMI(m.height, m.weight);
                return (
                  <div key={m.memberId} className="glass-card tap" style={{ borderRadius: 20, overflow: "hidden", boxShadow: "0 8px 28px rgba(17,24,39,0.07)", animation: `fadeUp 0.4s ease ${i * 0.05}s backwards` }}>
                    <div style={{ background: grad, padding: "16px 18px", position: "relative", display: "flex", justifyContent: "flex-end", height: 54 }}>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", fontFamily: DISPLAY_FONT, lineHeight: 1 }}>{score}</div>
                        <div style={{ fontSize: 9.5, color: "rgba(255,255,255,0.85)", fontWeight: 600, marginTop: 2, whiteSpace: "nowrap" }}>Health Score</div>
                      </div>
                    </div>
                    <div style={{ padding: "0 18px 18px", marginTop: -22 }}>
                      <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fff", border: "3px solid #fff", boxShadow: "0 4px 14px rgba(17,24,39,0.16)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 19, color: "#fff", backgroundImage: grad, marginBottom: 11 }}>
                        {(m.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 15.5, color: INK }}>{toTitleCase(m.name)}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, marginBottom: 13, flexWrap: "wrap" }}>
                        <span style={{ background: PRIMARY_LIGHT, color: PRIMARY, fontSize: 10, fontWeight: 800, padding: "3px 9px", borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.relation || "Member"}</span>
                        <span style={{ fontSize: 12, color: SLATE }}>{calcAge(m.dob)}y · {m.gender || "—"}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 7, marginBottom: 13 }}>
                        {[["Blood", m.bloodGroup || "—"], ["Height", m.height ? `${m.height}cm` : "—"], ["Weight", m.weight ? `${m.weight}kg` : "—"], ["BMI", bmi || "—"]].map(([label, val]) => (
                          <div key={label} style={{ background: "#f7f9fb", borderRadius: 10, padding: "7px 4px", textAlign: "center" }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: INK }}>{val}</div>
                            <div style={{ fontSize: 9, color: "#9aa4b2", marginTop: 2, fontWeight: 600 }}>{label}</div>
                          </div>
                        ))}
                      </div>
                      {activeAllergies.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                          {activeAllergies.map((a, ai) => (
                            <span key={ai} style={{ background: RED_LIGHT, color: RED, fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.02em" }}>{a}</span>
                          ))}
                        </div>
                      )}
                      {(m.medicines || []).filter(Boolean).length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                          {m.medicines.filter(Boolean).map((med, mi) => (
                            <span key={mi} style={{ background: AMBER_LIGHT, color: "#8a5a0a", fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.02em" }}>{med}</span>
                          ))}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="tap" style={{ ...btnSecondary, flex: 1, justifyContent: "center", background: PRIMARY_LIGHT, border: "none", color: PRIMARY }} onClick={() => handleEditMember(m.walletId, m)}><Eye size={13} /> View</button>
                        <button className="tap" style={{ ...btnSecondary, padding: "10px 13px" }} onClick={() => handleEditMember(m.walletId, m)} aria-label="Edit member"><Pencil size={13} /></button>
                        <button className="tap" style={{ ...btnDanger, padding: "10px 13px" }} onClick={() => handleDeleteMember(m.walletId, m)} aria-label="Delete member"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <BottomSheet open={showMemberModal} onClose={cancelMemberEdit} title={editingMember ? "Edit Family Member" : "Add Family Member"} subtitle={editingMember ? "Update this profile's health details" : "Create a new health profile"} icon={<span style={iconBadge(PRIMARY_LIGHT)}>{editingMember ? <Pencil size={16} color={PRIMARY} /> : <Plus size={16} color={PRIMARY} />}</span>}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
              <Field label="Wallet ID *">
                <select
                  value={memberForm.walletId}
                  onChange={(e) => setMemberForm({ ...memberForm, walletId: e.target.value })}
                  style={selectStyle}
                  disabled={!!editingMember}
                >
                  <option value="">Select a wallet…</option>
                  {wallets.map((w) => (
                    <option key={w.walletId} value={w.walletId}>#{w.walletId} · {w.familyName}</option>
                  ))}
                </select>
              </Field>
              <Field label="Member name *">
                <input placeholder="Full name" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} style={inputStyle} />
              </Field>
              <Field label="Date of birth *">
                <DateField value={memberForm.dob} max={new Date().toISOString().split("T")[0]} onChange={(v) => setMemberForm({ ...memberForm, dob: v })} style={inputStyle} />
                {memberForm.dob && <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 5 }}>Age: {calcAge(memberForm.dob)} years</div>}
              </Field>
              <Field label="Gender">
                <GenderSelect value={memberForm.gender} onChange={(v) => setMemberForm({ ...memberForm, gender: v })} name="member-gender" />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Field label="Blood group">
                  <input placeholder="e.g. O+" value={memberForm.bloodGroup} onChange={(e) => setMemberForm({ ...memberForm, bloodGroup: e.target.value })} style={inputStyle} />
                </Field>
                <Field label="Relation">
                  <input placeholder="e.g. Father" value={memberForm.relation} onChange={(e) => setMemberForm({ ...memberForm, relation: e.target.value })} style={inputStyle} />
                </Field>
              </div>

              {/* Weight & Height — with live BMI feedback */}
              <div style={{ border: `1.5px solid ${PRIMARY_LIGHT}`, background: "#f8fbff", borderRadius: 13, padding: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                  <Ruler size={13} /> Height & weight
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <Field label="Height (cm)">
                    <div style={{ position: "relative" }}>
                      <Ruler size={15} color={SLATE_LIGHT} style={iconLeftStyle} />
                      <input type="number" placeholder="e.g. 175" value={memberForm.height} onChange={(e) => setMemberForm({ ...memberForm, height: e.target.value })} style={{ ...inputStyle, paddingLeft: 38 }} />
                    </div>
                  </Field>
                  <Field label="Weight (kg)">
                    <div style={{ position: "relative" }}>
                      <Weight size={15} color={SLATE_LIGHT} style={iconLeftStyle} />
                      <input type="number" placeholder="e.g. 68" value={memberForm.weight} onChange={(e) => setMemberForm({ ...memberForm, weight: e.target.value })} style={{ ...inputStyle, paddingLeft: 38 }} />
                    </div>
                  </Field>
                </div>
                {calcBMI(memberForm.height, memberForm.weight) && (
                  <div style={{ marginTop: 10, fontSize: 12, color: "#3d4552", fontWeight: 600 }}>
                    Estimated BMI: <span style={{ color: PRIMARY, fontWeight: 800 }}>{calcBMI(memberForm.height, memberForm.weight)}</span>
                  </div>
                )}
              </div>

              <Field label="Allergies (comma separated)">
                <input placeholder="Dust, Peanuts" value={memberForm.allergies} onChange={(e) => setMemberForm({ ...memberForm, allergies: e.target.value })} style={inputStyle} />
              </Field>
              <Field label="Medicines">
                <input placeholder="BP Tablet, Vitamin D" value={memberForm.medicines} onChange={(e) => setMemberForm({ ...memberForm, medicines: e.target.value })} style={inputStyle} />
              </Field>
              <Field label="Vaccinations">
                <input placeholder="COVID-19, Tetanus" value={memberForm.vaccinations} onChange={(e) => setMemberForm({ ...memberForm, vaccinations: e.target.value })} style={inputStyle} />
              </Field>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
              <button className="tap" style={btnSecondary} onClick={cancelMemberEdit}>Cancel</button>
              <button className="tap" style={{ ...btnPrimary, flex: 1, justifyContent: "center" }} onClick={editingMember ? handleUpdateMember : handleAddMember} disabled={loading}>
                {loading ? "Saving…" : editingMember ? "Update Member" : "Add Member"}
              </button>
            </div>
          </BottomSheet>
        </div>
      );
    }

    if (activeTab === "reports") {
      /* Dropdowns for wallet/member selection — mirrors Prescriptions tab */
      const selectedReportWallet = wallets.find((w) => String(w.walletId) === String(reportForm.walletId));
      const membersForReportWallet = selectedReportWallet?.members || [];

      return (
        <div>
          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><FileText size={16} color={PRIMARY} /></span>Add medical report</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
              <Field label="Wallet *">
                <select
                  value={reportForm.walletId}
                  onChange={(e) => setReportForm({ ...reportForm, walletId: e.target.value, memberName: "" })}
                  style={selectStyle}
                >
                  <option value="">Select a wallet…</option>
                  {wallets.map((w) => (
                    <option key={w.walletId} value={w.walletId}>#{w.walletId} · {w.familyName}</option>
                  ))}
                </select>
              </Field>
              <Field label="Member name *">
                <select
                  value={reportForm.memberName}
                  onChange={(e) => setReportForm({ ...reportForm, memberName: e.target.value })}
                  style={selectStyle}
                  disabled={!reportForm.walletId}
                >
                  <option value="">{reportForm.walletId ? "Select a member…" : "Select a wallet first"}</option>
                  {membersForReportWallet.map((m) => (
                    <option key={m.memberId} value={m.name}>{m.name} ({m.relation})</option>
                  ))}
                </select>
              </Field>
              <Field label="Report name">
                <input placeholder="e.g. Blood Test" value={reportForm.reportName} onChange={(e) => setReportForm({ ...reportForm, reportName: e.target.value })} style={inputStyle} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Field label="Report type">
                  <input placeholder="e.g. Lab test" value={reportForm.reportType} onChange={(e) => setReportForm({ ...reportForm, reportType: e.target.value })} style={inputStyle} />
                </Field>
                <Field label="Report date">
                  <DateField value={reportForm.reportDate} onChange={(v) => setReportForm({ ...reportForm, reportDate: v })} style={inputStyle} />
                </Field>
              </div>
              <Field label="Doctor name">
                <input placeholder="Doctor name" value={reportForm.doctorName} onChange={(e) => setReportForm({ ...reportForm, doctorName: e.target.value })} style={inputStyle} />
              </Field>
            </div>
            <div style={{ marginTop: 16 }}>
              <Field label="Attach report">
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input ref={fileInputRef} type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={handleReportFileSelect} />
                  <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleReportFileSelect} />
                  <button type="button" className="tap" style={{ ...btnSecondary, flex: 1, justifyContent: "center" }} onClick={() => cameraInputRef.current?.click()}><Camera size={14} /> Take photo</button>
                  <button type="button" className="tap" style={{ ...btnSecondary, flex: 1, justifyContent: "center" }} onClick={() => fileInputRef.current?.click()}><Upload size={14} /> Choose file</button>
                </div>
                {reportFile && (
                  <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10, background: "#f7f9fb", border: `1px solid ${BORDER}`, borderRadius: 11, padding: "8px 12px" }}>
                    {reportFile.kind === "image" ? <img src={reportFile.url} alt={reportFile.name} style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 7 }} /> : <FileText size={18} color={SLATE} />}
                    <span style={{ fontSize: 12.5, color: "#3d4552", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{reportFile.name}</span>
                    <button type="button" className="tap" onClick={removeReportFile} style={{ ...btnDanger, padding: "4px 10px", fontSize: 12 }}><X size={12} /> Remove</button>
                  </div>
                )}
              </Field>
            </div>
            <button className="tap" style={{ ...btnPrimary, marginTop: 18, width: "100%" }} onClick={handleAddReport}><Plus size={15} /> Add report</button>
          </div>

          <div style={{ height: 18 }} />

          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><FileText size={16} color={ACCENT} /></span>Saved reports ({reports.length})</div>
            {reports.length === 0 ? (
              <div style={{ textAlign: "center", padding: 28, color: "#9aa4b2", fontSize: 13 }}>No reports saved yet</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {reports.map((r) => (
                  <div key={r.reportId} style={{ border: `1px solid ${BORDER}`, borderRadius: 13, padding: 13, background: "#fcfdfe" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{r.reportName}</div>
                        <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 2 }}>#{r.walletId} · {r.memberName} · {r.reportDate || "no date"}</div>
                      </div>
                      {r.attachment && (
                        <a href={r.attachment.url} target="_blank" rel="noreferrer" style={{ color: PRIMARY, fontWeight: 600, fontSize: 12, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0 }}><Eye size={12} /> View</a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === "prescriptions") {
      /* Dropdowns for wallet/member selection */
      const selectedWallet = wallets.find((w) => String(w.walletId) === String(prescriptionForm.walletId));
      const membersForWallet = selectedWallet?.members || [];

      return (
        <div>
          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><Pill size={16} color={PRIMARY} /></span>Record a prescription</div>
            <p style={{ fontSize: 12.5, color: "#7d8a99", marginTop: -12, marginBottom: 18 }}>Doctors can't always write it down — record what they say, or convert it to text.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
              <Field label="Wallet ID *">
                <select
                  value={prescriptionForm.walletId}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, walletId: e.target.value, memberName: "" })}
                  style={selectStyle}
                >
                  <option value="">Select a wallet…</option>
                  {wallets.map((w) => (
                    <option key={w.walletId} value={w.walletId}>#{w.walletId} · {w.familyName}</option>
                  ))}
                </select>
              </Field>
              <Field label="Member name *">
                <select
                  value={prescriptionForm.memberName}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, memberName: e.target.value })}
                  style={selectStyle}
                  disabled={!prescriptionForm.walletId}
                >
                  <option value="">{prescriptionForm.walletId ? "Select a member…" : "Select a wallet first"}</option>
                  {membersForWallet.map((m) => (
                    <option key={m.memberId} value={m.name}>{m.name} ({m.relation})</option>
                  ))}
                </select>
              </Field>
              <Field label="Doctor name *">
                <input placeholder="Doctor name" value={prescriptionForm.doctorName} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, doctorName: e.target.value })} style={inputStyle} />
              </Field>
            </div>

            <div style={{ marginTop: 18, padding: 16, borderRadius: 16, background: `linear-gradient(135deg, #f4f7fd, ${PRIMARY_LIGHT})`, border: "1px solid #e3ebf7" }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#3d4552", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                <Volume2 size={14} color={PRIMARY} /> Voice options
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {!prescIsRecording ? (
                  <button type="button" className="tap" onClick={startPrescAudioRecording} style={{ ...btnSecondary, flex: "1 1 45%" }}><Mic size={14} /> Record voice</button>
                ) : (
                  <button type="button" className="tap" onClick={stopPrescAudioRecording} style={{ ...btnDanger, flex: "1 1 45%", animation: "pulseRing 1.4s infinite" }}><Square size={12} fill="#c23f3f" /> Stop ({formatSeconds(prescRecordSeconds)})</button>
                )}
                {!prescIsTranscribing ? (
                  <button type="button" className="tap" onClick={startPrescTranscription} style={{ ...btnPrimary, flex: "1 1 45%" }}><Languages size={14} /> Speech to text</button>
                ) : (
                  <button type="button" className="tap" onClick={stopPrescTranscription} style={{ ...btnDanger, flex: "1 1 45%", animation: "pulseRing 1.4s infinite" }}><Square size={12} fill="#c23f3f" /> Stop</button>
                )}
              </div>
              {prescAudio && (
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 11, padding: "10px 12px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12.5, color: "#3d4552", fontWeight: 600 }}>{prescAudio.name}</span>
                  <audio controls src={prescAudio.url} style={{ height: 32, flex: 1, minWidth: 160 }} />
                  <button type="button" className="tap" onClick={removePrescAudio} style={{ ...btnDanger, padding: "4px 10px", fontSize: 12 }}><X size={12} /> Remove</button>
                </div>
              )}
              {(prescTranscript || prescIsTranscribing) && (
                <div style={{ marginTop: 12, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 11, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#9aa4b2", textTransform: "uppercase", letterSpacing: "0.05em" }}>Transcript {prescIsTranscribing && "· listening…"}</span>
                    {prescTranscript && !prescIsTranscribing && <button type="button" className="tap" onClick={clearPrescTranscript} style={{ ...btnDanger, padding: "3px 9px", fontSize: 11 }}>Clear</button>}
                  </div>
                  <p style={{ fontSize: 13, color: INK, margin: 0, lineHeight: 1.5, minHeight: 20 }}>{prescTranscript || <span style={{ color: "#9aa4b2" }}>Speak now…</span>}</p>
                </div>
              )}
            </div>

            <div style={{ marginTop: 14 }}>
              <Field label="Additional notes (optional)">
                <input placeholder="Anything else to add…" value={prescriptionForm.notes} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, notes: e.target.value })} style={inputStyle} />
              </Field>
            </div>

            <button className="tap" style={{ ...btnPrimary, marginTop: 18, width: "100%" }} onClick={handleAddPrescription}><CheckCircle2 size={15} /> Save prescription</button>
          </div>

          <div style={{ height: 18 }} />

          <div className="glass-card" style={glassCard}>
            <div style={sectionTitle}><span style={iconBadge(ACCENT_LIGHT)}><Pill size={16} color={ACCENT} /></span>Saved prescriptions ({prescriptions.length})</div>
            {prescriptions.length === 0 ? (
              <div style={{ textAlign: "center", padding: 28, color: "#9aa4b2", fontSize: 13 }}>No prescriptions saved yet</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {prescriptions.map((p) => (
                  <div key={p.prescriptionId} className="tap" style={{ border: `1px solid ${BORDER}`, borderRadius: 13, padding: 14, background: "#fcfdfe" }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{p.memberName}</div>
                    <div style={{ fontSize: 11.5, color: "#9aa4b2", marginTop: 2 }}>Wallet #{p.walletId} · Dr. {p.doctorName} · {p.date}</div>
                    {p.audio && <div style={{ marginTop: 10 }}><audio controls src={p.audio.url} style={{ height: 32, width: "100%" }} /></div>}
                    {p.transcript && <p style={{ fontSize: 13, color: "#3d4552", marginTop: 10, marginBottom: 0, lineHeight: 1.5, background: "#f7f9fb", borderRadius: 9, padding: 10 }}>{p.transcript}</p>}
                    {p.notes && <p style={{ fontSize: 12.5, color: "#7d8a99", marginTop: 8, marginBottom: 0 }}>{p.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === "reminders") {
      const due = wallets.map((w) => ({ ...w, days: daysUntil(w.nextCheckupDate) })).filter((w) => w.days <= 60).sort((a, b) => a.days - b.days);
      return (
        <div>
          <div style={sectionTitle}><span style={iconBadge(PRIMARY_LIGHT)}><Bell size={16} color={PRIMARY} /></span>Upcoming checkup reminders</div>
          {due.length === 0 ? (
            <div className="glass-card" style={{ ...glassCard, textAlign: "center", padding: 40, color: "#9aa4b2" }}>
              <CheckCircle2 size={26} color="#bcd" style={{ marginBottom: 10 }} />
              <div style={{ fontSize: 13 }}>No checkups due in the next 60 days</div>
            </div>
          ) : (
            due.map((w, i) => {
              const urgency = w.days < 7 ? { border: "1.5px solid #f3c8c8", bg: RED_LIGHT, tag: RED, tagBg: "#fce9e9" } : w.days < 30 ? { border: "1.5px solid #fbdca0", bg: AMBER_LIGHT, tag: "#c07b12", tagBg: "#fdf1de" } : { border: "1.5px solid #b7ecd6", bg: ACCENT_LIGHT, tag: ACCENT, tagBg: "#d5f7e8" };
              return (
                <div key={w.walletId} className="tap" style={{ background: urgency.bg, border: urgency.border, borderRadius: 16, padding: "15px 16px", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, animation: `fadeUp 0.4s ease ${i * 0.05}s backwards` }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: INK }}>{w.familyName}</div>
                    <div style={{ fontSize: 11.5, color: "#7d8a99", marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}><MapPin size={11} /> {w.city} <Droplet size={10} fill={SLATE} /> {w.bloodGroup}</div>
                    <div style={{ fontSize: 11.5, color: "#57626f", marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}><Calendar size={11} /> {w.nextCheckupDate}</div>
                  </div>
                  <span style={{ background: urgency.tagBg, color: urgency.tag, fontWeight: 800, fontSize: 12, padding: "6px 13px", borderRadius: 99, whiteSpace: "nowrap", flexShrink: 0 }}>
                    {w.days <= 0 ? "Overdue" : w.days === 1 ? "Tomorrow" : `${w.days}d`}
                  </span>
                </div>
              );
            })
          )}
        </div>
      );
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: BG, fontFamily: FONT_STACK, display: "flex" }}>
      <style>{GLOBAL_STYLES}</style>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* ── Sidebar (desktop) — mirrors the reference design's left nav ── */}
      <div
        style={{
          width: 240, flexShrink: 0, background: SIDEBAR_BG, color: SIDEBAR_INK,
          display: "flex", flexDirection: "column", position: "sticky", top: 0,
          height: "100vh", overflowY: "auto",
        }}
        className="scroll-thin"
      >
        <div style={{ padding: "20px 18px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <HospitalLogo size={34} rounded={10} />
          <div>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 14.5, color: "#fff" }}>FamilyHealth</div>
            <div style={{ fontSize: 10, color: "#8a97ab" }}>Health Wallet</div>
          </div>
        </div>

        <div style={{ padding: "14px 12px", fontSize: 10.5, fontWeight: 700, color: "#5c6b81", textTransform: "uppercase", letterSpacing: "0.06em" }}>Main menu</div>
        <div style={{ padding: "0 10px", display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
          {navItems.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                className="tap sidebar-item"
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 10,
                  background: active ? "rgba(37,99,235,0.22)" : "transparent", border: "none",
                  color: active ? "#fff" : SIDEBAR_INK, cursor: "pointer", fontFamily: FONT_STACK,
                  fontSize: 13, fontWeight: active ? 700 : 500, textAlign: "left",
                  borderLeft: active ? `3px solid ${SECONDARY}` : "3px solid transparent",
                }}
              >
                <t.Icon size={16} strokeWidth={active ? 2.3 : 2} />
                <span style={{ flex: 1 }}>{t.label}</span>
                {t.badge ? (
                  <span style={{ background: active ? "#fff" : RED, color: active ? PRIMARY : "#fff", fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 99 }}>{t.badge}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div style={{ padding: "10px 12px", fontSize: 10.5, fontWeight: 700, color: "#5c6b81", textTransform: "uppercase", letterSpacing: "0.06em" }}>Account</div>
        <div style={{ padding: "0 10px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
          {bottomNavItems.map((t) => {
            const active = activeTab === t.id;
            return (
              <button key={t.id} className="tap sidebar-item" onClick={() => setActiveTab(t.id)} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 10, background: active ? "rgba(37,99,235,0.22)" : "transparent", border: "none", color: active ? "#fff" : SIDEBAR_INK, cursor: "pointer", fontFamily: FONT_STACK, fontSize: 13, fontWeight: active ? 700 : 500, textAlign: "left" }}>
                <t.Icon size={16} />
                <span>{t.label}</span>
              </button>
            );
          })}
          <button className="tap sidebar-item" onClick={() => setUser(null)} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 10, background: "transparent", border: "none", color: "#ef8686", cursor: "pointer", fontFamily: FONT_STACK, fontSize: 13, fontWeight: 500, textAlign: "left", marginTop: 4 }}>
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>

        <button className="tap" onClick={() => setShowProfileSheet(true)} style={{ margin: 12, marginTop: "auto", padding: "10px 12px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: BTN_GRADIENT, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0, textAlign: "left" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 10, color: "#8a97ab" }}>Parent</div>
          </div>
        </button>
      </div>

      {/* ── Main content ── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(248,250,252,0.9)", backdropFilter: "blur(14px)", borderBottom: `1px solid ${BORDER}`, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 16, color: INK }}>{tabTitle[activeTab]}</div>
            <div style={{ fontSize: 11, color: SLATE }}>
              {activeTab === "dashboard" && ""}
              {activeTab === "members" && "Add and manage member health profiles"}
              {activeTab === "reports" && "Log medical reports for family members"}
              {activeTab === "prescriptions" && "Record or transcribe what the doctor said"}
              {activeTab === "reminders" && "Families with checkups due soon"}
              {activeTab === "search" && "Find a wallet by family or member name"}
            </div>
          </div>
        </div>

        <div style={{ padding: "22px 24px 60px", maxWidth: 900 }}>
          {renderContent()}
        </div>
      </div>

      {/* Delete confirmation — app-themed, not plain browser confirm */}
      <BottomSheet
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete family member?"
        subtitle="This action can't be undone"
        icon={<span style={iconBadge(RED_LIGHT)}><Trash2 size={16} color={RED} /></span>}
      >
        <div style={{ background: RED_LIGHT, border: "1.5px solid #f3c8c8", borderRadius: 14, padding: 16, marginBottom: 18, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={iconBadge("#fce2e2")}><AlertTriangle size={16} color={RED} /></span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: INK }}>{deleteTarget?.name}</div>
            <div style={{ fontSize: 12, color: "#7d8a99", marginTop: 2 }}>This profile and its health details will be permanently removed.</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="tap" style={btnSecondary} onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="tap" style={{ ...btnDanger, flex: 1, justifyContent: "center", padding: "12px" }} onClick={confirmDeleteMember} disabled={loading}>
            {loading ? "Deleting…" : (<><Trash2 size={14} /> Delete member</>)}
          </button>
        </div>
      </BottomSheet>

      {/* Profile sheet (also used on mobile) */}
      <BottomSheet open={showProfileSheet} onClose={() => setShowProfileSheet(false)}>
        <div style={{ textAlign: "center", paddingTop: 6 }}>
          <div style={{ width: 68, height: 68, borderRadius: "50%", background: BTN_GRADIENT, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, color: "#fff", margin: "0 auto 14px", boxShadow: "0 8px 20px rgba(37,99,235,0.24)" }}>
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 18, color: INK }}>{user.name}</div>
          <div style={{ fontSize: 12.5, color: SLATE, marginTop: 3 }}>{user.email}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 22, textAlign: "left" }}>
            {[[Users, `${stats.total} families managed`], [ShieldCheck, "256-bit encryption · HIPAA compliant"], [Bell, `${stats.reminders} checkups due soon`]].map(([Icon, label]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#f7f9fb", borderRadius: 12 }}>
                <span style={iconBadge(PRIMARY_LIGHT)}><Icon size={14} color={PRIMARY} /></span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: "#3d4552" }}>{label}</span>
              </div>
            ))}
          </div>
          <button className="tap" onClick={() => { setShowProfileSheet(false); setUser(null); }} style={{ width: "100%", marginTop: 20, padding: "13px", background: RED_LIGHT, border: "1.5px solid #f3c8c8", borderRadius: 12, color: "#c23f3f", fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: FONT_STACK, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}