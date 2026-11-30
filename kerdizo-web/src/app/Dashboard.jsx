import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Send,
  Sparkles,
  ShieldCheck,
  Wallet,
  Radio,
  Layers,
  CheckCircle2,
  RotateCcw,
  LayoutDashboard,
  Users,
  Receipt,
  ChevronRight,
  ChevronUp,
  Settings,
  ArrowUpCircle,
  LogOut,
  ExternalLink,
} from 'lucide-react';

const SEED_TRANSACTIONS = [
  { id: 1, title: 'Executive Consultation Retainer', channel: 'WhatsApp', type: 'revenue', amount: 500000, time: 'Today, 02:14 AM', source: 'Azure Event Grid' },
  { id: 2, title: 'Meta & WhatsApp Campaign Spend', channel: 'Ads', type: 'expense', amount: 145000, time: 'Today, 01:05 AM', source: 'Command Bar' },
  { id: 3, title: 'Priority Onboarding Package', channel: 'Instagram DM', type: 'revenue', amount: 750000, time: 'Yesterday, 10:42 PM', source: 'Azure Event Grid' },
  { id: 4, title: 'Dispatch & Fulfillment Operations', channel: 'Operations', type: 'expense', amount: 210000, time: 'Yesterday, 06:20 PM', source: 'Command Bar' },
];

const SEED_LEADS = [
  { id: 1, name: 'Chidi Nwosu', channel: 'WhatsApp', intent: 'High-Ticket Service Quote', afterHours: true, status: 'Auto-Qualified' },
  { id: 2, name: 'Amina Bello', channel: 'Instagram DM', intent: 'Bulk Order & Pricing', afterHours: true, status: 'Follow-Up Queued' },
  { id: 3, name: 'Tunde Adeyemi', channel: 'WhatsApp', intent: 'Enterprise Retainer', afterHours: false, status: 'Booked' },
];

const SEED_THREADS = [
  { id: 'pnl', label: 'P&L & Margin Trajectory', tag: 'Real-Time', tab: 'overview' },
  { id: 'leads', label: 'After-Hours DM Recovery', tag: 'WhatsApp', tab: 'leads' },
  { id: 'ledger', label: 'Transaction & Cash Flow', tag: 'Ledger', tab: 'transactions' },
  { id: 'azure', label: 'Free-Tier Azure Stack', tag: 'Active', tab: 'overview' },
];

const LEAD_STATUSES = ['Auto-Qualified', 'Follow-Up Queued', 'Booked'];

export default function Dashboard() {
  const navigate = useNavigate();
  const accountMenuRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedThread, setSelectedThread] = useState('pnl');
  const [transactions, setTransactions] = useState(SEED_TRANSACTIONS);
  const [leads, setLeads] = useState(SEED_LEADS);
  const [txFilter, setTxFilter] = useState('all');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [liveSignal, setLiveSignal] = useState(
    'Azure Free-Tier Active ($0): Static Web Apps + Event Grid + SignalR'
  );

  // Logged-in user info saved during sign-up / sign-in
  const [currentUser] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kerdizo_user') || 'null');
      return (
        saved || {
          fullName: 'Uju Ndukwu',
          companyName: 'Kerdizo Inc.',
          email: 'founders@getkerdizo.com',
          plan: 'Pro Pilot Plan',
        }
      );
    } catch {
      return {
        fullName: 'Uju Ndukwu',
        companyName: 'Kerdizo Inc.',
        email: 'founders@getkerdizo.com',
        plan: 'Pro Pilot Plan',
      };
    }
  });

  // Bottom quick-command / transaction bar state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('revenue');
  const [channel, setChannel] = useState('WhatsApp');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const metrics = useMemo(() => {
    const totalRevenue = transactions
      .filter((t) => t.type === 'revenue')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalRevenue - totalExpense;
    const marginPct = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0.0';
    const isProfitable = netProfit >= 0;

    return { totalRevenue, totalExpense, netProfit, marginPct, isProfitable };
  }, [transactions]);

  const strategicMoves = useMemo(() => {
    const moves = [];
    if (!metrics.isProfitable) {
      moves.push({
        title: 'Correct Negative Net Drift',
        detail: `Expenses (₦${metrics.totalExpense.toLocaleString()}) exceed revenue (₦${metrics.totalRevenue.toLocaleString()}). Trim low-conversion ad spend and close open leads first.`,
      });
    } else {
      moves.push({
        title: 'Protect Profit Margin & Scale Night Replies',
        detail: `Net margin sits at ${metrics.marginPct}%. Keep automated WhatsApp responses active after hours to capture high-ticket inquiries early.`,
      });
    }

    const openLeads = leads.filter((l) => l.status !== 'Booked').length;
    moves.push({
      title: `Advance ${openLeads} Unbooked Lead${openLeads === 1 ? '' : 's'}`,
      detail: 'Follow up on Auto-Qualified and Follow-Up Queued prospects before moving budget into new campaigns.',
    });

    return moves;
  }, [metrics, leads]);

  const filteredTransactions = useMemo(() => {
    if (txFilter === 'all') return transactions;
    return transactions.filter((t) => t.type === txFilter);
  }, [transactions, txFilter]);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !numericAmount || numericAmount <= 0) return;

    const entry = {
      id: Date.now(),
      title: title.trim(),
      channel,
      type,
      amount: numericAmount,
      time: 'Just now',
      source: 'SignalR / Ledger',
    };

    setTransactions((prev) => [entry, ...prev]);
    setLiveSignal(`SignalR push: Logged ${type} "${entry.title}" (₦${numericAmount.toLocaleString()})`);
    setTitle('');
    setAmount('');
  };

  const handleSimulateLead = () => {
    const names = ['Zainab Musa', 'Emeka Obi', 'Kemi Johnson', 'Seyi Balogun'];
    const nextName = names[leads.length % names.length];
    const incoming = {
      id: Date.now(),
      name: nextName,
      channel: 'WhatsApp',
      intent: 'High-Ticket Service Inquiry',
      afterHours: true,
      status: 'Auto-Qualified',
    };

    setLeads((prev) => [incoming, ...prev]);
    setLiveSignal(`Event Grid webhook: Captured after-hours WhatsApp lead from ${nextName}`);
  };

  const handleCycleLeadStatus = (id) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== id) return lead;
        const idx = LEAD_STATUSES.indexOf(lead.status);
        return { ...lead, status: LEAD_STATUSES[(idx + 1) % LEAD_STATUSES.length] };
      })
    );
  };

  const handleReset = () => {
    setTransactions(SEED_TRANSACTIONS);
    setLeads(SEED_LEADS);
    setTxFilter('all');
    setLiveSignal('Reset to baseline Kerdizo B2B workspace data');
  };

  const handleLogout = () => {
    localStorage.removeItem('kerdizo_user');
    navigate('/login');
  };

  const avatarInitial = (currentUser.fullName || currentUser.companyName || 'K')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col lg:flex-row">

      {/* Left Sidebar (Thread & Workspace Rail + User Account Popover) */}
      <aside className="w-full lg:w-72 bg-slate-950 text-slate-300 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">Kerdizo</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-700 text-white">
                B2B
              </span>
            </div>
            <Link
              to="/"
              className="text-xs text-slate-400 hover:text-orange-400 inline-flex items-center gap-1 transition"
            >
              Site <ExternalLink size={12} />
            </Link>
          </div>

          {/* Primary Modules */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-2.5 mb-2">
              Workspace
            </p>
            {[
              { id: 'overview', label: 'P&L & Strategic Moves', icon: LayoutDashboard },
              { id: 'leads', label: 'Lead Recovery', icon: Users, count: leads.length },
              { id: 'transactions', label: 'Transaction Ledger', icon: Receipt, count: transactions.length },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} />
                    {item.label}
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        active ? 'bg-blue-800 text-blue-100' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Streams / Threads */}
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-2.5 mb-2">
              Active Streams
            </p>
            {SEED_THREADS.map((thread) => {
              const isSelected = selectedThread === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    setSelectedThread(thread.id);
                    setActiveTab(thread.tab);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isSelected
                      ? 'bg-orange-600/20 text-orange-300 border border-orange-600/40'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{thread.label}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-400 ml-2 shrink-0">
                    {thread.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom User Account Section + Popover Menu (Matches Screenshot 121) */}
        <div ref={accountMenuRef} className="relative p-3 border-t border-slate-800 bg-slate-950">
          {accountMenuOpen && (
            <div className="mb-2 rounded-xl bg-slate-900 border border-slate-700/90 shadow-2xl overflow-hidden text-xs">
              <div className="px-3.5 py-2.5 border-b border-slate-800 text-slate-400 truncate">
                {currentUser.email}
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-slate-200 hover:bg-blue-700 hover:text-white transition"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Settings size={14} /> Account & Profile
                  </span>
                  <span className="text-[10px] text-slate-400">Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    navigate('/pricing');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-orange-300 hover:bg-orange-600 hover:text-white font-medium transition"
                >
                  <ArrowUpCircle size={14} /> Upgrade plan
                </button>
              </div>

              <div className="p-1.5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white font-medium transition"
                >
                  <LogOut size={14} /> Log out
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountMenuOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-slate-900 transition text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{currentUser.fullName}</p>
                <p className="text-[11px] text-orange-400 truncate">
                  {currentUser.companyName} • {currentUser.plan || 'Pro Pilot'}
                </p>
              </div>
            </div>
            <ChevronUp
              size={15}
              className={`text-slate-400 transition-transform shrink-0 ${
                accountMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </aside>

      {/* Main Content Area + Bottom Command Composer */}
      <div className="flex-1 flex flex-col justify-between min-w-0">

        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sticky top-0 z-30">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full max-w-full">
              <Radio size={13} className="text-orange-600 shrink-0" />
              <span className="truncate">{liveSignal}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSimulateLead}
              className="px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition inline-flex items-center gap-1.5 shadow-xs"
            >
              <Radio size={14} /> Simulate Lead
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition inline-flex items-center gap-1.5"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto flex-1">

          {/* Profit & Loss Trajectory Banner */}
          <div
            className={`rounded-2xl p-6 border flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${
              metrics.isProfitable
                ? 'bg-blue-950 text-white border-blue-800'
                : 'bg-orange-950 text-white border-orange-800'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`p-3 rounded-xl ${
                  metrics.isProfitable
                    ? 'bg-blue-600/30 text-blue-200'
                    : 'bg-orange-600/30 text-orange-200'
                }`}
              >
                {metrics.isProfitable ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-bold text-orange-300">
                  Real-Time Profit & Loss Trajectory
                </p>
                <h1 className="text-xl sm:text-2xl font-extrabold mt-1">
                  {metrics.isProfitable
                    ? `Heading Toward Net Profit (${metrics.marginPct}% margin)`
                    : `Alert: Heading Toward Net Loss (${metrics.marginPct}% margin)`}
                </h1>
                <p className="text-sm text-slate-200 mt-1">
                  {metrics.isProfitable
                    ? 'Logged revenue is ahead of operating costs. Protect margin by converting queued leads fast.'
                    : 'Expenses currently outweigh logged revenue. Pause low-yield spend and follow up on open leads.'}
                </p>
              </div>
            </div>

            <div className="shrink-0 bg-white/10 rounded-xl px-5 py-3 text-right border border-white/10">
              <p className="text-xs text-slate-300">Net Position</p>
              <p className="text-2xl font-extrabold">
                {metrics.netProfit < 0 ? '-' : ''}₦{Math.abs(metrics.netProfit).toLocaleString()}
              </p>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                <span>Revenue</span>
                <Wallet size={15} className="text-blue-700" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                ₦{metrics.totalRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-blue-700 font-medium mt-1">Real-time ledger</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                <span>Expenses</span>
                <TrendingDown size={15} className="text-orange-600" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                ₦{metrics.totalExpense.toLocaleString()}
              </p>
              <p className="text-xs text-orange-700 font-medium mt-1">Ads & operations</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                <span>Captured Leads</span>
                <MessageSquare size={15} className="text-blue-700" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{leads.length}</p>
              <p className="text-xs text-slate-500 mt-1">WhatsApp & DM</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase mb-2">
                <span>Net Margin</span>
                <ShieldCheck size={15} className="text-orange-600" />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{metrics.marginPct}%</p>
              <p className="text-xs text-slate-500 mt-1">Live calculation</p>
            </div>
          </div>

          {/* VIEW 1: Overview */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Recent Real-Time Transactions</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('transactions')}
                    className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-0.5"
                  >
                    Full ledger <ChevronRight size={14} />
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {transactions.slice(0, 4).map((tx) => (
                    <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tx.title}</p>
                        <p className="text-xs text-slate-500">
                          {tx.channel} • {tx.time} • {tx.source}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold ${
                          tx.type === 'revenue' ? 'text-blue-700' : 'text-orange-700'
                        }`}
                      >
                        {tx.type === 'revenue' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border-2 border-orange-200 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-orange-700 text-xs font-bold uppercase tracking-wider">
                    <Sparkles size={15} />
                    Good Business Moves
                  </div>
                  {strategicMoves.map((move, i) => (
                    <div key={i} className="bg-orange-50/70 p-3.5 rounded-xl border border-orange-100">
                      <p className="text-sm font-bold text-slate-900">{move.title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{move.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 text-xs font-bold uppercase tracking-wider">
                    <Layers size={15} />
                    Free-Tier Azure Stack
                  </div>
                  <ul className="text-xs text-slate-600 space-y-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-blue-700 shrink-0 mt-0.5" />
                      <span><strong>Azure Static Web Apps (Free):</strong> React hosting & SSL on getkerdizo.com</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-orange-600 shrink-0 mt-0.5" />
                      <span><strong>Azure Event Grid (Free quota):</strong> Real-time lead & order events</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-blue-700 shrink-0 mt-0.5" />
                      <span><strong>Azure SignalR Service (Free tier):</strong> Instant live dashboard updates</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: Lead Recovery Queue */}
          {activeTab === 'leads' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">After-Hours Lead Recovery Queue</h2>
                <p className="text-xs text-slate-500">
                  Click a lead status badge to advance through Auto-Qualified, Follow-Up Queued, and Booked.
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <div key={lead.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{lead.name}</p>
                      <p className="text-xs text-slate-500">
                        {lead.channel} • {lead.intent} • {lead.afterHours ? 'After-Hours' : 'Business Hours'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCycleLeadStatus(lead.id)}
                      className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition"
                    >
                      {lead.status} →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: Full Transaction Ledger */}
          {activeTab === 'transactions' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Real-Time Transaction Ledger</h2>
                  <p className="text-xs text-slate-500">Filter revenue and expense entries feeding P&L forecasting.</p>
                </div>
                <div className="flex gap-2">
                  {['all', 'revenue', 'expense'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTxFilter(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                        txFilter === key
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => (
                  <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{tx.title}</p>
                      <p className="text-xs text-slate-500">
                        {tx.channel} • {tx.time} • {tx.source}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        tx.type === 'revenue' ? 'text-blue-700' : 'text-orange-700'
                      }`}
                    >
                      {tx.type === 'revenue' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>

        {/* Bottom Quick-Entry / Command Bar */}
        <form
          onSubmit={handleQuickSubmit}
          className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 sticky bottom-0 z-30"
        >
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              placeholder="Log transaction description (e.g. Retainer deposit or Ad spend)..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm focus:bg-white focus:border-blue-700 focus:outline-none"
            />
            <input
              type="number"
              placeholder="Amount (₦)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full sm:w-36 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm focus:bg-white focus:border-blue-700 focus:outline-none"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:border-blue-700 focus:outline-none"
            >
              <option value="revenue">Revenue</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:border-blue-700 focus:outline-none"
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Instagram DM">IG DM</option>
              <option value="Ads">Ads</option>
              <option value="Operations">Ops</option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 text-sm font-semibold transition inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <Send size={15} /> Log Entry
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}