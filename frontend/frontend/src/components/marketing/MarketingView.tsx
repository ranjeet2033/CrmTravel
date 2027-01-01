import React, { useState } from 'react';
import {
  Megaphone,
  Users,
  Mail,
  MessageSquare,
  Globe,
  Plus,
  Send,
  Trash2,
  ExternalLink,
  Cake,
  Heart,
  Plane,
  TrendingUp,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import {
  ClientGroupRecord,
  MarketingCampaignRecord,
  useAddGroupContactMutation,
  useClientGroupsQuery,
  useCreateClientGroupMutation,
  useCreateLandingPageMutation,
  useCreateMarketingCampaignMutation,
  useCreateMarketingTemplateMutation,
  useDeleteClientGroupMutation,
  useDeleteLandingPageMutation,
  useDeleteMarketingCampaignMutation,
  useDeleteMarketingTemplateMutation,
  useGroupContactsQuery,
  useLandingPagesQuery,
  useLaunchMarketingCampaignMutation,
  useMarketingCampaignsQuery,
  useMarketingDashboardQuery,
  useMarketingTemplatesQuery,
  useRemoveGroupContactMutation,
  useSyncCustomersToGroupMutation,
  useTestMarketingCampaignMutation,
} from '../../api/useMarketingApi';
import { useAuthStore } from '../../store/authStore';
import RichTextEditor from '../common/RichTextEditor';

type TabKey = 'dashboard' | 'campaigns' | 'groups' | 'email_templates' | 'whatsapp_templates' | 'landing_pages';

export default function MarketingView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const canEdit = can('leads', 'edit');

  const [tab, setTab] = useState<TabKey>('dashboard');
  const [keyword, setKeyword] = useState('');

  // Queries
  const { data: dashRes, isLoading: dashLoading } = useMarketingDashboardQuery();
  const { data: campaignsRes } = useMarketingCampaignsQuery(keyword || undefined);
  const { data: groupsRes } = useClientGroupsQuery(keyword || undefined);
  const { data: emailTplRes } = useMarketingTemplatesQuery('email', keyword || undefined);
  const { data: waTplRes } = useMarketingTemplatesQuery('whatsapp', keyword || undefined);
  const { data: lpRes } = useLandingPagesQuery(keyword || undefined);

  // Campaign Creator State
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [campTitle, setCampTitle] = useState('');
  const [campChannel, setCampChannel] = useState<'email' | 'whatsapp'>('email');
  const [campType, setCampType] = useState<'general' | 'trip' | 'birthday' | 'anniversary'>('general');
  const [campGroupId, setCampGroupId] = useState('');
  const [campTemplateId, setCampTemplateId] = useState('');
  const [campSubject, setCampSubject] = useState('');
  const [campBody, setCampBody] = useState('');
  const [testRecipient, setTestRecipient] = useState('');
  const [activeCampaign, setActiveCampaign] = useState<MarketingCampaignRecord | null>(null);

  // Group & Contacts State
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<ClientGroupRecord | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMobile, setContactMobile] = useState('');
  const [contactDob, setContactDob] = useState('');
  const [contactAnniv, setContactAnniv] = useState('');

  // Template State
  const [showTplForm, setShowTplForm] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplSubject, setTplSubject] = useState('');
  const [tplBody, setTplBody] = useState('');
  const [waFormats, setWaFormats] = useState<string[]>(['', '', '', '', '']);

  // Landing Page State
  const [showLpForm, setShowLpForm] = useState(false);
  const [lpName, setLpName] = useState('');
  const [lpBannerHeading, setLpBannerHeading] = useState('');
  const [lpBannerSub, setLpBannerSub] = useState('');
  const [lpMainHeading, setLpMainHeading] = useState('');
  const [lpDesc, setLpDesc] = useState('');
  const [lpCta, setLpCta] = useState('Enquire Now');

  // Mutations
  const createGroupMut = useCreateClientGroupMutation();
  const deleteGroupMut = useDeleteClientGroupMutation();
  const createTplMut = useCreateMarketingTemplateMutation();
  const deleteTplMut = useDeleteMarketingTemplateMutation();
  const createCampMut = useCreateMarketingCampaignMutation();
  const testCampMut = useTestMarketingCampaignMutation();
  const launchCampMut = useLaunchMarketingCampaignMutation();
  const deleteCampMut = useDeleteMarketingCampaignMutation();
  const createLpMut = useCreateLandingPageMutation();
  const deleteLpMut = useDeleteLandingPageMutation();

  const contactsQuery = useGroupContactsQuery(selectedGroup?.id ?? null);
  const addContactMut = useAddGroupContactMutation(selectedGroup?.id ?? '');
  const syncCustMut = useSyncCustomersToGroupMutation(selectedGroup?.id ?? '');
  const removeContactMut = useRemoveGroupContactMutation(selectedGroup?.id ?? '');

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark
    ? 'w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs'
    : 'w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs';
  const labelClass = `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`;
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const kpis = dashRes?.data?.kpis;
  const recentCampaigns = dashRes?.data?.recent_campaigns ?? [];

  const startQuickCampaign = (type: 'general' | 'trip' | 'birthday' | 'anniversary', defaultTitle: string) => {
    setCampType(type);
    setCampTitle(defaultTitle);
    setTab('campaigns');
    setShowCampaignForm(true);
    setActiveCampaign(null);
  };

  const handleTemplatePick = (tplId: string) => {
    setCampTemplateId(tplId);
    const list = campChannel === 'email' ? (emailTplRes?.data ?? []) : (waTplRes?.data ?? []);
    const found = list.find((t) => t.id === tplId);
    if (found) {
      if (found.subject) setCampSubject(found.subject);
      if (found.body) setCampBody(found.body);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createCampMut.mutateAsync({
        title: campTitle.trim(),
        channel: campChannel,
        campaign_type: campType,
        template_id: campTemplateId || null,
        client_group_id: campGroupId || null,
        subject: campSubject.trim() || undefined,
        body: campBody.trim() || undefined,
      });
      setActiveCampaign(res.data);
      setShowCampaignForm(false);
      addToast('Campaign created. You can now send a Test or Launch it.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create campaign', 'error');
    }
  };

  const handleTestCampaign = async () => {
    if (!activeCampaign || !testRecipient.trim()) {
      addToast('Enter a test email or mobile number.', 'error');
      return;
    }
    try {
      await testCampMut.mutateAsync({ id: activeCampaign.id, recipient: testRecipient.trim() });
      addToast('Test message queued/sent successfully!', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Test send failed', 'error');
    }
  };

  const handleLaunchCampaign = async (id: string) => {
    try {
      const res = await launchCampMut.mutateAsync(id);
      setActiveCampaign(res.data);
      addToast(`Campaign launched! Sent: ${res.data.sent_count}, Failed: ${res.data.failed_count}`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Launch failed', 'error');
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createGroupMut.mutateAsync({ name: groupName.trim(), description: groupDesc.trim() || undefined });
      setGroupName('');
      setGroupDesc('');
      setShowGroupForm(false);
      addToast('Client group created.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create group', 'error');
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup) return;
    try {
      await addContactMut.mutateAsync({
        name: contactName.trim(),
        email: contactEmail.trim() || undefined,
        mobile: contactMobile.trim() || undefined,
        dob: contactDob || undefined,
        marriage_anniversary: contactAnniv || undefined,
      });
      setContactName('');
      setContactEmail('');
      setContactMobile('');
      setContactDob('');
      setContactAnniv('');
      addToast('Contact added to group.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to add contact', 'error');
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent, channel: 'email' | 'whatsapp') => {
    e.preventDefault();
    try {
      await createTplMut.mutateAsync({
        channel,
        name: tplName.trim(),
        subject: channel === 'email' ? tplSubject.trim() : undefined,
        body: channel === 'email' ? tplBody : waFormats[0] || tplBody,
        whatsapp_formats: channel === 'whatsapp' ? waFormats.filter((f) => f.trim() !== '') : undefined,
      });
      setTplName('');
      setTplSubject('');
      setTplBody('');
      setWaFormats(['', '', '', '', '']);
      setShowTplForm(false);
      addToast(`${channel === 'email' ? 'Email' : 'WhatsApp'} template created.`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save template', 'error');
    }
  };

  const handleCreateLandingPage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createLpMut.mutateAsync({
        name: lpName.trim(),
        banner_heading: lpBannerHeading.trim(),
        banner_subheading: lpBannerSub.trim() || undefined,
        main_heading: lpMainHeading.trim() || undefined,
        description: lpDesc.trim() || undefined,
        cta_text: lpCta.trim() || 'Enquire Now',
      });
      setLpName('');
      setLpBannerHeading('');
      setLpBannerSub('');
      setLpMainHeading('');
      setLpDesc('');
      setShowLpForm(false);
      addToast('Landing page created.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create landing page', 'error');
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'dashboard', label: 'Marketing Dashboard', icon: Megaphone },
    { key: 'campaigns', label: 'Campaigns', icon: Send },
    { key: 'groups', label: 'Client Groups', icon: Users },
    { key: 'email_templates', label: 'Mailing Templates', icon: Mail },
    { key: 'whatsapp_templates', label: 'WhatsApp Templates', icon: MessageSquare },
    { key: 'landing_pages', label: 'Landing Pages', icon: Globe },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Megaphone className="h-6 w-6 text-blue-500" />
            Marketing & Campaign Suite
          </h1>
          <p className={`text-xs mt-1 ${mutedText}`}>
            Run Email & WhatsApp campaigns, segment client groups, send Birthday/Anniversary wishes, and publish travel landing pages.
          </p>
        </div>
        {tab !== 'dashboard' && (
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search..."
            className="px-3 py-2 rounded-xl border border-slate-700/60 bg-transparent text-xs w-56"
          />
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className={`rounded-[14px] border px-3 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#EBECE6] shadow-[0_1px_2px_rgba(23,35,63,0.04)]'
      }`}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setShowCampaignForm(false);
                setShowGroupForm(false);
                setShowTplForm(false);
                setShowLpForm(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-display whitespace-nowrap shrink-0 border-b-2 -mb-px transition-all cursor-pointer ${
                active
                  ? isDark
                    ? 'border-[#D99A2B] text-amber-400 font-bold'
                    : 'border-[#D99A2B] text-[#17233F] font-bold'
                  : isDark
                  ? 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700 font-medium'
                  : 'border-transparent text-[#4B5670] hover:text-[#17233F] hover:border-[#DFE1DA] font-medium'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#D99A2B]' : isDark ? 'text-slate-400' : 'text-[#8991A5]'}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ==================== DASHBOARD TAB ==================== */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          {dashLoading ? (
            <div className={`py-12 text-center text-xs ${mutedText}`}>Loading marketing dashboard...</div>
          ) : (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: `${kpis?.month_label ?? 'Month'} Campaigns`,
                    value: kpis?.month_campaigns ?? 0,
                    pct: kpis?.campaigns_growth_pct ?? 100,
                    color: 'text-blue-500',
                  },
                  {
                    label: `${kpis?.month_label ?? 'Month'} Leads`,
                    value: kpis?.month_leads ?? 0,
                    pct: kpis?.leads_growth_pct ?? 100,
                    color: 'text-purple-500',
                  },
                  {
                    label: `${kpis?.month_label ?? 'Month'} Messages Sent`,
                    value: kpis?.month_messages_sent ?? 0,
                    pct: kpis?.messages_growth_pct ?? 100,
                    color: 'text-emerald-500',
                  },
                  {
                    label: `${kpis?.month_label ?? 'Month'} Responses`,
                    value: kpis?.month_responses ?? 0,
                    pct: kpis?.responses_growth_pct ?? 100,
                    color: 'text-amber-500',
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className={`rounded-2xl border p-4 flex items-center justify-between ${cardBg}`}>
                    <div>
                      <p className={`text-xs ${mutedText}`}>{kpi.label}</p>
                      <p className={`text-2xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {kpi.pct}%
                    </span>
                  </div>
                ))}
              </div>

              {/* Start Marketing Quick Cards */}
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div>
                  <h2 className="text-sm font-bold font-display">Start Marketing</h2>
                  <p className={`text-xs ${mutedText}`}>Choose an option below to launch a new campaign</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => startQuickCampaign('general', 'Customer Promotion Campaign')}
                    className="rounded-2xl p-5 bg-blue-600 hover:bg-blue-500 text-white text-left space-y-3 transition"
                  >
                    <Users className="h-8 w-8 opacity-90" />
                    <div>
                      <div className="text-sm font-bold">Customers</div>
                      <div className="text-[11px] opacity-85">Broadcast offers to client groups</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => startQuickCampaign('trip', 'Plan a Trip Campaign')}
                    className="rounded-2xl p-5 bg-emerald-600 hover:bg-emerald-500 text-white text-left space-y-3 transition"
                  >
                    <Plane className="h-8 w-8 opacity-90" />
                    <div>
                      <div className="text-sm font-bold">Plan a Trip For Customer</div>
                      <div className="text-[11px] opacity-85">Send seasonal tour packages</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => startQuickCampaign('birthday', `Birthday Wishes - ${kpis?.month_label ?? ''}`)}
                    className="rounded-2xl p-5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-left space-y-3 transition"
                  >
                    <Cake className="h-8 w-8 opacity-90" />
                    <div>
                      <div className="text-sm font-bold">Customer Birthdays This Month</div>
                      <div className="text-[11px] opacity-85">
                        {kpis?.birthday_customers_count ?? 0} matching customers
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => startQuickCampaign('anniversary', `Anniversary Wishes - ${kpis?.month_label ?? ''}`)}
                    className="rounded-2xl p-5 bg-rose-600 hover:bg-rose-500 text-white text-left space-y-3 transition"
                  >
                    <Heart className="h-8 w-8 opacity-90" />
                    <div>
                      <div className="text-sm font-bold">Marriage Anniversary This Month</div>
                      <div className="text-[11px] opacity-85">
                        {kpis?.anniversary_customers_count ?? 0} matching customers
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Recent Campaigns */}
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold font-display">Recent Campaigns</h2>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => startQuickCampaign('general', '')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create Campaign
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                        <th className="py-2 pr-3">Campaign</th>
                        <th className="py-2 pr-3">Channel</th>
                        <th className="py-2 pr-3">Template</th>
                        <th className="py-2 pr-3">Group</th>
                        <th className="py-2 pr-3">Sent / Total</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentCampaigns.length === 0 ? (
                        <tr>
                          <td colSpan={7} className={`py-6 text-center ${mutedText}`}>
                            No campaigns yet.
                          </td>
                        </tr>
                      ) : (
                        recentCampaigns.map((c) => (
                          <tr key={c.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                            <td className="py-2.5 pr-3 font-medium">{c.title}</td>
                            <td className="py-2.5 pr-3 uppercase">{c.channel}</td>
                            <td className="py-2.5 pr-3">{c.template?.name || 'Custom'}</td>
                            <td className="py-2.5 pr-3">{c.client_group?.name || c.campaign_type}</td>
                            <td className="py-2.5 pr-3">
                              {c.sent_count} / {c.total_recipients}
                            </td>
                            <td className="py-2.5 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                  c.status === 'sent'
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : c.status === 'scheduled'
                                    ? 'bg-amber-500/15 text-amber-400'
                                    : 'bg-slate-500/15 text-slate-400'
                                }`}
                              >
                                {c.status}
                              </span>
                            </td>
                            <td className={`py-2.5 ${mutedText}`}>{c.creator?.name || '—'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== CAMPAIGNS TAB ==================== */}
      {tab === 'campaigns' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold font-display">All Campaigns</h2>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setShowCampaignForm(!showCampaignForm);
                  setActiveCampaign(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Campaign
              </button>
            )}
          </div>

          {showCampaignForm && (
            <form onSubmit={handleCreateCampaign} className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <h3 className="text-sm font-bold">Create Marketing Campaign</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className={labelClass}>Campaign Title *</label>
                  <input required value={campTitle} onChange={(e) => setCampTitle(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Channel</label>
                  <select
                    value={campChannel}
                    onChange={(e) => setCampChannel(e.target.value as 'email' | 'whatsapp')}
                    className={inputBg}
                  >
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Campaign Type</label>
                  <select
                    value={campType}
                    onChange={(e) => setCampType(e.target.value as 'general' | 'trip' | 'birthday' | 'anniversary')}
                    className={inputBg}
                  >
                    <option value="general">General / Customers</option>
                    <option value="trip">Plan a Trip</option>
                    <option value="birthday">Birthdays This Month</option>
                    <option value="anniversary">Anniversaries This Month</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Client Group</label>
                  <select value={campGroupId} onChange={(e) => setCampGroupId(e.target.value)} className={inputBg}>
                    <option value="">(Optional for Birthday/Anniversary)</option>
                    {(groupsRes?.data ?? []).map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.contacts_count ?? 0})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Template</label>
                  <select value={campTemplateId} onChange={(e) => handleTemplatePick(e.target.value)} className={inputBg}>
                    <option value="">Select template or write custom below...</option>
                    {(campChannel === 'email' ? emailTplRes?.data ?? [] : waTplRes?.data ?? []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                {campChannel === 'email' && (
                  <div>
                    <label className={labelClass}>Email Subject</label>
                    <input value={campSubject} onChange={(e) => setCampSubject(e.target.value)} className={inputBg} />
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Message Body (use {'{{name}}'} for personalization)</label>
                {campChannel === 'email' ? (
                  <RichTextEditor value={campBody} onChange={setCampBody} minHeight={160} />
                ) : (
                  <textarea rows={4} value={campBody} onChange={(e) => setCampBody(e.target.value)} className={inputBg} />
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCampaignForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createCampMut.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {createCampMut.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Review & Save Campaign
                </button>
              </div>
            </form>
          )}

          {activeCampaign && (
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Review & Launch: {activeCampaign.title}
                  </h3>
                  <p className={`text-xs ${mutedText}`}>
                    Channel: {activeCampaign.channel.toUpperCase()} | Type: {activeCampaign.campaign_type} | Status: {activeCampaign.status}
                  </p>
                </div>
                <button type="button" onClick={() => setActiveCampaign(null)} className="text-xs underline">
                  Close
                </button>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[220px]">
                  <label className={labelClass}>
                    Test {activeCampaign.channel === 'email' ? 'Email' : 'WhatsApp Mobile'}
                  </label>
                  <input
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    placeholder={activeCampaign.channel === 'email' ? 'test@example.com' : '9876543210'}
                    className={inputBg}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTestCampaign}
                  disabled={testCampMut.isPending}
                  className="px-4 py-2 rounded-xl border border-blue-500 text-blue-400 text-xs font-semibold"
                >
                  Send Test
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchCampaign(activeCampaign.id)}
                  disabled={launchCampMut.isPending}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {launchCampMut.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Launch Campaign Now
                </button>
              </div>
            </div>
          )}

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Channel</th>
                    <th className="py-2 pr-3">Group / Type</th>
                    <th className="py-2 pr-3">Sent / Total</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(campaignsRes?.data ?? []).map((c) => (
                    <tr key={c.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{c.title}</td>
                      <td className="py-2.5 pr-3 uppercase">{c.channel}</td>
                      <td className="py-2.5 pr-3">{c.client_group?.name || c.campaign_type}</td>
                      <td className="py-2.5 pr-3">
                        {c.sent_count} / {c.total_recipients}
                      </td>
                      <td className="py-2.5 pr-3">{c.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-2">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => setActiveCampaign(c)}
                              className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 text-[11px]"
                            >
                              Review / Launch
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCampMut.mutate(c.id)}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CLIENT GROUPS TAB ==================== */}
      {tab === 'groups' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold font-display">Clients Groups (Subscribers)</h2>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowGroupForm(!showGroupForm)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Client Group
              </button>
            )}
          </div>

          {showGroupForm && (
            <form onSubmit={handleCreateGroup} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Group Name *</label>
                  <input required value={groupName} onChange={(e) => setGroupName(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <input value={groupDesc} onChange={(e) => setGroupDesc(e.target.value)} className={inputBg} />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                  Save Group
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className={`rounded-2xl border p-5 ${cardBg}`}>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                    <th className="py-2">Name</th>
                    <th className="py-2">Subscribers</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(groupsRes?.data ?? []).map((g) => (
                    <tr key={g.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 font-medium">
                        <div>{g.name}</div>
                        {g.description && <div className={`text-[11px] ${mutedText}`}>{g.description}</div>}
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedGroup(g)}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 font-semibold"
                        >
                          {g.contacts_count ?? 0} Contacts
                        </button>
                      </td>
                      <td className="py-2.5 text-right">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => deleteGroupMut.mutate(g.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedGroup && (
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">Contacts: {selectedGroup.name}</h3>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        syncCustMut.mutate(undefined, {
                          onSuccess: (r) => addToast(`Synced ${r.data.added} CRM customers.`, 'success'),
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Sync CRM Customers
                    </button>
                  )}
                </div>

                {canEdit && (
                  <form onSubmit={handleAddContact} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <input
                      required
                      placeholder="Name *"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className={inputBg}
                    />
                    <input
                      placeholder="Email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className={inputBg}
                    />
                    <input
                      placeholder="Mobile"
                      value={contactMobile}
                      onChange={(e) => setContactMobile(e.target.value)}
                      className={inputBg}
                    />
                    <input
                      type="date"
                      title="Date of Birth"
                      value={contactDob}
                      onChange={(e) => setContactDob(e.target.value)}
                      className={inputBg}
                    />
                    <input
                      type="date"
                      title="Marriage Anniversary"
                      value={contactAnniv}
                      onChange={(e) => setContactAnniv(e.target.value)}
                      className={inputBg}
                    />
                    <button type="submit" className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                      Add Contact
                    </button>
                  </form>
                )}

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {(contactsQuery.data?.data ?? []).map((ct) => (
                    <div
                      key={ct.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                        isDark ? 'border-slate-800' : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="font-medium">{ct.name}</div>
                        <div className={`text-[11px] ${mutedText}`}>
                          {ct.email || '—'} • {ct.mobile || '—'}
                        </div>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => removeContactMut.mutate(ct.id)}
                          className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== EMAIL TEMPLATES TAB ==================== */}
      {tab === 'email_templates' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold font-display">Mailing Templates</h2>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowTplForm(!showTplForm)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Email Template
              </button>
            )}
          </div>

          {showTplForm && (
            <form onSubmit={(e) => handleCreateTemplate(e, 'email')} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Template Name *</label>
                  <input required value={tplName} onChange={(e) => setTplName(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Mail Subject *</label>
                  <input required value={tplSubject} onChange={(e) => setTplSubject(e.target.value)} className={inputBg} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Email Body (HTML or Text)</label>
                <RichTextEditor value={tplBody} onChange={setTplBody} minHeight={180} />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                  Save Template
                </button>
              </div>
            </form>
          )}

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-2">Name</th>
                  <th className="py-2">Subject</th>
                  <th className="py-2">By</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(emailTplRes?.data ?? []).map((t) => (
                  <tr key={t.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                    <td className="py-2.5 font-medium">{t.name}</td>
                    <td className="py-2.5">{t.subject || '—'}</td>
                    <td className={`py-2.5 ${mutedText}`}>{t.creator?.name || '—'}</td>
                    <td className="py-2.5 text-right">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => deleteTplMut.mutate(t.id)}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== WHATSAPP TEMPLATES TAB ==================== */}
      {tab === 'whatsapp_templates' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold font-display">WhatsApp Templates (5 Formats)</h2>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowTplForm(!showTplForm)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add WhatsApp Template
              </button>
            )}
          </div>

          {showTplForm && (
            <form onSubmit={(e) => handleCreateTemplate(e, 'whatsapp')} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div>
                <label className={labelClass}>Template Name *</label>
                <input required value={tplName} onChange={(e) => setTplName(e.target.value)} className={inputBg} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx}>
                    <label className={labelClass}>Format {idx + 1} {idx === 0 ? '*' : '(Optional)'}</label>
                    <textarea
                      rows={3}
                      required={idx === 0}
                      value={waFormats[idx]}
                      onChange={(e) => {
                        const next = [...waFormats];
                        next[idx] = e.target.value;
                        setWaFormats(next);
                      }}
                      className={inputBg}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                  Save WhatsApp Template
                </button>
              </div>
            </form>
          )}

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Format 1</th>
                  <th className="py-2 pr-3">Other Formats</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(waTplRes?.data ?? []).map((t) => (
                  <tr key={t.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                    <td className="py-2.5 pr-3 font-medium">{t.name}</td>
                    <td className="py-2.5 pr-3 max-w-xs truncate">{t.whatsapp_formats?.[0] || t.body || '—'}</td>
                    <td className={`py-2.5 pr-3 ${mutedText}`}>{t.whatsapp_formats?.length ?? 1} format(s)</td>
                    <td className="py-2.5 text-right">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => deleteTplMut.mutate(t.id)}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== LANDING PAGES TAB ==================== */}
      {tab === 'landing_pages' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold font-display">Promotional Landing Pages</h2>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowLpForm(!showLpForm)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Landing Page
              </button>
            )}
          </div>

          {showLpForm && (
            <form onSubmit={handleCreateLandingPage} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Template / Page Name *</label>
                  <input required value={lpName} onChange={(e) => setLpName(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Banner Heading *</label>
                  <input required value={lpBannerHeading} onChange={(e) => setLpBannerHeading(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Banner Subheading</label>
                  <input value={lpBannerSub} onChange={(e) => setLpBannerSub(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Main Heading</label>
                  <input value={lpMainHeading} onChange={(e) => setLpMainHeading(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>CTA Button Text</label>
                  <input value={lpCta} onChange={(e) => setLpCta(e.target.value)} className={inputBg} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <RichTextEditor value={lpDesc} onChange={setLpDesc} minHeight={150} />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                  Publish Landing Page
                </button>
              </div>
            </form>
          )}

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Banner Heading</th>
                  <th className="py-2 pr-3">Views</th>
                  <th className="py-2 pr-3">Leads</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(lpRes?.data ?? []).map((lp) => {
                  const url = `${window.location.origin}/lp/${lp.slug}`;
                  return (
                    <tr key={lp.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{lp.name}</td>
                      <td className="py-2.5 pr-3">{lp.banner_heading}</td>
                      <td className="py-2.5 pr-3">{lp.views_count}</td>
                      <td className="py-2.5 pr-3">{lp.leads_count}</td>
                      <td className="py-2.5 pr-3">{lp.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(url);
                            addToast('Landing page URL copied!', 'success');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-500/10"
                          title="Copy Public URL"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={`/lp/${lp.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-500/10"
                          title="Preview Landing Page"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => deleteLpMut.mutate(lp.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
