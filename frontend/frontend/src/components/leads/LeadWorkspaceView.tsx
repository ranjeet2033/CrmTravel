import React, { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Download,
  Eye,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Printer,
  Receipt,
  Send,
  Sparkles,
  StickyNote,
  Truck,
  User,
  X,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import PackageSuggestionsPanel from '../quotations/PackageSuggestionsPanel';
import {
  useAddFollowupMutation,
  useAddLeadNoteMutation,
  useAssignLeadMutation,
  useCompleteFollowupMutation,
  useConvertLeadMutation,
  useLeadDetailQuery,
  useSendSupplierEnquiryMutation,
  useUpdateLeadStatusMutation,
} from '../../api/useStep5Api';
import { usePackagesQuery } from '../../api/useStep6Api';
import {
  useCreateQuotationMutation,
  useQuotationActionMutation,
  useSendQuotationMutation,
} from '../../api/useStep7Api';
import {
  useAddBookingTravellerMutation,
  useBookingActionMutation,
  useCreateBookingMutation,
} from '../../api/useStep8Api';
import {
  useConfirmReservationMutation,
  useCreateBookingExpenseMutation,
  useCreateReservationMutation,
  useGenerateVoucherMutation,
} from '../../api/useStep9Api';
import { SalesInvoiceRecord, usePostInvoiceMutation } from '../../api/useStep11Api';
import { useCreateReceiptMutation } from '../../api/useStep12Api';
import { useVendorsQuery } from '../../api/useStep4Api';
import { useMessageTemplatesQuery, useSendMessageMutation } from '../../api/useStep14Api';
import { useCompanyQuery, useUsersQuery } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatRoomRequirement, normalizeLeadType, toLocalDateInputValue } from '../../utils/formatters';
import {
  BrandedEmailPreviewCard,
  GuestInvoicePreviewModal,
  GuestVoucherPreviewData,
  GuestVoucherPreviewModal,
} from '../common/GuestDocumentPreviewModal';
import {
  buildGuestMailTemplate,
  GUEST_MAIL_PRESETS,
  GuestMailPresetKey,
} from '../../utils/guestMailTemplates';
import {
  generateInvoicePdf,
  generateQuotationPdf,
  generateServiceVoucherPdf,
  toPdfCompanyMeta,
} from '../../utils/pdfDocuments';

type WorkspaceTab =
  | 'proposals'
  | 'mails'
  | 'whatsapp'
  | 'followups'
  | 'supplier'
  | 'billing'
  | 'history'
  | 'post_sales'
  | 'vouchers_docs'
  | 'invoices';

const PIPELINE_STAGES: ReadonlyArray<{ value: string; label: string; requireNote?: boolean }> = [
  { value: 'new', label: 'New' },
  { value: 'assigned', label: 'Open / Assigned' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'no_response', label: 'No Response' },
  { value: 'pipelined', label: 'Pipelined' },
  { value: 'quoted', label: 'Package Sent' },
  { value: 'follow_up', label: 'Follow Up' },
  { value: 'converted', label: 'Confirmed' },
  { value: 'lost', label: 'Lost', requireNote: true },
  { value: 'invalid', label: 'Invalid', requireNote: true },
  { value: 'postponed', label: 'Postponed' },
];

export default function LeadWorkspaceView() {
  const { id } = useParams<{ id: string }>();
  const { user, theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('proposals');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');

  const [statusPrompt, setStatusPrompt] = useState<{ status: string; label: string; requireNote: boolean } | null>(null);
  const [statusNote, setStatusNote] = useState('');

  // Follow-up state
  const [fupDue, setFupDue] = useState('');
  const [fupChannel, setFupChannel] = useState<'phone' | 'whatsapp' | 'email' | 'meeting'>('phone');
  const [fupNotes, setFupNotes] = useState('');

  // Proposal creation modal
  const [proposalOpen, setProposalOpen] = useState(false);
  const [allowDuplicatePackage, setAllowDuplicatePackage] = useState(false);
  const proposalInFlightRef = useRef(false);
  const [proposalForm, setProposalForm] = useState({
    package_id: '',
    issue_date: toLocalDateInputValue(0),
    valid_until: toLocalDateInputValue(7),
    service_type: 'Full Package',
    description: '',
    unit_rate: '',
    tax_amount: '0',
    discount: '0',
    terms: '50% advance on confirmation; balance 7 days prior to departure.',
  });

  // Mail & WhatsApp compose
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [mailPreset, setMailPreset] = useState<GuestMailPresetKey | null>(null);
  const [showMailPreview, setShowMailPreview] = useState(false);
  const [waTemplateId, setWaTemplateId] = useState('');
  const [waBody, setWaBody] = useState('');

  // Supplier Communication
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);
  const [suppSubject, setSuppSubject] = useState('');
  const [suppBody, setSuppBody] = useState('');

  // Billing Receipt modal
  const [receiptBookingId, setReceiptBookingId] = useState<string | null>(null);
  const [receiptAmount, setReceiptAmount] = useState('');
  const [receiptMode, setReceiptMode] = useState('bank_transfer');

  // Post-Sales Reservation & Expense inline modals
  const [resBookingId, setResBookingId] = useState<string | null>(null);
  const [resSupplierId, setResSupplierId] = useState('');
  const [resRoomType, setResRoomType] = useState('Deluxe Double');
  const [resCheckIn, setResCheckIn] = useState('');
  const [resCheckOut, setResCheckOut] = useState('');
  const [resRate, setResRate] = useState('');
  const [expBookingId, setExpBookingId] = useState<string | null>(null);
  const [expType, setExpType] = useState('Hotel / Ground Handling');
  const [expAmount, setExpAmount] = useState('');

  // Traveller & Voucher inline forms
  const [travBookingId, setTravBookingId] = useState<string | null>(null);
  const [travName, setTravName] = useState('');
  const [travNationality, setTravNationality] = useState('Indian');
  const [travDocRef, setTravDocRef] = useState('');
  const [voucherTypeByBooking, setVoucherTypeByBooking] = useState<Record<string, 'hotel' | 'transport' | 'activity' | 'package'>>({});
  const [previewVoucher, setPreviewVoucher] = useState<GuestVoucherPreviewData | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<SalesInvoiceRecord | null>(null);

  const { data: detailRes, isLoading, isError, refetch } = useLeadDetailQuery(id || null);
  const lead = detailRes?.data;
  const messages = detailRes?.meta?.messages || [];

  const { data: companyRes } = useCompanyQuery(can('company', 'view'));
  const company = companyRes?.data;
  const companyMeta = useMemo(() => toPdfCompanyMeta(company), [company]);

  const { data: usersRes } = useUsersQuery({ page_size: 100 }, can('users', 'view'));
  const { data: packagesRes } = usePackagesQuery({ page_size: 50 }, can('packages', 'view'));
  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 }, can('suppliers', 'view'));
  const { data: templatesRes } = useMessageTemplatesQuery();

  const updateStatusMut = useUpdateLeadStatusMutation();
  const addNoteMut = useAddLeadNoteMutation();
  const assignMut = useAssignLeadMutation();
  const addFupMut = useAddFollowupMutation();
  const completeFupMut = useCompleteFollowupMutation();
  const convertMut = useConvertLeadMutation();
  const createQuoteMut = useCreateQuotationMutation();
  const sendQuoteMut = useSendQuotationMutation();
  const acceptQuoteMut = useQuotationActionMutation('accept');
  const submitApprovalMut = useQuotationActionMutation('submit-approval');
  const approveQuoteMut = useQuotationActionMutation('approve');
  const createBookingMut = useCreateBookingMutation();
  const confirmBookingMut = useBookingActionMutation('confirm');
  const approveCreditMut = useBookingActionMutation('approve-credit');
  const generateDocsMut = useBookingActionMutation('generate-documents');
  const generateInvoiceMut = useBookingActionMutation('generate-invoice');
  const addTravellerMut = useAddBookingTravellerMutation();
  const createResMut = useCreateReservationMutation();
  const confirmResMut = useConfirmReservationMutation();
  const generateVoucherMut = useGenerateVoucherMutation();
  const createExpMut = useCreateBookingExpenseMutation();
  const postInvoiceMut = usePostInvoiceMutation();
  const createReceiptMut = useCreateReceiptMutation();
  const sendMsgMut = useSendMessageMutation();
  const sendSuppMut = useSendSupplierEnquiryMutation();

  const users = usersRes?.data || [];
  const packages = packagesRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const templates = templatesRes?.data || [];

  const emailMessages = useMemo(
    () => messages.filter((m) => m.channel === 'email' && !m.body.startsWith('[SUPPLIER ENQUIRY')),
    [messages]
  );
  const whatsappMessages = useMemo(() => messages.filter((m) => m.channel === 'whatsapp'), [messages]);
  const supplierMessages = useMemo(
    () => messages.filter((m) => m.body.startsWith('[SUPPLIER ENQUIRY')),
    [messages]
  );

  const billingStats = useMemo(() => {
    const bookings = lead?.bookings || [];
    const totalSelling = bookings.reduce((s, b) => s + Number(b.total || 0), 0);
    const totalReceived = bookings.reduce((s, b) => s + Number(b.advance_received || 0), 0);
    const totalPending = bookings.reduce((s, b) => s + Number(b.balance || 0), 0);
    const totalSupplier = bookings.reduce(
      (s, b) => s + (b.services || []).reduce((ss, sv) => ss + Number(sv.cost || 0), 0),
      0
    );
    const totalExpenses = bookings.reduce(
      (s, b) => s + (b.expenses || []).reduce((se, ex) => se + Number(ex.amount || 0), 0),
      0
    );
    const grossProfit = totalSelling - totalSupplier - totalExpenses;
    return { totalSelling, totalReceived, totalPending, totalSupplier, totalExpenses, grossProfit };
  }, [lead?.bookings]);

  const leadDurationDays = useMemo(() => {
    if (!lead?.travel_start || !lead?.travel_end) return null;
    const start = new Date(lead.travel_start);
    const end = new Date(lead.travel_end);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Number.isFinite(diff) && diff > 0 ? diff : null;
  }, [lead?.travel_start, lead?.travel_end]);

  const duplicatePackageQuote = useMemo(() => {
    if (!proposalForm.package_id || !lead?.quotations) return null;
    return lead.quotations.find(
      (q) =>
        q.package_id === proposalForm.package_id &&
        !['withdrawn', 'rejected', 'expired'].includes((q.status || '').toLowerCase())
    ) || null;
  }, [lead?.quotations, proposalForm.package_id]);

  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const subCardBg = isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  if (isLoading) {
    return <div className="py-16 text-center text-xs text-slate-400">Loading Query 360° Workspace...</div>;
  }

  if (isError || !lead) {
    return (
      <div className={`p-6 rounded-2xl border text-center space-y-3 ${cardBg}`}>
        <p className="text-sm font-semibold">Unable to load Query Workspace</p>
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => refetch()} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs">Retry</button>
          <Link to="/leads" className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">Back to Queries</Link>
        </div>
      </div>
    );
  }

  const destinationLabel = lead.destination_name || lead.destinations?.map((d) => d.name).join(', ') || 'Destination TBD';
  const isConfirmed = lead.status === 'converted' || (lead.bookings && lead.bookings.length > 0);
  const assignableUsers = user ? [user, ...users.filter((u) => u.id !== user.id)] : users;

  const handleOpenProposalModal = () => {
    setAllowDuplicatePackage(false);
    setProposalForm({
      package_id: '',
      issue_date: toLocalDateInputValue(0),
      valid_until: toLocalDateInputValue(7),
      service_type: lead.service_type || 'Full Package',
      description: `${destinationLabel} (${lead.adults}A/${lead.children}C)`,
      unit_rate: lead.budget || '25000',
      tax_amount: '0',
      discount: '0',
      terms: '50% advance on confirmation; balance 7 days prior to departure.',
    });
    setProposalOpen(true);
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (proposalInFlightRef.current || createQuoteMut.isPending) return;
    if (duplicatePackageQuote && !allowDuplicatePackage) {
      addToast(`Proposal ${duplicatePackageQuote.quotation_no} already uses this package. Check "Create anyway" or open the existing proposal.`, 'error');
      return;
    }
    const issueDate = proposalForm.issue_date || toLocalDateInputValue(0);
    if (proposalForm.valid_until && proposalForm.valid_until < issueDate) {
      addToast('Valid Until date must be on or after Issue Date.', 'error');
      return;
    }
    const travelStart = lead.travel_start ? lead.travel_start.slice(0, 10) : undefined;
    const rawTravelEnd = lead.travel_end ? lead.travel_end.slice(0, 10) : undefined;
    const travelEnd = rawTravelEnd && (!travelStart || rawTravelEnd >= travelStart) ? rawTravelEnd : undefined;
    const usingPackageTemplate = Boolean(proposalForm.package_id);
    proposalInFlightRef.current = true;
    try {
      await createQuoteMut.mutateAsync({
        lead_id: lead.id,
        customer_id: lead.customer_id || undefined,
        agent_id: normalizeLeadType(lead.lead_type) === 'B2B' ? lead.agent_id || undefined : undefined,
        package_id: proposalForm.package_id || undefined,
        allow_duplicate_package: allowDuplicatePackage || undefined,
        issue_date: issueDate,
        valid_until: proposalForm.valid_until,
        travel_start: travelStart,
        travel_end: travelEnd,
        terms: proposalForm.terms,
        items: usingPackageTemplate
          ? undefined
          : [
              {
                service_type: proposalForm.service_type || 'Package',
                description: proposalForm.description || `${destinationLabel} Itinerary`,
                qty: 1,
                unit_rate: Number(proposalForm.unit_rate || 0),
                discount: Number(proposalForm.discount || 0),
                tax_amount: Number(proposalForm.tax_amount || 0),
              },
            ],
      });
      setProposalOpen(false);
      addToast('Proposal / Quotation created for this query.', 'success');
      refetch();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create proposal', 'error');
    } finally {
      proposalInFlightRef.current = false;
    }
  };

  const handleCreateBookingFromQuote = async (quotationId: string) => {
    try {
      if (lead.status !== 'converted') {
        await convertMut.mutateAsync(lead.id);
      }
      await createBookingMut.mutateAsync({
        quotation_id: quotationId,
        booking_type: normalizeLeadType(lead.lead_type),
      });
      addToast('Booking created and Query marked Confirmed!', 'success');
      refetch();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Could not create booking', 'error');
    }
  };

  const handleSendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead.email) {
      addToast('Customer/Agent email is not set on this query.', 'error');
      return;
    }
    try {
      await sendMsgMut.mutateAsync({
        recipient: lead.email,
        channel: 'email',
        subject: mailSubject.trim() || undefined,
        body: mailBody,
        related_type: 'lead',
        related_id: lead.id,
      });
      setMailSubject('');
      setMailBody('');
      addToast('Email logged & queued for delivery.', 'success');
      refetch();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to send email', 'error');
    }
  };

  const handleSendWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendMsgMut.mutateAsync({
        recipient: lead.mobile,
        channel: 'whatsapp',
        template_id: waTemplateId || undefined,
        body: waTemplateId ? undefined : (waBody || undefined),
        variables: waTemplateId ? { name: lead.contact_name || 'Traveller' } : undefined,
        related_type: 'lead',
        related_id: lead.id,
      });
      setWaBody('');
      setWaTemplateId('');
      addToast('WhatsApp message dispatched & logged.', 'success');
      refetch();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to send WhatsApp message', 'error');
    }
  };

  const handleSendSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedVendorIds.length === 0) {
      addToast('Select at least one supplier.', 'error');
      return;
    }
    const defaultSubject = suppSubject || `Rate Enquiry: ${destinationLabel} (${lead.lead_no})`;
    const defaultBody =
      suppBody ||
      `Dear Partner,\nKindly share best net rates for:\nQuery ID: ${lead.lead_no}\nDestination: ${destinationLabel}\nDates: ${formatDate(lead.travel_start)} to ${formatDate(lead.travel_end)}\nPax: ${lead.adults} Adult(s), ${lead.children} Child(ren), ${lead.infants} Infant(s)\nRoom Requirement: ${formatRoomRequirement(lead.adults, lead.children, lead.rooms)}\nRequirements: ${lead.special_requirements || 'Standard package'}`;

    try {
      const res = await sendSuppMut.mutateAsync({
        id: lead.id,
        payload: {
          vendor_ids: selectedVendorIds,
          subject: defaultSubject,
          body: defaultBody,
        },
      });
      addToast(`Rate enquiry sent to ${res.data.sent_count} supplier(s).`, 'success');
      setSelectedVendorIds([]);
      refetch();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to send supplier enquiry', 'error');
    }
  };

  const tabs: Array<{ key: WorkspaceTab; label: string; count?: number; postSale?: boolean }> = [
    { key: 'proposals', label: 'Proposals', count: lead.quotations?.length || 0 },
    { key: 'mails', label: 'Mails', count: emailMessages.length },
    { key: 'whatsapp', label: 'WhatsApp', count: whatsappMessages.length },
    { key: 'followups', label: "Followup's", count: lead.followups?.length || 0 },
    { key: 'supplier', label: 'Supp. Comm.', count: supplierMessages.length },
    { key: 'billing', label: 'Billing', count: lead.bookings?.length || 0 },
    { key: 'history', label: 'History', count: lead.activities?.length || 0 },
    ...(isConfirmed
      ? ([
          { key: 'post_sales', label: 'Post Sales', postSale: true },
          { key: 'vouchers_docs', label: 'Vouchers & Docs', postSale: true },
          { key: 'invoices', label: 'Invoices', postSale: true },
        ] as const)
      : []),
  ];

  return (
    <div className="space-y-4">
      {/* Top Query Header + 10-Stage Status Pipeline */}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/leads"
                className={`p-1.5 rounded-lg border ${isDark ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
                title="Back to Queries"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <h1 className="text-xl font-extrabold font-display tracking-tight">Query ID: {lead.lead_no}</h1>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${normalizeLeadType(lead.lead_type) === 'B2B' ? 'bg-violet-100 text-violet-900 border border-violet-300 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30' : 'bg-sky-100 text-sky-900 border border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30'}`}>
                {normalizeLeadType(lead.lead_type) === 'B2B' ? 'B2B Agent' : 'B2C Client'}
              </span>
              <StatusBadge status={lead.status} />
              {lead.priority === 'urgent' || lead.priority === 'high' ? (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 capitalize">
                  {lead.priority} priority
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-400 mt-1 pl-9">
              Created: <span className="font-mono">{formatDate(lead.created_at, true)}</span>
              {lead.updated_at ? (
                <>
                  {' '}· Last Updated: <span className="font-mono">{formatDate(lead.updated_at, true)}</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('followups')}
              className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${subCardBg}`}
            >
              <Calendar className="h-3.5 w-3.5 text-blue-400" /> Add Follow-up
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mails')}
              className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${subCardBg}`}
            >
              <Mail className="h-3.5 w-3.5 text-amber-400" /> Compose Mail
            </button>
            <a
              href={`https://api.whatsapp.com/send?text=Hi&phone=${lead.mobile.replace(/[^0-9+]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${subCardBg}`}
            >
              <MessageSquare className="h-3.5 w-3.5 text-emerald-400" /> WhatsApp Web
            </a>
            {can('quotations', 'create') && (
              <button
                type="button"
                onClick={handleOpenProposalModal}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Create Proposal
              </button>
            )}
          </div>
        </div>

        {/* Status Pipeline Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/70">
          {PIPELINE_STAGES.map((stage) => {
            const active = lead.status === stage.value;
            return (
              <button
                key={stage.value}
                type="button"
                disabled={updateStatusMut.isPending || !can('leads', 'edit')}
                onClick={async () => {
                  if (active || updateStatusMut.isPending) return;
                  if (stage.requireNote || stage.value === 'no_response' || stage.value === 'postponed') {
                    setStatusNote('');
                    setStatusPrompt({ status: stage.value, label: stage.label, requireNote: Boolean(stage.requireNote) });
                    return;
                  }
                  try {
                    await updateStatusMut.mutateAsync({ id: lead.id, status: stage.value });
                    if (stage.value === 'follow_up') setActiveTab('followups');
                    if (stage.value === 'quoted') setActiveTab('proposals');
                    if (stage.value === 'converted' && isConfirmed) setActiveTab('post_sales');
                    addToast(`Status updated to ${stage.label}`, 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Status update failed', 'error');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-blue-500/40'
                    : 'bg-slate-100 border border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {stage.requireNote && <StickyNote className="h-3 w-3 inline mr-1 opacity-75" />}
                {stage.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Query Info + Customer + Company + Notes */}
        <div className="lg:col-span-4 space-y-4">
          <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Query Information</h2>
            <div className={`p-3.5 rounded-xl border border-dashed text-[13px] space-y-2 ${subCardBg}`}>
              <div><span className="text-slate-400">Destination:</span> <span className="font-semibold">{destinationLabel}</span></div>
              <div><span className="text-slate-400">From Date:</span> <span className="font-mono">{formatDate(lead.travel_start)}</span></div>
              <div><span className="text-slate-400">To Date:</span> <span className="font-mono">{formatDate(lead.travel_end)}</span></div>
              <div><span className="text-slate-400">Travel Month:</span> <span>{lead.travel_month || '—'}</span></div>
              <div><span className="text-slate-400">Lead Source:</span> <span>{lead.source?.name || '—'}</span></div>
              <div><span className="text-slate-400">Service:</span> <span>{lead.service_type || '—'}</span></div>
              <div><span className="text-slate-400">Budget:</span> <MoneyText value={lead.budget} /></div>
              <div>
                <span className="text-slate-400">Pax:</span>{' '}
                <span className="font-mono">Adult: {lead.adults} · Child: {lead.children} · Infant: {lead.infants}</span>
              </div>
              <div>
                <span className="text-slate-400">Room Requirement:</span>{' '}
                <span className="font-semibold text-blue-500">{formatRoomRequirement(lead.adults, lead.children, lead.rooms)}</span>
              </div>
              <div className="pt-1 flex items-center justify-between gap-2">
                <span className="text-slate-400">Assign To:</span>
                {can('leads', 'assign') && assignableUsers.length > 0 ? (
                  <select
                    value={lead.owner_user_id || ''}
                    onChange={async (e) => {
                      if (!e.target.value) return;
                      try {
                        await assignMut.mutateAsync({ id: lead.id, assigned_user_id: e.target.value, reason: 'Workspace reassign' });
                        addToast('Query reassigned.', 'success');
                        refetch();
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to reassign query', 'error');
                      }
                    }}
                    className={`px-2 py-1 rounded-lg border text-xs max-w-[180px] ${inputBg}`}
                  >
                    <option value="">Unassigned</option>
                    {assignableUsers.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                ) : (
                  <span className="font-semibold">{lead.owner?.name || 'Unassigned'}</span>
                )}
              </div>
              {lead.special_requirements && (
                <div className="pt-1.5 border-t border-slate-800/60">
                  <span className="text-slate-400 block">Remark / Requirements:</span>
                  <p className="mt-0.5 whitespace-pre-wrap">{lead.special_requirements}</p>
                </div>
              )}
            </div>

            <div className="pt-1 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> Related Customer
              </h3>
              <div className="text-xs space-y-1">
                <div className="font-semibold text-sm">
                  {lead.salutation ? `${lead.salutation} ` : ''}{lead.contact_name}
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 font-mono">
                  <Phone className="h-3.5 w-3.5" /> {lead.mobile}
                </div>
                {lead.email && (
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Mail className="h-3.5 w-3.5" /> {lead.email}
                  </div>
                )}
              </div>
            </div>

            {normalizeLeadType(lead.lead_type) === 'B2B' && lead.agent && (
              <div className="pt-2 border-t border-slate-800/70 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-violet-400" /> Related B2B Agency
                </h3>
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-sm">{lead.agent.trading_name}</div>
                  {lead.agent.legal_name && <div className="text-slate-400">{lead.agent.legal_name}</div>}
                  <div className="text-slate-400 font-mono">
                    Code: {lead.agent.agent_code || '—'} · GST: {lead.agent.gstin || 'Unregistered'}
                  </div>
                  {lead.agent.credit_limit && (
                    <div className="text-slate-400">
                      Credit: <MoneyText value={lead.agent.credit_limit} /> ({lead.agent.credit_days ?? 0} days)
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notes Card */}
          <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <StickyNote className="h-3.5 w-3.5 text-amber-400" /> Notes ({lead.notes?.length || 0})
              </h2>
              {can('leads', 'edit') && (
                <button
                  type="button"
                  onClick={() => setNoteOpen((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  + Add Note
                </button>
              )}
            </div>

            {noteOpen && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  try {
                    await addNoteMut.mutateAsync({ id: lead.id, body: noteText.trim() });
                    setNoteText('');
                    setNoteOpen(false);
                    addToast('Note added.', 'success');
                    refetch();
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add note', 'error');
                  }
                }}
                className="space-y-2"
              >
                <textarea
                  rows={3}
                  required
                  placeholder="Type internal note here..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setNoteOpen(false)} className="px-2.5 py-1 text-xs text-slate-400">Cancel</button>
                  <button type="submit" disabled={addNoteMut.isPending} className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-semibold">
                    Save Note
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(lead.notes || []).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No Notes</p>
              ) : (
                lead.notes.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-xs space-y-1">
                    <p className="whitespace-pre-wrap">{n.body}</p>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{n.author?.name || 'System'}</span>
                      <span className="font-mono">{formatDate(n.created_at, true)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Main Tabbed Workspace */}
        <div className={`lg:col-span-8 rounded-[14px] border overflow-hidden ${cardBg}`}>
          <div className={`flex flex-nowrap gap-1 px-4 pt-2 border-b overflow-x-auto no-scrollbar ${isDark ? 'border-slate-800' : 'border-[#EBECE6]'}`}>
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`px-3.5 py-2.5 text-xs font-display border-b-2 -mb-px whitespace-nowrap shrink-0 transition cursor-pointer ${
                  activeTab === t.key
                    ? 'border-[#D99A2B] text-[#17233F] font-bold dark:text-amber-400'
                    : 'border-transparent text-[#4B5670] hover:text-[#17233F] font-medium dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {t.postSale ? '★ ' : ''}
                {t.label}
                {typeof t.count === 'number' && (
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                    activeTab === t.key
                      ? isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-[#FBF1DD] text-[#B87F1B]'
                      : isDark ? 'bg-slate-800 text-slate-300' : 'bg-[#F3F5F3] text-[#4B5670]'
                  }`}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* TAB 1: PROPOSALS */}
            {activeTab === 'proposals' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">Proposals & Quotations</h3>
                    <p className="text-xs text-slate-400">
                      {normalizeLeadType(lead.lead_type) === 'B2B'
                        ? 'Build & send B2B quotations; Agent can accept on /agent/quotations or staff can record acceptance.'
                        : 'Create multi-option proposals, send to client, accept, and convert directly into a booking.'}
                    </p>
                  </div>
                  {can('quotations', 'create') && (
                    <button
                      type="button"
                      onClick={handleOpenProposalModal}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Create Proposal
                    </button>
                  )}
                </div>

                {(lead.quotations || []).length === 0 ? (
                  <div className={`p-8 rounded-2xl border border-dashed text-center space-y-3 ${subCardBg}`}>
                    <Layers className="h-8 w-8 text-blue-400 mx-auto" />
                    <div className="text-sm font-semibold">No Proposals Created Yet</div>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Create a proposal linked to a package template or custom line items with automatic GST calculation.
                    </p>
                    {can('quotations', 'create') && (
                      <button
                        type="button"
                        onClick={handleOpenProposalModal}
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        + Create First Proposal
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {lead.quotations.map((q) => (
                      <div key={q.id} className={`rounded-2xl border p-4 space-y-3 ${subCardBg}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-mono text-xs font-bold text-blue-400">
                              {q.quotation_no} · Rev {q.revision_no}
                            </div>
                            <div className="font-semibold text-sm mt-0.5">
                              {q.package?.name || `${destinationLabel} Custom Proposal`}
                            </div>
                          </div>
                          <StatusBadge status={q.status} />
                        </div>

                        <div className="text-xs text-slate-400 space-y-1.5">
                          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            <div>Valid Until: <span className="font-mono font-semibold">{formatDate(q.valid_until)}</span></div>
                            <div>Pax: <span className="font-mono font-semibold">{lead.adults}A / {lead.children}C / {lead.infants}I</span></div>
                          </div>
                          <div>Dates: <span className="font-mono">{formatDate(q.travel_start || lead.travel_start)} → {formatDate(q.travel_end || lead.travel_end)}</span></div>
                          {q.items && q.items.length > 0 && (
                            <div className="pt-1.5 border-t border-slate-500/20 space-y-1">
                              {q.items.slice(0, 3).map((it) => (
                                <div key={it.id} className="flex justify-between text-[11px]">
                                  <span className="truncate pr-2">{it.description}</span>
                                  <MoneyText value={it.total} />
                                </div>
                              ))}
                              {q.items.length > 3 && (
                                <div className="text-[10px] text-slate-400">+{q.items.length - 3} more itinerary line(s)</div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between">
                          <span className="text-xs text-slate-400">Grand Total</span>
                          <span className="text-base font-bold text-emerald-400"><MoneyText value={q.grand_total} /></span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <Link
                            to={`/quotations/${q.id}`}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-blue-600/25 dark:text-blue-300 dark:border dark:border-blue-500/30 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Layers className="h-3 w-3" /> Open Builder
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              generateQuotationPdf(
                                {
                                  quotation_no: q.quotation_no,
                                  revision_no: q.revision_no,
                                  title: q.package?.name || `${destinationLabel} Custom Proposal`,
                                  valid_until: q.valid_until,
                                  travel_start: q.travel_start || lead.travel_start,
                                  travel_end: q.travel_end || lead.travel_end,
                                  status: q.status,
                                  destinations_route: destinationLabel,
                                  pax_adults: lead.adults,
                                  pax_children: lead.children,
                                  pax_infants: lead.infants,
                                  grand_total: q.grand_total,
                                  isB2B: normalizeLeadType(lead.lead_type) === 'B2B',
                                  agent: lead.agent ? { trading_name: lead.agent.trading_name } : null,
                                  customer: lead.customer ? { name: lead.customer.name } : { name: lead.contact_name },
                                  lead: { contact_name: lead.contact_name, mobile: lead.mobile },
                                  items: (q.items || []).map((it) => ({
                                    description: it.description,
                                    total: it.total,
                                  })),
                                },
                                companyMeta
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-sky-500/40 text-sky-500 hover:bg-sky-500/10 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="h-3 w-3" /> PDF
                          </button>
                          {q.status === 'draft' && can('quotations', 'edit') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await submitApprovalMut.mutateAsync({ id: q.id });
                                  addToast('Submitted for approval.', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Submit approval failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-600/20 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                            >
                              Submit Approval
                            </button>
                          )}
                          {q.status === 'pending_approval' && can('quotations', 'approve') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await approveQuoteMut.mutateAsync({ id: q.id });
                                  addToast('Quotation approved.', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Approval failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 dark:bg-emerald-600/20 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {['draft', 'approved', 'revision_requested'].includes(q.status) && can('quotations', 'edit') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await sendQuoteMut.mutateAsync({ id: q.id, channel: lead.email ? 'email' : 'whatsapp' });
                                  addToast('Quotation sent!', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Send quotation failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-100 text-blue-900 dark:bg-blue-600/20 dark:text-blue-300 text-xs font-semibold cursor-pointer"
                            >
                              Send Quote
                            </button>
                          )}
                          {['sent', 'viewed', 'approved'].includes(q.status) && can('quotations', 'edit') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await acceptQuoteMut.mutateAsync({ id: q.id });
                                  addToast('Quotation marked accepted!', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Accept failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Make Confirm
                            </button>
                          )}
                          {q.status === 'accepted' && can('bookings', 'create') && !(lead.bookings || []).some((b) => b.quotation_id === q.id) && (
                            <button
                              type="button"
                              onClick={() => handleCreateBookingFromQuote(q.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Convert to Booking
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: MAILS */}
            {activeTab === 'mails' && (
              <div className="space-y-4">
                <form onSubmit={handleSendMail} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Compose Guest Mail</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Pick a 1-click travel template or craft a branded client email.</p>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded-lg border border-slate-500/30 text-slate-400">
                      To: {lead.email || 'No email on query'}
                    </span>
                  </div>

                  {/* 1-Click Guest Email Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1 mr-1">
                      <Sparkles className="h-3 w-3 text-sky-400" /> Quick Presets:
                    </span>
                    {GUEST_MAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          const latestQuote = lead.quotations?.[0];
                          const latestBooking = lead.bookings?.[0];
                          const latestVoucher = latestBooking?.vouchers?.[0];
                          const latestInvoice = latestBooking?.invoices?.[0];
                          const tpl = buildGuestMailTemplate(preset.key, {
                            guestName: lead.agent?.trading_name || lead.customer?.name || lead.contact_name,
                            companyName: companyMeta.name,
                            leadNo: lead.lead_no,
                            destination: destinationLabel,
                            travelStart: latestQuote?.travel_start || lead.travel_start,
                            travelEnd: latestQuote?.travel_end || lead.travel_end,
                            paxSummary: `${lead.adults} Adult(s), ${lead.children} Child(ren), ${lead.infants} Infant(s)`,
                            quotationNo: latestQuote?.quotation_no,
                            quotationTotal: latestQuote?.grand_total,
                            validUntil: latestQuote?.valid_until,
                            bookingNo: latestBooking?.booking_no,
                            voucherNo: latestVoucher?.voucher_no,
                            hotelName: latestVoucher?.reservation?.hotel?.name || latestBooking?.reservations?.[0]?.hotel?.name,
                            invoiceNo: latestInvoice?.invoice_no,
                            invoiceTotal: latestInvoice?.grand_total,
                            supportPhone: companyMeta.phone,
                          });
                          setMailPreset(preset.key);
                          setMailSubject(tpl.subject);
                          setMailBody(tpl.body);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                          mailPreset === preset.key
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'border-slate-500/30 hover:border-blue-500/50 text-slate-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <input
                    placeholder="Subject"
                    value={mailSubject}
                    onChange={(e) => setMailSubject(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                  <textarea
                    required
                    rows={6}
                    placeholder="Write email message..."
                    value={mailBody}
                    onChange={(e) => setMailBody(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs leading-relaxed ${inputBg}`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMailPreview((prev) => !prev)}
                      className="px-3 py-1.5 rounded-xl border border-slate-500/40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-sky-400" />
                      {showMailPreview ? 'Hide Guest Preview' : 'Preview Guest Inbox'}
                    </button>
                    <button type="submit" disabled={!lead.email || sendMsgMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer">
                      <Send className="h-3.5 w-3.5" /> Send Email
                    </button>
                  </div>
                </form>

                {showMailPreview && (
                  <BrandedEmailPreviewCard
                    companyName={companyMeta.name}
                    toEmail={lead.email}
                    subject={mailSubject}
                    body={mailBody}
                    highlightPill={mailPreset ? GUEST_MAIL_PRESETS.find((x) => x.key === mailPreset)?.tag : 'Guest Desk'}
                  />
                )}

                <div className="space-y-2">
                  {emailMessages.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No emails logged for this query yet.</p>
                  ) : (
                    emailMessages.map((m) => (
                      <div key={m.id} className={`p-3 rounded-xl border text-xs space-y-1 ${subCardBg}`}>
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-semibold">{m.recipient}</span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={m.status} />
                            <span className="text-[10px] font-mono text-slate-400">{formatDate(m.created_at, true)}</span>
                          </div>
                        </div>
                        <p className={`whitespace-pre-wrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{m.body}</p>
                        {m.error && (
                          <p className={`text-[11px] ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Error: {m.error}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: WHATSAPP */}
            {activeTab === 'whatsapp' && (
              <div className="space-y-4">
                <form onSubmit={handleSendWhatsApp} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Send WhatsApp</h3>
                    <span className="text-xs font-mono text-slate-400">To: {lead.mobile}</span>
                  </div>
                  <select
                    value={waTemplateId}
                    onChange={(e) => {
                      setWaTemplateId(e.target.value);
                      const tpl = templates.find((t) => t.id === e.target.value);
                      if (tpl && !waBody) setWaBody(tpl.body);
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  >
                    <option value="">Optional: Pick WhatsApp Template</option>
                    {templates.filter((t) => t.channel === 'whatsapp' && t.status === 'active').map((t) => (
                      <option key={t.id} value={t.id}>{t.template_name}</option>
                    ))}
                  </select>
                  <textarea
                    required={!waTemplateId}
                    rows={3}
                    placeholder="Type WhatsApp message..."
                    value={waBody}
                    onChange={(e) => setWaBody(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                  <div className="flex justify-end">
                    <button type="submit" disabled={!lead.mobile || sendMsgMut.isPending} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer">
                      <MessageSquare className="h-3.5 w-3.5" /> {sendMsgMut.isPending ? 'Sending...' : 'Send WhatsApp'}
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {whatsappMessages.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No WhatsApp messages logged yet.</p>
                  ) : (
                    whatsappMessages.map((m) => (
                      <div key={m.id} className={`p-3 rounded-xl border text-xs space-y-1 ${subCardBg}`}>
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-semibold">{m.recipient}</span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={m.status} />
                            <span className="text-[10px] font-mono text-slate-400">{formatDate(m.created_at, true)}</span>
                          </div>
                        </div>
                        <p className={`whitespace-pre-wrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{m.body}</p>
                        {m.error && (
                          <p className={`text-[11px] ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Error: {m.error}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: FOLLOW-UPS */}
            {activeTab === 'followups' && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await addFupMut.mutateAsync({ id: lead.id, payload: { due_at: fupDue, channel: fupChannel, notes: fupNotes } });
                      setFupDue('');
                      setFupNotes('');
                      addToast('Follow-up scheduled.', 'success');
                      refetch();
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Failed to schedule follow-up', 'error');
                    }
                  }}
                  className={`p-4 rounded-xl border flex flex-wrap gap-2 items-end ${subCardBg}`}
                >
                  <FormField label="Due Date & Time" required>
                    <input required type="datetime-local" value={fupDue} onChange={(e) => setFupDue(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                  <FormField label="Channel">
                    <select value={fupChannel} onChange={(e) => setFupChannel(e.target.value as 'phone' | 'whatsapp' | 'email' | 'meeting')} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                      <option value="phone">Call</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                      <option value="meeting">Meeting</option>
                    </select>
                  </FormField>
                  <FormField label="Task / Notes" className="flex-1 min-w-[200px]">
                    <input placeholder="e.g. Confirm hotel preference" value={fupNotes} onChange={(e) => setFupNotes(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">+ Add Task</button>
                </form>

                <div className="space-y-2">
                  {(lead.followups || []).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No Follow-ups scheduled.</p>
                  ) : (
                    lead.followups.map((f) => {
                      const overdue = !f.completed_at && new Date(f.due_at) < new Date();
                      return (
                        <div key={f.id} className={`p-3 rounded-xl border flex items-center justify-between text-xs ${subCardBg}`}>
                          <div>
                            <div className="font-semibold capitalize flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-blue-400" />
                              {f.channel} · {formatDate(f.due_at, true)}
                              {f.owner?.name && <span className="text-slate-400 font-normal">({f.owner.name})</span>}
                            </div>
                            {f.notes && <div className="text-slate-400 mt-0.5">{f.notes}</div>}
                          </div>
                          {f.completed_at ? (
                            <StatusBadge status="completed" />
                          ) : (
                            <div className="flex items-center gap-2">
                              {overdue && <StatusBadge status="overdue" />}
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await completeFupMut.mutateAsync({ followupId: f.id, outcome: 'Completed from Query Workspace' });
                                    addToast('Follow-up completed.', 'success');
                                    refetch();
                                  } catch (err: unknown) {
                                    addToast(err instanceof Error ? err.message : 'Failed to complete follow-up', 'error');
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-400 text-[11px] font-semibold cursor-pointer"
                              >
                                Complete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: SUPPLIER COMMUNICATION */}
            {activeTab === 'supplier' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <form onSubmit={handleSendSupplier} className={`md:col-span-7 p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Supplier Rate Enquiry</h3>
                  <input
                    placeholder={`Rate Enquiry: ${destinationLabel} (${lead.lead_no})`}
                    value={suppSubject}
                    onChange={(e) => setSuppSubject(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                  <textarea
                    rows={6}
                    placeholder={`Dear Partner,\nKindly share best net rates for:\nQuery ID: ${lead.lead_no}\nDestination: ${destinationLabel}\nDates: ${formatDate(lead.travel_start)} to ${formatDate(lead.travel_end)}\nPax: ${lead.adults}A / ${lead.children}C / ${lead.infants}I`}
                    value={suppBody}
                    onChange={(e) => setSuppBody(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-slate-400">{selectedVendorIds.length} supplier(s) selected</span>
                    <button type="submit" disabled={sendSuppMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                      Send to Selected Suppliers
                    </button>
                  </div>
                </form>

                <div className={`md:col-span-5 p-4 rounded-xl border space-y-2 max-h-80 overflow-y-auto ${subCardBg}`}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Suppliers</h3>
                  {vendors.length === 0 ? (
                    <p className="text-xs text-slate-400">No vendors found.</p>
                  ) : (
                    vendors.map((v) => {
                      const checked = selectedVendorIds.includes(v.id);
                      return (
                        <label key={v.id} className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-800/40 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setSelectedVendorIds((prev) =>
                                e.target.checked ? [...prev, v.id] : prev.filter((x) => x !== v.id)
                              );
                            }}
                            className="mt-0.5"
                          />
                          <div>
                            <div className="font-semibold">{v.name}</div>
                            <div className="text-[11px] text-slate-400 capitalize">{v.category} · {v.email || v.mobile}</div>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>

                {supplierMessages.length > 0 && (
                  <div className="md:col-span-12 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Sent Supplier Enquiries</h4>
                    {supplierMessages.map((m) => (
                      <div key={m.id} className={`p-3 rounded-xl border text-xs ${subCardBg}`}>
                        <div className="flex justify-between font-mono">
                          <span>{m.recipient}</span>
                          <span>{formatDate(m.created_at, true)}</span>
                        </div>
                        <p className="text-slate-400 mt-1 whitespace-pre-wrap">{m.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: BILLING */}
            {activeTab === 'billing' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 dark:bg-indigo-600/20 dark:border-indigo-500/30">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">Total Amount</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.totalSelling} /></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 dark:bg-teal-600/20 dark:border-teal-500/30">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">Received</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.totalReceived} /></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-600/20 dark:border-rose-500/30">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">Pending</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.totalPending} /></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-600/20 dark:border-emerald-500/30">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">Gross Profit</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.grossProfit} /></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-600/20 dark:border-amber-500/30">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">Supplier Cost</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.totalSupplier} /></div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-300 dark:bg-slate-700/30 dark:border-slate-600/40">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300">Tour Expenses</div>
                    <div className="text-lg font-extrabold font-display tabular-nums mt-1"><MoneyText value={billingStats.totalExpenses} /></div>
                  </div>
                </div>

                {(lead.bookings || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">Confirm a proposal to track bookings, receipts, and supplier settlements here.</p>
                ) : (
                  <div className="space-y-3">
                    {lead.bookings.map((b) => (
                      <div key={b.id} className={`p-4 rounded-xl border space-y-3 text-xs ${subCardBg}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-mono font-bold text-blue-600 dark:text-blue-400">{b.booking_no} ({b.booking_type})</div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={b.financial_status} />
                            <StatusBadge status={b.operations_status} />
                            {can('invoices', 'create') && (normalizeLeadType(b.booking_type) === 'B2B' ? lead.agent_id : lead.customer_id) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReceiptBookingId(receiptBookingId === b.id ? null : b.id);
                                  setReceiptAmount(b.balance && Number(b.balance) > 0 ? String(b.balance) : String(b.total));
                                }}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                + Record Receipt
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-slate-400">
                          <span>Total: <MoneyText value={b.total} /></span>
                          <span>Received: <MoneyText value={b.advance_received} /></span>
                          <span>Balance: <MoneyText value={b.balance} /></span>
                        </div>
                        {receiptBookingId === b.id && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const partyType = normalizeLeadType(b.booking_type) === 'B2B' ? 'agent' : 'customer';
                              const partyId = normalizeLeadType(b.booking_type) === 'B2B' ? lead.agent_id : lead.customer_id;
                              if (!partyId) {
                                addToast('Missing Customer/Agent profile for receipt.', 'error');
                                return;
                              }
                              try {
                                await createReceiptMut.mutateAsync({
                                  receipt_date: toLocalDateInputValue(0),
                                  party_type: partyType,
                                  party_id: partyId,
                                  booking_id: b.id,
                                  amount: receiptAmount,
                                  mode: receiptMode,
                                  is_advance: true,
                                });
                                setReceiptBookingId(null);
                                addToast('Receipt recorded.', 'success');
                                refetch();
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Failed to record receipt', 'error');
                              }
                            }}
                            className="p-3 rounded-xl border border-slate-700/40 flex flex-wrap gap-2 items-end"
                          >
                            <FormField label="Amount (INR)" required>
                              <input required type="number" step="0.01" min="1" value={receiptAmount} onChange={(e) => setReceiptAmount(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </FormField>
                            <FormField label="Mode">
                              <select value={receiptMode} onChange={(e) => setReceiptMode(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                                <option value="bank_transfer">Bank Transfer / NEFT</option>
                                <option value="upi">UPI</option>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="cheque">Cheque</option>
                              </select>
                            </FormField>
                            <button type="submit" disabled={createReceiptMut.isPending} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
                              Save Receipt
                            </button>
                          </form>
                        )}
                        {(b.receipts || []).length > 0 && (
                          <div className="pt-2 border-t border-slate-800/70 space-y-1">
                            <div className="font-semibold text-[11px]">Receipts</div>
                            {b.receipts!.map((r) => (
                              <div key={r.id} className="flex justify-between font-mono text-[11px]">
                                <span>{r.receipt_no} · {r.mode.toUpperCase()} · {formatDate(r.receipt_date)}</span>
                                <MoneyText value={r.amount} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 7: HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-2">
                {(lead.activities || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No history recorded yet.</p>
                ) : (
                  lead.activities.map((a) => (
                    <div key={a.id} className={`p-3 rounded-xl border text-xs flex flex-wrap justify-between gap-2 ${subCardBg}`}>
                      <div>
                        <span className="font-semibold">{a.description}</span>
                        {a.actor?.name && <span className="text-slate-400 ml-2">by {a.actor.name}</span>}
                      </div>
                      <span className="font-mono text-[11px] text-slate-400">{formatDate(a.occurred_at, true)}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 8: POST SALES (Confirmed only) */}
            {activeTab === 'post_sales' && (
              <div className="space-y-3">
                {(lead.bookings || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No bookings yet — accept a proposal in the Proposals tab and click Convert to Booking.</p>
                ) : (
                  lead.bookings.map((b) => (
                    <div key={b.id} className={`p-4 rounded-xl border space-y-3 text-xs ${subCardBg}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-mono font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
                          <Truck className="h-4 w-4" /> {b.booking_no}
                          <StatusBadge status={b.operations_status} />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {b.operations_status === 'pending' && can('bookings', 'approve') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await approveCreditMut.mutateAsync(b.id);
                                  addToast('Credit approved for booking.', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Credit approval failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Approve Credit
                            </button>
                          )}
                          {b.operations_status === 'pending' && can('bookings', 'edit') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await confirmBookingMut.mutateAsync(b.id);
                                  addToast('Booking confirmed for operations.', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Could not confirm booking', 'error');
                                }
                              }}
                              className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Confirm Booking
                            </button>
                          )}
                          {can('bookings', 'edit') && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setResBookingId(resBookingId === b.id ? null : b.id);
                                  setResCheckIn(lead.travel_start ? lead.travel_start.slice(0, 10) : toLocalDateInputValue(0));
                                  setResCheckOut(lead.travel_end ? lead.travel_end.slice(0, 10) : toLocalDateInputValue(1));
                                }}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                + Reservation
                              </button>
                              <button
                                type="button"
                                onClick={() => setExpBookingId(expBookingId === b.id ? null : b.id)}
                                className="px-2.5 py-1 rounded-lg border border-slate-500/40 text-[11px] font-semibold cursor-pointer"
                              >
                                + Expense
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {resBookingId === b.id && (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                              await createResMut.mutateAsync({
                                bookingId: b.id,
                                payload: {
                                  supplier_id: resSupplierId || undefined,
                                  room_type: resRoomType,
                                  check_in: resCheckIn,
                                  check_out: resCheckOut,
                                  rate: resRate ? Number(resRate) : 0,
                                },
                              });
                              setResBookingId(null);
                              addToast('Supplier reservation added.', 'success');
                              refetch();
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Failed to add reservation', 'error');
                            }
                          }}
                          className="p-3 rounded-xl border border-slate-700/40 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end"
                        >
                          <FormField label="Supplier">
                            <select value={resSupplierId} onChange={(e) => setResSupplierId(e.target.value)} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                              <option value="">Select Vendor</option>
                              {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                            </select>
                          </FormField>
                          <FormField label="Service / Room">
                            <input required value={resRoomType} onChange={(e) => setResRoomType(e.target.value)} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </FormField>
                          <FormField label="Check-In" required>
                            <input required type="date" value={resCheckIn} onChange={(e) => setResCheckIn(e.target.value)} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </FormField>
                          <FormField label="Check-Out" required>
                            <input required type="date" value={resCheckOut} onChange={(e) => setResCheckOut(e.target.value)} className={`w-full px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </FormField>
                          <div className="flex gap-1.5">
                            <input type="number" min="0" placeholder="Cost" value={resRate} onChange={(e) => setResRate(e.target.value)} className={`w-20 px-2 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save</button>
                          </div>
                        </form>
                      )}

                      {expBookingId === b.id && (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                              await createExpMut.mutateAsync({
                                bookingId: b.id,
                                payload: { expense_type: expType, amount: Number(expAmount) },
                              });
                              setExpBookingId(null);
                              setExpAmount('');
                              addToast('Tour expense recorded.', 'success');
                              refetch();
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Failed to record expense', 'error');
                            }
                          }}
                          className="p-3 rounded-xl border border-slate-700/40 flex flex-wrap gap-2 items-end"
                        >
                          <FormField label="Expense Type" required className="flex-1">
                            <input required value={expType} onChange={(e) => setExpType(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </FormField>
                          <FormField label="Amount (INR)" required>
                            <input required type="number" step="0.01" min="1" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className={`w-28 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                          </FormField>
                          <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">Add Expense</button>
                        </form>
                      )}

                      <div className="space-y-1.5">
                        <div className="font-semibold text-[11px] text-slate-400">Supplier Reservations ({b.reservations?.length || 0})</div>
                        {(b.reservations || []).map((r) => (
                          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg border border-slate-700/40">
                            <span>{r.room_type || 'Reservation'} · {r.vendor?.name || r.hotel?.name || 'Supplier'} {r.confirmation_no ? `(#${r.confirmation_no})` : ''}</span>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={r.status} />
                              {r.status !== 'confirmed' && can('bookings', 'edit') && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const conf = window.prompt('Enter supplier confirmation number:', `CNF-${Math.floor(1000 + Math.random() * 9000)}`);
                                    if (!conf) return;
                                    try {
                                      await confirmResMut.mutateAsync({ id: r.id, confirmation_no: conf });
                                      addToast('Reservation confirmed.', 'success');
                                      refetch();
                                    } catch (err: unknown) {
                                      addToast(err instanceof Error ? err.message : 'Reservation confirmation failed', 'error');
                                    }
                                  }}
                                  className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {(b.expenses || []).length > 0 && (
                        <div className="space-y-1">
                          <div className="font-semibold text-[11px] text-slate-400">Tour Expenses ({b.expenses!.length})</div>
                          {b.expenses!.map((ex) => (
                            <div key={ex.id} className="flex justify-between text-[11px]">
                              <span>{ex.expense_type}</span>
                              <MoneyText value={ex.amount} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 9: VOUCHERS & DOCS (Confirmed only) */}
            {activeTab === 'vouchers_docs' && (
              <div className="space-y-3">
                {(lead.bookings || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No bookings yet — convert an accepted proposal first.</p>
                ) : (
                  lead.bookings.map((b) => {
                    const vType = voucherTypeByBooking[b.id] || 'package';
                    return (
                      <div key={b.id} className={`p-4 rounded-xl border space-y-3 text-xs ${subCardBg}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{b.booking_no}</span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {can('bookings', 'edit') && (
                              <button
                                type="button"
                                onClick={() => setTravBookingId(travBookingId === b.id ? null : b.id)}
                                className="px-2.5 py-1 rounded-lg border border-slate-500/40 text-[11px] font-semibold cursor-pointer"
                              >
                                + Add Traveller
                              </button>
                            )}
                            <select
                              value={vType}
                              onChange={(e) =>
                                setVoucherTypeByBooking((prev) => ({
                                  ...prev,
                                  [b.id]: e.target.value as 'hotel' | 'transport' | 'activity' | 'package',
                                }))
                              }
                              className={`px-2 py-1 rounded-lg border text-[11px] ${inputBg}`}
                            >
                              <option value="package">Package</option>
                              <option value="hotel">Hotel</option>
                              <option value="transport">Transport</option>
                              <option value="activity">Activity</option>
                            </select>
                            {can('vouchers', 'create') && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await generateVoucherMut.mutateAsync({ bookingId: b.id, voucher_type: vType });
                                    addToast('Voucher generated.', 'success');
                                    refetch();
                                  } catch (err: unknown) {
                                    addToast(err instanceof Error ? err.message : 'Voucher generation failed', 'error');
                                  }
                                }}
                                className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                + Generate Voucher
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await generateDocsMut.mutateAsync(b.id);
                                  addToast('Documents generated.', 'success');
                                  refetch();
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Failed to generate documents', 'error');
                                }
                              }}
                              className="px-3 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Generate Docs
                            </button>
                          </div>
                        </div>

                        {travBookingId === b.id && (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              try {
                                await addTravellerMut.mutateAsync({
                                  bookingId: b.id,
                                  payload: {
                                    full_name: travName,
                                    nationality: travNationality,
                                    document_ref_masked: travDocRef || undefined,
                                  },
                                });
                                setTravName('');
                                setTravDocRef('');
                                setTravBookingId(null);
                                addToast('Traveller added.', 'success');
                                refetch();
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Failed to add traveller', 'error');
                              }
                            }}
                            className="p-3 rounded-xl border border-slate-700/40 flex flex-wrap gap-2 items-end"
                          >
                            <FormField label="Full Name" required className="flex-1">
                              <input required value={travName} onChange={(e) => setTravName(e.target.value)} placeholder="e.g. Mr. Rahul Sharma" className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                            </FormField>
                            <FormField label="Nationality">
                              <input value={travNationality} onChange={(e) => setTravNationality(e.target.value)} className={`w-28 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                            </FormField>
                            <FormField label="ID / Passport Ref">
                              <input value={travDocRef} onChange={(e) => setTravDocRef(e.target.value)} placeholder="XXXX-1234" className={`w-32 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </FormField>
                            <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save</button>
                          </form>
                        )}

                        <div>
                          <div className="font-semibold text-[11px] text-slate-400 mb-1">Travellers / Guests ({b.travellers?.length || 0})</div>
                          {(b.travellers || []).length === 0 ? (
                            <p className="text-slate-400">No travellers added yet.</p>
                          ) : (
                            b.travellers!.map((t) => (
                              <div key={t.id} className="flex justify-between py-1 border-b border-slate-800/40">
                                <span>{t.full_name} ({t.nationality})</span>
                                <span className="font-mono text-slate-400">{t.document_ref_masked || 'No Doc'}</span>
                              </div>
                            ))
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-[11px] text-slate-400 mb-2">Vouchers ({b.vouchers?.length || 0})</div>
                          {(b.vouchers || []).length === 0 ? (
                            <p className="text-slate-400">No vouchers generated yet.</p>
                          ) : (
                            <div className="space-y-2">
                              {b.vouchers!.map((v) => {
                                const voucherPayload: GuestVoucherPreviewData = {
                                  id: v.id,
                                  voucher_no: v.voucher_no,
                                  voucher_type: v.voucher_type,
                                  issued_at: v.issued_at,
                                  status: v.status,
                                  booking_id: b.id,
                                  booking: {
                                    booking_no: b.booking_no,
                                    booking_type: b.booking_type,
                                    travel_start: lead.travel_start,
                                    travel_end: lead.travel_end,
                                    customer: lead.customer
                                      ? { name: lead.customer.name, mobile: lead.customer.mobile }
                                      : { name: lead.contact_name, mobile: lead.mobile },
                                    agent: lead.agent ? { trading_name: lead.agent.trading_name } : null,
                                    travellers: b.travellers,
                                    services: b.services,
                                  },
                                  reservation: v.reservation || null,
                                };
                                return (
                                  <div
                                    key={v.id}
                                    className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-700/40"
                                  >
                                    <div className="space-y-0.5 min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono font-bold text-xs">{v.voucher_no}</span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-sky-500/15 text-sky-400">
                                          {v.voucher_type}
                                        </span>
                                        <StatusBadge status={v.status} />
                                      </div>
                                      <div className="text-[11px] text-slate-400 truncate">
                                        {v.reservation?.hotel?.name || v.reservation?.supplier?.name || destinationLabel}
                                        {v.reservation?.confirmation_no ? ` · Conf# ${v.reservation.confirmation_no}` : ''}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setPreviewVoucher(voucherPayload)}
                                        className="px-2.5 py-1 rounded-lg border border-slate-500/40 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Printer className="h-3 w-3" /> Preview
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => generateServiceVoucherPdf(voucherPayload, companyMeta)}
                                        className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Download className="h-3 w-3" /> PDF
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 10: INVOICES (Confirmed only) */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {(lead.bookings || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No bookings yet — convert an accepted proposal first.</p>
                ) : (
                  lead.bookings.map((b) => (
                    <div key={b.id} className={`p-4 rounded-xl border space-y-3 text-xs ${subCardBg}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{b.booking_no}</span>
                        {can('bookings', 'edit') && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await generateInvoiceMut.mutateAsync(b.id);
                                addToast('Draft invoice generated for booking.', 'success');
                                refetch();
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Invoice generation failed', 'error');
                              }
                            }}
                            className="px-3 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Receipt className="h-3.5 w-3.5" /> Generate Invoice
                          </button>
                        )}
                      </div>
                      {(b.invoices || []).length === 0 ? (
                        <p className="text-slate-400">No invoices generated yet.</p>
                      ) : (
                        b.invoices!.map((inv) => {
                          const invoicePayload: SalesInvoiceRecord = {
                            id: inv.id,
                            booking_id: b.id,
                            customer_id: lead.customer_id || null,
                            agent_id: lead.agent_id || null,
                            invoice_no: inv.invoice_no,
                            invoice_type: (inv.invoice_type as 'B2C' | 'B2B') || normalizeLeadType(b.booking_type),
                            invoice_date: inv.invoice_date,
                            due_date: inv.due_date || null,
                            place_of_supply: inv.place_of_supply || company?.state_code || '27',
                            taxable_total: String(inv.taxable_total ?? inv.grand_total),
                            tax_total: String(inv.tax_total ?? '0.00'),
                            grand_total: String(inv.grand_total),
                            status: (inv.status as 'draft' | 'posted' | 'cancelled'),
                            journal_entry_id: null,
                            posted_at: null,
                            booking: { id: b.id, booking_no: b.booking_no },
                            customer: lead.customer
                              ? { id: lead.customer.id, name: lead.customer.name }
                              : { id: lead.customer_id || '', name: lead.contact_name },
                            agent: lead.agent
                              ? { id: lead.agent.id, trading_name: lead.agent.trading_name }
                              : null,
                            items: (inv.items || []).map((it) => ({
                              ...it,
                              rate: it.rate ?? it.taxable_value,
                              tax_code_id: '',
                              cess: '0.00',
                            })),
                          };
                          return (
                            <div key={inv.id} className="flex flex-wrap justify-between items-center gap-2 p-3 rounded-xl border border-slate-700/40">
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-bold text-xs">{inv.invoice_no || 'Draft Invoice'}</span>
                                  {inv.invoice_type && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-400">
                                      {inv.invoice_type}
                                    </span>
                                  )}
                                  <StatusBadge status={inv.status} />
                                </div>
                                <div className="text-[11px] text-slate-400 flex flex-wrap gap-3">
                                  <span>Date: {formatDate(inv.invoice_date)}</span>
                                  {inv.due_date && <span>Due: {formatDate(inv.due_date)}</span>}
                                  {inv.tax_total !== undefined && <span>GST: <MoneyText value={inv.tax_total} /></span>}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <div className="font-bold text-sm mr-1">
                                  <MoneyText value={inv.grand_total} />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setPreviewInvoice(invoicePayload)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-500/40 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Printer className="h-3 w-3" /> Preview
                                </button>
                                <button
                                  type="button"
                                  onClick={() => generateInvoicePdf(invoicePayload, companyMeta)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Download className="h-3 w-3" /> PDF
                                </button>
                                {inv.status === 'draft' && can('invoices', 'post') && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await postInvoiceMut.mutateAsync(inv.id);
                                        addToast('Invoice posted to ledger.', 'success');
                                        refetch();
                                      } catch (err: unknown) {
                                        addToast(err instanceof Error ? err.message : 'Failed to post invoice', 'error');
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                                  >
                                    Post Invoice
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {previewVoucher && (
        <GuestVoucherPreviewModal
          voucher={previewVoucher}
          company={company}
          onClose={() => setPreviewVoucher(null)}
        />
      )}
      {previewInvoice && (
        <GuestInvoicePreviewModal
          invoice={previewInvoice}
          company={company}
          onClose={() => setPreviewInvoice(null)}
        />
      )}

      {/* Status Note Modal */}
      {statusPrompt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold">Enter Note — {statusPrompt.label}</h3>
              <button type="button" onClick={() => setStatusPrompt(null)}><X className="h-4 w-4" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateStatusMut.mutateAsync({
                    id: lead.id,
                    status: statusPrompt.status,
                    note: statusNote.trim() || undefined,
                  });
                  setStatusPrompt(null);
                  addToast(`Status updated to ${statusPrompt.label}`, 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Status update failed', 'error');
                }
              }}
              className="mt-4 space-y-3"
            >
              <textarea
                required={statusPrompt.requireNote}
                minLength={3}
                rows={3}
                placeholder={`Reason / note for marking ${statusPrompt.label}...`}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setStatusPrompt(null)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Update Status</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Proposal Modal */}
      {proposalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold font-display">Create Proposal for {lead.lead_no}</h3>
                <p className="text-[11px] text-slate-400">
                  Suggested packages are ranked automatically by {destinationLabel}
                  {leadDurationDays ? ` · ${leadDurationDays}D` : ''}.
                </p>
              </div>
              <button type="button" onClick={() => setProposalOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreateProposal} className="mt-4 space-y-3">
              <FormField label="Suggested Packages (Destination & Duration Match — optional)">
                <div className="space-y-2">
                  {proposalForm.package_id && (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-blue-600/10 border border-blue-500/30 text-xs">
                      <span className="truncate font-semibold text-blue-600 dark:text-blue-400">
                        Selected: {(() => {
                          const p = packages.find((x) => x.id === proposalForm.package_id);
                          return p ? `${p.package_code} — ${p.name} (${p.duration_nights}N/${p.duration_days}D)` : 'Selected package';
                        })()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setProposalForm((prev) => ({ ...prev, package_id: '' }))}
                        className="text-[11px] text-slate-500 hover:text-rose-500 font-semibold cursor-pointer ml-2 shrink-0"
                      >
                        Clear (Custom)
                      </button>
                    </div>
                  )}
                  <PackageSuggestionsPanel
                    selectedPackageId={proposalForm.package_id}
                    destinationHint={destinationLabel !== 'Destination TBD' ? destinationLabel : null}
                    durationDaysHint={leadDurationDays}
                    theme={theme}
                    actionLabel="Use Package"
                    onSelect={(pkg) => {
                      const nextId = proposalForm.package_id === pkg.id ? '' : pkg.id;
                      setAllowDuplicatePackage(false);
                      setProposalForm((prev) => ({
                        ...prev,
                        package_id: nextId,
                        description: nextId ? `${pkg.name} (${pkg.duration_nights}N/${pkg.duration_days}D)` : `${destinationLabel} (${lead.adults}A/${lead.children}C)`,
                        unit_rate: nextId && Number(pkg.selling_price || 0) > 0 ? String(pkg.selling_price) : (lead.budget || '25000'),
                      }));
                    }}
                  />
                </div>
              </FormField>

              {duplicatePackageQuote && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-700 dark:text-amber-300 space-y-2">
                  <div className="font-semibold">
                    Proposal <span className="font-mono">{duplicatePackageQuote.quotation_no}</span> already uses this package on this lead. Use Revise on that proposal instead of creating a duplicate.
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-[11px]">
                    <input
                      type="checkbox"
                      checked={allowDuplicatePackage}
                      onChange={(e) => setAllowDuplicatePackage(e.target.checked)}
                    />
                    <span>Create another proposal for this same package anyway</span>
                  </label>
                </div>
              )}

              {proposalForm.package_id ? (
                <div className="px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
                  Selected package&apos;s day-by-day itinerary, hotels, inclusions, and priced service lines will be cloned automatically into this draft proposal.
                </div>
              ) : (
                <>
                  <FormField label="Service Type" required>
                    <input required value={proposalForm.service_type} onChange={(e) => setProposalForm({ ...proposalForm, service_type: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                  <FormField label="Proposal Line Description" required>
                    <input required value={proposalForm.description} onChange={(e) => setProposalForm({ ...proposalForm, description: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                  <div className="grid grid-cols-3 gap-2">
                    <FormField label="Amount (INR)" required>
                      <input required type="number" step="0.01" min="1" value={proposalForm.unit_rate} onChange={(e) => setProposalForm({ ...proposalForm, unit_rate: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    <FormField label="Discount">
                      <input type="number" step="0.01" min="0" value={proposalForm.discount} onChange={(e) => setProposalForm({ ...proposalForm, discount: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    <FormField label="GST / Tax">
                      <input type="number" step="0.01" min="0" value={proposalForm.tax_amount} onChange={(e) => setProposalForm({ ...proposalForm, tax_amount: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Issue Date" required>
                  <input
                    required
                    type="date"
                    value={proposalForm.issue_date}
                    onChange={(e) => {
                      const nextIssue = e.target.value;
                      setProposalForm((prev) => ({
                        ...prev,
                        issue_date: nextIssue,
                        valid_until: prev.valid_until && nextIssue && prev.valid_until < nextIssue ? nextIssue : prev.valid_until,
                      }));
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                </FormField>
                <FormField label="Valid Until" required>
                  <input
                    required
                    type="date"
                    min={proposalForm.issue_date || undefined}
                    value={proposalForm.valid_until}
                    onChange={(e) => setProposalForm({ ...proposalForm, valid_until: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                </FormField>
              </div>
              <FormField label="Terms & Conditions">
                <textarea rows={2} value={proposalForm.terms} onChange={(e) => setProposalForm({ ...proposalForm, terms: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setProposalOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" disabled={createQuoteMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                  {createQuoteMut.isPending ? 'Creating...' : 'Save Proposal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
