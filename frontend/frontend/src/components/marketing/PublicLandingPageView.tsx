import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Loader2, MapPin, Send } from 'lucide-react';
import { API_BASE } from '../../api/justToursClient';
import { MarketingLandingPageRecord } from '../../api/useMarketingApi';

interface PublicPackage {
  id: string;
  package_code: string;
  name: string;
  duration_nights: number;
  duration_days: number;
  selling_price: string | number;
  category?: string | null;
  hotel_category?: string | null;
  meal_plan?: string | null;
}

export default function PublicLandingPageView() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<MarketingLandingPageRecord | null>(null);
  const [packages, setPackages] = useState<PublicPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [contactName, setContactName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [travelStart, setTravelStart] = useState('');
  const [adults, setAdults] = useState(2);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadNo, setSubmittedLeadNo] = useState('');

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/public/landing-pages/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Landing page not found');
        return res.json();
      })
      .then((json: { data: { page: MarketingLandingPageRecord; packages: PublicPackage[] } }) => {
        setPage(json.data.page);
        setPackages(json.data.packages || []);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load landing page.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/public/landing-pages/${encodeURIComponent(slug)}/enquire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact_name: contactName.trim(),
          mobile: mobile.trim(),
          email: email.trim() || undefined,
          travel_start: travelStart || undefined,
          adults,
          special_requirements: notes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Submission failed');
      setSubmittedLeadNo(json.data.lead_no);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">Loading...</div>;
  }

  if (!page) {
    return (
      <div className="min-h-screen bg-slate-950 text-rose-400 flex items-center justify-center text-sm">
        {error || 'Landing page not found.'}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 py-16 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold">{page.banner_heading}</h1>
          {page.banner_subheading && <p className="text-blue-100 text-sm md:text-base">{page.banner_subheading}</p>}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {page.main_heading && <h2 className="text-2xl font-bold">{page.main_heading}</h2>}
          {page.description && <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{page.description}</p>}

          {packages.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Featured Packages</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold">
                      <MapPin className="h-3.5 w-3.5" />
                      {pkg.duration_nights}N / {pkg.duration_days}D
                    </div>
                    <div className="font-bold text-sm">{pkg.name}</div>
                    <div className="text-emerald-400 font-semibold text-sm">
                      Starting INR {Number(pkg.selling_price || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 h-fit space-y-4">
          <h3 className="text-base font-bold">{page.cta_text || 'Enquire Now'}</h3>
          {submittedLeadNo ? (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="h-4 w-4" />
                Enquiry Received!
              </div>
              <p>Reference ID: {submittedLeadNo}. Our travel specialist will call you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {error && <div className="text-xs text-rose-400">{error}</div>}
              <input
                required
                placeholder="Full Name *"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
              />
              <input
                required
                placeholder="Mobile Number *"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
              />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={travelStart}
                  onChange={(e) => setTravelStart(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value) || 1)}
                  placeholder="Adults"
                  className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Destination / Requirements"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {page.cta_text || 'Enquire Now'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
