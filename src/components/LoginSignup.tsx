import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Compass, AlertCircle } from 'lucide-react';
import Tilt from 'react-parallax-tilt';
import { User } from '../types.js';

interface LoginSignupProps {
  onLoginSuccess: (user: User) => void;
  onContinueAsGuest: () => void;
}

export default function LoginSignup({ onLoginSuccess, onContinueAsGuest }: LoginSignupProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 bg-transparent" id="login-container">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} scale={1.02} transitionSpeed={2000} className="w-full relative shadow-[0_30px_60px_rgba(0,0,0,0.12)] rounded-[2rem]">
        <div 
          className="w-full max-w-md p-10 rounded-[2rem] bg-white/90 backdrop-blur-xl border border-white/50 relative overflow-hidden"
          id="login-card"
        >
          {/* Subtle decorative background detail */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Brand Header */}
          <div className="text-center mb-8">
            <p className="text-orange-600 text-[10px] font-bold uppercase tracking-[0.25em] mb-3">
              Current Exploration
            </p>
            <h1 className="text-4xl font-serif italic font-light tracking-tight text-stone-900 mb-2">
              WanderPlan <span className="not-italic text-stone-400">AI</span>
            </h1>
            <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
              The intelligent travel architect for customized itineraries, stays & maps
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-xl border border-white/60 mb-6 shadow-inner" id="auth-tabs">
            <button
              id="tab-login"
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                isLogin 
                  ? 'bg-white text-orange-600 border border-stone-200/60 shadow-sm' 
                  : 'text-stone-400 hover:text-stone-800'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              id="tab-signup"
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                !isLogin 
                  ? 'bg-white text-orange-600 border border-stone-200/60 shadow-sm' 
                  : 'text-stone-400 hover:text-stone-800'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 mb-4 rounded-xl bg-red-50/80 backdrop-blur border border-red-100 text-red-600 text-xs flex items-center gap-2"
              id="auth-error-alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-[0.25em] mb-2">
                Username
              </label>
              <input
                id="auth-username-input"
                type="text"
                required
                placeholder="e.g. wanderer"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-white/60 backdrop-blur text-stone-900 rounded-xl border border-white/60 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10 transition-all text-sm placeholder:text-stone-400 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-[0.25em] mb-2">
                Password
              </label>
              <input
                id="auth-password-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/60 backdrop-blur text-stone-900 rounded-xl border border-white/60 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10 transition-all text-sm placeholder:text-stone-400 shadow-inner"
              />
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-[0_8px_20px_rgba(249,115,22,0.25)] hover:shadow-[0_12px_25px_rgba(249,115,22,0.35)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isLogin ? (
                'Access Travel Planner'
              ) : (
                'Create New Account'
              )}
            </button>
          </form>

          {/* Separator */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200"></div>
            </div>
            <span className="relative bg-white/80 backdrop-blur px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 rounded-full">
              OR EXPLORE INSTANTLY
            </span>
          </div>

          {/* Guest Action */}
          <button
            id="auth-guest-btn"
            onClick={onContinueAsGuest}
            className="w-full py-3 border border-dashed border-stone-300 hover:border-orange-400 hover:bg-white/60 backdrop-blur text-stone-600 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            Continue as Guest
          </button>
        </div>
        </Tilt>
      </motion.div>
    </div>
  );
}
