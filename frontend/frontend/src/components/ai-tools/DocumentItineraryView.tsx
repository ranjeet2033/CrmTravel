import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Package as PackageIcon,
  Plus,
  RefreshCw,
  Save,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import FormField from '../common/FormField';
import StatusBadge from '../common/StatusBadge';
import DataTable, { ColumnDef } from '../common/DataTable';
import EmptyState from '../common/EmptyState';
import ConfirmDialog from '../common/ConfirmDialog';
import Skeleton from '../common/Skeleton';
import {
  AiDocType,
  AiDocumentJobRecord,
  AiExtractedDocument,
  useAiDocumentDetailQuery,
  useAiDocumentsQuery,
  useAiSettingsQuery,
  useAnalyzeAiDocumentMutation,
  useCommitAiDocumentPackageMutation,
  useCommitAiDocumentQuotationMutation,
  useReanalyzeAiDocumentMutation,
  useUpdateAiDocumentMutation,
} from '../../api/useAiToolsApi';
import { useCompanyQuery } from '../../api/useFoundationApi';
import { useLeadsQuery } from '../../api/useStep5Api';
import { useAgentsQuery, useCustomersQuery } from '../../api/useStep3Api';
import { useQuotationsQuery } from '../../api/useStep7Api';
import { useSendMessageMutation } from '../../api/useStep14Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { generateQuotationPdf, toPdfCompanyMeta } from '../../utils/pdfDocuments';
import {
  AI_DOC_TYPE_OPTIONS,
  buildEmptyDraftDocument,
  buildShareSummaryText,
  createBlankDay,
  moveItineraryDay,
  normalizeDaysOrder,
  toQuotationPdfPayload,
  validateAiDocumentFile,
} from '../../utils/aiDocumentHelpers';

type WizardStep = 1 | 2 | 3 | 4 | 5;

const STEPS: Array<{ step: WizardStep; title: string; subtitle: string }> = [
  { step: 1, title: 'Upload Document', subtitle: 'PDF or image (max 10 MB)' },
  { step: 2, title: 'AI Analysis', subtitle: 'Review & edit extracted fields' },
  { step: 3, title: 'Generated Itinerary', subtitle: 'Day-wise editable cards' },
  { step: 4, title: 'Save to CRM', subtitle: 'Draft Quotation or Package' },
  { step: 5, title: 'Share / Export', subtitle: 'PDF, WhatsApp, Email & Link' },
];

const MEAL_PLANS = ['', 'EP', 'CP', 'MAP', 'AP'];

export default function DocumentItineraryView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [searchParams] = useSearchParams();
  const prefillAppendId = searchParams.get('appendQuotationId') || '';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState<WizardStep>(1);
  const [dragOver, setDragOver] = useState(false);

  // Step 1: Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [docTypeHint, setDocTypeHint] = useState<AiDocType | ''>('travel_itinerary');
  const [uploadStage, setUploadStage] = useState<'idle' | 'uploading' | 'analyzing'>('idle');
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  // Step 2 & 3: Editable draft
  const [draft, setDraft] = useState<AiExtractedDocument>(buildEmptyDraftDocument());
  const [destInput, setDestInput] = useState('');
  const [inclusionsText, setInclusionsText] = useState('');
  const [exclusionsText, setExclusionsText] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [pendingJobSwitch, setPendingJobSwitch] = useState<string | null>(null);
  const [deleteDayIdx, setDeleteDayIdx] = useState<number | null>(null);

  // Step 4: Commit state
  const [quoteMode, setQuoteMode] = useState<'new_draft' | 'append_draft'>(prefillAppendId ? 'append_draft' : 'new_draft');
  const [targetLeadId, setTargetLeadId] = useState('');
  const [targetCustomerId, setTargetCustomerId] = useState('');
  const [targetAgentId, setTargetAgentId] = useState('');
  const [appendQuotationId, setAppendQuotationId] = useState(prefillAppendId);
  const [quoteValidUntil, setQuoteValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [pkgCode, setPkgCode] = useState('');
  const [pkgCategory, setPkgCategory] = useState<'domestic' | 'international'>('domestic');
  const [pkgMealPlan, setPkgMealPlan] = useState<'EP' | 'CP' | 'MAP' | 'AP'>('MAP');
  const [commitConfirm, setCommitConfirm] = useState<'quotation' | 'package' | null>(null);
  const [committedQuoteResult, setCommittedQuoteResult] = useState<{ id: string; quotation_no: string } | null>(null);
  const [committedPkgResult, setCommittedPkgResult] = useState<{ id: string; package_code: string; name: string } | null>(null);

  // Step 5: Share state
  const [waRecipient, setWaRecipient] = useState('');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [shareBody, setShareBody] = useState('');
  const [shareConfirm, setShareConfirm] = useState<'whatsapp' | 'email' | null>(null);

  // History pagination
  const [historyPage, setHistoryPage] = useState(1);

  // Queries & Mutations (strictly justToursClient-backed)
  const { data: historyRes, isLoading: historyLoading, isError: historyError, refetch: refetchHistory } = useAiDocumentsQuery({
    page: historyPage,
    page_size: 10,
  });
  const { data: jobDetailRes, isLoading: jobLoading, isError: jobError, refetch: refetchJob } = useAiDocumentDetailQuery(activeJobId);
  const activeJob = jobDetailRes?.data || null;

  const { data: companyRes } = useCompanyQuery();
  const companyMeta = useMemo(() => toPdfCompanyMeta(companyRes?.data), [companyRes?.data]);
  const { data: leadsRes } = useLeadsQuery({ page_size: 50 });
  const { data: customersRes } = useCustomersQuery({ page_size: 50 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 50 }, can('agents', 'view'));
  const { data: draftQuotesRes } = useQuotationsQuery({ status: 'draft', page_size: 50 });
  const { data: aiSettingsRes } = useAiSettingsQuery(can('company', 'edit'));
  const aiSettings = aiSettingsRes?.data;
  const aiSetupMissing = Boolean(
    aiSettings && (!aiSettings.enabled || !aiSettings.is_configured || aiSettings.features?.document_analyzer === false)
  );

  const analyzeMut = useAnalyzeAiDocumentMutation();
  const reanalyzeMut = useReanalyzeAiDocumentMutation();
  const updateMut = useUpdateAiDocumentMutation();
  const commitQuoteMut = useCommitAiDocumentQuotationMutation();
  const commitPkgMut = useCommitAiDocumentPackageMutation();
  const sendMsgMut = useSendMessageMutation();

  // Manage object URL preview
  useEffect(() => {
    if (!selectedFile) {
      setLocalPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setLocalPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  // Hydrate draft from loaded activeJob
  useEffect(() => {
    if (!activeJob?.extracted_json) return;
    const ex = activeJob.extracted_json;
    const hydrated: AiExtractedDocument = {
      ...buildEmptyDraftDocument(ex.doc_type || 'travel_itinerary'),
      ...ex,
      customer: { ...buildEmptyDraftDocument().customer, ...(ex.customer || {}) },
      travellers: { ...buildEmptyDraftDocument().travellers, ...(ex.travellers || {}) },
      pricing: { ...buildEmptyDraftDocument().pricing, ...(ex.pricing || {}) },
      provenance: {
        found: ex.provenance?.found || [],
        inferred: ex.provenance?.inferred || [],
        missing: ex.provenance?.missing || [],
      },
      days: normalizeDaysOrder(ex.days || []),
      hotels: ex.hotels || [],
      transportation: ex.transportation || [],
      activities: ex.activities || [],
      destinations: ex.destinations || [],
      inclusions: ex.inclusions || [],
      exclusions: ex.exclusions || [],
    };
    setDraft(hydrated);
    setDestInput(hydrated.destinations.join(', '));
    setInclusionsText(hydrated.inclusions.join('\n'));
    setExclusionsText(hydrated.exclusions.join('\n'));
    setEmailRecipient(hydrated.customer.email || '');
    setWaRecipient(hydrated.customer.mobile || '');
    setEmailSubject(`${hydrated.package_name || 'Holiday Itinerary'} | ${companyMeta.name}`);
    setShareBody(
      buildShareSummaryText(
        hydrated,
        companyMeta.name,
        activeJob.committed_quotation?.quotation_no || committedQuoteResult?.quotation_no
      )
    );
    if (activeJob.committed_quotation) {
      setCommittedQuoteResult({
        id: activeJob.committed_quotation.id,
        quotation_no: activeJob.committed_quotation.quotation_no,
      });
    } else {
      setCommittedQuoteResult(null);
    }
    if (activeJob.committed_package) {
      setCommittedPkgResult({
        id: activeJob.committed_package.id,
        package_code: activeJob.committed_package.package_code,
        name: activeJob.committed_package.name,
      });
    } else {
      setCommittedPkgResult(null);
    }
    setIsDirty(false);
  }, [activeJob?.id, activeJob?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-xs';
  const subCardBg = isDark
    ? 'bg-slate-950/60 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputBg = isDark
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500';

  const isCommitted = activeJob?.status === 'committed';
  const canEditDraft = Boolean(activeJob) && !isCommitted && can('quotations', 'edit');

  const markDraft = (updater: (prev: AiExtractedDocument) => AiExtractedDocument) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
  };

  const handleFileSelected = (file: File | null) => {
    if (!file) return;
    const err = validateAiDocumentFile(file);
    if (err) {
      setFileError(err);
      setSelectedFile(null);
      addToast(err, 'error');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const handleAnalyzeUpload = async () => {
    if (!selectedFile) {
      setFileError('Please select a PDF, JPEG, PNG, or WEBP document first.');
      return;
    }
    setUploadStage('uploading');
    try {
      const stageTimer = setTimeout(() => setUploadStage('analyzing'), 450);
      const res = await analyzeMut.mutateAsync({ file: selectedFile, docType: docTypeHint });
      clearTimeout(stageTimer);
      setUploadStage('idle');
      setActiveJobId(res.data.id);
      setSelectedFile(null);
      setStep(2);
      addToast('Document analyzed successfully! Please review extracted details.', 'success');
    } catch (err: unknown) {
      setUploadStage('idle');
      const msg = err instanceof Error ? err.message : 'AI analysis failed.';
      setFileError(msg);
      addToast(msg, 'error');
      refetchHistory();
    }
  };

  const buildPayloadFromForm = (): Partial<AiExtractedDocument> => ({
    doc_type: draft.doc_type,
    package_name: draft.package_name || null,
    customer: draft.customer,
    travel_start: draft.travel_start || null,
    travel_end: draft.travel_end || null,
    duration_days: draft.duration_days,
    duration_nights: draft.duration_nights,
    travellers: draft.travellers,
    destinations: destInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    days: normalizeDaysOrder(draft.days),
    hotels: draft.hotels,
    transportation: draft.transportation,
    activities: draft.activities,
    inclusions: inclusionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    exclusions: exclusionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    pricing: draft.pricing,
    terms_and_conditions: draft.terms_and_conditions || null,
    provenance: draft.provenance,
  });

  const handleSaveEdits = async (): Promise<boolean> => {
    if (!activeJobId) return false;
    try {
      await updateMut.mutateAsync({ jobId: activeJobId, payload: buildPayloadFromForm() });
      setIsDirty(false);
      addToast('Reviewed changes saved.', 'success');
      return true;
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save changes.', 'error');
      return false;
    }
  };

  const handleCommitQuotation = async () => {
    if (!activeJobId) return;
    if (isDirty) {
      const saved = await handleSaveEdits();
      if (!saved) {
        setCommitConfirm(null);
        return;
      }
    }
    try {
      const res = await commitQuoteMut.mutateAsync({
        jobId: activeJobId,
        payload:
          quoteMode === 'append_draft'
            ? { mode: 'append_draft', quotation_id: appendQuotationId }
            : {
                mode: 'new_draft',
                lead_id: targetLeadId || undefined,
                customer_id: targetCustomerId || undefined,
                agent_id: targetAgentId || undefined,
                title: draft.package_name || undefined,
                valid_until: quoteValidUntil || undefined,
              },
      });
      setCommittedQuoteResult({ id: res.data.id, quotation_no: res.data.quotation_no });
      setCommitConfirm(null);
      setStep(5);
      addToast(`Saved to Draft Quotation ${res.data.quotation_no}`, 'success');
      refetchJob();
    } catch (err: unknown) {
      setCommitConfirm(null);
      addToast(err instanceof Error ? err.message : 'Failed to commit quotation.', 'error');
    }
  };

  const handleCommitPackage = async () => {
    if (!activeJobId) return;
    if (isDirty) {
      const saved = await handleSaveEdits();
      if (!saved) {
        setCommitConfirm(null);
        return;
      }
    }
    try {
      const res = await commitPkgMut.mutateAsync({
        jobId: activeJobId,
        payload: {
          package_code: pkgCode.trim() || undefined,
          name: draft.package_name || undefined,
          category: pkgCategory,
          duration_days: draft.duration_days || Math.max(1, draft.days.length || 1),
          duration_nights: draft.duration_nights ?? Math.max(0, (draft.days.length || 1) - 1),
          meal_plan: pkgMealPlan,
        },
      });
      setCommittedPkgResult({ id: res.data.id, package_code: res.data.package_code, name: res.data.name });
      setCommitConfirm(null);
      setStep(5);
      addToast(`Saved as reusable Package ${res.data.package_code}`, 'success');
      refetchJob();
    } catch (err: unknown) {
      setCommitConfirm(null);
      addToast(err instanceof Error ? err.message : 'Failed to save package.', 'error');
    }
  };

  const handleDownloadPdf = () => {
    const payload = toQuotationPdfPayload(
      {
        ...draft,
        destinations: destInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        inclusions: inclusionsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        exclusions: exclusionsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      committedQuoteResult?.quotation_no || activeJob?.committed_quotation?.quotation_no || null
    );
    generateQuotationPdf(payload, companyMeta);
    addToast('PDF downloaded.', 'success');
  };

  const handleSendShare = async (channel: 'whatsapp' | 'email') => {
    const recipient = channel === 'whatsapp' ? waRecipient.trim() : emailRecipient.trim();
    if (!recipient) {
      addToast(`Enter recipient ${channel === 'whatsapp' ? 'WhatsApp number' : 'email address'}.`, 'error');
      return;
    }
    try {
      await sendMsgMut.mutateAsync({
        recipient,
        channel,
        subject: channel === 'email' ? emailSubject.trim() || undefined : undefined,
        body: shareBody.trim() || buildShareSummaryText(draft, companyMeta.name, committedQuoteResult?.quotation_no),
        related_type: committedQuoteResult ? 'quotation' : undefined,
        related_id: committedQuoteResult?.id || undefined,
      });
      addToast(`Queued via ${channel === 'whatsapp' ? 'WhatsApp' : 'Email'}!`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : `Failed to send ${channel}.`, 'error');
    }
  };

  const handleOpenJob = (jobId: string) => {
    if (isDirty) {
      setPendingJobSwitch(jobId);
      return;
    }
    setActiveJobId(jobId);
    setStep(2);
  };

  const historyColumns: ColumnDef<AiDocumentJobRecord>[] = [
    {
      key: 'file',
      label: 'Document',
      render: (row) => (
        <div className="min-w-0">
          <div className="font-semibold text-xs truncate">{row.file?.file_name || 'Document'}</div>
          <div className="text-[11px] text-slate-400">
            {row.doc_type ? row.doc_type.replace(/_/g, ' ') : 'pending'} · {row.provider || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'committed',
      label: 'CRM Output',
      render: (row) =>
        row.committed_quotation ? (
          <Link to={`/quotations/${row.committed_quotation.id}`} className="text-xs font-mono text-blue-400 hover:underline">
            {row.committed_quotation.quotation_no}
          </Link>
        ) : row.committed_package ? (
          <span className="text-xs font-mono text-emerald-400">{row.committed_package.package_code}</span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'created_at',
      label: 'Uploaded',
      render: (row) => <span className="text-xs font-mono text-slate-400">{formatDate(row.created_at, true)}</span>,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleOpenJob(row.id)}
          className="px-2.5 py-1 rounded-lg border border-blue-500/40 text-blue-400 hover:bg-blue-500/10 text-xs font-semibold cursor-pointer"
        >
          Open
        </button>
      ),
    },
  ];

  const grounding = activeJob?.extracted_json?.grounding;
  const warnings = activeJob?.warnings_json || [];
  const secureDownloadUrl = activeJob?.file?.download_url || null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <Sparkles className="h-5 w-5" />
            </span>
            AI Document Analyzer &amp; Itinerary Generator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload a travel PDF or image → review AI extraction &amp; master matches → edit day-wise itinerary → commit Draft Quotation or Package.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDirty && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              Unsaved changes
            </span>
          )}
          {activeJob && (
            <StatusBadge status={activeJob.status} />
          )}
          {can('company', 'edit') && (
            <Link
              to="/ai/settings"
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-blue-500/60"
            >
              <Settings className="h-3.5 w-3.5 text-blue-500" /> AI Settings
            </Link>
          )}
          {activeJob && canEditDraft && (step === 2 || step === 3) && (
            <button
              type="button"
              disabled={updateMut.isPending}
              onClick={handleSaveEdits}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {updateMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save Edits
            </button>
          )}
        </div>
      </div>

      {/* 5-Step Progress Bar */}
      {aiSetupMissing && (
        <div className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {!aiSettings?.enabled
                ? 'AI features are currently disabled for your organization.'
                : aiSettings.features?.document_analyzer === false
                ? 'AI Document Analyzer feature is currently turned off in AI Settings.'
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

      <div className={`p-3 rounded-2xl border overflow-x-auto ${cardBg}`}>
        <div className="grid grid-cols-5 min-w-[640px] gap-2">
          {STEPS.map((s) => {
            const active = step === s.step;
            const reachable = s.step === 1 || Boolean(activeJob);
            const done =
              (s.step === 1 && Boolean(activeJob)) ||
              (s.step === 2 && Boolean(activeJob?.extracted_json) && step > 2) ||
              (s.step === 3 && draft.days.length > 0 && step > 3) ||
              (s.step === 4 && (Boolean(committedQuoteResult) || Boolean(committedPkgResult)));

            return (
              <button
                key={s.step}
                type="button"
                disabled={!reachable}
                onClick={() => setStep(s.step)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white border-sky-500/70 shadow-sm'
                    : done
                    ? isDark
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : isDark
                    ? 'bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-6 w-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-sky-400 text-slate-950'
                        : done
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-500/20 text-slate-400'
                    }`}
                  >
                    {done && !active ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.step}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{s.title}</div>
                    <div className={`text-[10px] truncate ${active ? 'text-sky-200' : 'text-slate-400'}`}>
                      {s.subtitle}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Error guards when fetching an existing job */}
      {activeJobId && jobLoading && (
        <Skeleton variant="table" rows={5} theme={theme} />
      )}
      {activeJobId && jobError && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs flex items-center justify-between gap-3">
          <span>Unable to load document analysis record.</span>
          <button type="button" onClick={() => refetchJob()} className="px-3 py-1 rounded-lg border border-rose-400/40 font-semibold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* STEP 1: UPLOAD DOCUMENT */}
      {step === 1 && (
        <div className="space-y-5">
          <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Drop Zone */}
              <div className="lg:col-span-7 space-y-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFileSelected(e.dataTransfer.files?.[0] || null);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
                    dragOver
                      ? 'border-blue-500 bg-blue-500/10'
                      : isDark
                      ? 'border-slate-700 bg-slate-950/40 hover:border-blue-500/50'
                      : 'border-slate-300 bg-slate-50 hover:border-blue-400'
                  }`}
                >
                  <div className="h-12 w-12 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center mx-auto mb-3">
                    <Upload className="h-6 w-6" />
                  </div>
                  <h2 className="text-sm font-bold font-display">Drag &amp; drop travel document here</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Supported: <strong>PDF, JPEG, PNG, WEBP</strong> · Maximum size: <strong>10 MB</strong> · Stored privately
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files?.[0] || null)}
                  />
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Browse Files
                    </button>
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={() => setRemoveConfirmOpen(true)}
                        className="px-3 py-2 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {fileError && (
                  <div role="alert" className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{fileError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <FormField label="Document Type Hint">
                    <select
                      value={docTypeHint}
                      onChange={(e) => setDocTypeHint(e.target.value as AiDocType | '')}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                    >
                      {AI_DOC_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <button
                    type="button"
                    disabled={!selectedFile || analyzeMut.isPending}
                    onClick={handleAnalyzeUpload}
                    className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {analyzeMut.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {uploadStage === 'uploading' ? 'Uploading privately...' : 'Analyzing with AI...'}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" /> Upload &amp; Analyze Document
                      </>
                    )}
                  </button>
                </div>

                {analyzeMut.isPending && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>{uploadStage === 'uploading' ? 'Uploading to private CRM storage...' : 'Extracting itinerary & grounding CRM masters...'}</span>
                      <span>{uploadStage === 'uploading' ? '40%' : '80%'}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-500/20 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500 ${
                          uploadStage === 'uploading' ? 'w-2/5' : 'w-4/5'
                        }`}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* File Preview Pane */}
              <div className={`lg:col-span-5 rounded-2xl border p-4 flex flex-col justify-between gap-3 ${subCardBg}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Preview</h3>
                  {selectedFile && (
                    <span className="text-[11px] font-mono text-slate-400">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  )}
                </div>

                {!selectedFile ? (
                  <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                    <FileText className="h-8 w-8 mx-auto opacity-40" />
                    <p>No file selected yet.</p>
                  </div>
                ) : selectedFile.type.startsWith('image/') && localPreviewUrl ? (
                  <img
                    src={localPreviewUrl}
                    alt={selectedFile.name}
                    className="w-full max-h-64 object-contain rounded-xl border border-slate-500/20 bg-black/5"
                  />
                ) : localPreviewUrl ? (
                  <object
                    data={localPreviewUrl}
                    type="application/pdf"
                    className="w-full h-64 rounded-xl border border-slate-500/20 bg-white"
                  >
                    <div className="p-6 text-center text-xs text-slate-500">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                      <p className="font-semibold">{selectedFile.name}</p>
                      <p className="mt-1">PDF ready for AI extraction.</p>
                    </div>
                  </object>
                ) : null}

                {selectedFile && (
                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-slate-500/20">
                    <span className="truncate font-medium">{selectedFile.name}</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-blue-400 hover:underline font-semibold shrink-0 cursor-pointer"
                    >
                      Replace
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Processing History */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold font-display">Recent AI Document Analyses</h2>
              <button
                type="button"
                onClick={() => refetchHistory()}
                className="px-2.5 py-1 rounded-lg border border-slate-500/30 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>
            <DataTable
              columns={historyColumns}
              data={historyRes?.data || []}
              isLoading={historyLoading}
              isError={historyError}
              onRetry={refetchHistory}
              currentPage={historyRes?.meta?.current_page || 1}
              totalPages={historyRes?.meta?.last_page || 1}
              totalRecords={historyRes?.meta?.total || 0}
              onPageChange={setHistoryPage}
              emptyTitle="No documents analyzed yet"
              emptyDescription="Upload a travel itinerary, quotation, hotel tariff, or ticket above to start."
              theme={theme}
            />
          </div>
        </div>
      )}

      {/* STEP 2: AI ANALYSIS & EDITABLE FIELDS */}
      {step === 2 && activeJob && (
        <div className="space-y-4">
          {activeJob.status === 'failed' && (
            <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">Extraction failed</div>
                <div>{activeJob.error_message || 'Provider returned an error.'}</div>
              </div>
              <button
                type="button"
                disabled={reanalyzeMut.isPending}
                onClick={() => reanalyzeMut.mutate({ jobId: activeJob.id })}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
              >
                {reanalyzeMut.isPending ? 'Retrying...' : 'Retry Analysis'}
              </button>
            </div>
          )}

          {/* Provenance & Warnings */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold">{activeJob.file?.file_name}</span>
                {activeJob.provider && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 text-[10px] font-bold uppercase">
                    {activeJob.provider} · {activeJob.model}
                  </span>
                )}
                {isCommitted && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold uppercase">
                    Read-only (Committed)
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <div className="font-bold text-emerald-400 text-[11px] uppercase">Directly Found ({draft.provenance.found.length})</div>
                <div className="text-[11px] mt-1">{draft.provenance.found.join(', ') || 'None flagged'}</div>
              </div>
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10">
                <div className="font-bold text-amber-400 text-[11px] uppercase">Inferred ({draft.provenance.inferred.length})</div>
                <div className="text-[11px] mt-1">{draft.provenance.inferred.join(', ') || 'None'}</div>
              </div>
              <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10">
                <div className="font-bold text-rose-400 text-[11px] uppercase">Missing ({draft.provenance.missing.length})</div>
                <div className="text-[11px] mt-1">{draft.provenance.missing.join(', ') || 'All key fields present'}</div>
              </div>
            </div>

            {(warnings.length > 0 || (grounding && (grounding.destinations.length > 0 || grounding.hotels.length > 0))) && (
              <div className={`p-3 rounded-xl border text-xs space-y-2 ${subCardBg}`}>
                <div className="font-bold flex items-center gap-1.5 text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" /> Master Grounding &amp; Review Flags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(grounding?.destinations || []).map((g, i) => (
                    <span
                      key={`gd-${i}`}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        g.match_status === 'matched'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : g.match_status === 'uncertain'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
                      }`}
                    >
                      Dest: {g.extracted_name} ({g.match_status}{g.similarity_percent ? ` ${g.similarity_percent}%` : ''})
                    </span>
                  ))}
                  {(grounding?.hotels || []).map((g, i) => (
                    <span
                      key={`gh-${i}`}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        g.match_status === 'matched'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : g.match_status === 'uncertain'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
                      }`}
                    >
                      Hotel: {g.extracted_name} ({g.match_status})
                    </span>
                  ))}
                </div>
                {warnings.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-400">
                    {warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Editable Package, Dates, Travellers, Customer */}
          <div className={`p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 ${cardBg}`}>
            <FormField label="Package Name" className="md:col-span-2">
              <input
                disabled={isCommitted}
                value={draft.package_name || ''}
                onChange={(e) => markDraft((p) => ({ ...p, package_name: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
            <FormField label="Document Type">
              <select
                disabled={isCommitted}
                value={draft.doc_type}
                onChange={(e) => markDraft((p) => ({ ...p, doc_type: e.target.value as AiDocType }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              >
                {AI_DOC_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Destinations (comma separated)">
              <input
                disabled={isCommitted}
                value={destInput}
                onChange={(e) => { setDestInput(e.target.value); setIsDirty(true); }}
                placeholder="Srinagar, Gulmarg, Pahalgam"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>

            <FormField label="Travel Start">
              <input
                type="date"
                disabled={isCommitted}
                value={draft.travel_start || ''}
                onChange={(e) => markDraft((p) => ({ ...p, travel_start: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
            <FormField label="Travel End">
              <input
                type="date"
                disabled={isCommitted}
                value={draft.travel_end || ''}
                onChange={(e) => markDraft((p) => ({ ...p, travel_end: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
            <FormField label="Duration (Days / Nights)">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  disabled={isCommitted}
                  placeholder="Days"
                  value={draft.duration_days ?? ''}
                  onChange={(e) => markDraft((p) => ({ ...p, duration_days: e.target.value ? Number(e.target.value) : null }))}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
                <input
                  type="number"
                  min={0}
                  disabled={isCommitted}
                  placeholder="Nights"
                  value={draft.duration_nights ?? ''}
                  onChange={(e) => markDraft((p) => ({ ...p, duration_nights: e.target.value ? Number(e.target.value) : null }))}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
              </div>
            </FormField>
            <FormField label="Travellers (A / C / I)">
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="number"
                  min={0}
                  disabled={isCommitted}
                  placeholder="A"
                  value={draft.travellers.adults ?? ''}
                  onChange={(e) => markDraft((p) => ({ ...p, travellers: { ...p.travellers, adults: e.target.value ? Number(e.target.value) : null } }))}
                  className={`w-full px-2 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
                <input
                  type="number"
                  min={0}
                  disabled={isCommitted}
                  placeholder="C"
                  value={draft.travellers.children ?? ''}
                  onChange={(e) => markDraft((p) => ({ ...p, travellers: { ...p.travellers, children: e.target.value ? Number(e.target.value) : null } }))}
                  className={`w-full px-2 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
                <input
                  type="number"
                  min={0}
                  disabled={isCommitted}
                  placeholder="I"
                  value={draft.travellers.infants ?? ''}
                  onChange={(e) => markDraft((p) => ({ ...p, travellers: { ...p.travellers, infants: e.target.value ? Number(e.target.value) : null } }))}
                  className={`w-full px-2 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
              </div>
            </FormField>

            <FormField label="Customer Name">
              <input
                disabled={isCommitted}
                value={draft.customer.name || ''}
                onChange={(e) => markDraft((p) => ({ ...p, customer: { ...p.customer, name: e.target.value } }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
            <FormField label="Customer Mobile">
              <input
                disabled={isCommitted}
                value={draft.customer.mobile || ''}
                onChange={(e) => markDraft((p) => ({ ...p, customer: { ...p.customer, mobile: e.target.value } }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
              />
            </FormField>
            <FormField label="Customer Email">
              <input
                disabled={isCommitted}
                value={draft.customer.email || ''}
                onChange={(e) => markDraft((p) => ({ ...p, customer: { ...p.customer, email: e.target.value } }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
            <FormField label="Customer City">
              <input
                disabled={isCommitted}
                value={draft.customer.city || ''}
                onChange={(e) => markDraft((p) => ({ ...p, customer: { ...p.customer, city: e.target.value } }))}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
            </FormField>
          </div>

          {/* Hotels Editable Section */}
          <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-blue-400" /> Hotels ({draft.hotels.length})
              </h3>
              {!isCommitted && (
                <button
                  type="button"
                  onClick={() =>
                    markDraft((p) => ({
                      ...p,
                      hotels: [...p.hotels, { name: '', destination: '', room_category: '', meal_plan: 'MAP', nights: 1, rooms: 1, unit_rate: null }],
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-blue-600/15 text-blue-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Hotel
                </button>
              )}
            </div>
            {draft.hotels.length === 0 ? (
              <p className="text-xs text-slate-400">No hotels extracted.</p>
            ) : (
              <div className="space-y-2">
                {draft.hotels.map((h, idx) => (
                  <div key={idx} className={`p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2 items-end ${subCardBg}`}>
                    <FormField label="Hotel Name" className="lg:col-span-2">
                      <input disabled={isCommitted} value={h.name || ''} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, name: e.target.value } : row) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Room Category">
                      <input disabled={isCommitted} value={h.room_category || ''} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, room_category: e.target.value } : row) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Meal Plan">
                      <select disabled={isCommitted} value={h.meal_plan || ''} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, meal_plan: e.target.value } : row) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                        {MEAL_PLANS.map((mp) => <option key={mp} value={mp}>{mp || '—'}</option>)}
                      </select>
                    </FormField>
                    <FormField label="Rooms × Nights">
                      <div className="grid grid-cols-2 gap-1">
                        <input type="number" min={1} disabled={isCommitted} value={h.rooms ?? 1} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, rooms: Number(e.target.value) || 1 } : row) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                        <input type="number" min={1} disabled={isCommitted} value={h.nights ?? 1} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, nights: Number(e.target.value) || 1 } : row) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                      </div>
                    </FormField>
                    <FormField label="Rate (INR)">
                      <input type="number" min={0} disabled={isCommitted} value={h.unit_rate ?? ''} onChange={(e) => markDraft((p) => ({ ...p, hotels: p.hotels.map((row, i) => i === idx ? { ...row, unit_rate: e.target.value ? Number(e.target.value) : null } : row) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    {!isCommitted && (
                      <button type="button" onClick={() => markDraft((p) => ({ ...p, hotels: p.hotels.filter((_, i) => i !== idx) }))} className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 justify-self-end cursor-pointer" aria-label="Remove hotel">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transportation & Pricing */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Car className="h-4 w-4 text-amber-400" /> Transportation ({draft.transportation.length})
                </h3>
                {!isCommitted && (
                  <button
                    type="button"
                    onClick={() => markDraft((p) => ({ ...p, transportation: [...p.transportation, { mode: 'road', vehicle_type: '', description: '', unit_rate: null }] }))}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Transport
                  </button>
                )}
              </div>
              {draft.transportation.map((t, idx) => (
                <div key={idx} className={`p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-4 gap-2 items-end ${subCardBg}`}>
                  <FormField label="Vehicle Type">
                    <input disabled={isCommitted} value={t.vehicle_type || ''} onChange={(e) => markDraft((p) => ({ ...p, transportation: p.transportation.map((r, i) => i === idx ? { ...r, vehicle_type: e.target.value } : r) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                  </FormField>
                  <FormField label="Description" className="sm:col-span-2">
                    <input disabled={isCommitted} value={t.description || ''} onChange={(e) => markDraft((p) => ({ ...p, transportation: p.transportation.map((r, i) => i === idx ? { ...r, description: e.target.value } : r) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                  </FormField>
                  <div className="flex items-end gap-1">
                    <FormField label="Rate" className="flex-1">
                      <input type="number" min={0} disabled={isCommitted} value={t.unit_rate ?? ''} onChange={(e) => markDraft((p) => ({ ...p, transportation: p.transportation.map((r, i) => i === idx ? { ...r, unit_rate: e.target.value ? Number(e.target.value) : null } : r) }))} className={`w-full px-2 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    {!isCommitted && (
                      <button type="button" onClick={() => markDraft((p) => ({ ...p, transportation: p.transportation.filter((_, i) => i !== idx) }))} className="p-2 text-rose-400 cursor-pointer" aria-label="Remove transport">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className={`p-4 rounded-2xl border space-y-3 ${cardBg}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Pricing Summary (Never Invented)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <FormField label="Package Cost">
                  <input type="number" min={0} disabled={isCommitted} value={draft.pricing.package_cost ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, package_cost: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="GST %">
                  <input type="number" min={0} step="0.1" disabled={isCommitted} value={draft.pricing.gst_percent ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, gst_percent: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="TCS %">
                  <input type="number" min={0} step="0.1" disabled={isCommitted} value={draft.pricing.tcs_percent ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, tcs_percent: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="GST Amount">
                  <input type="number" min={0} disabled={isCommitted} value={draft.pricing.gst_amount ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, gst_amount: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="TCS Amount">
                  <input type="number" min={0} disabled={isCommitted} value={draft.pricing.tcs_amount ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, tcs_amount: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Grand Total">
                  <input type="number" min={0} disabled={isCommitted} value={draft.pricing.grand_total ?? ''} onChange={(e) => markDraft((p) => ({ ...p, pricing: { ...p.pricing, grand_total: e.target.value ? Number(e.target.value) : null } }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                </FormField>
              </div>
            </div>
          </div>

          {/* Inclusions, Exclusions & Terms */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-2xl border ${cardBg}`}>
              <FormField label="Inclusions (one per line)">
                <textarea rows={4} disabled={isCommitted} value={inclusionsText} onChange={(e) => { setInclusionsText(e.target.value); setIsDirty(true); }} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
            </div>
            <div className={`p-4 rounded-2xl border ${cardBg}`}>
              <FormField label="Exclusions (one per line)">
                <textarea rows={4} disabled={isCommitted} value={exclusionsText} onChange={(e) => { setExclusionsText(e.target.value); setIsDirty(true); }} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
            </div>
            <div className={`p-4 rounded-2xl border ${cardBg}`}>
              <FormField label="Terms & Conditions">
                <textarea rows={4} disabled={isCommitted} value={draft.terms_and_conditions || ''} onChange={(e) => markDraft((p) => ({ ...p, terms_and_conditions: e.target.value }))} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
            </div>
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(1)} className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Upload
            </button>
            <button type="button" onClick={() => setStep(3)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              Review Itinerary Days <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: AI GENERATED ITINERARY */}
      {step === 3 && activeJob && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold font-display">Day-Wise Editable Itinerary ({draft.days.length} Day(s))</h2>
              <p className="text-xs text-slate-400">Add, edit, reorder, or remove days before committing to CRM.</p>
            </div>
            {!isCommitted && (
              <button
                type="button"
                onClick={() => markDraft((p) => ({ ...p, days: [...p.days, createBlankDay(p.days.length + 1)] }))}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add Day
              </button>
            )}
          </div>

          {draft.days.length === 0 ? (
            <EmptyState
              title="No day-wise itinerary items yet"
              description="Click 'Add Day' to compose a structured schedule manually or review Step 2."
              icon={Compass}
              actionLabel={!isCommitted ? 'Add Day 1' : undefined}
              onAction={!isCommitted ? () => markDraft((p) => ({ ...p, days: [createBlankDay(1)] })) : undefined}
              theme={theme}
            />
          ) : (
            <div className="space-y-3">
              {draft.days.map((day, idx) => (
                <div key={idx} className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                  <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-sky-500/70">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-400 text-slate-950 text-[11px] font-extrabold">
                        DAY {idx + 1}
                      </span>
                      {day.destination && (
                        <span className="inline-flex items-center gap-1 text-xs text-sky-200 font-semibold">
                          <MapPin className="h-3 w-3" /> {day.destination}
                        </span>
                      )}
                      <span className="text-xs font-bold">{day.title || 'Day Itinerary'}</span>
                    </div>
                    {!isCommitted && (
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => markDraft((p) => ({ ...p, days: moveItineraryDay(p.days, idx, 'up') }))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer" aria-label={`Move day ${idx + 1} up`}>
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" disabled={idx === draft.days.length - 1} onClick={() => markDraft((p) => ({ ...p, days: moveItineraryDay(p.days, idx, 'down') }))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer" aria-label={`Move day ${idx + 1} down`}>
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setDeleteDayIdx(idx)} className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 cursor-pointer" aria-label={`Delete day ${idx + 1}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <FormField label="Destination">
                      <input disabled={isCommitted} value={day.destination || ''} onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, destination: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Title / Route" className="lg:col-span-2">
                      <input disabled={isCommitted} value={day.title || ''} onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, title: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Date">
                      <input type="date" disabled={isCommitted} value={day.day_date || ''} onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, day_date: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Hotel">
                      <input disabled={isCommitted} value={day.hotel || ''} placeholder="Hotel name" onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, hotel: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Meal Plan">
                      <div className="flex items-center gap-1.5">
                        <Utensils className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <input disabled={isCommitted} value={day.meals || ''} placeholder="Breakfast / Dinner" onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, meals: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                      </div>
                    </FormField>
                    <FormField label="Vehicle">
                      <input disabled={isCommitted} value={day.transport || ''} placeholder="Toyota Innova / Sedan" onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, transport: e.target.value } : d) }))} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Activities">
                      <input
                        disabled={isCommitted}
                        value={Array.isArray(day.activities) ? day.activities.join(', ') : (day.activities || '')}
                        onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, activities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : d) }))}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                      />
                    </FormField>
                    <FormField label="Description & Notes" className="sm:col-span-2 lg:col-span-4">
                      <textarea rows={2} disabled={isCommitted} value={day.description || ''} onChange={(e) => markDraft((p) => ({ ...p, days: p.days.map((d, i) => i === idx ? { ...d, description: e.target.value } : d) }))} className={`w-full px-3 py-2 rounded-lg border text-xs ${inputBg}`} />
                    </FormField>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Analysis
            </button>
            <button type="button" onClick={() => setStep(4)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              Proceed to Save <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SAVE TO CRM */}
      {step === 4 && activeJob && (
        <div className="space-y-4">
          {(committedQuoteResult || committedPkgResult) && (
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                {committedQuoteResult
                  ? `Already committed as Draft Quotation ${committedQuoteResult.quotation_no}`
                  : `Already committed as Package ${committedPkgResult?.package_code}`}
              </div>
              <div className="flex gap-2">
                {committedQuoteResult && (
                  <Link to={`/quotations/${committedQuoteResult.id}`} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1">
                    Open Quotation <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
                {committedPkgResult && (
                  <Link to="/packages" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1">
                    Open Packages <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Option A: Draft Quotation */}
            <div className={`p-5 rounded-2xl border space-y-3.5 ${cardBg}`}>
              <h3 className="text-sm font-bold font-display flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" /> Option A: Create / Append Draft Quotation
              </h3>
              <p className="text-xs text-slate-400">
                Always creates a safe <strong>draft</strong> quotation (or appends to an editable draft). Accepted/withdrawn quotations are protected.
              </p>

              <div className="flex gap-2">
                <button type="button" onClick={() => setQuoteMode('new_draft')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${quoteMode === 'new_draft' ? 'bg-blue-600 text-white border-blue-500' : 'border-slate-500/30'}`}>
                  New Draft Quotation
                </button>
                <button type="button" onClick={() => setQuoteMode('append_draft')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${quoteMode === 'append_draft' ? 'bg-blue-600 text-white border-blue-500' : 'border-slate-500/30'}`}>
                  Append to Draft
                </button>
              </div>

              {quoteMode === 'new_draft' ? (
                <div className="space-y-2.5">
                  <FormField label="Link to Lead (recommended)">
                    <select value={targetLeadId} onChange={(e) => setTargetLeadId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="">Select Lead...</option>
                      {(leadsRes?.data || []).map((l) => (
                        <option key={l.id} value={l.id}>{l.lead_no} — {l.contact_name}</option>
                      ))}
                    </select>
                  </FormField>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <FormField label="Or Customer">
                      <select value={targetCustomerId} onChange={(e) => setTargetCustomerId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                        <option value="">Select Customer...</option>
                        {(customersRes?.data || []).map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Or Agent (B2B)">
                      <select value={targetAgentId} onChange={(e) => setTargetAgentId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                        <option value="">Select Agent...</option>
                        {(agentsRes?.data || []).map((a) => (
                          <option key={a.id} value={a.id}>{a.trading_name}</option>
                        ))}
                      </select>
                    </FormField>
                  </div>
                  <FormField label="Valid Until" required>
                    <input type="date" value={quoteValidUntil} onChange={(e) => setQuoteValidUntil(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                </div>
              ) : (
                <FormField label="Target Draft Quotation" required>
                  <select value={appendQuotationId} onChange={(e) => setAppendQuotationId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="">Select editable draft quotation...</option>
                    {(draftQuotesRes?.data || []).map((q) => (
                      <option key={q.id} value={q.id}>{q.quotation_no} — {q.title || 'Draft'}</option>
                    ))}
                  </select>
                </FormField>
              )}

              <button
                type="button"
                disabled={isCommitted || !can('quotations', 'create') || (quoteMode === 'new_draft' ? !targetLeadId && !targetCustomerId && !targetAgentId : !appendQuotationId)}
                onClick={() => setCommitConfirm('quotation')}
                className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Create Draft Quotation
              </button>
            </div>

            {/* Option B: Save as Reusable Package */}
            <div className={`p-5 rounded-2xl border space-y-3.5 ${cardBg}`}>
              <h3 className="text-sm font-bold font-display flex items-center gap-2">
                <PackageIcon className="h-4 w-4 text-emerald-500" /> Option B: Save as Reusable Package
              </h3>
              <p className="text-xs text-slate-400">
                Stores structured days, grounded destinations, hotels, and services into your master Packages catalog as a draft.
              </p>
              <FormField label="Custom Package Code (optional)">
                <input value={pkgCode} onChange={(e) => setPkgCode(e.target.value)} placeholder="Auto-generated if blank" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>
              <div className="grid grid-cols-2 gap-2.5">
                <FormField label="Category">
                  <select value={pkgCategory} onChange={(e) => setPkgCategory(e.target.value as 'domestic' | 'international')} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                  </select>
                </FormField>
                <FormField label="Default Meal Plan">
                  <select value={pkgMealPlan} onChange={(e) => setPkgMealPlan(e.target.value as 'EP' | 'CP' | 'MAP' | 'AP')} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="EP">EP (Room Only)</option>
                    <option value="CP">CP (+Breakfast)</option>
                    <option value="MAP">MAP (+Bkfst+Meal)</option>
                    <option value="AP">AP (All Meals)</option>
                  </select>
                </FormField>
              </div>
              <button
                type="button"
                disabled={isCommitted || !can('packages', 'create')}
                onClick={() => setCommitConfirm('package')}
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Save as Package
              </button>
            </div>
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(3)} className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Itinerary
            </button>
            <button type="button" onClick={() => setStep(5)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              Share / Export <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: SHARE / EXPORT */}
      {step === 5 && activeJob && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${cardBg}`}>
            <h2 className="text-sm font-bold font-display">Export &amp; Branded PDF</h2>
            <p className="text-xs text-slate-400">
              Downloads a client-ready luxury PDF branded with your live Company Profile ({companyMeta.name}).
            </p>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-slate-900 to-blue-900 hover:from-slate-800 hover:to-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4" /> Download Professional PDF
            </button>

            {secureDownloadUrl && (
              <div className={`p-3 rounded-xl border space-y-2 ${subCardBg}`}>
                <div className="text-[11px] font-bold text-slate-400">Secure Source Document Link (5-min expiry)</div>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(secureDownloadUrl);
                    addToast('Secure signed link copied.', 'success');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-blue-500/40 text-blue-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Secure Link
                </button>
              </div>
            )}

            <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${subCardBg}`}>
              <div className="font-bold flex items-center gap-1.5">
                <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" /> Quick Links
              </div>
              {committedQuoteResult && (
                <Link to={`/quotations/${committedQuoteResult.id}`} className="block text-blue-400 hover:underline">
                  Open Quotation Builder ({committedQuoteResult.quotation_no})
                </Link>
              )}
              {committedPkgResult && (
                <Link to="/packages" className="block text-emerald-400 hover:underline">
                  View Packages Catalog ({committedPkgResult.package_code})
                </Link>
              )}
              <button type="button" onClick={() => setStep(1)} className="text-slate-400 hover:text-blue-400 cursor-pointer">
                + Analyze Another Document
              </button>
            </div>
          </div>

          <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-3.5 ${cardBg}`}>
            <h2 className="text-sm font-bold font-display">Share via WhatsApp or Email</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="WhatsApp Recipient">
                <input value={waRecipient} onChange={(e) => setWaRecipient(e.target.value)} placeholder="+919876543210" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </FormField>
              <FormField label="Email Recipient">
                <input value={emailRecipient} onChange={(e) => setEmailRecipient(e.target.value)} placeholder="guest@example.com" className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
            </div>
            <FormField label="Email Subject">
              <input value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
            </FormField>
            <FormField label="Message Body">
              <textarea rows={7} value={shareBody} onChange={(e) => setShareBody(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs leading-relaxed ${inputBg}`} />
            </FormField>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={sendMsgMut.isPending}
                onClick={() => setShareConfirm('whatsapp')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Share on WhatsApp
              </button>
              <button
                type="button"
                disabled={sendMsgMut.isPending}
                onClick={() => setShareConfirm('email')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Mail className="h-3.5 w-3.5" /> Send Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={removeConfirmOpen}
        title="Remove selected document?"
        message="This clears the currently selected file before upload."
        confirmLabel="Remove"
        theme={theme}
        onConfirm={() => {
          setSelectedFile(null);
          setFileError(null);
          setRemoveConfirmOpen(false);
        }}
        onCancel={() => setRemoveConfirmOpen(false)}
      />
      <ConfirmDialog
        isOpen={deleteDayIdx !== null}
        title="Delete Itinerary Day?"
        message={`Day ${(deleteDayIdx ?? 0) + 1} will be removed and remaining days will be renumbered automatically.`}
        confirmLabel="Delete Day"
        theme={theme}
        onConfirm={() => {
          if (deleteDayIdx !== null) {
            markDraft((p) => ({
              ...p,
              days: normalizeDaysOrder(p.days.filter((_, i) => i !== deleteDayIdx)),
            }));
          }
          setDeleteDayIdx(null);
        }}
        onCancel={() => setDeleteDayIdx(null)}
      />
      <ConfirmDialog
        isOpen={commitConfirm !== null}
        isDestructive={false}
        isLoading={commitQuoteMut.isPending || commitPkgMut.isPending}
        title={commitConfirm === 'quotation' ? 'Commit as Draft Quotation?' : 'Save as Reusable Package?'}
        message={
          commitConfirm === 'quotation'
            ? 'Your reviewed itinerary will be written to Quotations as an editable Draft using NumberingService and server recalculation.'
            : 'Your reviewed itinerary will be saved into Packages as a new draft template.'
        }
        confirmLabel={commitConfirm === 'quotation' ? 'Create Draft Quotation' : 'Save Package'}
        theme={theme}
        onConfirm={commitConfirm === 'quotation' ? handleCommitQuotation : handleCommitPackage}
        onCancel={() => setCommitConfirm(null)}
      />
      <ConfirmDialog
        isOpen={shareConfirm !== null}
        isDestructive={false}
        isLoading={sendMsgMut.isPending}
        title={shareConfirm === 'whatsapp' ? 'Send Itinerary via WhatsApp?' : 'Send Itinerary via Email?'}
        message={`Message will be dispatched via existing CRM Communication Service (with consent checks) to ${
          shareConfirm === 'whatsapp' ? (waRecipient || 'recipient number') : (emailRecipient || 'recipient email')
        }.`}
        confirmLabel={shareConfirm === 'whatsapp' ? 'Send WhatsApp' : 'Send Email'}
        theme={theme}
        onConfirm={async () => {
          const ch = shareConfirm;
          setShareConfirm(null);
          if (ch) {
            await handleSendShare(ch);
          }
        }}
        onCancel={() => setShareConfirm(null)}
      />
      <ConfirmDialog
        isOpen={pendingJobSwitch !== null}
        title="Discard unsaved edits?"
        message="You have unsaved changes in the current document analysis. Switching will discard them."
        confirmLabel="Discard & Switch"
        theme={theme}
        onConfirm={() => {
          if (pendingJobSwitch) {
            setActiveJobId(pendingJobSwitch);
            setIsDirty(false);
            setStep(2);
          }
          setPendingJobSwitch(null);
        }}
        onCancel={() => setPendingJobSwitch(null)}
      />
    </div>
  );
}
