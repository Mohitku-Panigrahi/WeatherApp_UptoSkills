import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: { email: string; name: string }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('explorer@zenweather.com');
  const [password, setPassword] = useState('weatherpass2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const name = email.split('@')[0] || 'Meteorologist';
      const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
      onLogin({ email, name: formattedName });
      setLoading(false);
    }, 400);
  };

  const handleSocialLogin = (provider: string) => {
    onLogin({ email: `user@${provider.toLowerCase()}.com`, name: `${provider} Operator` });
  };

  return (
    <div className="min-h-screen bg-[#E6F0FA] flex items-center justify-center p-4 sm:p-6 lg:p-10 select-none antialiased relative overflow-hidden font-sans">
      {/* Background Ambience Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(at_0%_0%,rgba(240,249,255,0.95)_0px,transparent_55%),radial-gradient(at_100%_100%,rgba(186,230,253,0.45)_0px,transparent_55%),radial-gradient(at_50%_50%,rgba(224,242,254,0.5)_0px,transparent_70%)] pointer-events-none" />

      {/* Main Canvas Card Frame */}
      <main className="relative z-10 w-full max-w-[1240px] bg-[#E1EDF8] rounded-[40px] p-6 sm:p-10 lg:p-12 shadow-[0_30px_70px_-15px_rgba(56,118,179,0.22)] border border-[#F0F7FF]/80 overflow-hidden backdrop-blur-sm">
        {/* Floating Ambient Capsules */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute top-16 right-[38%] w-8 h-4 bg-[#7DD3FC] rounded-full rotate-[-40deg] opacity-75 blur-[0.3px]" />
          <span className="absolute top-28 right-[15%] w-7 h-3.5 bg-[#93C5FD] rounded-full rotate-[35deg] opacity-80" />
          <span className="absolute top-[48%] right-[11%] w-6 h-3 bg-[#60A5FA] rounded-full rotate-[-28deg] opacity-75" />
          <span className="absolute top-[42%] right-[8%] w-8 h-4 bg-[#38BDF8] rounded-full rotate-[48deg] opacity-80" />
          <span className="absolute bottom-28 right-[14%] w-8 h-4 bg-[#93C5FD] rounded-full rotate-[-38deg] opacity-75" />
          <span className="absolute bottom-32 right-[45%] w-7 h-4 bg-[#67E8F9] rounded-full rotate-[15deg] opacity-80" />
          <span className="absolute bottom-20 right-[38%] w-6 h-3.5 bg-[#7DD3FC] rounded-full rotate-[-45deg] opacity-70" />
        </div>

        {/* Dual Column Layout */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Login Form Column */}
          <section className="lg:col-span-5 w-full max-w-[460px] mx-auto lg:mx-0">
            <div className="bg-white rounded-[32px] p-8 sm:p-10 shadow-[0_20px_45px_-10px_rgba(37,99,235,0.10),0_0_1px_1px_rgba(255,255,255,0.85)] border border-white/90">
              {/* Brand Header */}
              <div className="flex items-center justify-between gap-4 mb-7">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#0284C7] flex items-center justify-center text-white shadow-md shadow-sky-500/25">
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 17l-3.5-3.5 1.41-1.41L10 14.17l5.59-5.59L17 10l-7 7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-sky-600 uppercase leading-none">
                      Atmospheric Intelligence Portal
                    </p>
                    <h1 className="text-base font-extrabold tracking-tight text-neutral-900 leading-tight">
                      ZenWeather & Meteo
                    </h1>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 border border-sky-100/90 rounded-full text-[11px] font-semibold text-sky-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                  <span>Zen Sky v1.0</span>
                </div>
              </div>

              {/* Headings */}
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 mb-1.5">
                  Welcome Back
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 font-medium">
                  Sign in to access your forecasts, real-time radar & climate analytics
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5 ml-1" htmlFor="email">
                    Zen ID or Email
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="explorer@zenweather.com"
                      className="w-full h-11 px-4 pr-11 text-sm bg-white rounded-2xl border border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-neutral-400">
                      <Mail size={16} />
                    </div>
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5 ml-1" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className={`w-full h-11 px-4 pr-11 text-sm bg-white rounded-2xl border border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all ${
                        !showPassword ? 'tracking-widest' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-400 hover:text-neutral-600 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500/25 border-neutral-300 transition cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-neutral-600 group-hover:text-neutral-900 transition-colors">
                      Remember preferences
                    </span>
                  </label>
                  <a href="#forgot" className="text-xs font-semibold text-neutral-600 hover:text-sky-600 transition-colors">
                    Forgot access?
                  </a>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 h-12 bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white font-bold text-sm rounded-2xl shadow-[0_10px_25px_-4px_rgba(2,132,199,0.45)] hover:shadow-lg hover:shadow-sky-600/30 transform active:scale-[0.99] transition-all flex items-center justify-center gap-2 focus:outline-none cursor-pointer"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Enter Tranquil Forecasts</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Social Login Divider */}
              <div className="relative my-6 text-center">
                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest text-neutral-400">
                  <span className="bg-white px-3">OR SIGN IN WITH</span>
                </div>
              </div>

              {/* Social Auth Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Google')}
                  className="h-10 rounded-2xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 flex items-center justify-center transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z" fill="#4285F4" />
                    <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.12C3.25 21.3 7.31 24 12 24z" fill="#34A853" />
                    <path d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.59H1.27C.46 8.2.01 10.04.01 12s.45 3.8 1.26 5.41l4.01-3.12z" fill="#FBBC05" />
                    <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.59l4.01 3.12c.95-2.83 3.6-4.96 6.72-4.96z" fill="#EA4335" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialLogin('GitHub')}
                  className="h-10 rounded-2xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 flex items-center justify-center transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-neutral-800" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialLogin('Apple')}
                  className="h-10 rounded-2xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 flex items-center justify-center transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-neutral-800" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.62-.75 1.04-1.8 0.93-2.84-.9.04-1.99.6-2.63 1.35-.57.65-1.07 1.72-.94 2.74 1 .08 2.02-.5 2.64-1.25z" />
                  </svg>
                </button>
              </div>

              {/* Bottom Switch to Register */}
              <div className="mt-6 text-center">
                <p className="text-xs text-neutral-500 font-medium">
                  Don't have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => handleSubmit({ preventDefault: () => {} } as any)}
                    className="font-bold text-neutral-900 hover:text-sky-600 underline-offset-2 hover:underline transition-colors ml-0.5 cursor-pointer"
                  >
                    Register for free
                  </button>
                </p>
              </div>
            </div>
          </section>

          {/* Right: Character & Zen Wisdom Column */}
          <section className="lg:col-span-7 flex flex-col items-center justify-center text-center py-4 lg:py-6">
            {/* Animated Character Image */}
            <div className="relative flex flex-col items-center justify-center">
              <div className="relative z-10 w-72 h-72 sm:w-84 sm:h-84 md:w-96 md:h-96 flex items-center justify-center transition-transform hover:scale-105 duration-500">
                <img
                  alt="Zen Monk Character in rain gear holding an umbrella"
                  className="w-full h-full object-cover rounded-[36px] shadow-[0_25px_50px_-12px_rgba(28,95,160,0.35)] border-4 border-white/60 select-none pointer-events-none"
                  src="/zen_character.png"
                  onError={(e) => {
                    // Fallback to local SVG or card if needed
                    e.currentTarget.src = '/zen_character.png';
                  }}
                />
              </div>

              {/* Calm Breathing Ground Shadow */}
              <div
                aria-hidden="true"
                className="w-56 sm:w-72 h-6 bg-gradient-to-r from-sky-950/10 via-blue-900/20 to-sky-950/10 rounded-full blur-md mt-4"
              />
            </div>

            {/* Zen Message & Operational Status */}
            <div className="mt-7 max-w-md px-4">
              <blockquote className="text-base sm:text-lg font-bold text-neutral-800 tracking-tight leading-snug">
                “Find peace in every raindrop.”
              </blockquote>
              <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-blue-900/5 backdrop-blur-sm border border-blue-900/10">
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                <span className="text-xs font-semibold text-neutral-600">
                  Live rain radar & serene alerts enabled
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
