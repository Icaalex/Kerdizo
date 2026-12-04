import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import Dashboard from './app/Dashboard';
import Profile from './app/Profile';
import AccountHub from './app/AccountHub';
import {
  
  Moon,
  RefreshCw,
  TrendingUp,
  Sparkles,
  Receipt,
  Users,
} from 'lucide-react';


// 1. Shared Navigation
function Navbar() {
  return (
    <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="flex justify-between items-center px-6 py-4 max-w-6xl mx-auto w-full">
        <Link to="/" className="text-2xl font-extrabold tracking-tight text-blue-700">
          Kerdizo.
        </Link>
        <div className="hidden sm:flex gap-8 items-center text-sm font-medium">
          <Link to="/" className="text-slate-600 hover:text-slate-900 transition">Product</Link>
          <Link to="/pricing" className="text-slate-600 hover:text-slate-900 transition">Pricing</Link>
          <Link to="/about" className="text-slate-600 hover:text-slate-900 transition">Company</Link>
          <Link to="/contact" className="text-slate-600 hover:text-slate-900 transition">Contact</Link>
          <Link to="/dashboard" className="text-slate-600 hover:text-slate-900 transition">Dashboard</Link>
          <div className="h-4 w-px bg-slate-200"></div>
          <Link to="/login" className="text-slate-600 hover:text-slate-900 transition">Try Kerdizo</Link>
          <Link to="/pricing" className="px-4 py-2 bg-blue-700 text-white rounded-md shadow-sm hover:bg-blue-800 transition flex items-center gap-2">
            Start Pilot <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </nav>
  );
}

// 2. Footer Component (Inspired by Kredete dark layout)
function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          
          {/* Brand Col */}
          <div className="md:col-span-1">
            <span className="text-2xl font-extrabold tracking-tight text-white">Kerdizo.</span>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              The autonomous way to manage WhatsApp revenue and real-time business forecasting globally.
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Product</p>
            <ul className="space-y-3 text-xs">
              <li><Link to="/" className="hover:text-white transition">WhatsApp Automation</Link></li>
              <li><Link to="/" className="hover:text-white transition">Lead Recovery</Link></li>
              <li><Link to="/" className="hover:text-white transition">P&L Forecasting</Link></li>
              <li><Link to="/" className="hover:text-white transition">Transaction Sync</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Company</p>
            <ul className="space-y-3 text-xs">
              <li><Link to="/about" className="hover:text-white transition">About us</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Careers</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Resources</p>
            <ul className="space-y-3 text-xs">
              <li><a href="#blog" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Blog</a></li>
              <li><a href="#faq" onClick={(e) => e.preventDefault()} className="hover:text-white transition">FAQ</a></li>
              <li><a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Help center</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Legal</p>
            <ul className="space-y-3 text-xs">
              <li><a href="#policies" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Our policies</a></li>
              <li><a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Terms of Service</a></li>
              <li><a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Privacy Policy</a></li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800 text-[11px] leading-relaxed text-slate-500 space-y-3">
          <p>
            Kerdizo Inc. is a financial and conversational infrastructure technology company. Messaging automation and real-time analytics services integrate securely with authorized partner platforms.
          </p>
          <p>© 2026 Kerdizo Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// 3. Authentication Component (Login & Signup)
const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const googleUser = await res.json();

        const backendRes = await fetch('http://localhost:5000/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email: googleUser.email, 
            companyName: googleUser.name || 'Google User' 
          })
        });

        const data = await backendRes.json();
        if (!backendRes.ok) throw new Error(data.error);

        setMessage('Successfully signed in with Google!');
      } catch (err) {
        setError(err.message);
      }
    },
    onError: () => setError('Google sign-in failed. Please try again.')
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const endpoint = isLogin 
      ? 'http://localhost:5000/api/auth/login' 
      : 'http://localhost:5000/api/auth/register';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isLogin ? { email, password } : { companyName, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setMessage(isLogin ? 'Successfully signed in!' : 'Account created successfully! You can now sign in.');
      if (!isLogin) setIsLogin(true); 
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div 
      className="fixed inset-0 min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center z-50 overflow-y-auto"
      style={{ backgroundImage: `url('/wave-bg.jpg')` }}
    >
      <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]"></div>

      <div className="relative z-10 max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden py-10 px-8 sm:px-10 my-8">
        
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-black text-indigo-600 tracking-tight mb-1">Kerdizo.</h1>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {isLogin ? 'Sign in to your account' : 'Create your account'}
          </h2>
        </div>

        {message && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg border border-emerald-200">{message}</div>}
        {error && <div className="mb-4 p-3 bg-rose-50 text-rose-700 text-sm rounded-lg border border-rose-200">{error}</div>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">Company Name</label>
              <input 
                type="text" 
                required 
                placeholder="Kerdizo Inc."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition" 
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">Email</label>
            <input 
              type="email" 
              required 
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition" 
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">Password</label>
              {isLogin && (
                <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-xs font-medium text-indigo-600 hover:text-indigo-500">
                  Forgot your password?
                </a>
              )}
            </div>
            <input 
              type="password" 
              required 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition" 
            />
          </div>

          {isLogin && (
            <div className="flex items-center pt-1">
              <input 
                id="remember-me" 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700">
                Remember me on this device
              </label>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full py-3 px-4 mt-2 rounded-lg shadow-md text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 transition"
          >
            {isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-slate-400 font-medium tracking-wide">Or sign in with</span>
          </div>
        </div>

        <div>
          <button 
            type="button" 
            onClick={() => googleLogin()}
            className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition shadow-sm"
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c-.07-.7-.63-1.27-1.35-1.27H12v4.5h6.57c-.29 1.48-1.54 2.5-3.07 2.5-1.85 0-3.35-1.5-3.35-3.35s1.5-3.35 3.35-3.35c.84 0 1.61.31 2.21.82l3.38-3.38c-1.37-1.27-3.18-2.04-5.59-2.04-4.97 0-9 4.03-9 9s4.03 9 9 9c4.49 0 8.27-3.27 8.93-7.63z"/>
              <path fill="#34A853" d="M12 21c2.43 0 4.61-.83 6.32-2.23l-3.27-2.69c-.87.59-1.98.92-3.05.92-2.31 0-4.27-1.56-4.97-3.66H3.59v2.79C5.31 18.96 8.41 21 12 21z"/>
              <path fill="#FBBC05" d="M7.03 13.34c-.18-.54-.28-1.12-.28-1.72s.1-1.18.28-1.72V7.11H3.59C2.58 9.13 2 11.48 2 14s.58 4.87 1.59 6.89l3.44-2.71c-.7-2.1-1.03-4.34-1.03-4.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.32 0 2.5.45 3.44 1.34l2.58-2.58C16.61 2.69 14.43 2 12 2 8.41 2 5.31 4.04 3.59 7.11l3.44 2.79c.7-2.1 2.66-4.52 4.97-4.52z"/>
            </svg>
            Google
          </button>
        </div>

        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setMessage(''); setError(''); }} 
            className="text-sm text-slate-600 hover:text-indigo-600 font-medium transition"
          >
            {isLogin ? "New to Kerdizo? Create account" : "Already have an account? Sign in"}
          </button>
        </div>

      </div>
    </div>
  );
};

// 4. Pricing Component
// 4. Pricing Component (Multi-Tier + Billing Toggle + Feature Comparison Matrix)
const Pricing = () => {
  const navigate = useNavigate();
  const [annualBilling, setAnnualBilling] = useState(true);
  const [featureSearch, setFeatureSearch] = useState('');

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      badge: 'Free to explore',
      subtitle: 'For solo founders testing lead capture & basic ledger tracking.',
      monthlyPrice: 0,
      annualMonthlyPrice: 0,
      ctaLabel: 'Start free',
      ctaStyle: 'bg-slate-900 hover:bg-slate-800 text-white',
      cardStyle: 'bg-white border-slate-200',
      summaryTitle: 'Starter includes:',
      summaryItems: [
        'Up to 100 captured leads / mo',
        'Real-time P&L trajectory banner',
        'Manual revenue & expense ledger',
        '1 workspace seat',
      ],
    },
    {
      id: 'growth',
      name: 'Growth',
      badge: 'Save 20% annually',
      subtitle: 'For growing businesses recovering after-hours DMs and tracking margins.',
      monthlyPrice: 18000,
      annualMonthlyPrice: 14400,
      ctaLabel: 'Choose Growth',
      ctaStyle: 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-300',
      cardStyle: 'bg-white border-slate-200',
      summaryTitle: 'Everything in Starter, plus:',
      summaryItems: [
        'Automated after-hours WhatsApp & IG replies',
        'Lead recovery queue & status tracking',
        'Weekly strategic business move alerts',
        'Up to 3 team seats',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      badge: 'Most Popular',
      subtitle: 'Full access to automated follow-ups, P&L forecasting, and team workflows.',
      monthlyPrice: 30000,
      annualMonthlyPrice: 24000,
      ctaLabel: 'Subscribe & Create Account',
      ctaStyle: 'bg-orange-600 hover:bg-orange-700 text-white shadow-md',
      cardStyle: 'bg-blue-950 text-white border-2 border-blue-700 shadow-xl',
      summaryTitle: 'Everything in Growth, plus:',
      summaryItems: [
        'Unlimited automated WhatsApp & DM flows',
        'Real-time margin & loss-drift forecasting',
        'AI-guided strategic move recommendations',
        'Up to 10 team seats & role access',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      badge: 'Custom scale',
      subtitle: 'For multi-branch operations needing custom webhooks & dedicated support.',
      monthlyPrice: 75000,
      annualMonthlyPrice: 60000,
      ctaLabel: 'Talk to Founders',
      ctaStyle: 'bg-blue-700 hover:bg-blue-800 text-white',
      cardStyle: 'bg-white border-slate-200',
      summaryTitle: 'Everything in Pro, plus:',
      summaryItems: [
        'Unlimited team seats & custom permissions',
        'Event Grid & SignalR real-time webhook hooks',
        'Priority onboarding & custom reporting',
        'Dedicated founder & engineering support',
      ],
    },
  ];

  const comparisonCategories = [
    {
      category: 'Plan & Workspace Limits',
      rows: [
        {
          feature: 'Team seats included',
          starter: '1 seat',
          growth: 'Up to 3 seats',
          pro: 'Up to 10 seats',
          enterprise: 'Unlimited seats',
        },
        {
          feature: 'Founder business onboarding & team join flow',
          starter: true,
          growth: true,
          pro: true,
          enterprise: true,
        },
        {
          feature: 'Monthly automation & recovery credits',
          starter: '500 credits',
          growth: '2,500 credits',
          pro: '10,000 credits',
          enterprise: '25,000+ credits',
        },
      ],
    },
    {
      category: 'Lead Recovery & Messaging',
      rows: [
        {
          feature: 'After-hours WhatsApp & Instagram DM qualification',
          starter: 'Basic',
          growth: true,
          pro: true,
          enterprise: true,
        },
        {
          feature: 'Lead recovery pipeline & status progression',
          starter: false,
          growth: true,
          pro: true,
          enterprise: true,
        },
        {
          feature: 'Instant real-time event & live dashboard sync',
          starter: false,
          growth: 'Standard',
          pro: true,
          enterprise: 'Priority',
        },
      ],
    },
    {
      category: 'P&L Intelligence & Strategic Moves',
      rows: [
        {
          feature: 'Real-time revenue, expense & net margin tracking',
          starter: true,
          growth: true,
          pro: true,
          enterprise: true,
        },
        {
          feature: 'Profit/loss trajectory & expense drift alerts',
          starter: false,
          growth: true,
          pro: true,
          enterprise: true,
        },
        {
          feature: 'AI-driven strategic business move recommendations',
          starter: false,
          growth: false,
          pro: true,
          enterprise: true,
        },
      ],
    },
  ];

  const filteredCategories = comparisonCategories
    .map((group) => ({
      ...group,
      rows: group.rows.filter(
        (r) =>
          r.feature.toLowerCase().includes(featureSearch.toLowerCase()) ||
          group.category.toLowerCase().includes(featureSearch.toLowerCase())
      ),
    }))
    .filter((group) => group.rows.length > 0);

  const renderCellValue = (val, isDark = false) => {
    if (val === true) {
      return (
        <CheckCircle2
          className={`h-5 w-5 mx-auto ${isDark ? 'text-orange-400' : 'text-blue-700'}`}
        />
      );
    }
    if (val === false) {
      return <span className="text-slate-400 font-semibold">—</span>;
    }
    return <span className="text-xs font-semibold">{val}</span>;
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 sm:py-24 text-slate-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-20">

        {/* Header & Billing Toggle */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold uppercase tracking-wider mb-4">
            Kerdizo B2B Plans
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Simple, transparent pricing.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Stop losing high-ticket leads after hours. Pick the plan that fits your team and real-time P&amp;L needs.
          </p>

          {/* Monthly / Annual Switch */}
          <div className="mt-8 inline-flex items-center gap-3 bg-white border border-slate-200 rounded-full px-4 py-2 shadow-2xs">
            <span className={`text-xs font-bold ${!annualBilling ? 'text-blue-700' : 'text-slate-500'}`}>
              Monthly
            </span>
            <button
              type="button"
              onClick={() => setAnnualBilling((prev) => !prev)}
              aria-label="Toggle annual billing"
              className={`w-12 h-6 rounded-full p-1 transition ${
                annualBilling ? 'bg-blue-700' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  annualBilling ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-xs font-bold ${annualBilling ? 'text-blue-700' : 'text-slate-500'}`}>
              Billed annually
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              Save 20%
            </span>
          </div>
        </div>

        {/* 4-Column Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {plans.map((plan) => {
            const isPro = plan.id === 'pro';
            const displayPrice = annualBilling ? plan.annualMonthlyPrice : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-7 border flex flex-col justify-between transition ${plan.cardStyle}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h2 className={`text-xl font-extrabold ${isPro ? 'text-white' : 'text-blue-700'}`}>
                      {plan.name}
                    </h2>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        isPro
                          ? 'bg-orange-600 text-white'
                          : 'bg-orange-50 text-orange-700 border border-orange-200'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <p className={`text-xs leading-relaxed mb-5 ${isPro ? 'text-blue-100' : 'text-slate-600'}`}>
                    {plan.subtitle}
                  </p>

                  <div className="mb-6 pb-6 border-b border-current/10">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold">
                        ₦{displayPrice.toLocaleString()}
                      </span>
                      <span className={`text-xs font-medium ${isPro ? 'text-blue-200' : 'text-slate-500'}`}>
                        /mo
                      </span>
                    </div>
                    {annualBilling && plan.monthlyPrice > 0 && (
                      <p className={`text-[11px] mt-1 ${isPro ? 'text-orange-300' : 'text-slate-500'}`}>
                        Billed annually (vs ₦{plan.monthlyPrice.toLocaleString()}/mo monthly)
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(plan.id === 'enterprise' ? '/contact' : '/login')}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition mb-6 ${plan.ctaStyle}`}
                  >
                    {plan.ctaLabel}
                  </button>

                  <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${isPro ? 'text-orange-300' : 'text-slate-800'}`}>
                    {plan.summaryTitle}
                  </p>
                  <ul className="space-y-2.5 text-xs">
                    {plan.summaryItems.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            isPro ? 'text-orange-400' : 'text-blue-700'
                          }`}
                        />
                        <span className={isPro ? 'text-blue-50' : 'text-slate-600'}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Simple & Predictable Credits Block */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              How Kerdizo Credits Work
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">
              Built to be simple and predictable.
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Automated WhatsApp/DM replies, qualification checks, and live event triggers draw from your plan&apos;s monthly credit pool with clear visibility.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-5">
              <p className="text-sm font-extrabold text-blue-900">Simple</p>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Credits apply automatically to high-intent lead responses and real-time P&amp;L sync events—no complex add-on meters.
              </p>
            </div>
            <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-5">
              <p className="text-sm font-extrabold text-orange-900">Predictable</p>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                See your exact monthly allowance upfront and upgrade cleanly as your lead volume and team grow.
              </p>
            </div>
          </div>
        </div>

        {/* Compare Features Across Plans Matrix */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900">Compare features across plans</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Filter capabilities by name or category to see what fits your business stage.
              </p>
            </div>
            <input
              type="text"
              placeholder="Search features (e.g. WhatsApp, P&L, seats)..."
              value={featureSearch}
              onChange={(e) => setFeatureSearch(e.target.value)}
              className="w-full sm:w-72 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm focus:bg-white focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pr-4 font-bold">Capability</th>
                  <th className="py-3.5 px-3 text-center font-bold">Starter</th>
                  <th className="py-3.5 px-3 text-center font-bold">Growth</th>
                  <th className="py-3.5 px-3 text-center font-bold text-blue-700 bg-blue-50/60 rounded-t-xl">
                    Pro
                  </th>
                  <th className="py-3.5 px-3 text-center font-bold">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCategories.map((group) => (
                  <>
                    <tr key={group.category} className="bg-slate-50/90">
                      <td
                        colSpan={5}
                        className="py-2.5 px-3 text-xs font-extrabold uppercase tracking-wider text-slate-800"
                      >
                        {group.category}
                      </td>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.feature} className="hover:bg-slate-50/60">
                        <td className="py-3.5 pr-4 text-xs sm:text-sm font-medium text-slate-700">
                          {row.feature}
                        </td>
                        <td className="py-3.5 px-3 text-center">{renderCellValue(row.starter)}</td>
                        <td className="py-3.5 px-3 text-center">{renderCellValue(row.growth)}</td>
                        <td className="py-3.5 px-3 text-center bg-blue-50/40 font-semibold">
                          {renderCellValue(row.pro)}
                        </td>
                        <td className="py-3.5 px-3 text-center">{renderCellValue(row.enterprise)}</td>
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

// 5. Home Page (Hero & ROI with 200+ Users)
const Home = () => {
  const [missedLeads, setMissedLeads] = useState(15);
  const ticketValue = 500000; 
  const closeRate = 0.05; 
  const monthlyLost = missedLeads * 4 * ticketValue * closeRate;

  return (
    <div className="bg-white min-h-screen text-slate-900">
      <div className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-center">
            
            <div className="lg:col-span-7">
              
              
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.1]">
                Stop losing high-intent leads while you sleep.
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-600 mb-10 leading-relaxed font-normal max-w-2xl">
                Kerdizo automates instant after-hours WhatsApp qualification and lead recovery. Capture every prospective buyer the moment they reach out, turning missed DMs into closed revenue.
              </p>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link to="/pricing" className="inline-flex justify-center items-center px-8 py-4 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition shadow-lg shadow-slate-900/10 gap-2">
                  Request Pilot Access <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="inline-flex justify-center items-center px-8 py-4 rounded-xl bg-white text-slate-700 border border-slate-300 font-semibold text-sm hover:bg-slate-50 transition">
                  Talk to Founders
                </Link>
              </div>

              <div className="mt-16 grid grid-cols-3 gap-6 pt-8 border-t border-slate-200">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">200+</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Active Merchants</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">24/7</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Automated Routing</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">₦12M+</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Recoverable Pipeline</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 mt-12 lg:mt-0">
              <div className="bg-slate-900 rounded-3xl p-8 shadow-2xl ring-1 ring-slate-800 text-white relative">
                <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-2 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-full shadow-md">
                  Live Preview
                </div>
                
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Integration</p>
                    <p className="text-base font-bold text-white mt-0.5">WhatsApp Business API</p>
                  </div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></div>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/60">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Incoming Lead • 2:14 AM</span>
                      <span className="text-emerald-400 font-medium">Auto-Responded</span>
                    </div>
                    <p className="text-sm text-slate-200 font-medium">"Hi, how much for the executive consultation package?"</p>
                  </div>

                  <div className="bg-indigo-950/60 rounded-xl p-4 border border-indigo-800/50">
                    <div className="flex items-center justify-between text-xs text-indigo-300 mb-1">
                      <span>Kerdizo AI Agent</span>
                      <span>Instant</span>
                    </div>
                    <p className="text-sm text-indigo-100">"Hello! Our executive package starts at ₦500k. Let me secure your onboarding slot for tomorrow..."</p>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Status: Operational</span>
                  <span className="text-emerald-400 font-semibold">100% Capture Rate</span>
                </div>
              </div>
            </div>
     
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">Calculate your lost revenue</h2>
          <p className="text-slate-600">See how much unrealized pipeline value slips away from unanswered after-hours DMs.</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 p-8 md:p-12">
          <div className="mb-8">
            <label className="flex justify-between text-sm font-semibold text-slate-800 mb-4">
              <span>Unanswered leads per week</span>
              <span className="text-indigo-600 font-bold">{missedLeads} leads</span>
            </label>
            <input type="range" min="1" max="50" value={missedLeads} onChange={(e) => setMissedLeads(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
          </div>
          <div className="grid md:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
            <div><p className="text-sm text-slate-500 mb-1">Avg. Ticket Size</p><p className="text-xl font-semibold text-slate-900">₦500,000</p></div>
            <div><p className="text-sm text-slate-500 mb-1">Assumed Close Rate</p><p className="text-xl font-semibold text-slate-900">5%</p></div>
            <div className="bg-indigo-50 -my-4 -mx-4 p-4 rounded-xl border border-indigo-100 flex flex-col justify-center">
              <p className="text-xs text-indigo-700 font-bold uppercase tracking-wider mb-1">Recoverable Monthly Revenue</p>
              <p className="text-2xl font-extrabold text-indigo-700">₦{monthlyLost.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
            {/* High-Conversion Capabilities Grid */}
      <section className="bg-slate-50 py-24 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold uppercase tracking-wider mb-4">
              Built for High-Growth Businesses
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Everything you need to turn chat inquiries into predictable profit.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              One unified B2B workspace connecting your WhatsApp and Instagram conversations directly to your bottom line.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: '24/7 After-Hours Lead Capture',
                description:
                  'Automatically responds to incoming WhatsApp and Instagram DMs within seconds while you sleep—qualifying buyer intent before prospects move on to competitors.',
                tag: 'Instant Response',
                accent: 'orange',
                icon: Moon,
              },
              {
                title: 'Smart Follow-Up & Pipeline Recovery',
                description:
                  'Tracks every unbooked conversation in a live recovery queue and triggers timely follow-ups so high-ticket quotes and bulk orders never slip through the cracks.',
                tag: 'Zero Dropped Leads',
                accent: 'blue',
                icon: RefreshCw,
              },
              {
                title: 'Real-Time Profit & Loss Trajectory',
                description:
                  'Calculates your gross revenue, operating expenses, and net profit margin on every logged entry—warning you immediately if spending starts outpacing sales.',
                tag: 'Live Margin Pulse',
                accent: 'blue',
                icon: TrendingUp,
              },
              {
                title: 'AI-Powered Strategic Business Moves',
                description:
                  'Analyzes order velocity, ad spend, and inquiry patterns to surface clear recommendations—telling you when to scale campaigns, follow up, or protect margins.',
                tag: 'Decision Engine',
                accent: 'orange',
                icon: Sparkles,
              },
              {
                title: 'Unified Transaction & Cash-Flow Ledger',
                description:
                  'Replaces scattered notebooks and chat receipts with one searchable ledger that logs sales and expenses across WhatsApp, Instagram, ads, and dispatch in real time.',
                tag: 'Clean Books',
                accent: 'blue',
                icon: Receipt,
              },
              {
                title: 'Multi-Seat Team Workspace & Roles',
                description:
                  'Lets founders invite sales closers and operations staff into one shared company workspace with distinct permissions—keeping your team aligned without sharing personal phones.',
                tag: 'B2B Collaboration',
                accent: 'orange',
                icon: Users,
              },
            ].map((feature) => {
              const Icon = feature.icon;
              const isOrange = feature.accent === 'orange';
              return (
                <div
                  key={feature.title}
                  className="bg-white rounded-2xl p-7 border border-slate-200 hover:border-blue-700/60 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          isOrange
                            ? 'bg-orange-50 text-orange-600 border border-orange-200/70'
                            : 'bg-blue-50 text-blue-700 border border-blue-200/70'
                        }`}
                      >
                        <Icon size={20} />
                      </div>
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isOrange
                            ? 'bg-orange-50 text-orange-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {feature.tag}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 mb-2.5">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Conversion CTA Strip */}
          <div className="mt-14 bg-blue-950 rounded-3xl p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border border-blue-800 shadow-xl">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-1">
                Ready in Under 2 Minutes
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                See your real-time P&L and lead recovery workspace in action.
              </h3>
              <p className="text-sm text-blue-100 mt-2">
                Create your personal account, add your business details as a founder—or join your existing company team.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="inline-flex justify-center items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition shadow-md"
              >
                Create Free Account <ArrowRight size={16} />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex justify-center items-center px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold text-sm transition"
              >
                Explore Live Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
            {/* Live Preview + Client Agreement Showcase */}
      <section className="bg-white py-24 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

            {/* Left 6 Cols: Image Card with Real-World Deal Context */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200">
                <img
                  src="/happy-african-american-bank-manager-shaking-hands-with-client-after-successful-agreement-office_637285-1150.avif"
                  alt="Business advisor shaking hands with a client after closing a deal"
                  className="w-full h-[380px] sm:h-[430px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                  <span className="inline-flex w-fit items-center px-3 py-1 rounded-full bg-orange-600 text-white text-[11px] font-bold uppercase tracking-wider mb-3">
                    High-Ticket Conversions
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    Turn late-night inquiries into confirmed client agreements.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1.5">
                    Every lead is captured, qualified, and tracked alongside your live business margin.
                  </p>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Live Preview Card */}
            <div className="lg:col-span-6">
              <div className="bg-slate-950 rounded-3xl p-8 shadow-2xl border border-slate-800 text-white relative">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                      Live Workspace Preview
                    </span>
                    <h3 className="text-lg font-extrabold text-white mt-0.5">
                      WhatsApp & DM Lead + P&L Stream
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-700/30 border border-blue-600/40 text-blue-200 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                    Live Sync
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Incoming Lead • 02:14 AM</span>
                      <span className="text-orange-400 font-semibold">Auto-Qualified</span>
                    </div>
                    <p className="text-sm text-slate-100 font-medium">
                      &ldquo;Hi, do you have slots for the ₦500,000 consultation retainer this week?&rdquo;
                    </p>
                  </div>

                  <div className="bg-blue-950/80 rounded-2xl p-4 border border-blue-800/60">
                    <div className="flex items-center justify-between text-xs text-blue-200 mb-1">
                      <span className="font-semibold">Kerdizo Automation</span>
                      <span>&lt; 15s response</span>
                    </div>
                    <p className="text-sm text-white">
                      &ldquo;Yes—our next onboarding slot is open tomorrow. I&apos;ve logged your inquiry and sent the booking link.&rdquo;
                    </p>
                  </div>

                  <div className="bg-slate-900 rounded-2xl p-4 border border-orange-500/30 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-bold text-orange-400">
                        P&L Trajectory Impact
                      </p>
                      <p className="text-sm font-bold text-white mt-0.5">
                        Projected Net Margin: +68.4%
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition shrink-0"
                    >
                      Open App
                    </Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>


    </div>
  );
};

// 6. About Page
const About = () => {
  return (
    <div className="bg-white min-h-screen text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <div className="py-24 sm:py-32 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-x-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold tracking-wide uppercase mb-6">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            About Kerdizo
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 mb-8 leading-[1.1]">
            Intelligence that moves with your business, across every customer chat.
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
            High-ticket service businesses and informal retail merchants lose thousands in unrealized revenue simply because inquiries arrive after hours. We built the autonomous infrastructure to fix that.
          </p>
        </div>
      </div>

      <div className="py-20 max-w-4xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6">
              The problem we set out to solve.
            </h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              Our operators watched high-ticket service providers and retail shop owners work grueling hours managing customer chats manually across WhatsApp and Instagram DM, only to watch hot leads go cold overnight.
            </p>
            <p className="text-slate-600 leading-relaxed">
              No real-time business intelligence, no predictive cash-flow modeling, and zero automated follow-ups. Just missed sales and operational burnout.
            </p>
          </div>
          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-bold mb-3">Core Mission</p>
            <p className="text-xl font-medium leading-snug text-slate-100 mb-6">
              "To turn conversational commerce into a real-time financial engine that predicts profitability and protects revenue 24/7."
            </p>
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-sm text-slate-400">
              <span>Engineered in Nigeria</span>
              <span className="text-emerald-400 font-semibold">Global Scale</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 py-24 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">
              Beyond messaging: Autonomous financial intelligence.
            </h2>
            <p className="text-slate-600">
              Kerdizo doesn't just reply to DMs—it processes your transactional data in real-time to guide your next growth move.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-6">01</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Real-Time Transaction Capture</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Ingests business orders, customer inquiries, and payment logs instantly as they happen, eliminating manual bookkeeping errors.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-6">02</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Smart Strategic Moves</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Analyzes buying patterns and inventory velocity to suggest high-impact commercial decisions before market trends shift.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-6">03</div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Profit & Loss Forecasting</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Continuously evaluates your cash flow trajectory to warn you when operations are drifting toward a loss or surging toward high profit margins.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="py-24 max-w-5xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Four principles, no compromises.</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-10">
          <div className="border-l-2 border-indigo-600 pl-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Principle 01</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">Earned Agency</h3>
            <p className="text-slate-600 text-sm leading-relaxed">Financial and customer communication software should reward hard execution, keeping local businesses fully in control.</p>
          </div>
          <div className="border-l-2 border-indigo-600 pl-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Principle 02</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">Default Automation</h3>
            <p className="text-slate-600 text-sm leading-relaxed">After-hours lead recovery and cash flow tracking should work silently in the background, never requiring manual activation.</p>
          </div>
          <div className="border-l-2 border-indigo-600 pl-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Principle 03</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">Transparent Autonomy</h3>
            <p className="text-slate-600 text-sm leading-relaxed">Every AI-driven follow-up or financial recommendation is fully logged, visible, and entirely reversible by the founder.</p>
          </div>
          <div className="border-l-2 border-indigo-600 pl-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Principle 04</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">Frictionless Scale</h3>
            <p className="text-slate-600 text-sm leading-relaxed">Done right, complex enterprise infrastructure disappears into a seamless, blazing-fast web and mobile experience.</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 py-24 border-t border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">The people building Kerdizo</h2>
          <p className="text-slate-600 mb-12">Engineers, product architects, and operators building resilient tools for emerging markets.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-left">
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <p className="font-bold text-slate-900">Uju Ndukwu</p>
              <p className="text-xs text-indigo-600 font-medium mt-1">Founder & Product Lead</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <p className="font-bold text-slate-900">Engineering Core</p>
              <p className="text-xs text-indigo-600 font-medium mt-1">Systems & AI Architecture</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <p className="font-bold text-slate-900">Operations Group</p>
              <p className="text-xs text-indigo-600 font-medium mt-1">Merchant Success & Logistics</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. Contact Page
const Contact = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-24 text-slate-900 min-h-[70vh]">
      <h1 className="text-4xl font-extrabold text-slate-900 mb-8">Get in touch</h1>
      <p className="text-lg text-slate-600 mb-4">Have questions about the Kerdizo pilot program or enterprise rollout? Reach out directly to our team.</p>
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 mt-8 space-y-4">
        <p className="text-slate-700 font-medium"><strong>Direct Email:</strong> founders@getkerdizo.com</p>
        <p className="text-slate-700 font-medium"><strong>Office Location:</strong> Gwarinpa, Abuja / Nsukka, Nigeria</p>
      </div>
    </div>
  );
};

function AppShell() {
  const { pathname } = useLocation();
  const isWorkspaceRoute =
    pathname.startsWith('/dashboard') || pathname.startsWith('/profile');

  return (
    <div className="min-h-screen flex flex-col text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 bg-slate-50">
      {!isWorkspaceRoute && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/account" element={<AccountHub />} />
        </Routes>
      </main>
      {!isWorkspaceRoute && <Footer />}
    </div>
  );
}

// 8. Main App Component
export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}