import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiGlobe } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login — ExploreX</title>
      </Helmet>

      <div className="min-h-screen flex" id="login-page">
        {/* Left — Decorative */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0369A1 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, #3B82F6 0%, transparent 50%), radial-gradient(circle at 70% 70%, #F59E0B 0%, transparent 50%)' }} />
          <div className="relative z-10 text-center text-white p-12">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 text-4xl"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <FiGlobe />
            </div>
            <h2 className="text-4xl font-black mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>ExploreX</h2>
            <p className="text-blue-200 text-lg leading-relaxed max-w-xs mx-auto">
              Share your adventures. Inspire the world. Connect with 50,000+ passionate travelers.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-4 max-w-xs mx-auto">
              {[['10K+', 'Stories'], ['50K+', 'Travelers'], ['120+', 'Countries'], ['4.9★', 'Rating']].map(([val, label]) => (
                <div key={label} className="glass rounded-2xl p-4 text-center border border-white/10">
                  <div className="text-2xl font-black">{val}</div>
                  <div className="text-blue-200 text-xs">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Login Form */}
        <div className={`flex-1 flex items-center justify-center p-6 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
            id="login-form-container"
          >
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'var(--g-brand)' }}>
                <FiGlobe size={18} />
              </div>
              <span className="font-bold text-xl gradient-text" style={{ fontFamily: 'Poppins, sans-serif' }}>ExploreX</span>
            </div>

            <div className="mb-8">
              <h1 className="text-3xl font-black mb-2">Welcome back! 👋</h1>
              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                Login to continue your journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5" id="login-form">
              {/* Email */}
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold mb-2">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="login-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: '' }); }}
                    placeholder="your@email.com"
                    className={`input-field pl-11 ${errors.email ? 'border-red-400 focus:border-red-400' : ''}`}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold mb-2">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: '' }); }}
                    placeholder="••••••••"
                    className={`input-field pl-11 pr-12 ${errors.password ? 'border-red-400 focus:border-red-400' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} id="toggle-password"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                id="login-submit-btn"
                className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Logging in...
                  </span>
                ) : 'Login to ExploreX'}
              </button>
            </form>

            <p className={`text-center text-sm mt-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Don't have an account?{' '}
              <Link to="/register" id="goto-register" className="text-blue-600 font-bold hover:underline">
                Create one free
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
