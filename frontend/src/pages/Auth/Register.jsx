import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Receipt, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const setAuth = useAppStore(state => state.setAuth);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name && email && password) {
      setIsLoading(true);
      try {
        const { data } = await axios.post('/api/auth/register', { name, email, password });
        setAuth({ name: data.name, email: data.email }, data.token);
        toast.success(`Account created! Welcome ${data.name}.`);
        navigate('/');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Registration failed');
      } finally {
        setIsLoading(false);
      }
    } else {
      toast.error('Please fill in all fields');
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-900 overflow-hidden font-sans">
      
      {/* Decorative Left Side - Hidden on Mobile */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-slate-800/20 border-r border-slate-700/50">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2"></div>
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-primary/30 to-purple-600/30 flex items-center justify-center shadow-[0_4px_20px_rgba(59,130,246,0.3)] border border-white/5">
            <Receipt className="text-white w-6 h-6 border-white/50" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white">ExpenseTrack</span>
        </div>

        <div className="relative z-10 mb-20 max-w-lg">
          <h1 className="text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
            Start tracking.<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Start saving.</span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed font-medium">
            Unlock your full financial picture in under 2 minutes. Secure, fast, and completely free to use.
          </p>
        </div>
      </div>

      {/* Form Right Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">
          <div className="text-center lg:text-left mb-10">
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-primary/30 to-purple-600/30 flex items-center justify-center border border-white/5 shadow-lg">
                <Receipt className="text-white w-6 h-6 border-white/50" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">ExpenseTrack</span>
            </div>
            
            <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">Create Account</h2>
            <p className="text-slate-400 font-medium">Join us and manage your funds effectively.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                </div>
                <input 
                  type="text" 
                  className="w-full bg-slate-900/50 border border-slate-700/80 rounded-[16px] py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner placeholder:text-slate-600"
                  placeholder="John Doe"
                  value={name} onChange={e => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                </div>
                <input 
                  type="email" 
                  className="w-full bg-slate-900/50 border border-slate-700/80 rounded-[16px] py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner placeholder:text-slate-600"
                  placeholder="name@example.com"
                  value={email} onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                </div>
                <input 
                  type="password" 
                  className="w-full bg-slate-900/50 border border-slate-700/80 rounded-[16px] py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner placeholder:text-slate-600"
                  placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button disabled={isLoading} type="submit" className="w-full mt-8 bg-primary hover:bg-blue-500 text-white font-bold tracking-wide py-4 px-6 rounded-[16px] transition-all active:scale-[0.98] shadow-[0_4px_15px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)] flex justify-center items-center gap-2 group disabled:opacity-50 disabled:active:scale-100">
              {isLoading ? 'Processing...' : 'Sign Up'} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <p className="mt-8 text-center lg:text-left text-slate-400 font-medium">
            Already have an account? <Link to="/login" className="text-primary hover:text-blue-400 font-bold ml-1 hover:underline underline-offset-4">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
