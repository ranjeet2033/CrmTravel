import React, { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Send,
  RotateCcw,
  Clock,
  Eye,
  Edit3,
  Activity,
  X,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import {
  ConsentRecord,
  MessageRecord,
  MessageTemplateRecord,
  useConsentsQuery,
  useCreateTemplateMutation,
  useIntegrationHealthQuery,
  useMessagesQuery,
  useMessageTemplatesQuery,
  useRetryMessageMutation,
  useSaveConsentMutation,
  useSendMessageMutation,
  useUpdateTemplateMutation,
} from '../../api/useStep14Api';
import { useAgentsQuery, useCustomersQuery } from '../../api/useStep3Api';
import { useLeadsQuery } from '../../api/useStep5Api';
import { useCompanyQuery } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { buildGuestMailTemplate, GUEST_MAIL_PRESETS } from '../../utils/guestMailTemplates';
import { BrandedEmailPreviewCard } from '../common/GuestDocumentPreviewModal';

type CommTab = 'history' | 'failed' | 'templates' | 'consent';

export default function CommunicationsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<CommTab>('history');

  // History filters & pagination
  const [filterChannel, setFilterChannel] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [msgPage, setMsgPage] = useState(1);
  const [failedPage, setFailedPage] = useState(1);

  const { data: msgRes, isLoading: loadingMsgs } = useMessagesQuery(
    filterStatus || undefined,
    filterChannel || undefined,
    msgPage
  );
  const { data: failedRes, isLoading: loadingFailed } = useMessagesQuery('failed', undefined, failedPage);
  const { data: tplRes, isLoading: loadingTpls } = useMessageTemplatesQuery();
  const { data: consentRes, isLoading: loadingConsents } = useConsentsQuery();
  const { data: healthRes } = useIntegrationHealthQuery();
  const { data: customersRes } = useCustomersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 });
  const { data: leadsRes } = useLeadsQuery({ page_size: 100 });
  const { data: companyRes } = useCompanyQuery();
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  const sendMut = useSendMessageMutation();
  const retryMut = useRetryMessageMutation();
  const createTplMut = useCreateTemplateMutation();
  const updateTplMut = useUpdateTemplateMutation();
  const saveConsentMut = useSaveConsentMutation();

  const messages = msgRes?.data || [];
  const failedMessages = failedRes?.data || [];
  const templates = tplRes?.data || [];
  const consents = consentRes?.data || [];
  const health = healthRes?.data;
  const customers = customersRes?.data || [];
  const agents = agentsRes?.data || [];
  const leads = leadsRes?.data || [];

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers]);
  const agentMap = useMemo(() => new Map(agents.map((a) => [a.id, a.trading_name])), [agents]);
  const leadMap = useMemo(() => new Map(leads.map((l) => [l.id, l.contact_name])), [leads]);

  // Compose state
  const [channel, setChannel] = useState<'whatsapp' | 'email' | 'sms' | 'push'>('whatsapp');
  const [recipientType, setRecipientType] = useState<'customer' | 'agent' | 'direct'>('customer');
  const [relatedId, setRelatedId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [varName, setVarName] = useState('Traveller');

  // Template form state
  const [tplName, setTplName] = useState('');
  const [tplChannel, setTplChannel] = useState<'whatsapp' | 'email' | 'sms'>('whatsapp');
  const [tplSubject, setTplSubject] = useState('');
  const [tplProvId, setTplProvId] = useState('');
  const [tplBody, setTplBody] = useState('Hello {{name}}, your booking update is ready.');

  // Consent form state
  const [cSubjectType, setCSubjectType] = useState<'customer' | 'agent' | 'lead'>('customer');
  const [cSubjectId, setCSubjectId] = useState('');
  const [cChannel, setCChannel] = useState<'whatsapp' | 'email' | 'sms' | 'all'>('whatsapp');
  const [cPurpose, setCPurpose] = useState('transactional');
  const [cOptIn, setCOptIn] = useState(true);

  // Modals
  const [viewMsg, setViewMsg] = useState<MessageRecord | null>(null);
  const [editTpl, setEditTpl] = useState<MessageTemplateRecord | null>(null);
  const [editTplSubject, setEditTplSubject] = useState('');
  const [editTplProvId, setEditTplProvId] = useState('');
  const [editTplBody, setEditTplBody] = useState('');
  const [editTplStatus, setEditTplStatus] = useState<'active' | 'draft' | 'archived'>('active');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewMsg(null);
        setEditTpl(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedTemplate = templates.find((t) => t.id === templateId);
  const previewBody = useMemo(() => {
    if (!selectedTemplate) return body;
    return selectedTemplate.body.replace(/\{\{name\}\}/g, varName || 'Guest');
  }, [selectedTemplate, body, varName]);

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';
  const modalBoxClass = isDark
    ? 'w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl'
    : 'w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 text-slate-900 shadow-2xl';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendMut.mutateAsync({
        recipient: recipient.trim(),
        channel,
        template_id: templateId || null,
        subject: channel === 'email' && !templateId ? (subject.trim() || null) : undefined,
        body: templateId ? undefined : body,
        variables: templateId ? { name: varName } : undefined,
        related_type: recipientType !== 'direct' && relatedId ? recipientType : null,
        related_id: recipientType !== 'direct' && relatedId ? relatedId : null,
        scheduled_at: scheduledAt || null,
      });
      setBody('');
      setSubject('');
      addToast(scheduledAt ? 'Message scheduled' : 'Message queued for delivery', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to send message', 'error');
    }
  };

  const handleRetry = async (r: MessageRecord) => {
    try {
      await retryMut.mutateAsync(r.id);
      addToast(`Retry queued for ${r.message_id}`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to retry message', 'error');
    }
  };

  const msgCols: ColumnDef<MessageRecord>[] = [
    {
      key: 'message_id',
      header: 'Message ID',
      render: (r) => (
        <button
          type="button"
          onClick={() => setViewMsg(r)}
          className="font-mono text-xs text-blue-500 hover:underline text-left"
        >
          {r.message_id}
        </button>
      ),
    },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs font-semibold">{r.channel}</span> },
    { key: 'recipient', header: 'Recipient', render: (r) => <span className="text-xs">{r.recipient}</span> },
    { key: 'body', header: 'Body', render: (r) => <span className="text-xs line-clamp-2 max-w-xs">{r.body}</span> },
    { key: 'attempts', header: 'Attempts', render: (r) => <span className="font-mono text-xs">{r.attempts}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created_at', header: 'Sent / Queued', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.created_at, true)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMsg(r)}
            className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 ${
              isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            title="Inspect message"
          >
            <Eye className="w-3 h-3" /> View
          </button>
          {r.status === 'failed' && can('leads', 'edit') && (
            <button
              type="button"
              disabled={retryMut.isPending}
              onClick={() => handleRetry(r)}
              className={`px-2 py-1 text-xs rounded disabled:opacity-50 inline-flex items-center gap-1 ${
                isDark
                  ? 'bg-amber-600/20 text-amber-400 hover:bg-amber-600/30'
                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
              }`}
            >
              <RotateCcw className="w-3 h-3" /> Retry
            </button>
          )}
        </div>
      ),
    },
  ];

  const tplCols: ColumnDef<MessageTemplateRecord>[] = [
    { key: 'template_name', header: 'Template Name', render: (r) => <span className="font-mono text-xs font-semibold">{r.template_name}</span> },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs">{r.channel}</span> },
    { key: 'subject', header: 'Subject', render: (r) => <span className="text-xs">{r.subject || '—'}</span> },
    { key: 'provider_template_id', header: 'Provider ID', render: (r) => <span className="font-mono text-xs">{r.provider_template_id || '—'}</span> },
    { key: 'body', header: 'Body', render: (r) => <span className="text-xs line-clamp-2 max-w-sm">{r.body}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setEditTpl(r);
            setEditTplSubject(r.subject || '');
            setEditTplProvId(r.provider_template_id || '');
            setEditTplBody(r.body);
            setEditTplStatus((r.status as 'active' | 'draft' | 'archived') || 'active');
          }}
          className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 ${
            isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Edit3 className="w-3 h-3" /> Edit
        </button>
      ),
    },
  ];

  const consentCols: ColumnDef<ConsentRecord>[] = [
    {
      key: 'subject_type',
      header: 'Subject',
      render: (r) => {
        const name =
          r.subject_type === 'customer'
            ? customerMap.get(r.subject_id)
            : r.subject_type === 'agent'
            ? agentMap.get(r.subject_id)
            : leadMap.get(r.subject_id);
        return (
          <div className="text-xs">
            <div className="font-medium">{name || r.subject_id}</div>
            <div className="text-[11px] text-slate-400 capitalize">{r.subject_type}</div>
          </div>
        );
      },
    },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs">{r.channel}</span> },
    { key: 'purpose', header: 'Purpose', render: (r) => <span className="text-xs capitalize">{r.purpose}</span> },
    { key: 'opt_in', header: 'Opt-In', render: (r) => <StatusBadge status={r.opt_in ? 'granted' : 'revoked'} /> },
    { key: 'source', header: 'Source', render: (r) => <span className="text-xs">{r.source}</span> },
    { key: 'captured_at', header: 'Captured', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.captured_at, true)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Communication Centre</h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-100..106 Omnichannel Dispatch, Failed Queue & Consent · SCR-147 Message Templates
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'history', label: 'History', icon: MessageSquare },
            { id: 'failed', label: `Failed Queue (${failedRes?.meta?.total ?? failedMessages.length})`, icon: AlertTriangle },
            { id: 'templates', label: 'Templates (SCR-147)', icon: FileText },
            { id: 'consent', label: 'Consent', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as CommTab)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Adapter & Queue Health Strip */}
      {health && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className={cardClass}>
            <div className={`text-xs flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <Activity className="w-3.5 h-3.5 text-emerald-500" /> Adapters
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {health.adapters.map((a) => (
                <span
                  key={a.provider}
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium capitalize ${
                    isDark ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {a.provider}: {a.status}
                </span>
              ))}
            </div>
          </div>
          <div className={cardClass}>
            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Queued Messages</div>
            <div className="text-xl font-bold mt-1">{health.queued_messages_count}</div>
          </div>
          <div className={cardClass}>
            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Failed Messages</div>
            <div className={`text-xl font-bold mt-1 ${health.failed_messages_count > 0 ? 'text-rose-500' : ''}`}>
              {health.failed_messages_count}
            </div>
          </div>
          <div className={cardClass}>
            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Processed Webhooks</div>
            <div className="text-xl font-bold mt-1">{health.processed_webhooks_count}</div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-6">
          <form onSubmit={handleSend} className={cardClass}>
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-blue-500" /> Compose & Dispatch Message
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
              <div>
                <label className={labelClass}>Channel</label>
                <select
                  value={channel}
                  onChange={(e) => {
                    const nextCh = e.target.value as 'whatsapp' | 'email' | 'sms' | 'push';
                    setChannel(nextCh);
                    setTemplateId('');
                  }}
                  className={inputClass}
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="push">Push</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Recipient Type</label>
                <select
                  value={recipientType}
                  onChange={(e) => {
                    setRecipientType(e.target.value as 'customer' | 'agent' | 'direct');
                    setRelatedId('');
                  }}
                  className={inputClass}
                >
                  <option value="customer">B2C Customer (Consent Checked)</option>
                  <option value="agent">B2B Agent (Consent Checked)</option>
                  <option value="direct">Direct Recipient</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Select Party</label>
                <select
                  value={relatedId}
                  disabled={recipientType === 'direct'}
                  onChange={(e) => {
                    setRelatedId(e.target.value);
                    if (recipientType === 'customer') {
                      const c = customers.find((x) => x.id === e.target.value);
                      if (c) setRecipient(channel === 'email' ? (c.email || c.mobile) : c.mobile);
                    } else if (recipientType === 'agent') {
                      const a = agents.find((x) => x.id === e.target.value);
                      if (a) setRecipient(channel === 'email' ? (a.email || a.mobile || '') : (a.mobile || a.email || ''));
                    }
                  }}
                  className={inputClass}
                >
                  <option value="">— {recipientType === 'direct' ? 'Direct entry' : 'Choose'} —</option>
                  {recipientType === 'customer' &&
                    customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.mobile})
                      </option>
                    ))}
                  {recipientType === 'agent' &&
                    agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.trading_name} ({a.mobile || a.email})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Recipient (Mobile / Email)</label>
                <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Schedule (Optional)</label>
                <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div>
                <label className={labelClass}>Template (Optional)</label>
                <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} className={inputClass}>
                  <option value="">Custom Message</option>
                  {templates
                    .filter((t) => t.channel === channel && t.status !== 'archived')
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.template_name}
                      </option>
                    ))}
                </select>
              </div>
              {channel === 'email' && !templateId && (
                <div>
                  <label className={labelClass}>Email Subject</label>
                  <input
                    type="text"
                    placeholder="e.g. Booking Confirmation & Itinerary"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}
              {templateId && (
                <div>
                  <label className={labelClass}>Variable {'{{name}}'}</label>
                  <input type="text" value={varName} onChange={(e) => setVarName(e.target.value)} className={inputClass} />
                </div>
              )}
              <div className={templateId || channel === 'email' ? 'md:col-span-1' : 'md:col-span-2'}>
                <label className={labelClass}>{templateId ? 'Live Template Preview' : 'Message Summary / Body'}</label>
                {templateId ? (
                  <div
                    className={`p-2.5 rounded-lg border text-xs ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {selectedTemplate?.subject && (
                      <div className="font-semibold mb-1">Subject: {selectedTemplate.subject}</div>
                    )}
                    {previewBody}
                  </div>
                ) : channel === 'email' ? (
                  <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Type guest email or pick a preset below..." className={inputClass} required={!templateId} />
                ) : (
                  <input type="text" value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} required={!templateId} />
                )}
              </div>
            </div>

            {channel === 'email' && !templateId && (
              <div className="mb-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Guest Presets:</span>
                    {GUEST_MAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          const selectedParty =
                            recipientType === 'customer'
                              ? customers.find((x) => x.id === relatedId)?.name
                              : recipientType === 'agent'
                              ? agents.find((x) => x.id === relatedId)?.trading_name
                              : undefined;
                          const tpl = buildGuestMailTemplate(preset.key, {
                            guestName: selectedParty || varName,
                            companyName: companyRes?.data?.trade_name || companyRes?.data?.legal_name,
                          });
                          setSubject(tpl.subject);
                          setBody(tpl.body);
                          setShowEmailPreview(true);
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                          isDark ? 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-blue-500' : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-blue-500'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEmailPreview((v) => !v)}
                    className="text-xs font-semibold text-blue-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> {showEmailPreview ? 'Hide Guest Card Preview' : 'Preview Guest Email Card'}
                  </button>
                </div>

                {showEmailPreview && (
                  <BrandedEmailPreviewCard
                    companyName={companyRes?.data?.trade_name || companyRes?.data?.legal_name}
                    toEmail={recipient}
                    subject={subject}
                    body={body}
                    highlightPill="Guest Communication"
                  />
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={sendMut.isPending}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {scheduledAt ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {sendMut.isPending ? 'Dispatching...' : scheduledAt ? 'Schedule' : 'Send Now'}
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <div className="flex flex-wrap gap-3 mb-4">
              <select
                value={filterChannel}
                onChange={(e) => {
                  setFilterChannel(e.target.value);
                  setMsgPage(1);
                }}
                className={`${inputClass} max-w-[180px]`}
              >
                <option value="">All Channels</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="push">Push</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setMsgPage(1);
                }}
                className={`${inputClass} max-w-[180px]`}
              >
                <option value="">All Statuses</option>
                <option value="queued">Queued</option>
                <option value="sent">Sent</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <DataTable
              title="Message History"
              data={messages}
              columns={msgCols}
              isLoading={loadingMsgs}
              exportFilename="messages-history"
              totalRecords={msgRes?.meta?.total}
              currentPage={msgRes?.meta?.current_page ?? msgPage}
              totalPages={msgRes?.meta?.last_page ?? 1}
              onPageChange={setMsgPage}
              theme={theme}
            />
          </div>
        </div>
      )}

      {tab === 'failed' && (
        <div className={cardClass}>
          <DataTable
            title="Failed Delivery Queue"
            data={failedMessages}
            columns={msgCols}
            isLoading={loadingFailed}
            exportFilename="failed-messages"
            totalRecords={failedRes?.meta?.total}
            currentPage={failedRes?.meta?.current_page ?? failedPage}
            totalPages={failedRes?.meta?.last_page ?? 1}
            onPageChange={setFailedPage}
            theme={theme}
          />
        </div>
      )}

      {tab === 'templates' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createTplMut.mutateAsync({
                  channel: tplChannel,
                  template_name: tplName.trim(),
                  subject: tplSubject.trim() || null,
                  provider_template_id: tplProvId.trim() || null,
                  body: tplBody,
                });
                setTplName('');
                setTplSubject('');
                setTplProvId('');
                addToast('Message template saved', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to create template', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Manage Templates (SCR-147)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div>
                <label className={labelClass}>Template Name (Unique)</label>
                <input placeholder="e.g. booking_confirmed_wa" value={tplName} onChange={(e) => setTplName(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Channel</label>
                <select value={tplChannel} onChange={(e) => setTplChannel(e.target.value as 'whatsapp' | 'email' | 'sms')} className={inputClass}>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Email Subject (Optional)</label>
                <input placeholder="Subject line" value={tplSubject} onChange={(e) => setTplSubject(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>
                  Provider Template ID {tplChannel === 'whatsapp' && <span className="text-rose-500">*</span>}
                </label>
                <input
                  required={tplChannel === 'whatsapp'}
                  placeholder={tplChannel === 'whatsapp' ? 'Required Meta / DLT ID' : 'Meta / DLT ID'}
                  value={tplProvId}
                  onChange={(e) => setTplProvId(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Template Body</label>
              <textarea rows={2} value={tplBody} onChange={(e) => setTplBody(e.target.value)} className={inputClass} required />
            </div>
            <button
              type="submit"
              disabled={createTplMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {createTplMut.isPending ? 'Saving...' : 'Save Template'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Templates" data={templates} columns={tplCols} isLoading={loadingTpls} exportFilename="message-templates" theme={theme} />
          </div>
        </div>
      )}

      {tab === 'consent' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveConsentMut.mutateAsync({
                  subject_type: cSubjectType,
                  subject_id: cSubjectId,
                  channel: cChannel,
                  purpose: cPurpose,
                  opt_in: cOptIn,
                  source: 'crm_agent',
                });
                addToast('Consent preference recorded', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to record consent', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Record Opt-In / Opt-Out Consent</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
              <div>
                <label className={labelClass}>Subject Type</label>
                <select
                  value={cSubjectType}
                  onChange={(e) => {
                    setCSubjectType(e.target.value as 'customer' | 'agent' | 'lead');
                    setCSubjectId('');
                  }}
                  className={inputClass}
                >
                  <option value="customer">Customer</option>
                  <option value="agent">B2B Agent</option>
                  <option value="lead">Lead</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Subject</label>
                <select value={cSubjectId} onChange={(e) => setCSubjectId(e.target.value)} className={inputClass} required>
                  <option value="">— Select {cSubjectType} —</option>
                  {cSubjectType === 'customer' &&
                    customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.mobile})
                      </option>
                    ))}
                  {cSubjectType === 'agent' &&
                    agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.trading_name}
                      </option>
                    ))}
                  {cSubjectType === 'lead' &&
                    leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.contact_name} ({l.mobile})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Channel</label>
                <select value={cChannel} onChange={(e) => setCChannel(e.target.value as 'whatsapp' | 'email' | 'sms' | 'all')} className={inputClass}>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="all">All Channels</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Purpose</label>
                <select value={cPurpose} onChange={(e) => setCPurpose(e.target.value)} className={inputClass}>
                  <option value="transactional">Transactional</option>
                  <option value="marketing">Marketing</option>
                  <option value="whatsapp_updates">WhatsApp Updates</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-2 pb-1">
                <label className={`inline-flex items-center gap-2 text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  <input type="checkbox" checked={cOptIn} onChange={(e) => setCOptIn(e.target.checked)} />
                  Opt-In Granted
                </label>
                <button
                  type="submit"
                  disabled={saveConsentMut.isPending}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {saveConsentMut.isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable title="Consent Audit Ledger" data={consents} columns={consentCols} isLoading={loadingConsents} exportFilename="consents" theme={theme} />
          </div>
        </div>
      )}

      {/* Message Detail Modal */}
      {viewMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setViewMsg(null)}>
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold">Message {viewMsg.message_id}</h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {viewMsg.channel.toUpperCase()} · {viewMsg.recipient}
                </p>
              </div>
              <button type="button" onClick={() => setViewMsg(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Status</span>
                <StatusBadge status={viewMsg.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Attempts</span>
                <span className="font-mono">{viewMsg.attempts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Created At</span>
                <span>{formatDate(viewMsg.created_at, true)}</span>
              </div>
              {viewMsg.scheduled_at && (
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Scheduled At</span>
                  <span>{formatDate(viewMsg.scheduled_at, true)}</span>
                </div>
              )}
              {viewMsg.provider_id && (
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Provider Ref</span>
                  <span className="font-mono">{viewMsg.provider_id}</span>
                </div>
              )}
              <div>
                <div className={`mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Message Body</div>
                <div className={`p-3 rounded-lg border whitespace-pre-wrap ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  {viewMsg.body}
                </div>
              </div>
              {viewMsg.error && (
                <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                  <strong>Error:</strong> {viewMsg.error}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              {viewMsg.status === 'failed' && can('leads', 'edit') && (
                <button
                  type="button"
                  disabled={retryMut.isPending}
                  onClick={async () => {
                    await handleRetry(viewMsg);
                    setViewMsg(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-500 disabled:opacity-50"
                >
                  Retry Delivery
                </button>
              )}
              <button type="button" onClick={() => setViewMsg(null)} className="px-3 py-1.5 rounded-lg text-xs border border-slate-600/40">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditTpl(null)}>
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Edit Template: {editTpl.template_name}</h3>
              <button type="button" onClick={() => setEditTpl(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateTplMut.mutateAsync({
                    id: editTpl.id,
                    subject: editTplSubject.trim() || null,
                    provider_template_id: editTplProvId.trim() || null,
                    body: editTplBody,
                    status: editTplStatus,
                  });
                  addToast('Template updated', 'success');
                  setEditTpl(null);
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to update template', 'error');
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className={labelClass}>Status</label>
                <select value={editTplStatus} onChange={(e) => setEditTplStatus(e.target.value as 'active' | 'draft' | 'archived')} className={inputClass}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Email Subject</label>
                <input value={editTplSubject} onChange={(e) => setEditTplSubject(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Provider Template ID</label>
                <input value={editTplProvId} onChange={(e) => setEditTplProvId(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Body</label>
                <textarea rows={3} value={editTplBody} onChange={(e) => setEditTplBody(e.target.value)} className={inputClass} required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditTpl(null)} className="px-3 py-1.5 rounded-lg text-sm border border-slate-600/40">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateTplMut.isPending}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {updateTplMut.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
