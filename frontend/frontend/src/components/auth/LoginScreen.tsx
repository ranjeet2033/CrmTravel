import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, KeyRound, ShieldCheck, ArrowLeft, Loader2, Eye, EyeOff } from 'lucide-react';
import {
  useForgotPasswordMutation,
  useLoginMutation,
  useResetPasswordMutation,
  useVerifyOtpMutation,
} from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';

export default function LoginScreen() {
  const {
    requiresOtp,
    challengeId,
    theme,
    setSession,
    setOtpChallenge,
    clearSession,
    addToast,
  } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const loginMut = useLoginMutation();
  const otpMut = useVerifyOtpMutation();
  const forgotMut = useForgotPasswordMutation();
  const resetMut = useResetPasswordMutation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    if (!identifier.trim() || !password) {
      setFieldError('Email or mobile and password are required.');
      return;
    }
    try {
      const res = await loginMut.mutateAsync({ identifier: identifier.trim(), password });
      const d = res.data;
      if ('requires_otp' in d && d.requires_otp) {
        setOtpChallenge(d.challenge_id);
        addToast('OTP sent for verification.', 'info');
      } else if ('access_token' in d) {
        setSession(d.access_token, d.refresh_token, d.user);
        addToast(`Welcome back, ${d.user.name}`, 'success');
      }
    } catch (err: any) {
      setFieldError(err.message || 'Login failed');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    if (!challengeId || otpCode.trim().length !== 6) {
      setFieldError('Enter the 6-digit OTP code.');
      return;
    }
    try {
      const res = await otpMut.mutateAsync({ challenge_id: challengeId, code: otpCode.trim() });
      setSession(res.data.access_token, res.data.refresh_token, res.data.user);
      addToast('OTP verified. Signed in.', 'success');
    } catch (err: any) {
      setFieldError(err.message || 'OTP verification failed');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    if (!identifier.trim()) {
      setFieldError('Enter your registered email or mobile.');
      return;
    }
    try {
      const res = await forgotMut.mutateAsync({ identifier: identifier.trim() });
      addToast(res.data.message, 'success');
      if (res.data.dev_reset_token) {
        setResetToken(res.data.dev_reset_token);
      }
      setMode('reset');
    } catch (err: any) {
      setFieldError(err.message || 'Request failed');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    if (!resetToken.trim() || newPassword.length < 8 || newPassword !== confirmPassword) {
      setFieldError('Valid token and matching 8+ character password are required.');
      return;
    }
    try {
      await resetMut.mutateAsync({
        token: resetToken.trim(),
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      addToast('Password reset successfully. Please sign in.', 'success');
      setMode('login');
      setPassword('');
    } catch (err: any) {
      setFieldError(err.message || 'Reset failed');
    }
  };

  const cardClass = theme === 'dark'
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-[#EBECE6] text-[#17233F] shadow-[0_1px_2px_rgba(23,35,63,0.04),0_12px_32px_rgba(23,35,63,0.08)]';
  const inputClass = theme === 'dark'
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500'
    : 'bg-white border-[#DFE1DA] text-[#17233F] placeholder:text-[#8991A5]';

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${theme === 'dark' ? 'bg-[#0B1120] text-slate-100' : 'bg-[#F3F5F3] text-[#17233F]'}`}>
      <div className={`w-full max-w-md rounded-[14px] border overflow-hidden ${cardClass}`}>
        <div className="p-8 text-center border-b border-white/10 bg-[#17233F] text-white">
          <div className="h-12 w-12 rounded-xl bg-[#D99A2B] flex items-center justify-center mx-auto mb-4 text-[#17233F] font-extrabold text-lg font-display shadow-lg shadow-black/20">
            JT
          </div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-white">JUST Tours CRM</h1>
          <p className="text-[11px] font-mono uppercase tracking-wider text-amber-400 mt-1.5">Travel Business Suite · B2B &amp; B2C</p>
        </div>

        <div className="p-8">
          {fieldError && (
            <div role="alert" className="mb-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
              {fieldError}
            </div>
          )}

          {requiresOtp ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Enter the 6-digit verification code to complete sign-in.</span>
              </div>
              <div>
                <label htmlFor="otp-code" className="block text-xs font-medium mb-1.5">
                  OTP Code <span className="text-rose-400">*</span>
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                />
              </div>
              <button
                type="submit"
                disabled={otpMut.isPending}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {otpMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify & Sign In
              </button>
              <button
                type="button"
                onClick={() => clearSession()}
                className="w-full text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
              </button>
            </form>
          ) : mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-identifier" className="block text-xs font-medium mb-1.5">
                  Email or Mobile <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@justtours.in or +919876543210"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="login-password" className="block text-xs font-medium mb-1.5">
                  Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => { setFieldError(null); setMode('forgot'); }}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Forgot password?
                </button>
              </div>
              <button
                type="submit"
                disabled={loginMut.isPending}
                className="w-full py-2.5 px-4 rounded-lg bg-[#D99A2B] hover:bg-[#B87F1B] text-[#17233F] text-sm font-display font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition-colors shadow-sm"
              >
                {loginMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </button>
              <div className="pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <Link to="/agent/login" className="hover:text-blue-400">B2B Agent Portal →</Link>
                <Link to="/signup" className="hover:text-blue-400">Start Free Trial →</Link>
                <Link to="/customer/login" className="hover:text-blue-400">B2C Guest Portal →</Link>
              </div>
            </form>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-xs text-slate-400">
                Enter your registered email or mobile number to receive a single-use password reset token.
              </p>
              <div>
                <label htmlFor="forgot-id" className="block text-xs font-medium mb-1.5">
                  Email or Mobile <span className="text-rose-400">*</span>
                </label>
                <input
                  id="forgot-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="user@justtours.in"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                />
              </div>
              <button
                type="submit"
                disabled={forgotMut.isPending}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {forgotMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Request Reset Link
              </button>
              <button
                type="button"
                onClick={() => { setFieldError(null); setMode('login'); }}
                className="w-full text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label htmlFor="reset-token" className="block text-xs font-medium mb-1.5">
                  Reset Token <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="reset-token"
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="new-password" className="block text-xs font-medium mb-1.5">
                  New Password <span className="text-rose-400">*</span>
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                />
              </div>
              <div>
                <label htmlFor="confirm-password" className="block text-xs font-medium mb-1.5">
                  Confirm Password <span className="text-rose-400">*</span>
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputClass}`}
                />
              </div>
              <button
                type="submit"
                disabled={resetMut.isPending}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {resetMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Reset Password
              </button>
              <button
                type="button"
                onClick={() => { setFieldError(null); setMode('login'); }}
                className="w-full text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
