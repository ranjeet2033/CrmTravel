import React, { useEffect, useState } from 'react';
import { Building2, Save, Upload, Loader2, X } from 'lucide-react';
import { useCompanyQuery, useUpdateCompanyMutation, useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';

export default function CompanyProfileView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const canEdit = can('company', 'edit');

  const { data: companyRes, isLoading, isError, error: loadError } = useCompanyQuery();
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
    if (!file || !canEdit) return;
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
    if (!canEdit) return;
    setError(null);

    const pan = form.pan.trim().toUpperCase();
    const gstin = form.gstin.trim().toUpperCase();
    const stateCode = form.state_code.trim();
    const ifsc = form.ifsc.trim().toUpperCase();

    if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
      setError('PAN must be 10 characters (e.g. AABCJ1234K).');
      return;
    }
    if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) {
      setError('GSTIN must be a valid 15-character GSTIN (e.g. 27AABCJ1234K1Z5).');
      return;
    }
    if (stateCode && !/^[0-9]{2}$/.test(stateCode)) {
      setError('State Code must be 2 digits (e.g. 27).');
      return;
    }
    if (ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      setError('IFSC must be 11 characters (e.g. HDFC0000123).');
      return;
    }

    try {
      await updateMut.mutateAsync({
        legal_name: form.legal_name.trim(),
        trade_name: form.trade_name.trim(),
        pan: pan || null,
        gstin: gstin || null,
        address: form.address.trim() || null,
        state_code: stateCode || null,
        logo_file_id: form.logo_file_id || null,
        bank_details: {
          bank_name: form.bank_name.trim(),
          account_name: form.account_name.trim(),
          account_number: form.account_number.trim(),
          ifsc,
          branch: form.branch.trim(),
        },
      });
      addToast('Company profile updated.', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to update company profile.');
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';

  if (isLoading) {
    return <div className={`py-20 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Loading company profile...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-blue-500" />
            Company Profile
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-140 · Single active company configuration (INR only).
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full border text-xs font-mono font-semibold ${
            isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-700'
          }`}
        >
          Currency: INR (₹)
        </span>
      </div>

      {isError && (
        <div
          className={`p-3 rounded-xl border text-xs ${
            isDark ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {loadError instanceof Error ? loadError.message : 'Failed to load company profile.'}
        </div>
      )}

      <form onSubmit={handleSave} className={`rounded-2xl border p-6 space-y-6 ${cardBg}`}>
        {error && (
          <div
            className={`p-3 rounded-xl border text-xs ${
              isDark ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Legal Name <span className="text-rose-500">*</span></label>
            <input
              required
              disabled={!canEdit}
              value={form.legal_name}
              onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
              className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Trade Name <span className="text-rose-500">*</span></label>
            <input
              required
              disabled={!canEdit}
              value={form.trade_name}
              onChange={(e) => setForm({ ...form, trade_name: e.target.value })}
              className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">PAN</label>
            <input
              disabled={!canEdit}
              value={form.pan}
              onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
              placeholder="AABCJ1234K"
              maxLength={10}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-mono disabled:opacity-60 ${inputBg}`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GSTIN</label>
            <input
              disabled={!canEdit}
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              placeholder="27AABCJ1234K1Z5"
              maxLength={15}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-mono disabled:opacity-60 ${inputBg}`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">State Code (2 digits)</label>
            <input
              disabled={!canEdit}
              value={form.state_code}
              onChange={(e) => setForm({ ...form, state_code: e.target.value })}
              placeholder="27"
              maxLength={2}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-mono disabled:opacity-60 ${inputBg}`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Company Logo</label>
            <div className="flex flex-wrap items-center gap-2">
              <label
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
                  canEdit ? `${subtleBtn} cursor-pointer` : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadMut.isPending ? 'Uploading...' : form.logo_file_id ? 'Logo Attached (Replace)' : 'Upload Logo'}</span>
                <input
                  type="file"
                  disabled={!canEdit || uploadMut.isPending}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logo_file_id && canEdit && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, logo_file_id: null }))}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs ${subtleBtn}`}
                  title="Remove attached logo"
                >
                  <X className="h-3.5 w-3.5" /> Clear
                </button>
              )}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Registered Address</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
            />
          </div>
        </div>

        <div className={`pt-4 border-t ${borderCol}`}>
          <h2 className="text-sm font-bold font-display mb-3">Bank Account Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Bank Name</label>
              <input
                disabled={!canEdit}
                value={form.bank_name}
                onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Account Name</label>
              <input
                disabled={!canEdit}
                value={form.account_name}
                onChange={(e) => setForm({ ...form, account_name: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Account Number</label>
              <input
                disabled={!canEdit}
                value={form.account_number}
                onChange={(e) => setForm({ ...form, account_number: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono disabled:opacity-60 ${inputBg}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">IFSC Code</label>
              <input
                disabled={!canEdit}
                value={form.ifsc}
                onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
                placeholder="HDFC0000123"
                maxLength={11}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono disabled:opacity-60 ${inputBg}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Branch</label>
              <input
                disabled={!canEdit}
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                placeholder="e.g. Nariman Point, Mumbai"
                className={`w-full px-3 py-2 rounded-xl border text-xs disabled:opacity-60 ${inputBg}`}
              />
            </div>
          </div>
        </div>

        {canEdit && (
          <div className={`flex justify-end pt-3 border-t ${borderCol}`}>
            <button
              type="submit"
              disabled={updateMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Company Profile
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
