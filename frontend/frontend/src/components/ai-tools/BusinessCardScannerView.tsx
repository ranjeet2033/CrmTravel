import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Eye,
  Link2,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import FormField from '../common/FormField';
import StatusBadge from '../common/StatusBadge';
import DataTable, { ColumnDef } from '../common/DataTable';
import ConfirmDialog from '../common/ConfirmDialog';
import Skeleton from '../common/Skeleton';
import {
  AiBusinessCardScanRecord,
  AiCardDuplicateMatches,
  AiCardExtractedData,
  useAiCardScanDetailQuery,
  useAiCardScansQuery,
  useAiSettingsQuery,
  useCheckCardDuplicatesMutation,
  useCommitCardLeadMutation,
  useDiscardCardScanMutation,
  useLinkCardAgentMutation,
  useLinkCardCustomerMutation,
  useScanBusinessCardMutation,
  useUpdateCardScanMutation,
} from '../../api/useAiToolsApi';
import { useLeadSourcesQuery } from '../../api/useStep4Api';
import { useAgentsQuery, useCustomersQuery } from '../../api/useStep3Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import {
  buildEmptyCardDraft,
  confidenceBadgeTone,
  filterCardHistory,
  isValidIndianMobile,
  validateBusinessCardFile,
} from '../../utils/aiCardHelpers';

type SaveTarget = 'lead' | 'customer' | 'agent';

export default function BusinessCardScannerView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Section 1: Scan Card state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [storedPreviewUrl, setStoredPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState('Business Card Scan');
  const [clientType, setClientType] = useState<'B2C' | 'B2B'>('B2C');
  const [activeScanId, setActiveScanId] = useState<string | null>(null);

  // Section 2: Editable extracted card state
  const [draft, setDraft] = useState<AiCardExtractedData>(buildEmptyCardDraft());
  const [servicesText, setServicesText] = useState('');
  const [duplicates, setDuplicates] = useState<AiCardDuplicateMatches | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Section 3 & 4: Commit state
  const [saveTarget, setSaveTarget] = useState<SaveTarget>('lead');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [destinationName, setDestinationName] = useState('');
  const [confirmDuplicateLead, setConfirmDuplicateLead] = useState(false);
  const [confirmUpdateExisting, setConfirmUpdateExisting] = useState(false);
  const [alsoCreateLead, setAlsoCreateLead] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [dupConfirmModalOpen, setDupConfirmModalOpen] = useState(false);

  // Section 5: History filters
  const [historyPage, setHistoryPage] = useState(1);
  const [historySearch, setHistorySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Queries & Mutations (strictly justToursClient-backed)
  const { data: sourcesRes } = useLeadSourcesQuery();
  const { data: customersRes } = useCustomersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 }, can('agents', 'view'));
  const { data: historyRes, isLoading: historyLoading, isError: historyError, refetch: refetchHistory } = useAiCardScansQuery({
    page: historyPage,
    page_size: 20,
    status: statusFilter || undefined,
  });
  const { data: detailRes, isLoading: detailLoading, isError: detailError, refetch: refetchDetail } = useAiCardScanDetailQuery(activeScanId);
  const activeScan = detailRes?.data || null;
  const { data: aiSettingsRes } = useAiSettingsQuery(can('company', 'edit'));
  const aiSettings = aiSettingsRes?.data;
  const aiSetupMissing = Boolean(
    aiSettings && (!aiSettings.enabled || !aiSettings.is_configured || aiSettings.features?.card_scanner === false)
  );

  const scanMut = useScanBusinessCardMutation();
  const updateMut = useUpdateCardScanMutation();
  const checkDupMut = useCheckCardDuplicatesMutation();
  const commitLeadMut = useCommitCardLeadMutation();
  const linkCustomerMut = useLinkCardCustomerMutation();
  const linkAgentMut = useLinkCardAgentMutation();
  const discardMut = useDiscardCardScanMutation();

  // Manage local object URL
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Fetch authenticated private stored card image as a blob URL when viewing an existing scan
  useEffect(() => {
    const downloadUrl = activeScan?.file?.download_url;
    if (!downloadUrl || selectedFile) {
      setStoredPreviewUrl(null);
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;
    const token = useAuthStore.getState().accessToken;
    fetch(downloadUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setStoredPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setStoredPreviewUrl(null);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeScan?.id, activeScan?.file?.download_url, selectedFile]);

  // Hydrate editable fields when activeScan changes
  useEffect(() => {
    if (!activeScan) return;
    if (activeScan.extracted_json) {
      const ex = activeScan.extracted_json;
      setDraft({
        ...buildEmptyCardDraft(ex.suggested_lead_type || clientType),
        ...ex,
        social_handles: {
          linkedin: ex.social_handles?.linkedin || '',
          instagram: ex.social_handles?.instagram || '',
          facebook: ex.social_handles?.facebook || '',
          twitter: ex.social_handles?.twitter || '',
          whatsapp: ex.social_handles?.whatsapp || '',
        },
        services: ex.services || [],
        confidence: ex.confidence || {},
        warnings: ex.warnings || [],
      });
      setServicesText((ex.services || []).join(', '));
      setClientType(ex.suggested_lead_type === 'B2B' ? 'B2B' : 'B2C');
    }
    setDuplicates(activeScan.duplicate_matches_json || null);
    setSaveTarget('lead');
    setSelectedAgentId(activeScan.committed_agent_id || '');
    setSelectedCustomerId(activeScan.committed_customer_id || '');
    setDestinationName('');
    setConfirmDuplicateLead(false);
    setConfirmUpdateExisting(false);
    setAlsoCreateLead(false);
    setIsDirty(false);
  }, [activeScan?.id, activeScan?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-xs';
  const subCardBg = isDark
    ? 'bg-slate-950/60 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputBg = isDark
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500';

  const isLocked = activeScan?.status === 'committed' || activeScan?.status === 'discarded';
  const indianMobileOk = isValidIndianMobile(draft.mobile);

  const markDraft = (updater: (prev: AiCardExtractedData) => AiCardExtractedData) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
  };

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    const err = validateBusinessCardFile(file);
    if (err) {
      setFileError(err);
      setSelectedFile(null);
      addToast(err, 'error');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setFileError('Upload or capture a business card image first.');
      return;
    }
    try {
      const res = await scanMut.mutateAsync({ file: selectedFile });
      setActiveScanId(res.data.id);
      setSelectedFile(null);
      addToast('Business card extracted! Review details & duplicates below.', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Card scan failed.';
      setFileError(msg);
      addToast(msg, 'error');
      refetchHistory();
    }
  };

  const buildPatchPayload = (): Partial<AiCardExtractedData> => ({
    company_name: draft.company_name || null,
    contact_person: draft.contact_person || null,
    designation: draft.designation || null,
    mobile: draft.mobile || null,
    alt_mobile: draft.alt_mobile || null,
    email: draft.email || null,
    website: draft.website || null,
    address: draft.address || null,
    city: draft.city || null,
    state: draft.state || null,
    pincode: draft.pincode || null,
    country: draft.country || null,
    gstin: draft.gstin || null,
    services: servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    social_handles: draft.social_handles,
    suggested_lead_type: clientType,
  });

  const handleSaveEdits = async () => {
    if (!activeScanId) return;
    try {
      const res = await updateMut.mutateAsync({ scanId: activeScanId, payload: buildPatchPayload() });
      setDuplicates(res.data.duplicate_matches_json || null);
      setIsDirty(false);
      addToast('Extracted fields updated & duplicates refreshed.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to update card fields.', 'error');
    }
  };

  const handleCheckDuplicates = async () => {
    if (!activeScanId) return;
    try {
      const res = await checkDupMut.mutateAsync({
        scanId: activeScanId,
        payload: {
          mobile: draft.mobile || null,
          alt_mobile: draft.alt_mobile || null,
          email: draft.email || null,
          company_name: draft.company_name || null,
          contact_person: draft.contact_person || null,
          gstin: draft.gstin || null,
        },
      });
      setDuplicates(res.data);
      addToast(
        res.data.total_matches > 0
          ? `Found ${res.data.total_matches} potential duplicate record(s).`
          : 'No matching duplicates found.',
        res.data.total_matches > 0 ? 'info' : 'success'
      );
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Duplicate check failed.', 'error');
    }
  };

  const executeCommitLead = async (overrideDupConfirm = false) => {
    if (!activeScanId) return;
    const contactName = (draft.contact_person || draft.company_name || '').trim();
    if (!contactName) {
      addToast('Contact person or company name is required.', 'error');
      return;
    }
    if (!indianMobileOk) {
      addToast('Enter a valid 10-digit Indian mobile (+91 or 6-9XXXXXXXXX) to save as a Lead.', 'error');
      return;
    }
    if (clientType === 'B2B' && !selectedAgentId) {
      addToast('Select an existing B2B Agent before saving a B2B lead.', 'error');
      return;
    }

    if ((duplicates?.leads?.length || 0) > 0 && !confirmDuplicateLead && !overrideDupConfirm) {
      setDupConfirmModalOpen(true);
      return;
    }

    try {
      const res = await commitLeadMut.mutateAsync({
        scanId: activeScanId,
        payload: {
          lead_type: clientType,
          agent_id: clientType === 'B2B' ? selectedAgentId : undefined,
          contact_name: contactName,
          mobile: (draft.mobile || '').replace(/[\s\-()]+/g, ''),
          email: draft.email?.trim() || undefined,
          destination_name: destinationName.trim() || undefined,
          confirm_duplicate: confirmDuplicateLead || overrideDupConfirm,
        },
      });
      setDupConfirmModalOpen(false);
      addToast(`Saved as Lead ${res.data.lead_no}!`, 'success');
      refetchDetail();
    } catch (err: unknown) {
      setDupConfirmModalOpen(false);
      addToast(err instanceof Error ? err.message : 'Could not save as Lead.', 'error');
    }
  };

  const handleLinkCustomer = async () => {
    if (!activeScanId || !selectedCustomerId) {
      addToast('Select an existing Customer to link.', 'error');
      return;
    }
    try {
      await linkCustomerMut.mutateAsync({
        scanId: activeScanId,
        payload: {
          customer_id: selectedCustomerId,
          confirm_update: confirmUpdateExisting,
          update_fields: confirmUpdateExisting
            ? {
                email: draft.email || null,
                address: draft.address || null,
                city: draft.city || null,
                state: draft.state || null,
                pin: draft.pincode || null,
                gstin: draft.gstin || null,
              }
            : undefined,
          create_lead: alsoCreateLead,
          mobile: alsoCreateLead ? (draft.mobile || '').replace(/[\s\-()]+/g, '') : undefined,
          destination_name: destinationName.trim() || undefined,
        },
      });
      addToast('Card linked to existing Customer.', 'success');
      refetchDetail();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Could not link Customer.', 'error');
    }
  };

  const handleLinkAgent = async () => {
    if (!activeScanId || !selectedAgentId) {
      addToast('Select an existing Agent to link.', 'error');
      return;
    }
    try {
      await linkAgentMut.mutateAsync({
        scanId: activeScanId,
        payload: {
          agent_id: selectedAgentId,
          confirm_update: confirmUpdateExisting,
          update_fields: confirmUpdateExisting
            ? {
                contact_name: draft.contact_person || null,
                email: draft.email || null,
                address: draft.address || null,
                city: draft.city || null,
                state: draft.state || null,
                pin: draft.pincode || null,
                gstin: draft.gstin || null,
              }
            : undefined,
          create_lead: alsoCreateLead,
          mobile: alsoCreateLead ? (draft.mobile || '').replace(/[\s\-()]+/g, '') : undefined,
          destination_name: destinationName.trim() || undefined,
        },
      });
      addToast('Card linked to existing Agent.', 'success');
      refetchDetail();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Could not link Agent.', 'error');
    }
  };

  const filteredHistory = useMemo(
    () => filterCardHistory(historyRes?.data || [], historySearch, statusFilter, typeFilter),
    [historyRes?.data, historySearch, statusFilter, typeFilter]
  );

  const historyColumns: ColumnDef<AiBusinessCardScanRecord>[] = [
    { key: 'company', label: 'Company', render: (r) => <span className="font-semibold text-xs">{r.extracted_json?.company_name || '—'}</span> },
    { key: 'contact', label: 'Contact Person', render: (r) => <span className="text-xs">{r.extracted_json?.contact_person || '—'}</span> },
    { key: 'designation', label: 'Designation', render: (r) => <span className="text-xs text-slate-400">{r.extracted_json?.designation || '—'}</span> },
    { key: 'mobile', label: 'Mobile', render: (r) => <span className="text-xs font-mono">{r.extracted_json?.mobile || '—'}</span> },
    { key: 'email', label: 'Email', render: (r) => <span className="text-xs truncate max-w-[160px] block">{r.extracted_json?.email || '—'}</span> },
    { key: 'city', label: 'City', render: (r) => <span className="text-xs">{r.extracted_json?.city || '—'}</span> },
    { key: 'source', label: 'Source', render: () => <span className="text-[11px] text-slate-400">Business Card</span> },
    {
      key: 'client_type',
      label: 'Client Type',
      render: (r) => (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-500">
          {r.extracted_json?.suggested_lead_type || 'B2C'}
        </span>
      ),
    },
    { key: 'created_at', label: 'Scan Date', render: (r) => <span className="text-xs font-mono text-slate-400">{formatDate(r.created_at)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveScanId(r.id)}
            className="px-2 py-1 rounded-lg border border-blue-500/40 text-blue-500 hover:bg-blue-500/10 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Eye className="h-3 w-3" /> View
          </button>
          {r.committed_lead && can('leads', 'view') && (
            <Link to={`/leads/${r.committed_lead.id}`} className="text-[11px] text-emerald-500 hover:underline font-mono">
              {r.committed_lead.lead_no}
            </Link>
          )}
        </div>
      ),
    },
  ];

  const leadSources = sourcesRes?.data || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <CreditCard className="h-5 w-5" />
            </span>
            AI Business Card Scanner &amp; Lead Capture
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Snap or upload a visiting card → extract details with AI vision → verify duplicates → save as Lead or link existing Customer/Agent.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeScan && <StatusBadge status={activeScan.status} />}
          {can('company', 'edit') && (
            <Link
              to="/ai/settings"
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-blue-500/60"
            >
              <Settings className="h-3.5 w-3.5 text-blue-500" /> AI Settings
            </Link>
          )}
        </div>
      </div>

      {aiSetupMissing && (
        <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {!aiSettings?.enabled
                ? 'AI features are currently disabled for your organization.'
                : aiSettings.features?.card_scanner === false
                ? 'AI Business Card Scanner is currently turned off in AI Settings.'
                : 'No API key configured for the selected AI provider yet.'}
            </span>
          </div>
          <Link
            to="/ai/settings"
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold whitespace-nowrap"
          >
            Configure AI Provider Settings →
          </Link>
        </div>
      )}

      {/* SECTION 1: SCAN BUSINESS CARD */}
      <div className={`p-5 rounded-2xl border grid grid-cols-1 lg:grid-cols-12 gap-5 ${cardBg}`}>
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">1. Scan Business Card</h2>
            <span className="text-[11px] text-slate-400">JPG / JPEG / PNG / WEBP · Max 10 MB · Private storage</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
            />
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="h-4 w-4" /> {selectedFile ? 'Replace Image' : 'Upload Card Image'}
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                isDark ? 'border-blue-500/40 text-blue-300 hover:bg-blue-500/10' : 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'
              }`}
            >
              <Camera className="h-4 w-4" /> Capture Camera
            </button>
          </div>

          {fileError && (
            <div role="alert" className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Lead Source">
              <select value={selectedSource} onChange={(e) => setSelectedSource(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                <option value="Business Card Scan">Business Card Scan</option>
                {leadSources
                  .filter((s) => s.name.trim().toLowerCase() !== 'business card scan')
                  .map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
              </select>
            </FormField>
            <FormField label="Client Type">
              <select value={clientType} onChange={(e) => setClientType(e.target.value as 'B2C' | 'B2B')} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                <option value="B2C">B2C Direct Client</option>
                <option value="B2B">B2B Partner / Travel Agent</option>
              </select>
            </FormField>
          </div>

          <button
            type="button"
            disabled={!selectedFile || scanMut.isPending}
            onClick={handleAnalyze}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 to-blue-500 hover:from-blue-600 hover:to-blue-400 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {scanMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {scanMut.isPending ? 'Scanning Card with AI...' : 'Analyze with AI'}
          </button>
        </div>

        {/* Image Preview */}
        <div className={`lg:col-span-5 rounded-2xl border p-4 flex flex-col items-center justify-center min-h-[190px] ${subCardBg}`}>
          {previewUrl ? (
            <div className="w-full space-y-2">
              <img src={previewUrl} alt="Business card preview" className="w-full max-h-52 object-contain rounded-xl border border-slate-500/20 bg-white" />
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="truncate">{selectedFile?.name}</span>
                <button type="button" onClick={() => setSelectedFile(null)} className="text-rose-400 hover:underline cursor-pointer">
                  Clear
                </button>
              </div>
            </div>
          ) : activeScan?.file?.download_url ? (
            <div className="w-full space-y-2 text-center">
              {storedPreviewUrl ? (
                <img src={storedPreviewUrl} alt={activeScan.file.file_name} className="w-full max-h-52 object-contain rounded-xl border border-slate-500/20 bg-white" />
              ) : (
                <div className="w-full h-36 rounded-xl border border-slate-500/20 flex items-center justify-center text-xs text-slate-400">
                  Loading stored card preview...
                </div>
              )}
              <div className="text-[11px] text-slate-400">Private stored card: {activeScan.file.file_name}</div>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400 space-y-2">
              <Camera className="h-8 w-8 mx-auto opacity-40" />
              <p>Uploaded or captured card preview appears here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Loading / Error for selected scan */}
      {activeScanId && detailLoading && <Skeleton variant="table" rows={4} theme={theme} />}
      {activeScanId && detailError && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs flex items-center justify-between">
          <span>Could not load selected card scan.</span>
          <button type="button" onClick={() => refetchDetail()} className="px-3 py-1 rounded-lg border border-rose-400/40 cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* SECTIONS 2, 3, 4 (Active Scan Details) */}
      {activeScan && (
        <div className="space-y-5">
          {/* SECTION 2: AI EXTRACTED LEAD */}
          <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">2. AI Extracted Lead Details</h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${confidenceBadgeTone(draft.confidence?.overall)}`}>
                  Confidence: {draft.confidence?.overall || 'medium'}
                </span>
                {isLocked && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
                    Read-only ({activeScan.status})
                  </span>
                )}
              </div>
              {!isLocked && can('leads', 'edit') && (
                <button
                  type="button"
                  disabled={updateMut.isPending}
                  onClick={handleSaveEdits}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" /> {isDirty ? 'Save Edits*' : 'Save Edits'}
                </button>
              )}
            </div>

            {(draft.warnings.length > 0 || activeScan.status === 'failed') && (
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs space-y-1 text-amber-600 dark:text-amber-300">
                {activeScan.status === 'failed' && <div className="font-bold">{activeScan.error_message || 'Scan failed.'}</div>}
                {draft.warnings.map((w, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <FormField label="Company Name">
                <input disabled={isLocked} value={draft.company_name || ''} onChange={(e) => markDraft((p) => ({ ...p, company_name: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Contact Person">
                <input disabled={isLocked} value={draft.contact_person || ''} onChange={(e) => markDraft((p) => ({ ...p, contact_person: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Designation">
                <input disabled={isLocked} value={draft.designation || ''} onChange={(e) => markDraft((p) => ({ ...p, designation: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="GSTIN">
                <input disabled={isLocked} value={draft.gstin || ''} onChange={(e) => markDraft((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>

              <FormField label="Mobile" error={draft.mobile && !indianMobileOk ? 'International/landline: Lead requires 10-digit Indian mobile.' : undefined}>
                <input disabled={isLocked} value={draft.mobile || ''} onChange={(e) => markDraft((p) => ({ ...p, mobile: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>
              <FormField label="Alternate Mobile">
                <input disabled={isLocked} value={draft.alt_mobile || ''} onChange={(e) => markDraft((p) => ({ ...p, alt_mobile: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>
              <FormField label="Email">
                <input disabled={isLocked} value={draft.email || ''} onChange={(e) => markDraft((p) => ({ ...p, email: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Website">
                <input disabled={isLocked} value={draft.website || ''} onChange={(e) => markDraft((p) => ({ ...p, website: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>

              <FormField label="Address" className="sm:col-span-2">
                <input disabled={isLocked} value={draft.address || ''} onChange={(e) => markDraft((p) => ({ ...p, address: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="City">
                <input disabled={isLocked} value={draft.city || ''} onChange={(e) => markDraft((p) => ({ ...p, city: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="State">
                <input disabled={isLocked} value={draft.state || ''} onChange={(e) => markDraft((p) => ({ ...p, state: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>

              <FormField label="Pincode">
                <input disabled={isLocked} value={draft.pincode || ''} onChange={(e) => markDraft((p) => ({ ...p, pincode: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>
              <FormField label="Country">
                <input disabled={isLocked} value={draft.country || ''} onChange={(e) => markDraft((p) => ({ ...p, country: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Services (comma separated)" className="sm:col-span-2">
                <input disabled={isLocked} value={servicesText} onChange={(e) => { setServicesText(e.target.value); setIsDirty(true); }} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>

              <FormField label="LinkedIn">
                <input disabled={isLocked} value={draft.social_handles?.linkedin || ''} onChange={(e) => markDraft((p) => ({ ...p, social_handles: { ...p.social_handles, linkedin: e.target.value } }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Instagram">
                <input disabled={isLocked} value={draft.social_handles?.instagram || ''} onChange={(e) => markDraft((p) => ({ ...p, social_handles: { ...p.social_handles, instagram: e.target.value } }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="Facebook">
                <input disabled={isLocked} value={draft.social_handles?.facebook || ''} onChange={(e) => markDraft((p) => ({ ...p, social_handles: { ...p.social_handles, facebook: e.target.value } }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <FormField label="WhatsApp / X Handle">
                <input disabled={isLocked} value={draft.social_handles?.whatsapp || draft.social_handles?.twitter || ''} onChange={(e) => markDraft((p) => ({ ...p, social_handles: { ...p.social_handles, whatsapp: e.target.value } }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
            </div>
          </div>

          {/* SECTION 3: DUPLICATE CHECK */}
          <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">
                  3. Duplicate Check ({duplicates?.total_matches ?? 0} Match{(duplicates?.total_matches ?? 0) === 1 ? '' : 'es'})
                </h2>
                <p className="text-[11px] text-slate-400">Checks existing Leads, Customers, and Agents by mobile, email, GSTIN, company, and contact name.</p>
              </div>
              <button
                type="button"
                disabled={checkDupMut.isPending}
                onClick={handleCheckDuplicates}
                className="px-3 py-1.5 rounded-xl border border-blue-500/40 text-blue-500 hover:bg-blue-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkDupMut.isPending ? 'animate-spin' : ''}`} /> Re-check Duplicates
              </button>
            </div>

            {!duplicates || duplicates.total_matches === 0 ? (
              <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 text-emerald-500 ${subCardBg}`}>
                <CheckCircle2 className="h-4 w-4" />
                <span>No duplicate Lead, Customer, or Agent detected.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {/* Duplicate Leads */}
                <div className={`p-3 rounded-xl border space-y-2 ${subCardBg}`}>
                  <div className="font-bold flex items-center gap-1.5 text-amber-500">
                    <Users className="h-3.5 w-3.5" /> Existing Leads ({duplicates.leads.length})
                  </div>
                  {duplicates.leads.map((l) => (
                    <div key={l.id} className={`p-2.5 rounded-lg border space-y-1 ${cardBg}`}>
                      <div className="font-semibold flex justify-between gap-2">
                        <span>{l.contact_name}</span>
                        <span className="font-mono text-[10px] text-blue-400">{l.lead_no}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{l.mobile || '—'} · {l.email || '—'}</div>
                      <div className="flex flex-wrap gap-1">
                        {l.match_reasons.map((m) => (
                          <span key={m} className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 text-[10px] font-semibold">
                            {m}
                          </span>
                        ))}
                      </div>
                      <div className="pt-1 flex gap-2">
                        <Link to={`/leads/${l.id}`} className="text-[11px] text-blue-500 hover:underline inline-flex items-center gap-0.5">
                          Open <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Duplicate Customers */}
                <div className={`p-3 rounded-xl border space-y-2 ${subCardBg}`}>
                  <div className="font-bold flex items-center gap-1.5 text-sky-500">
                    <UserCheck className="h-3.5 w-3.5" /> Existing Customers ({duplicates.customers.length})
                  </div>
                  {duplicates.customers.map((c) => (
                    <div key={c.id} className={`p-2.5 rounded-lg border space-y-1 ${cardBg}`}>
                      <div className="font-semibold flex justify-between gap-2">
                        <span>{c.name}</span>
                        <span className="font-mono text-[10px] text-sky-400">{c.customer_code}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{c.mobile || '—'} · {c.email || '—'}</div>
                      <div className="flex flex-wrap gap-1">
                        {c.match_reasons.map((m) => (
                          <span key={m} className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-500 text-[10px] font-semibold">{m}</span>
                        ))}
                      </div>
                      <div className="pt-1 flex items-center justify-between gap-2">
                        <Link to="/customers" className="text-[11px] text-blue-500 hover:underline inline-flex items-center gap-0.5">
                          Open <ExternalLink className="h-3 w-3" />
                        </Link>
                        {!isLocked && (
                          <button type="button" onClick={() => { setSaveTarget('customer'); setSelectedCustomerId(c.id); }} className="text-[11px] font-semibold text-sky-500 hover:underline cursor-pointer">
                            Select to Link
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Duplicate Agents */}
                <div className={`p-3 rounded-xl border space-y-2 ${subCardBg}`}>
                  <div className="font-bold flex items-center gap-1.5 text-violet-500">
                    <Building2 className="h-3.5 w-3.5" /> Existing Agents ({duplicates.agents.length})
                  </div>
                  {duplicates.agents.map((a) => (
                    <div key={a.id} className={`p-2.5 rounded-lg border space-y-1 ${cardBg}`}>
                      <div className="font-semibold flex justify-between gap-2">
                        <span>{a.trading_name}</span>
                        <span className="font-mono text-[10px] text-violet-400">{a.agent_code}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{a.contact_name || '—'} · {a.mobile || '—'}</div>
                      <div className="flex flex-wrap gap-1">
                        {a.match_reasons.map((m) => (
                          <span key={m} className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-500 text-[10px] font-semibold">{m}</span>
                        ))}
                      </div>
                      <div className="pt-1 flex items-center justify-between gap-2">
                        <Link to="/agents" className="text-[11px] text-blue-500 hover:underline inline-flex items-center gap-0.5">
                          Open <ExternalLink className="h-3 w-3" />
                        </Link>
                        {!isLocked && (
                          <button type="button" onClick={() => { setSaveTarget('agent'); setSelectedAgentId(a.id); setClientType('B2B'); }} className="text-[11px] font-semibold text-violet-500 hover:underline cursor-pointer">
                            Select to Link
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 4: SAVE RECORD */}
          <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">4. Save Record to CRM</h2>
              {!isLocked && can('leads', 'edit') && (
                <button type="button" onClick={() => setDiscardOpen(true)} className="px-3 py-1 rounded-lg border border-rose-500/40 text-rose-500 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Trash2 className="h-3 w-3" /> Discard Scan
                </button>
              )}
            </div>

            {isLocked ? (
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>
                  Status: <strong className="uppercase">{activeScan.status}</strong>
                  {activeScan.committed_lead ? ` · Lead ${activeScan.committed_lead.lead_no}` : ''}
                  {activeScan.committed_customer ? ` · Customer ${activeScan.committed_customer.name}` : ''}
                  {activeScan.committed_agent ? ` · Agent ${activeScan.committed_agent.trading_name}` : ''}
                </span>
                {activeScan.committed_lead && (
                  <Link to={`/leads/${activeScan.committed_lead.id}`} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold">
                    Open Lead
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSaveTarget('lead')} className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${saveTarget === 'lead' ? 'bg-blue-600 text-white border-blue-500' : 'border-slate-500/30'}`}>
                    <UserPlus className="h-3.5 w-3.5" /> Save as Lead
                  </button>
                  {can('customers', 'view') && (
                    <button type="button" onClick={() => setSaveTarget('customer')} className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${saveTarget === 'customer' ? 'bg-sky-600 text-white border-sky-500' : 'border-slate-500/30'}`}>
                      <Link2 className="h-3.5 w-3.5" /> Link to Customer
                    </button>
                  )}
                  {can('agents', 'view') && (
                    <button type="button" onClick={() => setSaveTarget('agent')} className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${saveTarget === 'agent' ? 'bg-violet-600 text-white border-violet-500' : 'border-slate-500/30'}`}>
                      <Building2 className="h-3.5 w-3.5" /> Link to Agent
                    </button>
                  )}
                </div>

                {saveTarget === 'lead' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <FormField label="Travel Destination (optional)">
                      <input value={destinationName} onChange={(e) => setDestinationName(e.target.value)} placeholder="e.g. Kashmir" className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                    </FormField>
                    {clientType === 'B2B' && (
                      <FormField label="Required B2B Agent" required>
                        <select value={selectedAgentId} onChange={(e) => setSelectedAgentId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                          <option value="">Select existing Agent...</option>
                          {(agentsRes?.data || []).map((a) => (
                            <option key={a.id} value={a.id}>{a.trading_name} ({a.agent_code})</option>
                          ))}
                        </select>
                      </FormField>
                    )}
                    <div className="space-y-2">
                      {(duplicates?.leads?.length || 0) > 0 && (
                        <label className="flex items-center gap-2 text-[11px] text-amber-500 cursor-pointer">
                          <input type="checkbox" checked={confirmDuplicateLead} onChange={(e) => setConfirmDuplicateLead(e.target.checked)} />
                          Confirm creating new Lead despite duplicate
                        </label>
                      )}
                      <button
                        type="button"
                        disabled={!can('leads', 'create') || commitLeadMut.isPending}
                        onClick={() => executeCommitLead(false)}
                        className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                      >
                        {commitLeadMut.isPending ? 'Saving...' : 'Save as Lead'}
                      </button>
                    </div>
                  </div>
                )}

                {saveTarget === 'customer' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FormField label="Existing Customer" required>
                        <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                          <option value="">Select Customer...</option>
                          {(customersRes?.data || []).map((c) => (
                            <option key={c.id} value={c.id}>{c.name} ({c.customer_code})</option>
                          ))}
                        </select>
                      </FormField>
                      <FormField label="Destination (if creating linked lead)">
                        <input value={destinationName} onChange={(e) => setDestinationName(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                      </FormField>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs">
                      {can('customers', 'edit') && (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={confirmUpdateExisting} onChange={(e) => setConfirmUpdateExisting(e.target.checked)} />
                          Explicitly update customer email/address/GSTIN from card
                        </label>
                      )}
                      {can('leads', 'create') && (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={alsoCreateLead} onChange={(e) => setAlsoCreateLead(e.target.checked)} />
                          Also create a linked B2C Lead
                        </label>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!selectedCustomerId || linkCustomerMut.isPending}
                      onClick={handleLinkCustomer}
                      className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {linkCustomerMut.isPending ? 'Linking...' : 'Link Existing Customer'}
                    </button>
                  </div>
                )}

                {saveTarget === 'agent' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FormField label="Existing B2B Agent" required>
                        <select value={selectedAgentId} onChange={(e) => setSelectedAgentId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                          <option value="">Select Agent...</option>
                          {(agentsRes?.data || []).map((a) => (
                            <option key={a.id} value={a.id}>{a.trading_name} ({a.agent_code})</option>
                          ))}
                        </select>
                      </FormField>
                      <FormField label="Destination (if creating linked B2B lead)">
                        <input value={destinationName} onChange={(e) => setDestinationName(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                      </FormField>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs">
                      {can('agents', 'edit') && (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={confirmUpdateExisting} onChange={(e) => setConfirmUpdateExisting(e.target.checked)} />
                          Explicitly update agent contact/address/GSTIN from card
                        </label>
                      )}
                      {can('leads', 'create') && (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={alsoCreateLead} onChange={(e) => setAlsoCreateLead(e.target.checked)} />
                          Also create a linked B2B Lead
                        </label>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!selectedAgentId || linkAgentMut.isPending}
                      onClick={handleLinkAgent}
                      className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {linkAgentMut.isPending ? 'Linking...' : 'Link Existing Agent'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 5: SCAN HISTORY */}
      <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold font-display text-blue-600 dark:text-blue-400">5. Scan History</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search company, name, phone..."
                className={`pl-8 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
              />
            </div>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setHistoryPage(1); }} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
              <option value="">All Statuses</option>
              <option value="extracted">Extracted</option>
              <option value="committed">Committed</option>
              <option value="discarded">Discarded</option>
              <option value="failed">Failed</option>
            </select>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
              <option value="">All Types</option>
              <option value="B2C">B2C</option>
              <option value="B2B">B2B</option>
            </select>
            <button type="button" onClick={() => refetchHistory()} className="px-2.5 py-1.5 rounded-xl border border-slate-500/30 text-xs inline-flex items-center gap-1 cursor-pointer">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
        </div>

        <DataTable
          columns={historyColumns}
          data={filteredHistory}
          isLoading={historyLoading}
          isError={historyError}
          onRetry={refetchHistory}
          currentPage={historyRes?.meta?.current_page || 1}
          totalPages={historyRes?.meta?.last_page || 1}
          totalRecords={historyRes?.meta?.total || 0}
          onPageChange={setHistoryPage}
          emptyTitle="No business cards scanned yet"
          emptyDescription="Upload a visiting card or capture one with your mobile camera above."
          theme={theme}
        />
      </div>

      {/* Confirmations */}
      <ConfirmDialog
        isOpen={dupConfirmModalOpen}
        isDestructive={false}
        isLoading={commitLeadMut.isPending}
        title="Duplicate Lead Detected"
        message="A matching Lead already exists in your CRM. Are you sure you want to continue and create a new Lead anyway?"
        confirmLabel="Create New Lead Anyway"
        theme={theme}
        onConfirm={() => executeCommitLead(true)}
        onCancel={() => setDupConfirmModalOpen(false)}
      />
      <ConfirmDialog
        isOpen={discardOpen}
        isLoading={discardMut.isPending}
        title="Discard this business card scan?"
        message="The scan will be marked discarded for audit tracking and cannot be committed."
        confirmLabel="Discard"
        theme={theme}
        onConfirm={async () => {
          if (!activeScanId) return;
          try {
            await discardMut.mutateAsync(activeScanId);
            addToast('Scan discarded.', 'info');
            refetchDetail();
          } catch (err: unknown) {
            addToast(err instanceof Error ? err.message : 'Failed to discard scan.', 'error');
          }
          setDiscardOpen(false);
        }}
        onCancel={() => setDiscardOpen(false)}
      />
    </div>
  );
}
