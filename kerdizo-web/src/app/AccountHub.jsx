import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  UserPlus,
  CheckCircle2,
  ArrowRight,
  Globe,
  AtSign,
  MessageSquare,
  Briefcase,
  Clock,
  Sparkles,
  User,
} from 'lucide-react';

export default function AccountHub() {
  const navigate = useNavigate();

  const [personalUser] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('kerdizo_personal_user') || 'null') || {
          fullName: 'Uju Ndukwu',
          email: 'founders@getkerdizo.com',
          role: 'Member',
        }
      );
    } catch {
      return {
        fullName: 'Uju Ndukwu',
        email: 'founders@getkerdizo.com',
        role: 'Member',
      };
    }
  });

  const [mode, setMode] = useState(null); // null | 'founder' | 'join'
  const [joinCode, setJoinCode] = useState('');
  const [joinEmail, setJoinEmail] = useState('');
  const [joinStatus, setJoinStatus] = useState('');

  // Founder New Business Form State
  const [businessForm, setBusinessForm] = useState({
    businessName: '',
    businessUrl: '',
    instagramHandle: '',
    whatsappBusiness: '',
    businessType: 'High-Ticket Service & Consulting',
    yearsInBusiness: '1–2 years',
    avgTicketValue: '500000',
    afterHoursWindow: '8:00 PM – 8:00 AM',
    teamSize: '2–5 team members',
    primaryGoal: 'Stop losing after-hours WhatsApp & DM leads and track real-time P&L',
  });

  const handleBusinessChange = (field, value) => {
    setBusinessForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateBusiness = (e) => {
    e.preventDefault();
    if (!businessForm.businessName.trim() || !businessForm.whatsappBusiness.trim()) return;

    const orgId = `kdz-${crypto.randomUUID().slice(0, 8)}`;
    const businessRecord = {
      ...businessForm,
      orgId,
      roleInWorkspace: 'Founder / Owner',
      ownerName: personalUser.fullName,
      ownerEmail: personalUser.email,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem('kerdizo_business', JSON.stringify(businessRecord));
    localStorage.setItem(
      'kerdizo_user',
      JSON.stringify({
        fullName: personalUser.fullName,
        companyName: businessForm.businessName.trim(),
        email: personalUser.email,
        businessCategory: businessForm.businessType,
        orgId,
        plan: 'Pro Pilot Plan (₦30,000/mo)',
        signedInAt: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    );

    navigate('/dashboard');
  };

  const handleJoinBusiness = (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    const joinedRecord = {
      businessName: `Workspace (${joinCode.trim().toUpperCase()})`,
      roleInWorkspace: 'Team Member',
      inviteCode: joinCode.trim().toUpperCase(),
      workEmail: joinEmail.trim() || personalUser.email,
      joinedAt: new Date().toISOString(),
    };

    localStorage.setItem('kerdizo_business', JSON.stringify(joinedRecord));
    localStorage.setItem(
      'kerdizo_user',
      JSON.stringify({
        fullName: personalUser.fullName,
        companyName: joinedRecord.businessName,
        email: joinedRecord.workEmail,
        businessCategory: 'Team Member Workspace',
        orgId: `team-${joinCode.trim().toLowerCase()}`,
        plan: 'Team Seat',
        signedInAt: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    );

    setJoinStatus('Workspace linked! Opening B2B dashboard...');
    setTimeout(() => navigate('/dashboard'), 450);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Top Personal Account Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-700 text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              {(personalUser.fullName || 'U').trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full mb-1">
                <User size={12} /> Personal Account Ready
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Welcome, {personalUser.fullName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                {personalUser.email} • Choose how you want to enter a Kerdizo B2B workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Personal Profile
            </Link>
            <Link
              to="/"
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              Home
            </Link>
          </div>
        </div>

        {/* Two Entry Paths: Founder vs. Team Member */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Path 1: Founder — Add Business Data */}
          <button
            type="button"
            onClick={() => setMode('founder')}
            className={`text-left rounded-2xl p-6 sm:p-7 border-2 transition shadow-xs flex flex-col justify-between ${
              mode === 'founder'
                ? 'bg-blue-950 text-white border-blue-700'
                : 'bg-white text-slate-900 border-slate-200 hover:border-blue-700'
            }`}
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <h2 className="text-xl font-extrabold">
                Add business data to get started
              </h2>
              <p
                className={`text-sm leading-relaxed ${
                  mode === 'founder' ? 'text-blue-100' : 'text-slate-600'
                }`}
              >
                For founders setting up a new business account. Connect your WhatsApp Business, Instagram handle, business URL, and P&L parameters.
              </p>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
              <span>Founder Setup</span>
              <ArrowRight size={14} />
            </div>
          </button>

          {/* Path 2: Team Member — Join Existing Business */}
          <button
            type="button"
            onClick={() => setMode('join')}
            className={`text-left rounded-2xl p-6 sm:p-7 border-2 transition shadow-xs flex flex-col justify-between ${
              mode === 'join'
                ? 'bg-slate-950 text-white border-orange-600'
                : 'bg-white text-slate-900 border-slate-200 hover:border-orange-600'
            }`}
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-orange-600 text-white flex items-center justify-center">
                <UserPlus size={20} />
              </div>
              <h2 className="text-xl font-extrabold">
                Join existing business
              </h2>
              <p
                className={`text-sm leading-relaxed ${
                  mode === 'join' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Joining an already established company workspace as a team member? Enter your workspace invite code to collaborate on leads and ledger entries.
              </p>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-500">
              <span>Team Member Access</span>
              <ArrowRight size={14} />
            </div>
          </button>

        </div>

        {/* FOUNDER FORM: New Business Account */}
        {mode === 'founder' && (
          <form
            onSubmit={handleCreateBusiness}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  New Business Workspace • Founder
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  Tell us about your business
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Powers P&L trajectory, strategic moves & after-hours routing
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Business Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Business Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kerdizo Commerce or Herrlich Beauty"
                  value={businessForm.businessName}
                  onChange={(e) => handleBusinessChange('businessName', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* Business URL (Optional) */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <Globe size={13} className="text-blue-700" /> Business URL (if available)
                </label>
                <input
                  type="url"
                  placeholder="https://getkerdizo.com"
                  value={businessForm.businessUrl}
                  onChange={(e) => handleBusinessChange('businessUrl', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* Instagram Handle */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <AtSign size={13} className="text-orange-600" /> Instagram Handle
                </label>
                <input
                  type="text"
                  placeholder="@yourbusiness"
                  value={businessForm.instagramHandle}
                  onChange={(e) => handleBusinessChange('instagramHandle', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* WhatsApp Business Account */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <MessageSquare size={13} className="text-orange-600" /> WhatsApp Business Account *
                </label>
                <input
                  type="text"
                  required
                  placeholder="+234 800 000 0000 or Business ID"
                  value={businessForm.whatsappBusiness}
                  onChange={(e) => handleBusinessChange('whatsappBusiness', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* Type of Business */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <Briefcase size={13} className="text-blue-700" /> Type of Business
                </label>
                <select
                  value={businessForm.businessType}
                  onChange={(e) => handleBusinessChange('businessType', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                >
                  <option value="High-Ticket Service & Consulting">High-Ticket Service & Consulting</option>
                  <option value="E-Commerce & Retail Operations">E-Commerce & Retail Operations</option>
                  <option value="Agency & Client Delivery">Agency & Client Delivery</option>
                  <option value="Clinic / Wellness / Appointments">Clinic / Wellness / Appointments</option>
                  <option value="Real Estate & Property">Real Estate & Property</option>
                </select>
              </div>

              {/* How Many Years in Business */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <Clock size={13} className="text-orange-600" /> How many years has the business operated?
                </label>
                <select
                  value={businessForm.yearsInBusiness}
                  onChange={(e) => handleBusinessChange('yearsInBusiness', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                >
                  <option value="Pre-launch / Under 1 year">Pre-launch / Under 1 year</option>
                  <option value="1–2 years">1–2 years</option>
                  <option value="3–5 years">3–5 years</option>
                  <option value="5+ years">5+ years</option>
                </select>
              </div>

              {/* Average Deal / Order Value */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Average Deal / Order Value (₦)
                </label>
                <input
                  type="number"
                  placeholder="500000"
                  value={businessForm.avgTicketValue}
                  onChange={(e) => handleBusinessChange('avgTicketValue', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* Team Size */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Team Size
                </label>
                <select
                  value={businessForm.teamSize}
                  onChange={(e) => handleBusinessChange('teamSize', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                >
                  <option value="Solo Founder">Solo Founder</option>
                  <option value="2–5 team members">2–5 team members</option>
                  <option value="6–15 team members">6–15 team members</option>
                  <option value="15+ team members">15+ team members</option>
                </select>
              </div>

              {/* After-Hours Window */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  After-Hours Automation Window
                </label>
                <input
                  type="text"
                  value={businessForm.afterHoursWindow}
                  onChange={(e) => handleBusinessChange('afterHoursWindow', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                />
              </div>

              {/* Primary Priority */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  <Sparkles size={13} className="text-orange-600" /> Top Priority for Kerdizo
                </label>
                <select
                  value={businessForm.primaryGoal}
                  onChange={(e) => handleBusinessChange('primaryGoal', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
                >
                  <option value="Stop losing after-hours WhatsApp & DM leads and track real-time P&L">
                    Stop losing after-hours WhatsApp & DM leads and track real-time P&L
                  </option>
                  <option value="Monitor cash flow, expenses & profit/loss drift">
                    Monitor cash flow, expenses & profit/loss drift
                  </option>
                  <option value="Qualify high-ticket leads automatically & book calls">
                    Qualify high-ticket leads automatically & book calls
                  </option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition inline-flex items-center gap-2 shadow-sm"
              >
                <span>Create Business & Launch Dashboard</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {/* TEAM MEMBER FORM: Join Existing Business */}
        {mode === 'join' && (
          <form
            onSubmit={handleJoinBusiness}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5 max-w-2xl"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Team Member • Existing Business
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                Join an established business account
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Enter the workspace code shared by your business founder or admin to join their team.
              </p>
            </div>

            {joinStatus && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 size={15} /> {joinStatus}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Workspace / Invite Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KDZ-TEAM-2026"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-orange-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Team Email (optional if using personal account email)
                </label>
                <input
                  type="email"
                  placeholder={personalUser.email}
                  value={joinEmail}
                  onChange={(e) => setJoinEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition inline-flex items-center gap-2"
            >
              <span>Join Business Workspace</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

      </div>
    </div>
  );
}