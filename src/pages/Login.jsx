import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { LS_KEYS } from '../utils/constants';

/**
 * Login Page — Premium Netflix-style full-screen login with cinematic
 * background, email/password UI, and "Continue as Guest" option.
 * Auth state stored in localStorage.
 */
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = useCallback((e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Your password must contain between 4 and 60 characters.');
      return;
    }

    localStorage.setItem(LS_KEYS.AUTH, JSON.stringify({
      email: email.trim(),
      isGuest: false,
      loginTime: Date.now(),
    }));
    navigate('/');
  }, [email, password, navigate]);

  const handleGuest = useCallback(() => {
    localStorage.setItem(LS_KEYS.AUTH, JSON.stringify({
      email: 'guest@netflix.com',
      isGuest: true,
      loginTime: Date.now(),
    }));
    navigate('/');
  }, [navigate]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* ===== Cinematic Background ===== */}
      <div className="absolute inset-0">
        {/* Dark base */}
        <div className="absolute inset-0 bg-[#0a0a0a]" />

        {/* Animated gradient orbs for cinematic feel */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] 
                        bg-netflix-red/8 rounded-full blur-[120px] animate-pulse" 
             style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[500px] h-[500px] 
                        bg-red-800/6 rounded-full blur-[100px] animate-pulse" 
             style={{ animationDuration: '6s', animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] 
                        bg-orange-900/5 rounded-full blur-[80px] animate-pulse" 
             style={{ animationDuration: '5s', animationDelay: '1s' }} />

        {/* Subtle grid texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      {/* ===== Top Navigation Bar ===== */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-20 flex items-center justify-between px-6 md:px-12 py-5"
      >
        <span className="text-netflix-red text-3xl md:text-4xl font-black tracking-tighter select-none">
          NETFLIX
        </span>
      </motion.header>

      {/* ===== Main Content ===== */}
      <div className="relative z-10 flex items-center justify-center px-4 pb-12"
           style={{ minHeight: 'calc(100vh - 80px)' }}>
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[450px]"
        >
          {/* ===== Login Card ===== */}
          <div className="bg-black/70 backdrop-blur-2xl rounded-2xl p-10 md:p-14
                          shadow-[0_25px_60px_-12px_rgba(0,0,0,0.8)]
                          border border-white/[0.04]">
            
            <h1 className="text-[32px] font-bold text-white mb-7 tracking-tight">Sign In</h1>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="mb-5 p-4 bg-[#e87c03]/15 border-l-4 border-[#e87c03] rounded-r-lg"
              >
                <p className="text-[#e87c03] text-[13px] leading-relaxed">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSignIn} className="space-y-5">
              {/* Email Input */}
              <div className="relative group">
                <input
                  type="email"
                  id="email-input"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder=" "
                  className="peer w-full h-14 px-4 pt-5 pb-1 bg-[#333333]/80 
                             rounded-md text-white text-[15px] outline-none
                             border border-transparent
                             focus:border-white/40
                             transition-all duration-200
                             hover:bg-[#3a3a3a]/80"
                  autoComplete="email"
                />
                <label
                  htmlFor="email-input"
                  className="absolute left-4 text-[#8c8c8c] pointer-events-none
                             transition-all duration-200 ease-out
                             top-1/2 -translate-y-1/2 text-[15px]
                             peer-focus:top-[10px] peer-focus:-translate-y-0 peer-focus:text-[11px] peer-focus:text-[#b3b3b3]
                             peer-[:not(:placeholder-shown)]:top-[10px] peer-[:not(:placeholder-shown)]:-translate-y-0 
                             peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:text-[#b3b3b3]"
                >
                  Email or mobile number
                </label>
              </div>

              {/* Password Input */}
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password-input"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder=" "
                  className="peer w-full h-14 px-4 pt-5 pb-1 pr-16 bg-[#333333]/80
                             rounded-md text-white text-[15px] outline-none
                             border border-transparent
                             focus:border-white/40
                             transition-all duration-200
                             hover:bg-[#3a3a3a]/80"
                  autoComplete="current-password"
                />
                <label
                  htmlFor="password-input"
                  className="absolute left-4 text-[#8c8c8c] pointer-events-none
                             transition-all duration-200 ease-out
                             top-1/2 -translate-y-1/2 text-[15px]
                             peer-focus:top-[10px] peer-focus:-translate-y-0 peer-focus:text-[11px] peer-focus:text-[#b3b3b3]
                             peer-[:not(:placeholder-shown)]:top-[10px] peer-[:not(:placeholder-shown)]:-translate-y-0 
                             peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:text-[#b3b3b3]"
                >
                  Password
                </label>
                {/* Show/Hide toggle */}
                {password && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8c8c8c] hover:text-white
                               text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                )}
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                id="sign-in-btn"
                className="w-full h-12 bg-netflix-red hover:bg-netflix-red-hover text-white
                           font-semibold text-[15px] rounded-md
                           transition-all duration-200
                           hover:shadow-lg hover:shadow-netflix-red/25
                           active:scale-[0.98] cursor-pointer mt-2"
              >
                Sign In
              </button>
            </form>

            {/* Remember Me + Help */}
            <div className="flex items-center justify-between mt-4 mb-3">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-4 h-4 rounded-sm border border-[#737373] bg-transparent
                                  peer-checked:bg-white peer-checked:border-white
                                  transition-all duration-150 flex items-center justify-center">
                    {rememberMe && (
                      <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-[13px] text-[#b3b3b3] group-hover:text-white transition-colors">
                  Remember me
                </span>
              </label>
              <a href="#" className="text-[13px] text-[#b3b3b3] hover:underline hover:text-white transition-colors">
                Need help?
              </a>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 my-7">
              <div className="flex-1 h-px bg-[#333]" />
              <span className="text-[13px] text-[#8c8c8c]">OR</span>
              <div className="flex-1 h-px bg-[#333]" />
            </div>

            {/* Guest Button */}
            <button
              onClick={handleGuest}
              id="guest-btn"
              className="w-full h-12 bg-[#333333]/60 hover:bg-[#404040]/80 text-white 
                         font-medium text-[15px] rounded-md
                         border border-[#555]/30
                         transition-all duration-200
                         hover:border-[#777]/40
                         active:scale-[0.98] cursor-pointer
                         flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 text-[#b3b3b3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              Continue as Guest
            </button>

            {/* Sign Up Link */}
            <p className="mt-8 text-[15px] text-[#737373]">
              New to Netflix?{' '}
              <button
                onClick={handleGuest}
                className="text-white hover:underline font-medium cursor-pointer"
              >
                Sign up now
              </button>
            </p>

            {/* Captcha Notice */}
            <p className="mt-4 text-[11px] text-[#8c8c8c] leading-relaxed">
              This page is protected by Google reCAPTCHA to ensure you're not a bot.{' '}
              <span className="text-[#0071eb] hover:underline cursor-pointer">Learn more.</span>
            </p>
          </div>

          {/* Footer Below Card */}
          <p className="mt-6 text-center text-[11px] text-[#737373]">
            Demo project · No real authentication · Built with React + IMDb API
          </p>
        </motion.div>
      </div>
    </div>
  );
}
