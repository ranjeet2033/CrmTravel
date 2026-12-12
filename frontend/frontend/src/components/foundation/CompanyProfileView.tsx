import React, { useEffect, useState } from 'react';
import { Building2, Save, Upload, Loader2 } from 'lucide-react';
import { useCompanyQuery, useUpdateCompanyMutation, useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';

export default function CompanyProfileView() {
  const { theme, can, addToast } = useAuthStore();
  const { data: companyRes, isLoading } = useCompanyQuery();
  const updateMut = useUpdateCompanyMutation();
  const uploadMut = useUploadFileMutation();

  const [form, setForm] = useState({
    legal_name: '',
    trade_name: '',
    pan: '',
    gstin: '',
    address: '',
    state_code: '',
    logo_file_id: '' as string | null,
    bank_name: '',
    account_name: '',
    account_number: '',
    ifsc: '',
    branch: '',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const c = companyRes?.data;
    if (c) {
      setForm({
        legal_name: c.legal_name || '',
        trade_name: c.trade_name || '',
        pan: c.pan || '',
        gstin: c.gstin || '',
        address: c.address || '',
        state_code: c.state_code || '',
        logo_file_id: c.logo_file_id || null,
        bank_name: c.bank_details?.bank_name || '',
        account_name: c.bank_details?.account_name || '',
        account_number: c.bank_details?.account_number || '',
        ifsc: c.bank_details?.ifsc || '',
        branch: c.bank_details?.branch || '',
      });
    }
  }, [companyRes]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadMut.mutateAsync(file);
      setForm((prev) => ({ ...prev, logo_file_id: res.data.id }));
      addToast('Logo uploaded.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Logo upload failed', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await updateMut.mutateAsync({
        legal_name: form.legal_name.trim(),
        trade_name: form.trade_name.trim(),
        pan: form.pan.trim().toUpperCase() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
        address: form.address.trim() || null,
        state_code: form.state_code.trim() || null,
        logo_file_id: form.logo_file_id || null,
        bank_details: {
          bank_name: form.bank_name.trim(),
          account_name: form.account_name.trim(),
          account_number: form.account_number.trim(),
          ifsc: form.ifsc.trim().toUpperCase(),
          branch: form.branch.trim(),
        },
      });
      addToast('Company profile updated.', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to update company profile.');
    }
  };

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  if (isLoading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading company profile...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-blue-500" />
            Company Profile
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-140 · Single active company configuration (INR only).</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
          Currency: INR (₹)
        </span>
      </div>

      <form onSubmit={handleSave} className={`rounded-2xl border p-6 space-y-6 ${cardBg}`}>
        {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Legal Name <span className="text-rose-400">*</span></label>
            <input required value={form.legal_name} onChange={(e) => setForm({ ...form, legal_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Trade Name <span className="text-rose-400">*</span></label>
            <input required value={form.trade_name} onChange={(e) => setForm({ ...form, trade_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">PAN</label>
            <input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} placeholder="AABCJ1234K" maxLength={10} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GSTIN</label>
            <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} placeholder="27AABCJ1234K1Z5" maxLength={15} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">State Code (2 digits)</label>
            <input value={form.state_code} onChange={(e) => setForm({ ...form, state_code: e.target.value })} placeholder="27" maxLength={2} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Company Logo</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadMut.isPending ? 'Uploading...' : form.logo_file_id ? 'Logo Attached (Replace)' : 'Upload Logo'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Registered Address</label>
            <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <h2 className="text-sm font-bold font-display mb-3">Bank Account Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Bank Name</label>
              <input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Account Name</label>
              <input value={form.account_name} onChange={(e) => setForm({ ...form, account_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Account Number</label>
              <input value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">IFSC Code</label>
              <input value={form.ifsc} onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })} maxLength={11} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </div>
          </div>
        </div>

        {can('company', 'edit') && (
          <div className="flex justify-end pt-3 border-t border-slate-800">
            <button type="submit" disabled={updateMut.isPending} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2">
              {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Company Profile
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
