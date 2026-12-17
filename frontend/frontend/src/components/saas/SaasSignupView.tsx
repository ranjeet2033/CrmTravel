import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { API_BASE } from '../../api/justToursClient';
import { usePublicPlansQuery } from '../../api/useSaasApi';
import { useAuthStore } from '../../store/authStore';

export default function SaasSignupView() {
  const navigate = useNavigate();
  const { theme } = useAuthStore();
  const isDark = theme === 'dark';
  const { data: plansRes, isLoading } = usePublicPlansQuery();
  const plans = plansRes?.data ?? [];

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!selectedPlanId && plans.length > 0) {
      setSelectedPlanId(plans[0].id);
    }
  }, [plans, selectedPlanId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/saas/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          company_name: companyName.trim(),
          owner_name: ownerName.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          password,
          plan_id: selectedPlanId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Registration failed');
      setSuccessMsg(json.data.message);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen py-12 px-6 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
            <Sparkles className="h-3.5 w-3.5" />
            JUST Tours Travel CRM — SaaS Plans
          </div>
          <h1 className="text-3xl font-bold">Start Your Travel Agency CRM</h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Choose a plan, start your free trial, and upgrade anytime with Razorpay or Cashfree.
          </p>
        </div>

        {isLoading ? (
          <div className={`text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Loading plans...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((p) => {
              const selected = p.id === selectedPlanId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlanId(p.id)}
                  className={`rounded-2xl border p-5 text-left space-y-3 transition cursor-pointer ${
                    selected
                      ? isDark
                        ? 'border-blue-500 bg-blue-950/40 ring-1 ring-blue-500 text-slate-100'
                        : 'border-blue-600 bg-blue-50 ring-1 ring-blue-600 text-slate-900'
                      : isDark
                      ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-100'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold">{p.name}</span>
                    {selected && <CheckCircle2 className={`h-4 w-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />}
                  </div>
                  <div className="text-2xl font-bold">
                    ₹{Number(p.price_monthly).toLocaleString('en-IN')}{' '}
                    <span className={`text-xs font-normal ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>/ month</span>
                  </div>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{p.description}</p>
                  <div className={`text-[11px] font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{p.trial_days} Days Free Trial</div>
                </button>
              );
            })}
          </div>
        )}

        <form onSubmit={handleSubmit} className={`max-w-xl mx-auto rounded-2xl border p-6 space-y-4 ${isDark ? 'border-slate-800 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900 shadow-sm'}`}>
          <h2 className="text-base font-bold">Create Business Account</h2>
          {error && <div className="p-3 rounded-xl bg-rose-500/15 text-rose-400 text-xs">{error}</div>}
          {successMsg && <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs">{successMsg}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Travel Agency / Company Name *"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${isDark ? 'border-slate-800 bg-slate-950 text-slate-100 placeholder:text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'}`}
            />
            <input
              required
              placeholder="Owner Full Name *"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${isDark ? 'border-slate-800 bg-slate-950 text-slate-100 placeholder:text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'}`}
            />
            <input
              required
              type="email"
              placeholder="Business Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${isDark ? 'border-slate-800 bg-slate-950 text-slate-100 placeholder:text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'}`}
            />
            <input
              required
              placeholder="Mobile Number *"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${isDark ? 'border-slate-800 bg-slate-950 text-slate-100 placeholder:text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'}`}
            />
          </div>
          <input
            required
            type="password"
            minLength={8}
            placeholder="Password (min 8 characters) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border text-xs ${isDark ? 'border-slate-800 bg-slate-950 text-slate-100 placeholder:text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'}`}
          />

          <button
            type="submit"
            disabled={submitting || !selectedPlanId}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account & Start Free Trial
          </button>

          <div className="text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
