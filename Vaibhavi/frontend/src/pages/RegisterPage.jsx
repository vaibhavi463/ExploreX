import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiGlobe, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { register } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Valid email is required';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['#EF4444', '#F59E0B', '#10B981', '#2563EB'];
    return { score, label: labels[score - 1] || 'Weak', color: colors[score - 1] || '#EF4444' };
  };

  const strength = passwordStrength();

  return (
    <>
      <Helmet>
        <title>Create Account — ExploreX</title>
      </Helmet>

      <div className="min-h-screen flex" id="register-page">
        {/* Left — Form */}
        <div className={`flex-1 flex items-center justify-center p-6 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
            id="register-form-container"
          >
            <div className="flex items-center gap-2 mb-8 lg:hidden">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'var(--g-brand)' }}>
                <FiGlobe size={18} />
              </div>
              <span className="font-bold text-xl gradient-text" style={{ fontFamily: 'Poppins, sans-serif' }}>ExploreX</span>
            </div>

            <div className="mb-8">
              <h1 className="text-3xl font-black mb-2">Join ExploreX 🌍</h1>
              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                Create your free account and start sharing adventures.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4" id="register-form">
              {/* Name */}
              <div>
                <label htmlFor="reg-name" className="block text-sm font-semibold mb-2">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="reg-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: '' }); }}
                    placeholder="John Doe"
                    className={`input-field pl-11 ${errors.name ? 'border-red-400' : ''}`}
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1.5">{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="reg-email" className="block text-sm font-semibold mb-2">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="reg-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: '' }); }}
                    placeholder="your@email.com"
                    className={`input-field pl-11 ${errors.email ? 'border-red-400' : ''}`}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="reg-password" className="block text-sm font-semibold mb-2">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="reg-password"
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: '' }); }}
                    placeholder="Min. 6 characters"
                    className={`input-field pl-11 pr-12 ${errors.password ? 'border-red-400' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} id="toggle-reg-password"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>}
                {/* Strength Indicator */}
                {strength && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1,2,3,4].map((i) => (
                        <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300"
                          style={{ background: i <= strength.score ? strength.color : '#E2E8F0' }} />
                      ))}
                    </div>
                    <p className="text-xs mt-1" style={{ color: strength.color }}>{strength.label} password</p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="reg-confirm-password" className="block text-sm font-semibold mb-2">Confirm Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="reg-confirm-password"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => { setForm({ ...form, confirmPassword: e.target.value }); setErrors({ ...errors, confirmPassword: '' }); }}
                    placeholder="Repeat password"
                    className={`input-field pl-11 ${errors.confirmPassword ? 'border-red-400' : ''}`}
                  />
                  {form.confirmPassword && form.password === form.confirmPassword && (
                    <FiCheck className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" size={16} />
                  )}
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1.5">{errors.confirmPassword}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                id="register-submit-btn"
                className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-60 mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : 'Create Free Account'}
              </button>

              <p className={`text-xs text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                By signing up, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>

            <p className={`text-center text-sm mt-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Already have an account?{' '}
              <Link to="/login" id="goto-login" className="text-blue-600 font-bold hover:underline">Sign in</Link>
            </p>
          </motion.div>
        </div>

        {/* Right — Decorative */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 50%, #EF4444 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, white 0%, transparent 50%)' }} />
          <div className="relative z-10 text-center text-white p-12">
            <div className="text-8xl mb-8">🌏</div>
            <h2 className="text-4xl font-black mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Your Story<br />Awaits
            </h2>
            <p className="text-orange-100 text-lg leading-relaxed max-w-xs mx-auto mb-10">
              Join thousands of travelers already sharing their incredible journeys on ExploreX.
            </p>
            {['Share your travel stories', 'Connect with travelers worldwide', 'Discover hidden destinations', 'Build your travel portfolio'].map((item) => (
              <div key={item} className="flex items-center gap-3 mb-3 text-left">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiCheck size={12} className="text-white" />
                </div>
                <span className="text-orange-100 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterPage;
