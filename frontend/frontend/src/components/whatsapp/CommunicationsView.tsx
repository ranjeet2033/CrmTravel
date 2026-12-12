import React, { useMemo, useState } from 'react';
import {
  MessageSquare,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Send,
  RotateCcw,
  Clock,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import {
  ConsentRecord,
  MessageRecord,
  MessageTemplateRecord,
  useConsentsQuery,
  useCreateTemplateMutation,
  useMessagesQuery,
  useMessageTemplatesQuery,
  useRetryMessageMutation,
  useSaveConsentMutation,
  useSendMessageMutation,
} from '../../api/useStep14Api';
import { useCustomersQuery } from '../../api/useStep3Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

type CommTab = 'history' | 'failed' | 'templates' | 'consent';

export default function CommunicationsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<CommTab>('history');

  const { data: msgRes, isLoading: loadingMsgs } = useMessagesQuery();
  const { data: failedRes, isLoading: loadingFailed } = useMessagesQuery('failed');
  const { data: tplRes, isLoading: loadingTpls } = useMessageTemplatesQuery();
  const { data: consentRes, isLoading: loadingConsents } = useConsentsQuery();
  const { data: customersRes } = useCustomersQuery({ page_size: 100 });

  const sendMut = useSendMessageMutation();
  const retryMut = useRetryMessageMutation();
  const createTplMut = useCreateTemplateMutation();
  const saveConsentMut = useSaveConsentMutation();

  const messages = msgRes?.data || [];
  const failedMessages = failedRes?.data || [];
  const templates = tplRes?.data || [];
  const consents = consentRes?.data || [];
  const customers = customersRes?.data || [];

  // Compose state
  const [channel, setChannel] = useState<'whatsapp' | 'email' | 'sms' | 'push'>('whatsapp');
  const [recipient, setRecipient] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [body, setBody] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [varName, setVarName] = useState('Traveller');

  // Template form state
  const [tplName, setTplName] = useState('');
  const [tplChannel, setTplChannel] = useState<'whatsapp' | 'email' | 'sms'>('whatsapp');
  const [tplProvId, setTplProvId] = useState('');
  const [tplBody, setTplBody] = useState('Hello {{name}}, your booking update is ready.');

  // Consent form state
  const [cSubjectId, setCSubjectId] = useState('');
  const [cChannel, setCChannel] = useState<'whatsapp' | 'email' | 'sms' | 'all'>('whatsapp');
  const [cOptIn, setCOptIn] = useState(true);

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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendMut.mutateAsync({
        recipient: recipient.trim(),
        channel,
        template_id: templateId || null,
        body: templateId ? undefined : body,
        variables: templateId ? { name: varName } : undefined,
        related_type: customerId ? 'customer' : null,
        related_id: customerId || null,
        scheduled_at: scheduledAt || null,
      });
      setBody('');
      addToast('success', scheduledAt ? 'Message scheduled' : 'Message queued for delivery');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to send message');
    }
  };

  const msgCols: ColumnDef<MessageRecord>[] = [
    { key: 'message_id', header: 'Message ID', render: (r) => <span className="font-mono text-xs">{r.message_id}</span> },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs font-semibold">{r.channel}</span> },
    { key: 'recipient', header: 'Recipient', render: (r) => <span className="text-xs">{r.recipient}</span> },
    { key: 'body', header: 'Body', render: (r) => <span className="text-xs line-clamp-2 max-w-xs">{r.body}</span> },
    { key: 'attempts', header: 'Attempts', render: (r) => <span className="font-mono text-xs">{r.attempts}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created_at', header: 'Sent / Queued', render: (r) => <span className="text-xs">{formatDate(r.created_at, true)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.status === 'failed' && can('leads', 'edit') ? (
          <button
            type="button"
            onClick={async () => {
              await retryMut.mutateAsync(r.id);
              addToast('success', `Retry queued for ${r.message_id}`);
            }}
            className="px-2 py-1 text-xs rounded bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Retry
          </button>
        ) : r.error ? (
          <span className="text-[11px] text-rose-400">{r.error}</span>
        ) : null,
    },
  ];

  const tplCols: ColumnDef<MessageTemplateRecord>[] = [
    { key: 'template_name', header: 'Template Name', render: (r) => <span className="font-mono text-xs font-semibold">{r.template_name}</span> },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs">{r.channel}</span> },
    { key: 'provider_template_id', header: 'Provider ID', render: (r) => <span className="font-mono text-xs">{r.provider_template_id || '—'}</span> },
    { key: 'body', header: 'Body', render: (r) => <span className="text-xs">{r.body}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const consentCols: ColumnDef<ConsentRecord>[] = [
    { key: 'subject_type', header: 'Subject', render: (r) => <span className="capitalize text-xs">{r.subject_type}</span> },
    { key: 'channel', header: 'Channel', render: (r) => <span className="uppercase text-xs">{r.channel}</span> },
    { key: 'purpose', header: 'Purpose', render: (r) => <span className="text-xs">{r.purpose}</span> },
    { key: 'opt_in', header: 'Opt-In', render: (r) => <StatusBadge status={r.opt_in ? 'granted' : 'revoked'} /> },
    { key: 'source', header: 'Source', render: (r) => <span className="text-xs">{r.source}</span> },
    { key: 'captured_at', header: 'Captured', render: (r) => <span className="text-xs">{formatDate(r.captured_at, true)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Communication Centre</h1>
          <p className="text-sm text-slate-400">
            SCR-100..106 Omnichannel Dispatch, Failed Queue & Consent · SCR-147 Message Templates
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'history', label: 'History', icon: MessageSquare },
            { id: 'failed', label: `Failed Queue (${failedMessages.length})`, icon: AlertTriangle },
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

      {tab === 'history' && (
        <div className="space-y-6">
          <form onSubmit={handleSend} className={cardClass}>
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-blue-500" /> Compose & Dispatch Message
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div>
                <label className={labelClass}>Channel</label>
                <select value={channel} onChange={(e) => setChannel(e.target.value as 'whatsapp' | 'email' | 'sms' | 'push')} className={inputClass}>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="push">Push</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Customer (Consent Checked)</label>
                <select
                  value={customerId}
                  onChange={(e) => {
                    setCustomerId(e.target.value);
                    const c = customers.find((x) => x.id === e.target.value);
                    if (c) setRecipient(channel === 'email' ? (c.email || c.mobile) : c.mobile);
                  }}
                  className={inputClass}
                >
                  <option value="">— Direct Recipient —</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.mobile})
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
                  {templates.filter((t) => t.channel === channel).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.template_name}
                    </option>
                  ))}
                </select>
              </div>
              {templateId && (
                <div>
                  <label className={labelClass}>Variable {'{{name}}'}</label>
                  <input type="text" value={varName} onChange={(e) => setVarName(e.target.value)} className={inputClass} />
                </div>
              )}
              <div className={templateId ? 'md:col-span-1' : 'md:col-span-2'}>
                <label className={labelClass}>{templateId ? 'Live Template Preview' : 'Message Body'}</label>
                {templateId ? (
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">{previewBody}</div>
                ) : (
                  <input type="text" value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} required={!templateId} />
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" disabled={sendMut.isPending} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 inline-flex items-center gap-1.5">
                {scheduledAt ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {scheduledAt ? 'Schedule' : 'Send Now'}
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable title="Message History" data={messages} columns={msgCols} isLoading={loadingMsgs} exportFilename="messages-history" />
          </div>
        </div>
      )}

      {tab === 'failed' && (
        <div className={cardClass}>
          <DataTable title="Failed Delivery Queue" data={failedMessages} columns={msgCols} isLoading={loadingFailed} exportFilename="failed-messages" />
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
                  provider_template_id: tplProvId.trim() || null,
                  body: tplBody,
                });
                setTplName('');
                addToast('success', 'Message template saved');
              } catch (err) {
                addToast('error', err instanceof Error ? err.message : 'Failed to create template');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Manage Templates (SCR-147)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input placeholder="Template Name (unique)" value={tplName} onChange={(e) => setTplName(e.target.value)} className={inputClass} required />
              <select value={tplChannel} onChange={(e) => setTplChannel(e.target.value as 'whatsapp' | 'email' | 'sms')} className={inputClass}>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
              <input placeholder="Provider Template ID (WhatsApp)" value={tplProvId} onChange={(e) => setTplProvId(e.target.value)} className={inputClass} />
            </div>
            <textarea rows={2} value={tplBody} onChange={(e) => setTplBody(e.target.value)} className={inputClass} required />
            <button type="submit" className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
              Save Template
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Templates" data={templates} columns={tplCols} isLoading={loadingTpls} exportFilename="message-templates" />
          </div>
        </div>
      )}

      {tab === 'consent' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveConsentMut.mutateAsync({
                subject_type: 'customer',
                subject_id: cSubjectId,
                channel: cChannel,
                purpose: 'transactional',
                opt_in: cOptIn,
                source: 'crm_agent',
              });
              addToast('success', 'Consent preference recorded');
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Record Opt-In / Opt-Out Consent</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
              <select value={cSubjectId} onChange={(e) => setCSubjectId(e.target.value)} className={inputClass} required>
                <option value="">— Select Customer —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select value={cChannel} onChange={(e) => setCChannel(e.target.value as 'whatsapp' | 'email' | 'sms' | 'all')} className={inputClass}>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="all">All Channels</option>
              </select>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={cOptIn} onChange={(e) => setCOptIn(e.target.checked)} />
                Opt-In Granted
              </label>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
                Save Consent
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable title="Consent Audit Ledger" data={consents} columns={consentCols} isLoading={loadingConsents} exportFilename="consents" />
          </div>
        </div>
      )}
    </div>
  );
}
