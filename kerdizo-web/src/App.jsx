import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, CheckCircle2, Mail, MapPin, Briefcase } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';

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
          <div className="h-4 w-px bg-slate-200"></div>
          <Link to="/login" className="text-slate-600 hover:text-slate-900 transition">Sign in</Link>
          <Link to="/pricing" className="px-4 py-2 bg-blue-700 text-white rounded-md shadow-sm hover:bg-blue-800 transition flex items-center gap-2">
            Start Pilot <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </nav>
  );
}

// 2. Authentication Component (Login & Signup)
const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Google Login Hook properly placed inside the component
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

// 3. Pricing & Subscription Component
const Pricing = () => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-slate-50 min-h-[80vh] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Simple, transparent pricing.</h2>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">Stop losing high-ticket leads. One standard plan for full access to the WhatsApp automation suite.</p>
        
        <div className="mt-16 mx-auto max-w-lg bg-white rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
          <div className="p-8 sm:p-10">
            <h3 className="text-2xl font-semibold text-blue-700">Pro Plan</h3>
            <div className="mt-4 flex items-baseline text-5xl font-extrabold text-slate-900 justify-center">
              ₦30,000
              <span className="ml-1 text-xl font-medium text-slate-500">/mo</span>
            </div>
            <p className="mt-6 text-slate-600 text-left">Full access to Kerdizo automated WhatsApp follow-ups, ROI dashboard, and technical support.</p>
            <ul className="mt-8 space-y-4 text-sm leading-6 text-slate-600 text-left mb-8">
              <li className="flex gap-x-3"><CheckCircle2 className="h-5 w-5 flex-none text-blue-600" /> Unlimited automated WhatsApp replies</li>
              <li className="flex gap-x-3"><CheckCircle2 className="h-5 w-5 flex-none text-blue-600" /> Lead recovery analytics dashboard</li>
              <li className="flex gap-x-3"><CheckCircle2 className="h-5 w-5 flex-none text-blue-600" /> Secure subscription billing via PayPal</li>
            </ul>
            
            <button onClick={() => navigate('/login')} className="w-full bg-[#0070ba] hover:bg-[#003087] text-white font-bold py-3.5 px-4 rounded-lg transition shadow-sm">
              Subscribe & Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Home Page (Hero & ROI)
const Home = () => {
  const [missedLeads, setMissedLeads] = useState(15);
  const ticketValue = 500000; 
  const closeRate = 0.05; 
  const monthlyLost = missedLeads * 4 * ticketValue * closeRate;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-24 lg:flex lg:items-center lg:gap-x-12">
          <div className="lg:w-1/2">
            <div className="flex items-center gap-x-2 mb-6">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10">Pilot Program</span>
              <span className="text-sm font-medium text-slate-500">Now accepting applications</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
              Stop losing leads while you sleep.
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Instantly respond to after-hours WhatsApp DMs and automate follow-ups. Kerdizo plugs the most expensive leak in your high-ticket service business.
            </p>
            <Link to="/pricing" className="inline-flex rounded-md bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 transition items-center gap-2">
              View Pricing & Apply <ArrowRight size={16} />
            </Link>
          </div>
          <div className="lg:w-1/2 mt-12 lg:mt-0">
            <div className="bg-slate-900 rounded-xl shadow-2xl ring-1 ring-slate-800 overflow-hidden">
              <div className="flex items-center bg-slate-800/50 px-4 py-3 border-b border-slate-700">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                </div>
                <div className="ml-4 text-xs font-mono text-slate-400">webhook-listener.js</div>
              </div>
              <div className="p-6 text-sm font-mono text-slate-300 leading-loose">
                <p><span className="text-pink-400">const</span> <span className="text-blue-300">lead</span> = <span className="text-emerald-300">await</span> WhatsApp.receive();</p>
                <p className="mt-2"><span className="text-pink-400">if</span> (isAfterHours() && !lead.replied) {'{'}</p>
                <p className="ml-4"><span className="text-emerald-300">await</span> Kerdizo.triggerSequence({'{'}</p>
                <p className="ml-8">phone: lead.phone,</p>
                <p className="ml-8">intent: <span className="text-yellow-300">'quote_request'</span></p>
                <p className="ml-4">{'}'});</p>
                <p>{'}'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-6 py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Calculate your lost revenue</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 md:p-12">
          <div className="mb-8">
            <label className="flex justify-between text-sm font-medium text-slate-700 mb-4">
              <span>Unanswered leads per week</span>
              <span className="text-blue-700 font-bold">{missedLeads} leads</span>
            </label>
            <input type="range" min="1" max="50" value={missedLeads} onChange={(e) => setMissedLeads(e.target.value)} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700" />
          </div>
          <div className="grid md:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
            <div><p className="text-sm text-slate-500 mb-1">Avg. Ticket Size</p><p className="text-xl font-semibold text-slate-900">₦500,000</p></div>
            <div><p className="text-sm text-slate-500 mb-1">Assumed Close Rate</p><p className="text-xl font-semibold text-slate-900">5%</p></div>
            <div className="bg-blue-50 -my-4 -mx-4 p-4 rounded-lg border border-blue-100">
              <p className="text-sm text-blue-700 font-medium mb-1">Recoverable Monthly Revenue</p>
              <p className="text-2xl font-bold text-blue-700">₦{monthlyLost.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. About & Contact Pages
const About = () => <div className="max-w-3xl mx-auto px-6 py-24"><h1 className="text-4xl font-extrabold text-slate-900 mb-8">Built for high-ticket service operations.</h1><p className="text-lg text-slate-600 mb-6">Kerdizo guarantees instant speed-to-lead and automated follow-ups natively integrated into WhatsApp.</p></div>;
const Contact = () => <div className="max-w-3xl mx-auto px-6 py-24"><h1 className="text-4xl font-extrabold text-slate-900 mb-8">Get in touch</h1><p className="text-lg text-slate-600">Email: founders@getkerdizo.com</p></div>;

// 6. Main App Component
export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 bg-slate-50">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Auth />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}