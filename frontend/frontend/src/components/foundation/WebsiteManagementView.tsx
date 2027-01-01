import React, { useEffect, useState } from 'react';
import {
  Globe,
  FileText,
  Image,
  MapPin,
  BookOpen,
  Camera,
  Quote,
  Tag,
  Plus,
  Save,
  Trash2,
  Pencil,
  Loader2,
} from 'lucide-react';
import {
  WebsiteBannerRecord,
  WebsiteBlogRecord,
  WebsiteCmsPageRecord,
  WebsiteDestinationRecord,
  WebsiteGalleryPhotoRecord,
  WebsitePackageThemeRecord,
  WebsiteSettingsData,
  WebsiteTestimonialRecord,
  useCreateWebsiteItemMutation,
  useDeleteWebsiteItemMutation,
  useUpdateWebsiteItemMutation,
  useUpdateWebsiteSettingsMutation,
  useWebsiteListQuery,
  useWebsiteSettingsQuery,
} from '../../api/useWebsiteApi';
import { useAuthStore } from '../../store/authStore';
import RichTextEditor from '../common/RichTextEditor';

type TabKey = 'settings' | 'cms' | 'banners' | 'destinations' | 'blogs' | 'gallery' | 'testimonials' | 'themes';

const EMPTY_SETTINGS: WebsiteSettingsData = {
  company_name: '',
  logo_url: '',
  favicon_url: '',
  contact_phone: '',
  contact_email: '',
  whatsapp_number: '',
  query_email: '',
  contact_address: '',
  meta_title: '',
  meta_keywords: '',
  meta_description: '',
  header_script: '',
  footer_script: '',
  facebook_url: '',
  instagram_url: '',
  youtube_url: '',
};

export default function WebsiteManagementView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const canEdit = can('company', 'edit');

  const [tab, setTab] = useState<TabKey>('settings');
  const [keyword, setKeyword] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Settings
  const { data: settingsRes, isLoading: settingsLoading, isError: settingsError, error: settingsErrObj } = useWebsiteSettingsQuery();
  const updateSettingsMut = useUpdateWebsiteSettingsMutation();
  const [formSettings, setFormSettings] = useState<WebsiteSettingsData>(EMPTY_SETTINGS);

  useEffect(() => {
    if (settingsRes?.data) {
      setFormSettings({ ...EMPTY_SETTINGS, ...settingsRes.data });
    }
  }, [settingsRes]);

  // Lists
  const cmsQuery = useWebsiteListQuery<WebsiteCmsPageRecord>('cms-pages', keyword || undefined);
  const bannersQuery = useWebsiteListQuery<WebsiteBannerRecord>('banners', keyword || undefined);
  const destQuery = useWebsiteListQuery<WebsiteDestinationRecord>('destinations', keyword || undefined);
  const blogsQuery = useWebsiteListQuery<WebsiteBlogRecord>('blogs', keyword || undefined);
  const galleryQuery = useWebsiteListQuery<WebsiteGalleryPhotoRecord>('gallery', keyword || undefined);
  const testiQuery = useWebsiteListQuery<WebsiteTestimonialRecord>('testimonials', keyword || undefined);
  const themesQuery = useWebsiteListQuery<WebsitePackageThemeRecord>('themes', keyword || undefined);

  // Mutations
  const createCmsMut = useCreateWebsiteItemMutation('cms-pages');
  const updateCmsMut = useUpdateWebsiteItemMutation('cms-pages');
  const deleteCmsMut = useDeleteWebsiteItemMutation('cms-pages');

  const createBannerMut = useCreateWebsiteItemMutation('banners');
  const updateBannerMut = useUpdateWebsiteItemMutation('banners');
  const deleteBannerMut = useDeleteWebsiteItemMutation('banners');

  const createDestMut = useCreateWebsiteItemMutation('destinations');
  const updateDestMut = useUpdateWebsiteItemMutation('destinations');
  const deleteDestMut = useDeleteWebsiteItemMutation('destinations');

  const createBlogMut = useCreateWebsiteItemMutation('blogs');
  const updateBlogMut = useUpdateWebsiteItemMutation('blogs');
  const deleteBlogMut = useDeleteWebsiteItemMutation('blogs');

  const createGalleryMut = useCreateWebsiteItemMutation('gallery');
  const deleteGalleryMut = useDeleteWebsiteItemMutation('gallery');

  const createTestiMut = useCreateWebsiteItemMutation('testimonials');
  const deleteTestiMut = useDeleteWebsiteItemMutation('testimonials');

  const createThemeMut = useCreateWebsiteItemMutation('themes');
  const deleteThemeMut = useDeleteWebsiteItemMutation('themes');

  // Shared form fields
  const [title, setTitle] = useState('');
  const [subField, setSubField] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [pageType, setPageType] = useState<'header' | 'footer' | 'page'>('page');
  const [rating, setRating] = useState(5);

  const resetForm = () => {
    setTitle('');
    setSubField('');
    setPhotoUrl('');
    setBodyText('');
    setPageType('page');
    setRating(5);
    setEditingId(null);
    setShowForm(false);
  };

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark
    ? 'w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs disabled:opacity-60'
    : 'w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs disabled:opacity-60';
  const labelClass = `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`;
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const isSavingItem =
    createCmsMut.isPending ||
    updateCmsMut.isPending ||
    createBannerMut.isPending ||
    updateBannerMut.isPending ||
    createDestMut.isPending ||
    updateDestMut.isPending ||
    createBlogMut.isPending ||
    updateBlogMut.isPending ||
    createGalleryMut.isPending ||
    createTestiMut.isPending ||
    createThemeMut.isPending;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    try {
      await updateSettingsMut.mutateAsync(formSettings);
      addToast('Website settings saved.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save website settings', 'error');
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    try {
      if (tab === 'cms') {
        const payload = {
          name: title.trim(),
          page_type: pageType,
          photo_url: photoUrl.trim() || undefined,
          content: bodyText.trim() || undefined,
        };
        if (editingId) await updateCmsMut.mutateAsync({ id: editingId, payload });
        else await createCmsMut.mutateAsync(payload);
      } else if (tab === 'banners') {
        const payload = {
          name: title.trim(),
          subtitle: subField.trim() || undefined,
          photo_url: photoUrl.trim() || undefined,
          cta_link: bodyText.trim() || undefined,
        };
        if (editingId) await updateBannerMut.mutateAsync({ id: editingId, payload });
        else await createBannerMut.mutateAsync(payload);
      } else if (tab === 'destinations') {
        const payload = {
          name: title.trim(),
          tagline: subField.trim() || undefined,
          photo_url: photoUrl.trim() || undefined,
          description: bodyText.trim() || undefined,
        };
        if (editingId) await updateDestMut.mutateAsync({ id: editingId, payload });
        else await createDestMut.mutateAsync(payload);
      } else if (tab === 'blogs') {
        const payload = {
          name: title.trim(),
          excerpt: subField.trim() || undefined,
          photo_url: photoUrl.trim() || undefined,
          content: bodyText.trim() || undefined,
        };
        if (editingId) await updateBlogMut.mutateAsync({ id: editingId, payload });
        else await createBlogMut.mutateAsync(payload);
      } else if (tab === 'gallery') {
        await createGalleryMut.mutateAsync({
          title: title.trim(),
          category: subField.trim() || undefined,
          photo_url: photoUrl.trim() || undefined,
        });
      } else if (tab === 'testimonials') {
        await createTestiMut.mutateAsync({
          name: title.trim(),
          destination: subField.trim() || undefined,
          photo_url: photoUrl.trim() || undefined,
          rating,
          quote: bodyText.trim(),
        });
      } else if (tab === 'themes') {
        await createThemeMut.mutateAsync({
          name: title.trim(),
          photo_url: photoUrl.trim() || undefined,
          description: bodyText.trim() || undefined,
        });
      }
      resetForm();
      addToast('Saved successfully.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save item', 'error');
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'settings', label: 'Website Setting', icon: Globe },
    { key: 'cms', label: 'CMS Pages', icon: FileText },
    { key: 'banners', label: 'Home Banners', icon: Image },
    { key: 'destinations', label: 'Destinations', icon: MapPin },
    { key: 'blogs', label: 'Blog', icon: BookOpen },
    { key: 'gallery', label: 'Photo Gallery', icon: Camera },
    { key: 'testimonials', label: 'Testimonials', icon: Quote },
    { key: 'themes', label: 'Package Themes', icon: Tag },
  ];

  const activeListQuery =
    tab === 'cms'
      ? cmsQuery
      : tab === 'banners'
      ? bannersQuery
      : tab === 'destinations'
      ? destQuery
      : tab === 'blogs'
      ? blogsQuery
      : tab === 'gallery'
      ? galleryQuery
      : tab === 'testimonials'
      ? testiQuery
      : tab === 'themes'
      ? themesQuery
      : null;

  const activeTabLabel = tabs.find((t) => t.key === tab)?.label ?? 'Items';
  const activeCount = activeListQuery?.data?.data?.length ?? 0;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Globe className="h-6 w-6 text-blue-500" />
            Website & CMS Management
          </h1>
          <p className={`text-xs mt-1 ${mutedText}`}>
            Manage website branding, contact details, SEO, scripts, CMS pages, home banners, destinations, blogs, gallery, testimonials, and package themes.
          </p>
        </div>
        {tab !== 'settings' && (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={`Search ${activeTabLabel}...`}
              className="px-3 py-2 rounded-xl border border-slate-700/60 bg-transparent text-xs w-48"
            />
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  if (showForm && !editingId) {
                    resetForm();
                  } else {
                    resetForm();
                    setShowForm(true);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add New
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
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
                resetForm();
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

      {/* ==================== WEBSITE SETTINGS ==================== */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-5">
          {settingsError && (
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
              {settingsErrObj instanceof Error ? settingsErrObj.message : 'Failed to load website settings.'}
            </div>
          )}
          {settingsLoading ? (
            <div className={`py-12 text-center text-xs ${mutedText}`}>Loading website settings...</div>
          ) : (
            <>
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <h2 className="text-sm font-bold font-display">Brand & Media</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Company Name *</label>
                    <input
                      required
                      disabled={!canEdit}
                      value={formSettings.company_name}
                      onChange={(e) => setFormSettings({ ...formSettings, company_name: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Website Logo URL</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.logo_url}
                      onChange={(e) => setFormSettings({ ...formSettings, logo_url: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Favicon URL</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.favicon_url}
                      onChange={(e) => setFormSettings({ ...formSettings, favicon_url: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <h2 className="text-sm font-bold font-display">Contact & Social Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className={labelClass}>Contact Phone</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.contact_phone}
                      onChange={(e) => setFormSettings({ ...formSettings, contact_phone: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Contact Email</label>
                    <input
                      type="email"
                      disabled={!canEdit}
                      value={formSettings.contact_email}
                      onChange={(e) => setFormSettings({ ...formSettings, contact_email: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp Number</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.whatsapp_number}
                      onChange={(e) => setFormSettings({ ...formSettings, whatsapp_number: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Contact Form Email</label>
                    <input
                      type="email"
                      disabled={!canEdit}
                      value={formSettings.query_email}
                      onChange={(e) => setFormSettings({ ...formSettings, query_email: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Facebook URL</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.facebook_url}
                      onChange={(e) => setFormSettings({ ...formSettings, facebook_url: e.target.value })}
                      placeholder="https://facebook.com/..."
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Instagram URL</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.instagram_url}
                      onChange={(e) => setFormSettings({ ...formSettings, instagram_url: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>YouTube URL</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.youtube_url}
                      onChange={(e) => setFormSettings({ ...formSettings, youtube_url: e.target.value })}
                      placeholder="https://youtube.com/..."
                      className={inputBg}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Contact Address</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={formSettings.contact_address}
                    onChange={(e) => setFormSettings({ ...formSettings, contact_address: e.target.value })}
                    className={inputBg}
                  />
                </div>
              </div>

              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <h2 className="text-sm font-bold font-display">Home Page SEO & Scripts</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Meta Title</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.meta_title}
                      onChange={(e) => setFormSettings({ ...formSettings, meta_title: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Meta Keywords</label>
                    <input
                      disabled={!canEdit}
                      value={formSettings.meta_keywords}
                      onChange={(e) => setFormSettings({ ...formSettings, meta_keywords: e.target.value })}
                      className={inputBg}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Meta Description</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={formSettings.meta_description}
                    onChange={(e) => setFormSettings({ ...formSettings, meta_description: e.target.value })}
                    className={inputBg}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Header Script (GA4 / Meta Pixel)</label>
                    <textarea
                      rows={3}
                      disabled={!canEdit}
                      value={formSettings.header_script}
                      onChange={(e) => setFormSettings({ ...formSettings, header_script: e.target.value })}
                      className={`${inputBg} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Footer Script (Chat Widget)</label>
                    <textarea
                      rows={3}
                      disabled={!canEdit}
                      value={formSettings.footer_script}
                      onChange={(e) => setFormSettings({ ...formSettings, footer_script: e.target.value })}
                      className={`${inputBg} font-mono`}
                    />
                  </div>
                </div>
              </div>

              {canEdit && (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updateSettingsMut.isPending}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2"
                  >
                    {updateSettingsMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Website Settings
                  </button>
                </div>
              )}
            </>
          )}
        </form>
      )}

      {/* ==================== CREATE / EDIT FORM ==================== */}
      {tab !== 'settings' && showForm && canEdit && (
        <form onSubmit={handleSaveItem} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
          <h3 className="text-sm font-bold">
            {editingId ? `Edit ${activeTabLabel}` : `Add ${activeTabLabel}`}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>
                {tab === 'gallery' ? 'Photo Title *' : tab === 'testimonials' ? 'Client Name *' : 'Name / Title *'}
              </label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputBg} />
            </div>
            {tab === 'cms' ? (
              <div>
                <label className={labelClass}>Page Type</label>
                <select
                  value={pageType}
                  onChange={(e) => setPageType(e.target.value as 'header' | 'footer' | 'page')}
                  className={inputBg}
                >
                  <option value="page">Standard Page</option>
                  <option value="header">Header Menu</option>
                  <option value="footer">Footer Link</option>
                </select>
              </div>
            ) : tab !== 'themes' ? (
              <div>
                <label className={labelClass}>
                  {tab === 'banners'
                    ? 'Subtitle'
                    : tab === 'destinations'
                    ? 'Tagline'
                    : tab === 'blogs'
                    ? 'Excerpt'
                    : tab === 'gallery'
                    ? 'Category'
                    : 'Destination'}
                </label>
                <input value={subField} onChange={(e) => setSubField(e.target.value)} className={inputBg} />
              </div>
            ) : null}
            <div>
              <label className={labelClass}>Image / Photo URL</label>
              <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} className={inputBg} />
            </div>
          </div>

          {tab === 'testimonials' && (
            <div className="w-40">
              <label className={labelClass}>Rating (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value) || 5)}
                className={inputBg}
              />
            </div>
          )}

          {tab !== 'gallery' && (
            <div>
              <label className={labelClass}>
                {tab === 'banners' ? 'CTA Link URL' : tab === 'testimonials' ? 'Client Quote *' : 'Content / Description'}
              </label>
              {tab === 'banners' ? (
                <input
                  type="text"
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder="https://..."
                  className={inputBg}
                />
              ) : (
                <RichTextEditor
                  value={bodyText}
                  onChange={setBodyText}
                  minHeight={160}
                  placeholder={tab === 'testimonials' ? 'Write client testimonial...' : 'Write formatted content...'}
                />
              )}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl border border-slate-700 text-xs">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingItem}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              {isSavingItem && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      )}

      {/* ==================== LIST TABLES ==================== */}
      {tab !== 'settings' && (
        <div className={`rounded-2xl border p-5 ${cardBg}`}>
          {activeListQuery?.isError && (
            <div className="mb-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
              {activeListQuery.error instanceof Error ? activeListQuery.error.message : `Failed to load ${activeTabLabel}.`}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-2 pr-3">Name / Title</th>
                  <th className="py-2 pr-3">Details</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeListQuery?.isLoading ? (
                  <tr>
                    <td colSpan={4} className={`py-8 text-center ${mutedText}`}>
                      Loading {activeTabLabel}...
                    </td>
                  </tr>
                ) : activeCount === 0 ? (
                  <tr>
                    <td colSpan={4} className={`py-8 text-center ${mutedText}`}>
                      No {activeTabLabel} found. {canEdit ? 'Click "Add New" above to create one.' : ''}
                    </td>
                  </tr>
                ) : null}

                {tab === 'cms' &&
                  (cmsQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>/{item.slug} • {item.page_type}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-1">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setTitle(item.name);
                                setPageType(item.page_type);
                                setPhotoUrl(item.photo_url || '');
                                setBodyText(item.content || '');
                                setShowForm(true);
                              }}
                              className="p-1.5 text-blue-400"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => deleteCmsMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'banners' &&
                  (bannersQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.subtitle || item.cta_link || '—'}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-1">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setTitle(item.name);
                                setSubField(item.subtitle || '');
                                setPhotoUrl(item.photo_url || '');
                                setBodyText(item.cta_link || '');
                                setShowForm(true);
                              }}
                              className="p-1.5 text-blue-400"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => deleteBannerMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'destinations' &&
                  (destQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.tagline || '—'}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-1">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setTitle(item.name);
                                setSubField(item.tagline || '');
                                setPhotoUrl(item.photo_url || '');
                                setBodyText(item.description || '');
                                setShowForm(true);
                              }}
                              className="p-1.5 text-blue-400"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => deleteDestMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'blogs' &&
                  (blogsQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.excerpt || item.slug}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right flex justify-end gap-1">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setTitle(item.name);
                                setSubField(item.excerpt || '');
                                setPhotoUrl(item.photo_url || '');
                                setBodyText(item.content || '');
                                setShowForm(true);
                              }}
                              className="p-1.5 text-blue-400"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => deleteBlogMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'gallery' &&
                  (galleryQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.title}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.category || 'General'}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right">
                        {canEdit && (
                          <button type="button" onClick={() => deleteGalleryMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'testimonials' &&
                  (testiQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name} ({item.rating}★)</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.destination ? `${item.destination} — ` : ''}{item.quote}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right">
                        {canEdit && (
                          <button type="button" onClick={() => deleteTestiMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                {tab === 'themes' &&
                  (themesQuery.data?.data ?? []).map((item) => (
                    <tr key={item.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{item.name}</td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>{item.description || '—'}</td>
                      <td className="py-2.5 pr-3">{item.status}</td>
                      <td className="py-2.5 text-right">
                        {canEdit && (
                          <button type="button" onClick={() => deleteThemeMut.mutate(item.id)} className="p-1.5 text-rose-400" title="Delete">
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
    </div>
  );
}
