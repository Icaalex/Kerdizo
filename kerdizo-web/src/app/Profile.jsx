import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  CreditCard,
  Sliders,
  Bell,
  Shield,
  Plug,
  Search,
  Copy,
  Check,
  X,
  LogOut,
  ArrowLeft,
  Camera,
} from 'lucide-react';

const SETTINGS_NAV = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'billing', label: 'Billing & Plan', icon: CreditCard },
  { id: 'automation', label: 'WhatsApp & AI Rules', icon: Sliders },
  { id: 'notifications', label: 'P&L Alerts', icon: Bell },
  { id: 'privacy', label: 'Security & Privacy', icon: Shield },
  { id: 'integrations', label: 'Azure & Webhooks', icon: Plug },
];

export default function Profile() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('account');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Load user details saved during Sign Up / Sign In (with clean fallback defaults)
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem('kerdizo_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Fallback below
      }
    }
    return {
      fullName: 'Uju Ndukwu',
      displayName: 'Uju',
      companyName: 'Kerdizo Inc.',
      email: 'founders@getkerdizo.com',
      businessCategory: 'High-Ticket Service & Consulting',
      orgId: 'kdz-7491ff9c-e0bd-4fe7-8c25-46f2f3819327',
      plan: 'Pro Pilot Plan (₦30,000/mo)',
      signedInAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  });

  useEffect(() => {
    localStorage.setItem('kerdizo_user', JSON.stringify(profile));
  }, [profile]);

  const handleFieldChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSavedNotice('Changes saved to workspace profile');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleCopyOrgId = () => {
    navigator.clipboard?.writeText(profile.orgId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSignOut = () => {
    localStorage.removeItem('kerdizo_user');
    navigate('/login');
  };

  const filteredNav = SETTINGS_NAV.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const avatarInitial = (profile.fullName || profile.companyName || 'K')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-950/95 text-slate-100 flex items-center justify-center p-4 sm:p-8">
      {/* Main Settings / Profile Modal Container */}
      <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[640px]">

        {/* Left Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-slate-950/70 border-b md:border-b-0 md:border-r border-slate-800 p-5 flex flex-col justify-between shrink-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold text-white tracking-tight">Settings</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-700 text-white">
                  Kerdizo
                </span>
              </div>
              <Link
                to="/dashboard"
                className="text-xs text-slate-400 hover:text-orange-400 inline-flex items-center gap-1 transition"
                title="Back to Dashboard"
              >
                <ArrowLeft size={14} /> App
              </Link>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-600 focus:outline-none"
              />
            </div>

            {/* Sidebar Links */}
            <nav className="space-y-1">
              {filteredNav.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      active
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom User Pill */}
          <div className="pt-4 mt-6 border-t border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{profile.companyName}</p>
                <p className="text-[11px] text-slate-400 truncate">{profile.email}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="flex-1 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Top Bar inside Right Pane */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-800">
              <div>
                <h1 className="text-lg font-bold text-white capitalize">
                  {activeSection === 'account' ? 'Profile & Organization Account' : activeSection}
                </h1>
                {savedNotice && (
                  <p className="text-xs text-orange-400 font-medium mt-0.5">{savedNotice}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  title="Close Settings"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* ACCOUNT SECTION (Matches Screenshot Layout) */}
            {activeSection === 'account' && (
              <div className="divide-y divide-slate-800/80">

                {/* Profile Photo Row */}
                <div className="py-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Profile photo</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      PNG, JPEG, or WebP, up to 10MB. Displayed across your B2B team workspace.
                    </p>
                  </div>
                  <div className="relative group">
                    <div className="w-12 h-12 rounded-full bg-orange-600 text-white font-extrabold text-lg flex items-center justify-center ring-2 ring-blue-600/50">
                      {avatarInitial}
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-700 text-white flex items-center justify-center border border-slate-900">
                      <Camera size={11} />
                    </span>
                  </div>
                </div>

                {/* Full Name Row */}
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <label className="text-sm font-semibold text-white">Full name</label>
                    <p className="text-xs text-slate-400 mt-0.5">Primary account owner</p>
                  </div>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    className="w-full sm:w-72 rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {/* Company / Workspace Name Row */}
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <label className="text-sm font-semibold text-white">Company / Workspace name</label>
                    <p className="text-xs text-slate-400 mt-0.5">Shown on merchant invoices and alerts</p>
                  </div>
                  <input
                    type="text"
                    value={profile.companyName}
                    onChange={(e) => handleFieldChange('companyName', e.target.value)}
                    className="w-full sm:w-72 rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {/* Registered Email Row */}
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <label className="text-sm font-semibold text-white">Work email</label>
                    <p className="text-xs text-slate-400 mt-0.5">Used for P&L alerts and login</p>
                  </div>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className="w-full sm:w-72 rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-blue-600 focus:outline-none"
                  />
                </div>

                {/* Work Description Select Row */}
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <label className="text-sm font-semibold text-white">
                      What best describes your business?
                    </label>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Tailors Kerdizo&apos;s P&L forecasting and WhatsApp reply templates
                    </p>
                  </div>
                  <select
                    value={profile.businessCategory}
                    onChange={(e) => handleFieldChange('businessCategory', e.target.value)}
                    className="w-full sm:w-72 rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="High-Ticket Service & Consulting">High-Ticket Service & Consulting</option>
                    <option value="E-Commerce & Retail Operations">E-Commerce & Retail Operations</option>
                    <option value="Healthcare & Wellness Clinic">Healthcare & Wellness Clinic</option>
                    <option value="Real Estate & Property Sales">Real Estate & Property Sales</option>
                    <option value="B2B Agency / SaaS Operations">B2B Agency / SaaS Operations</option>
                  </select>
                </div>

                {/* Organization ID Row */}
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">Organization ID</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Unique tenant key for Azure Event Grid & WhatsApp webhooks
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg">
                    <code className="text-xs text-slate-300 font-mono">{profile.orgId}</code>
                    <button
                      type="button"
                      onClick={handleCopyOrgId}
                      className="text-slate-400 hover:text-orange-400 transition"
                      title="Copy Organization ID"
                    >
                      {copiedId ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Active Sessions ("Where you're logged in") */}
                <div className="pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Where you&apos;re logged in</h2>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-orange-600 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 transition inline-flex items-center gap-1.5"
                    >
                      <LogOut size={13} /> Log out of all devices
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-800">
                          <th className="pb-2.5 font-medium">Device</th>
                          <th className="pb-2.5 font-medium">Location</th>
                          <th className="pb-2.5 font-medium">Signed in</th>
                          <th className="pb-2.5 font-medium text-right">Last active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        <tr>
                          <td className="py-3 font-medium text-white flex items-center gap-2">
                            <span>Kerdizo Web (Chrome)</span>
                            <span className="px-2 py-0.5 rounded bg-blue-700/30 text-blue-300 border border-blue-600/40 text-[10px] font-semibold">
                              Current
                            </span>
                          </td>
                          <td className="py-3 text-slate-400">Nigeria</td>
                          <td className="py-3 text-slate-400">{profile.signedInAt}</td>
                          <td className="py-3 text-right text-orange-400 font-medium">Active now</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* BILLING SECTION */}
            {activeSection === 'billing' && (
              <div className="py-6 space-y-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase font-bold text-orange-400">Active Subscription</p>
                    <p className="text-lg font-bold text-white mt-1">{profile.plan}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Includes unlimited after-hours WhatsApp replies & real-time P&L trajectory alerts.
                    </p>
                  </div>
                  <Link
                    to="/pricing"
                    className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition"
                  >
                    Manage Plan
                  </Link>
                </div>
              </div>
            )}

            {/* OTHER TABS PLACEHOLDER */}
            {activeSection !== 'account' && activeSection !== 'billing' && (
              <div className="py-8">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-2">
                  <p className="text-sm font-bold text-white capitalize">{activeSection} Configuration</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Connected to Organization <code className="text-orange-400">{profile.orgId}</code>. Configure webhook endpoints and automated thresholds here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}