import React, { useMemo, useState } from 'react';
import { MapPin, Hotel as HotelIcon, Car, UserCheck, Share2, Plus, AlertTriangle, Trash2, Search } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  useAddVendorRateBatchMutation,
  useAddVendorRateMutation,
  useCreateDestinationMutation,
  useCreateDriverMutation,
  useCreateHotelMutation,
  useCreateLeadSourceMutation,
  useCreateVehicleMutation,
  useDeleteDestinationMutation,
  useDeleteVendorRateMutation,
  useDestinationsQuery,
  useDriversQuery,
  useHotelsQuery,
  useLeadSourcesQuery,
  useRevealDriverLicenceMutation,
  useTransportRatesQuery,
  useUpdateHotelMutation,
  useVehiclesQuery,
  useVendorsQuery,
  VendorRateRecord,
} from '../../api/useStep4Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR, toLocalDateInputValue } from '../../utils/formatters';

type MasterTab = 'destinations' | 'hotels' | 'vehicles' | 'drivers' | 'lead_sources';

export default function SupplyMastersView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [tab, setTab] = useState<MasterTab>('destinations');
  const [search, setSearch] = useState('');
  const [revealedLicences, setRevealedLicences] = useState<Record<string, string>>({});

  // Create states
  const [destName, setDestName] = useState('');
  const [destLabel, setDestLabel] = useState('');
  const [destParent, setDestParent] = useState('');

  const [hotelName, setHotelName] = useState('');
  const [hotelVendor, setHotelVendor] = useState('');
  const [hotelDestId, setHotelDestId] = useState('');
  const [hotelCat, setHotelCat] = useState('4_star');
  const [hotelFilterDestId, setHotelFilterDestId] = useState('');
  const [hotelFilterCat, setHotelFilterCat] = useState('');
  const [rateHotelId, setRateHotelId] = useState<string | null>(null);
  const [hRateMode, setHRateMode] = useState<'matrix' | 'single' | 'service'>('matrix');
  const [hRoomCat, setHRoomCat] = useState('Deluxe Room');
  const [hSeasonName, setHSeasonName] = useState('');
  const [hMealPlan, setHMealPlan] = useState<'EP' | 'CP' | 'MAP' | 'AP'>('CP');
  const [hRoomRate, setHRoomRate] = useState('');
  const [hExtraRate, setHExtraRate] = useState('');
  const [hCnbRate, setHCnbRate] = useState('');
  const [hSvcName, setHSvcName] = useState('Candle Light Dinner');
  const [hSvcUnit, setHSvcUnit] = useState<'per_unit' | 'per_couple' | 'per_event' | 'per_person' | 'per_day' | 'per_night'>('per_couple');
  const [hSvcRate, setHSvcRate] = useState('');
  const [hSvcChildRate, setHSvcChildRate] = useState('');
  const [hRateFrom, setHRateFrom] = useState(() => toLocalDateInputValue(0));
  const [hRateTo, setHRateTo] = useState('');
  const [hMatrix, setHMatrix] = useState<Record<'EP' | 'CP' | 'MAP' | 'AP', { rate: string; extra: string; cwob: string }>>({
    EP: { rate: '', extra: '', cwob: '' },
    CP: { rate: '', extra: '', cwob: '' },
    MAP: { rate: '', extra: '', cwob: '' },
    AP: { rate: '', extra: '', cwob: '' },
  });

  const [vehVendor, setVehVendor] = useState('');
  const [vehCat, setVehCat] = useState('suv');
  const [vehReg, setVehReg] = useState('');
  const [vehCap, setVehCap] = useState(6);
  const [vehRateOpen, setVehRateOpen] = useState(false);
  const [vrVendorId, setVrVendorId] = useState('');
  const [vrVehCategory, setVrVehCategory] = useState('Innova Crysta');
  const [vrUnit, setVrUnit] = useState<'per_day' | 'per_trip'>('per_day');
  const [vrFrom, setVrFrom] = useState(() => toLocalDateInputValue(0));
  const [vrTo, setVrTo] = useState('');
  const [vrSeasons, setVrSeasons] = useState<Record<'Off Season' | 'Mid Season' | 'Peak Season', string>>({
    'Off Season': '',
    'Mid Season': '',
    'Peak Season': '',
  });

  const [drvVendor, setDrvVendor] = useState('');
  const [drvName, setDrvName] = useState('');
  const [drvMobile, setDrvMobile] = useState('');
  const [drvLic, setDrvLic] = useState('');
  const [drvExp, setDrvExp] = useState('');

  const [srcName, setSrcName] = useState('');

  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 });
  const { data: destRes } = useDestinationsQuery();
  const { data: hotelRes } = useHotelsQuery();
  const { data: vehRes } = useVehiclesQuery();
  const { data: transportRatesRes } = useTransportRatesQuery({}, tab === 'vehicles');
  const { data: drvRes } = useDriversQuery(can('drivers', 'view'));
  const { data: srcRes } = useLeadSourcesQuery();

  const createDestMut = useCreateDestinationMutation();
  const deleteDestMut = useDeleteDestinationMutation();
  const createHotelMut = useCreateHotelMutation();
  const addHotelRateMut = useAddVendorRateMutation();
  const addHotelRateBatchMut = useAddVendorRateBatchMutation();
  const deleteHotelRateMut = useDeleteVendorRateMutation();
  const createVehMut = useCreateVehicleMutation();
  const createDrvMut = useCreateDriverMutation();
  const revealLicMut = useRevealDriverLicenceMutation();
  const createSrcMut = useCreateLeadSourceMutation();
  const updateHotelMut = useUpdateHotelMutation();

  const vendors = vendorsRes?.data || [];
  const activeVendors = vendors.filter((v) => !v.status || v.status === 'active');
  const destinations = destRes?.data || [];
  const hotels = hotelRes?.data || [];
  const vehicles = vehRes?.data || [];
  const drivers = drvRes?.data || [];
  const leadSources = srcRes?.data || [];

  const q = search.trim().toLowerCase();
  const filteredDestinations = useMemo(
    () =>
      !q
        ? destinations
        : destinations.filter(
            (d) => d.name.toLowerCase().includes(q) || (d.state_country_label || '').toLowerCase().includes(q)
          ),
    [destinations, q]
  );
  const filteredHotels = useMemo(
    () =>
      hotels.filter((h) => {
        if (hotelFilterDestId && h.destination_id !== hotelFilterDestId) return false;
        if (hotelFilterCat && h.category !== hotelFilterCat) return false;
        if (!q) return true;
        return (
          h.name.toLowerCase().includes(q) ||
          (h.vendor?.name || '').toLowerCase().includes(q) ||
          (h.destination?.name || '').toLowerCase().includes(q)
        );
      }),
    [hotels, q, hotelFilterDestId, hotelFilterCat]
  );
  const filteredVehicles = useMemo(
    () =>
      !q
        ? vehicles
        : vehicles.filter(
            (v) => v.registration_no.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)
          ),
    [vehicles, q]
  );
  const filteredDrivers = useMemo(
    () =>
      !q
        ? drivers
        : drivers.filter((d) => d.name.toLowerCase().includes(q) || d.mobile.toLowerCase().includes(q)),
    [drivers, q]
  );
  const filteredSources = useMemo(
    () => (!q ? leadSources : leadSources.filter((s) => s.name.toLowerCase().includes(q))),
    [leadSources, q]
  );

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const itemBorder = isDark ? 'border-slate-800/60' : 'border-slate-200';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const tabs: Array<{ id: MasterTab; label: string; icon: React.ComponentType<{ className?: string }>; visible: boolean }> = [
    { id: 'destinations', label: `Destinations (${destinations.length})`, icon: MapPin, visible: true },
    { id: 'hotels', label: `Hotels (${hotels.length})`, icon: HotelIcon, visible: true },
    { id: 'vehicles', label: `Vehicles (${vehicles.length})`, icon: Car, visible: true },
    { id: 'drivers', label: `Drivers (${drivers.length})`, icon: UserCheck, visible: can('drivers', 'view') },
    { id: 'lead_sources', label: `Lead Sources (${leadSources.length})`, icon: Share2, visible: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display">Supply & CRM Masters</h1>
          <p className={`text-xs mt-1 ${mutedText}`}>
            SCR-095 · Destinations hierarchy, hotels, vehicles, restricted drivers, and lead sources.
          </p>
        </div>
        <div className="relative min-w-[220px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter current tab..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs
          .filter((t) => t.visible)
          .map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setSearch('');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                  tab === t.id ? 'bg-blue-600 border-blue-500 text-white' : `${cardBg} ${mutedText}`
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
      </div>

      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {tab === 'destinations' && (
          <>
            {can('suppliers', 'create') && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await createDestMut.mutateAsync({
                      parent_destination_id: destParent || null,
                      name: destName.trim(),
                      state_country_label: destLabel.trim(),
                    });
                    setDestName('');
                    setDestLabel('');
                    addToast('Destination added.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add destination', 'error');
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <select value={destParent} onChange={(e) => setDestParent(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Root Destination</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input required placeholder="Name (e.g. North Goa)" value={destName} onChange={(e) => setDestName(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <input required placeholder="State / Country (e.g. Goa, India)" value={destLabel} onChange={(e) => setDestLabel(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <button
                  type="submit"
                  disabled={createDestMut.isPending}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-blue-500 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" /> {createDestMut.isPending ? 'Adding...' : 'Add'}
                </button>
              </form>
            )}
            <div className="space-y-2 text-xs">
              {filteredDestinations.length === 0 ? (
                <div className={`py-6 text-center ${mutedText}`}>No destinations found.</div>
              ) : (
                filteredDestinations.map((d) => (
                  <div key={d.id} className={`p-3 rounded-xl border ${itemBorder} flex items-center justify-between ${d.parent_destination_id ? 'ml-6' : ''}`}>
                    <div>
                      <span className="font-semibold">{d.name}</span>
                      <span className={`${mutedText} ml-2`}>({d.state_country_label})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={d.is_active ? 'active' : 'inactive'} />
                      {can('suppliers', 'administer') && (
                        <button
                          type="button"
                          disabled={deleteDestMut.isPending}
                          onClick={async () => {
                            try {
                              await deleteDestMut.mutateAsync(d.id);
                              addToast(`Deleted ${d.name}`, 'info');
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Failed to delete destination', 'error');
                            }
                          }}
                          title="Delete destination"
                          className="p-1 rounded text-slate-400 hover:text-rose-500 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'hotels' && (
          <>
            {can('suppliers', 'create') && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await createHotelMut.mutateAsync({
                      vendor_id: hotelVendor,
                      destination_id: hotelDestId || null,
                      name: hotelName.trim(),
                      category: hotelCat,
                    });
                    setHotelName('');
                    addToast('Hotel added.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add hotel', 'error');
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <select required value={hotelVendor} onChange={(e) => setHotelVendor(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Vendor</option>
                  {activeVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <select value={hotelDestId} onChange={(e) => setHotelDestId(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Location / Destination</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input required placeholder="Hotel Name" value={hotelName} onChange={(e) => setHotelName(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <select value={hotelCat} onChange={(e) => setHotelCat(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="3_star">3 Star</option>
                  <option value="4_star">4 Star</option>
                  <option value="5_star">5 Star</option>
                  <option value="resort">Resort</option>
                  <option value="boutique">Boutique</option>
                </select>
                <button
                  type="submit"
                  disabled={createHotelMut.isPending}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createHotelMut.isPending ? 'Adding...' : 'Add Hotel'}
                </button>
              </form>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <select value={hotelFilterDestId} onChange={(e) => setHotelFilterDestId(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                <option value="">All Locations ({destinations.length})</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select value={hotelFilterCat} onChange={(e) => setHotelFilterCat(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                <option value="">All Star Categories</option>
                <option value="3_star">3 Star</option>
                <option value="4_star">4 Star</option>
                <option value="5_star">5 Star</option>
                <option value="resort">Resort</option>
                <option value="boutique">Boutique</option>
              </select>
              {(hotelFilterDestId || hotelFilterCat) && (
                <button
                  type="button"
                  onClick={() => { setHotelFilterDestId(''); setHotelFilterCat(''); }}
                  className="text-xs text-blue-500 hover:underline cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
            <div className="space-y-2 text-xs">
              {filteredHotels.length === 0 ? (
                <div className={`py-6 text-center ${mutedText}`}>No hotels found.</div>
              ) : (
                filteredHotels.map((h) => (
                  <div key={h.id} className={`p-3 rounded-xl border ${itemBorder} space-y-2`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {h.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-semibold uppercase">
                          {h.category.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${h.destination?.name ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300' : 'bg-slate-500/15 text-slate-500'}`}>
                          {h.destination?.name || 'Unassigned Location'}
                        </span>
                        <span className={mutedText}>· {h.vendor?.name}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {can('suppliers', 'edit') && (
                          <>
                            <select
                              aria-label={`Location for ${h.name}`}
                              value={h.destination_id || ''}
                              onChange={async (e) => {
                                try {
                                  await updateHotelMut.mutateAsync({ id: h.id, payload: { destination_id: e.target.value || null } });
                                  addToast('Hotel location updated.', 'success');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Failed to update hotel', 'error');
                                }
                              }}
                              className={`px-2 py-1 rounded-lg border text-[11px] ${inputBg}`}
                            >
                              <option value="">Assign Location...</option>
                              {destinations.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                              ))}
                            </select>
                            <select
                              aria-label={`Star category for ${h.name}`}
                              value={h.category}
                              onChange={async (e) => {
                                try {
                                  await updateHotelMut.mutateAsync({ id: h.id, payload: { category: e.target.value } });
                                  addToast('Star category updated.', 'success');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Failed to update category', 'error');
                                }
                              }}
                              className={`px-2 py-1 rounded-lg border text-[11px] ${inputBg}`}
                            >
                              <option value="3_star">3 Star</option>
                              <option value="4_star">4 Star</option>
                              <option value="5_star">5 Star</option>
                              <option value="resort">Resort</option>
                              <option value="boutique">Boutique</option>
                            </select>
                          </>
                        )}
                        {can('suppliers', 'edit') && (
                          <button
                            type="button"
                            onClick={() => setRateHotelId(rateHotelId === h.id ? null : h.id)}
                            className="px-2.5 py-1 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 text-[11px] font-semibold hover:bg-blue-600/25 cursor-pointer"
                          >
                            {rateHotelId === h.id ? 'Close Rate Form' : '+ Room / Service Rate'}
                          </button>
                        )}
                      </div>
                    </div>

                    {rateHotelId === h.id && (() => {
                      const PLANS = ['EP', 'CP', 'MAP', 'AP'] as const;
                      return (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          try {
                            if (hRateMode === 'service') {
                              if (!hSvcName.trim() || Number(hSvcRate || 0) <= 0) {
                                addToast('Enter a hotel service name and valid rate.', 'error');
                                return;
                              }
                              await addHotelRateMut.mutateAsync({
                                id: h.vendor_id,
                                payload: {
                                  rate_type: 'activity',
                                  hotel_id: h.id,
                                  activity_name: hSvcName.trim(),
                                  season_name: hSeasonName.trim() || null,
                                  pricing_unit: hSvcUnit,
                                  rate: hSvcRate,
                                  child_rate: hSvcChildRate || '0',
                                  effective_from: hRateFrom,
                                  effective_to: hRateTo || null,
                                },
                              });
                              setHSvcRate('');
                              setHSvcChildRate('');
                              addToast(`Saved "${hSvcName.trim()}" service rate for ${h.name}.`, 'success');
                              return;
                            }
                            if (hRateMode === 'matrix') {
                              const batch = PLANS.filter((p) => Number(hMatrix[p].rate || 0) > 0).map((p) => ({
                                rate_type: 'hotel' as const,
                                hotel_id: h.id,
                                room_category: hRoomCat.trim(),
                                meal_plan: p,
                                season_name: hSeasonName.trim() || null,
                                pricing_unit: 'per_night' as const,
                                rate: hMatrix[p].rate,
                                extra_person_rate: hMatrix[p].extra || '0',
                                child_without_bed_rate: hMatrix[p].cwob || '0',
                                effective_from: hRateFrom,
                                effective_to: hRateTo || null,
                              }));
                              if (batch.length === 0) {
                                addToast('Enter a room rate for at least one plan (EP / CP / MAP / AP).', 'error');
                                return;
                              }
                              await addHotelRateBatchMut.mutateAsync({ id: h.vendor_id, rates: batch });
                              setHMatrix({
                                EP: { rate: '', extra: '', cwob: '' },
                                CP: { rate: '', extra: '', cwob: '' },
                                MAP: { rate: '', extra: '', cwob: '' },
                                AP: { rate: '', extra: '', cwob: '' },
                              });
                              setRateHotelId(null);
                              addToast(`Saved ${batch.length} plan rate(s) for ${h.name}.`, 'success');
                              return;
                            }
                            await addHotelRateMut.mutateAsync({
                              id: h.vendor_id,
                              payload: {
                                rate_type: 'hotel',
                                hotel_id: h.id,
                                room_category: hRoomCat.trim(),
                                meal_plan: hMealPlan,
                                season_name: hSeasonName.trim() || null,
                                pricing_unit: 'per_night',
                                rate: hRoomRate,
                                extra_person_rate: hExtraRate || '0',
                                child_without_bed_rate: hCnbRate || '0',
                                effective_from: hRateFrom,
                                effective_to: hRateTo || null,
                              },
                            });
                            setHRoomRate('');
                            setHExtraRate('');
                            setHCnbRate('');
                            setRateHotelId(null);
                            addToast('Hotel room rate saved.', 'success');
                          } catch (err: unknown) {
                            addToast(err instanceof Error ? err.message : 'Failed to save hotel room rate', 'error');
                          }
                        }}
                        className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {hRateMode === 'service' ? (
                              <>
                                <input
                                  required
                                  list="hotel-service-presets"
                                  placeholder="Service (e.g. Candle Light Dinner)"
                                  value={hSvcName}
                                  onChange={(e) => setHSvcName(e.target.value)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs min-w-[210px] ${inputBg}`}
                                />
                                <datalist id="hotel-service-presets">
                                  <option value="Candle Light Dinner" />
                                  <option value="Room Decoration" />
                                  <option value="Honeymoon Bed Decoration" />
                                  <option value="Conference Arrangements" />
                                  <option value="Musical Concert" />
                                  <option value="Gala Dinner" />
                                  <option value="Cake / Floral Arrangement" />
                                  <option value="Bonfire & Music" />
                                  <option value="Airport Pick-up & Drop" />
                                </datalist>
                              </>
                            ) : (
                              <>
                                <input
                                  required
                                  list="hotel-room-cats"
                                  placeholder="Room (e.g. Deluxe Room)"
                                  value={hRoomCat}
                                  onChange={(e) => setHRoomCat(e.target.value)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                                />
                                <datalist id="hotel-room-cats">
                                  <option value="Standard Room" />
                                  <option value="Deluxe Room" />
                                  <option value="Super Deluxe Room" />
                                  <option value="Family Inter-Connected" />
                                  <option value="Suite Room" />
                                  <option value="Executive Suite" />
                                </datalist>
                              </>
                            )}
                            <input
                              placeholder="Season (optional)"
                              value={hSeasonName}
                              onChange={(e) => setHSeasonName(e.target.value)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            />
                          </div>
                          <div className="inline-flex flex-wrap rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[10px] font-semibold">
                            <button type="button" onClick={() => setHRateMode('matrix')} className={`px-2 py-1 cursor-pointer ${hRateMode === 'matrix' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>
                              EP/CP/MAP/AP Matrix
                            </button>
                            <button type="button" onClick={() => setHRateMode('single')} className={`px-2 py-1 cursor-pointer ${hRateMode === 'single' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>
                              Single Room
                            </button>
                            <button type="button" onClick={() => setHRateMode('service')} className={`px-2 py-1 cursor-pointer ${hRateMode === 'service' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>
                              Hotel Service / Event
                            </button>
                          </div>
                        </div>

                        {hRateMode === 'service' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <select
                              value={hSvcUnit}
                              onChange={(e) => setHSvcUnit(e.target.value as typeof hSvcUnit)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            >
                              <option value="per_couple">Per Couple</option>
                              <option value="per_unit">Flat / Per Setup</option>
                              <option value="per_event">Per Event</option>
                              <option value="per_person">Per Person</option>
                              <option value="per_day">Per Day</option>
                              <option value="per_night">Per Night</option>
                            </select>
                            <input
                              required
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Service Rate (INR)"
                              value={hSvcRate}
                              onChange={(e) => setHSvcRate(e.target.value)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`}
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Child Rate (Optional)"
                              value={hSvcChildRate}
                              onChange={(e) => setHSvcChildRate(e.target.value)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`}
                            />
                          </div>
                        ) : hRateMode === 'matrix' ? (
                          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                            <table className="w-full text-[11px]">
                              <thead className="bg-slate-100 dark:bg-slate-800/80">
                                <tr>
                                  <th className="text-left px-2 py-1">Component / Night</th>
                                  {PLANS.map((p) => (
                                    <th key={p} className="text-left px-2 py-1">{p}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                <tr>
                                  <td className="px-2 py-1 font-medium">Room Rate</td>
                                  {PLANS.map((p) => (
                                    <td key={p} className="px-1 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="INR"
                                        value={hMatrix[p].rate}
                                        onChange={(e) => setHMatrix((prev) => ({ ...prev, [p]: { ...prev[p], rate: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                                <tr>
                                  <td className="px-2 py-1 font-medium">Extra Bed / Person</td>
                                  {PLANS.map((p) => (
                                    <td key={p} className="px-1 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="INR"
                                        value={hMatrix[p].extra}
                                        onChange={(e) => setHMatrix((prev) => ({ ...prev, [p]: { ...prev[p], extra: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                                <tr>
                                  <td className="px-2 py-1 font-medium">CWOB</td>
                                  {PLANS.map((p) => (
                                    <td key={p} className="px-1 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="INR"
                                        value={hMatrix[p].cwob}
                                        onChange={(e) => setHMatrix((prev) => ({ ...prev, [p]: { ...prev[p], cwob: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <select value={hMealPlan} onChange={(e) => setHMealPlan(e.target.value as 'EP' | 'CP' | 'MAP' | 'AP')} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                              <option value="EP">EP (Room Only)</option>
                              <option value="CP">CP (Breakfast)</option>
                              <option value="MAP">MAP (Bkfst + Dinner)</option>
                              <option value="AP">AP (All Meals)</option>
                            </select>
                            <input required type="number" step="0.01" min="0" placeholder="Room / Night" value={hRoomRate} onChange={(e) => setHRoomRate(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            <input type="number" step="0.01" min="0" placeholder="Extra Person / Night" value={hExtraRate} onChange={(e) => setHExtraRate(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            <input type="number" step="0.01" min="0" placeholder="Child w/o Bed / Night" value={hCnbRate} onChange={(e) => setHCnbRate(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <input required type="date" value={hRateFrom} onChange={(e) => setHRateFrom(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          <input type="date" min={hRateFrom || undefined} value={hRateTo} onChange={(e) => setHRateTo(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          <button type="submit" disabled={addHotelRateMut.isPending || addHotelRateBatchMut.isPending} className={`col-span-2 px-3 py-1.5 rounded-lg text-white font-semibold cursor-pointer ${hRateMode === 'service' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'}`}>
                            {hRateMode === 'matrix' ? 'Save 4-Plan Tariff Matrix' : hRateMode === 'service' ? 'Save Service Rate' : 'Save Room Rate'}
                          </button>
                        </div>
                      </form>
                      );
                    })()}

                    {(h.rates || []).length > 0 && (() => {
                      const PLANS = ['EP', 'CP', 'MAP', 'AP'] as const;
                      const isServiceRate = (r: VendorRateRecord) => r.rate_type === 'activity' || Boolean(r.activity_name);
                      const roomRates = (h.rates || []).filter((r) => !isServiceRate(r));
                      const serviceRates = (h.rates || []).filter(isServiceRate);
                      const unitLabelMap: Record<string, string> = {
                        per_couple: 'Per Couple',
                        per_unit: 'Flat / Setup',
                        per_event: 'Per Event',
                        per_person: 'Per Person',
                        per_ticket: 'Per Ticket',
                        per_day: 'Per Day',
                        per_night: 'Per Night',
                        per_trip: 'Per Trip',
                      };
                      const grouped: Record<string, { label: string; season?: string; plans: Partial<Record<'EP' | 'CP' | 'MAP' | 'AP', VendorRateRecord>> }> = {};
                      for (const r of roomRates) {
                        const key = `${r.room_category || r.service}__${r.season_name || ''}`;
                        if (!grouped[key]) grouped[key] = { label: r.room_category || r.service, season: r.season_name || undefined, plans: {} };
                        const p = (r.meal_plan as 'EP' | 'CP' | 'MAP' | 'AP') || 'EP';
                        grouped[key].plans[p] = r;
                      }
                      return (
                      <div className="pt-1.5 space-y-2.5 border-t border-slate-200/70 dark:border-slate-800/70">
                        {roomRates.length > 0 && (
                        <>
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px]">
                            <thead className={mutedText}>
                              <tr className="border-b border-slate-200/70 dark:border-slate-800/70">
                                <th className="text-left py-1 pr-2">Room Type</th>
                                {PLANS.map((p) => (
                                  <th key={p} className="text-right py-1 px-1.5">{p}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
                              {Object.entries(grouped).map(([k, grp]) => (
                                <tr key={k}>
                                  <td className="py-1 pr-2 font-semibold">
                                    {grp.label}
                                    {grp.season && <span className="ml-1 text-[10px] text-amber-500">({grp.season})</span>}
                                  </td>
                                  {PLANS.map((p) => {
                                    const c = grp.plans[p];
                                    return (
                                      <td key={p} className="py-1 px-1.5 text-right font-mono">
                                        {c ? (
                                          <div>
                                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(c.rate)}</span>
                                            <div className="text-[9px] text-slate-400">EB:{formatINR(c.extra_person_rate || 0)} CWOB:{formatINR(c.child_without_bed_rate || 0)}</div>
                                          </div>
                                        ) : '—'}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {roomRates.map((r) => (
                          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                            <span>
                              <strong className="font-sans">{r.room_category || r.service}</strong>
                              {r.meal_plan ? ` (${r.meal_plan})` : ''}
                              {r.season_name ? ` [${r.season_name}]` : ''} — Room: {formatINR(r.rate)} · Extra: {formatINR(r.extra_person_rate || 0)} · CNB: {formatINR(r.child_without_bed_rate || 0)} / night
                            </span>
                            {can('suppliers', 'edit') && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await deleteHotelRateMut.mutateAsync({ vendorId: h.vendor_id, rateId: r.id });
                                    addToast('Hotel rate deleted.', 'info');
                                  } catch (err: unknown) {
                                    addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                                  }
                                }}
                                className="text-rose-500 hover:underline cursor-pointer font-sans"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        </>
                        )}

                        {serviceRates.length > 0 && (
                          <div className={`space-y-1.5 ${roomRates.length > 0 ? 'pt-2 border-t border-slate-200/70 dark:border-slate-800/70' : ''}`}>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Hotel Services &amp; Events ({serviceRates.length})
                            </div>
                            {serviceRates.map((r) => (
                              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <span>
                                  <strong className="font-sans">{r.activity_name || r.service}</strong>
                                  {r.season_name ? <span className="ml-1 text-[10px] text-amber-500 font-sans">[{r.season_name}]</span> : null}
                                  {' — '}
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(r.rate)}</span>
                                  <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-sans font-semibold">
                                    {unitLabelMap[r.pricing_unit || 'per_unit'] || r.pricing_unit}
                                  </span>
                                  {Number(r.child_rate || 0) > 0 && (
                                    <span className="ml-1.5 text-[10px] text-slate-400">Child: {formatINR(r.child_rate || 0)}</span>
                                  )}
                                </span>
                                {can('suppliers', 'edit') && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await deleteHotelRateMut.mutateAsync({ vendorId: h.vendor_id, rateId: r.id });
                                        addToast('Hotel service rate deleted.', 'info');
                                      } catch (err: unknown) {
                                        addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                                      }
                                    }}
                                    className="text-rose-500 hover:underline cursor-pointer font-sans"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      );
                    })()}
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'vehicles' && (
          <>
            {can('suppliers', 'create') && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await createVehMut.mutateAsync({
                      vendor_id: vehVendor,
                      category: vehCat,
                      registration_no: vehReg.trim(),
                      capacity: vehCap,
                    });
                    setVehReg('');
                    addToast('Vehicle added.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add vehicle', 'error');
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <select required value={vehVendor} onChange={(e) => setVehVendor(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Vendor</option>
                  {activeVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <select value={vehCat} onChange={(e) => setVehCat(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                  <option value="tempo_traveller">Tempo Traveller</option>
                  <option value="coach">Coach</option>
                </select>
                <input required placeholder="Reg No (MH01AB1234)" value={vehReg} onChange={(e) => setVehReg(e.target.value.toUpperCase())} className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                <input type="number" min={1} max={80} value={vehCap} onChange={(e) => setVehCap(Number(e.target.value))} className={`w-20 px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                <button
                  type="submit"
                  disabled={createVehMut.isPending}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createVehMut.isPending ? 'Adding...' : 'Add Vehicle'}
                </button>
              </form>
            )}
            <div className="space-y-2 text-xs">
              {filteredVehicles.length === 0 ? (
                <div className={`py-6 text-center ${mutedText}`}>No vehicles found.</div>
              ) : (
                filteredVehicles.map((v) => (
                  <div key={v.id} className={`p-3 rounded-xl border ${itemBorder} flex justify-between`}>
                    <span className={`font-mono font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      {v.registration_no} · <span className="capitalize">{v.category.replace('_', ' ')}</span> ({v.capacity} pax)
                    </span>
                    <StatusBadge status={v.status} />
                  </div>
                ))
              )}
            </div>

            {(() => {
              const SEASONS = ['Off Season', 'Mid Season', 'Peak Season'] as const;
              const groups: Record<string, { vendorName: string; vehicle: string; unit: string; seasons: Record<string, string | number> }> = {};
              for (const r of transportRatesRes?.data || []) {
                const vName = r.vendor?.name || 'Supplier';
                const veh = r.vehicle_category || r.service;
                const unit = r.pricing_unit || 'per_day';
                const key = `${vName}__${veh}__${unit}`;
                if (!groups[key]) groups[key] = { vendorName: vName, vehicle: veh, unit, seasons: {} };
                groups[key].seasons[r.season_name || 'Standard'] = r.rate;
              }
              return (
                <div className={`p-3.5 rounded-xl border ${itemBorder} space-y-3 text-xs`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">Supplier Vehicle Rental Rates (Off / Mid / Peak Season)</div>
                    {can('suppliers', 'edit') && (
                      <button
                        type="button"
                        onClick={() => setVehRateOpen((o) => !o)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer"
                      >
                        {vehRateOpen ? 'Close Form' : '+ Add Vehicle Rate Matrix'}
                      </button>
                    )}
                  </div>

                  {vehRateOpen && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!vrVendorId) {
                          addToast('Select a Transport / DMC vendor first.', 'error');
                          return;
                        }
                        const batch = SEASONS.filter((s) => Number(vrSeasons[s] || 0) > 0).map((s) => ({
                          rate_type: 'transport' as const,
                          vehicle_category: vrVehCategory.trim(),
                          season_name: s,
                          pricing_unit: vrUnit,
                          rate: vrSeasons[s],
                          effective_from: vrFrom,
                          effective_to: vrTo || null,
                        }));
                        if (batch.length === 0) {
                          addToast('Enter at least one season rate (Off / Mid / Peak).', 'error');
                          return;
                        }
                        try {
                          await addHotelRateBatchMut.mutateAsync({ id: vrVendorId, rates: batch });
                          setVrSeasons({ 'Off Season': '', 'Mid Season': '', 'Peak Season': '' });
                          setVehRateOpen(false);
                          addToast(`Saved ${batch.length} vehicle seasonal rate(s).`, 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Failed to save transport rates', 'error');
                        }
                      }}
                      className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
                    >
                      <select required value={vrVendorId} onChange={(e) => setVrVendorId(e.target.value)} className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                        <option value="">Select Transport / DMC Vendor *</option>
                        {vendors
                          .filter((v) => v.category === 'transport' || v.category === 'dmc')
                          .map((v) => (
                            <option key={v.id} value={v.id}>{v.name} ({v.category})</option>
                          ))}
                      </select>
                      <input
                        required
                        list="sm-veh-categories"
                        placeholder="Vehicle Category (e.g. Innova Crysta)"
                        value={vrVehCategory}
                        onChange={(e) => setVrVehCategory(e.target.value)}
                        className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                      />
                      <datalist id="sm-veh-categories">
                        <option value="Swift Dzire / Etios" />
                        <option value="Ertiga" />
                        <option value="Toyota Innova" />
                        <option value="Innova Crysta" />
                        <option value="Toyota Fortuner" />
                        <option value="Tempo Traveller 12 Seater" />
                        <option value="Tempo Traveller 17 Seater" />
                        <option value="Force Urbania" />
                        <option value="Mini Bus 27 Seater" />
                      </datalist>
                      <select value={vrUnit} onChange={(e) => setVrUnit(e.target.value as 'per_day' | 'per_trip')} className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                        <option value="per_day">Per Day</option>
                        <option value="per_trip">Per Trip</option>
                      </select>

                      {SEASONS.map((s) => (
                        <input
                          key={s}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder={`${s} (INR)`}
                          value={vrSeasons[s]}
                          onChange={(e) => setVrSeasons((p) => ({ ...p, [s]: e.target.value }))}
                          className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`}
                        />
                      ))}

                      <input required type="date" value={vrFrom} onChange={(e) => setVrFrom(e.target.value)} className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                      <input type="date" min={vrFrom || undefined} value={vrTo} onChange={(e) => setVrTo(e.target.value)} className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                      <button type="submit" disabled={addHotelRateBatchMut.isPending} className="col-span-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 cursor-pointer">
                        Save Vehicle Matrix
                      </button>
                    </form>
                  )}

                  {Object.keys(groups).length === 0 ? (
                    <div className={`py-3 text-center ${mutedText}`}>
                      No transport seasonal rates saved yet. Click &quot;+ Add Vehicle Rate Matrix&quot; above or open Vendors → Rates.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px]">
                        <thead className={mutedText}>
                          <tr className="border-b border-slate-200 dark:border-slate-800">
                            <th className="text-left py-1 pr-2">Vehicle Category</th>
                            <th className="text-left py-1 pr-2">Supplier</th>
                            {SEASONS.map((s) => (
                              <th key={s} className="text-right py-1 px-2">{s}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                          {Object.entries(groups).map(([k, g]) => (
                            <tr key={k}>
                              <td className="py-1.5 pr-2 font-semibold">{g.vehicle} <span className={`font-normal ${mutedText}`}>({g.unit === 'per_trip' ? 'Per Trip' : 'Per Day'})</span></td>
                              <td className={`py-1.5 pr-2 ${mutedText}`}>{g.vendorName}</td>
                              {SEASONS.map((s) => (
                                <td key={s} className="py-1.5 px-2 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                  {g.seasons[s] !== undefined ? formatINR(g.seasons[s]) : '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}
          </>
        )}

        {tab === 'drivers' && can('drivers', 'view') && (
          <>
            {can('drivers', 'create') && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await createDrvMut.mutateAsync({
                      vendor_id: drvVendor,
                      name: drvName.trim(),
                      mobile: drvMobile.trim(),
                      licence_ref: drvLic.trim(),
                      licence_expiry: drvExp,
                    });
                    setDrvName('');
                    setDrvMobile('');
                    setDrvLic('');
                    setDrvExp('');
                    addToast('Driver added (licence encrypted).', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add driver', 'error');
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <select required value={drvVendor} onChange={(e) => setDrvVendor(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Vendor</option>
                  {activeVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <input required placeholder="Driver Name" value={drvName} onChange={(e) => setDrvName(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <input required placeholder="Mobile" value={drvMobile} onChange={(e) => setDrvMobile(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                <input required placeholder="Licence Ref" value={drvLic} onChange={(e) => setDrvLic(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                <input required type="date" value={drvExp} onChange={(e) => setDrvExp(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <button
                  type="submit"
                  disabled={createDrvMut.isPending}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createDrvMut.isPending ? 'Adding...' : 'Add Driver'}
                </button>
              </form>
            )}
            <div className="space-y-2 text-xs">
              {filteredDrivers.length === 0 ? (
                <div className={`py-6 text-center ${mutedText}`}>No drivers found.</div>
              ) : (
                filteredDrivers.map((d) => {
                  const daysLeft = Math.ceil((new Date(d.licence_expiry).getTime() - Date.now()) / 86400000);
                  const expiringSoon = daysLeft <= 30;
                  return (
                    <div key={d.id} className={`p-3 rounded-xl border ${itemBorder} flex items-center justify-between gap-2`}>
                      <div>
                        <div className="font-semibold flex items-center gap-2">
                          <span>{d.name}</span>
                          {expiringSoon && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                                isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              <AlertTriangle className="h-3 w-3" /> Licence {daysLeft < 0 ? 'Expired' : 'Expiring Soon'}
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] font-mono ${mutedText}`}>
                          {d.mobile} · Exp: {formatDate(d.licence_expiry)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <span>{revealedLicences[d.id] ?? d.licence_ref_masked ?? '—'}</span>
                        {can('drivers', 'reveal') && !revealedLicences[d.id] && (
                          <button
                            type="button"
                            disabled={revealLicMut.isPending}
                            onClick={async () => {
                              try {
                                const r = await revealLicMut.mutateAsync(d.id);
                                setRevealedLicences((p) => ({ ...p, [d.id]: r.data.licence_ref }));
                                addToast('Licence revealed (audit-logged).', 'info');
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Failed to reveal licence', 'error');
                              }
                            }}
                            className={`px-2 py-1 rounded text-[11px] cursor-pointer disabled:opacity-50 ${
                              isDark ? 'bg-slate-800 text-blue-400 hover:bg-slate-700' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            }`}
                          >
                            Reveal
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {tab === 'lead_sources' && (
          <>
            {can('company', 'edit') && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await createSrcMut.mutateAsync(srcName.trim());
                    setSrcName('');
                    addToast('Lead source added.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to add lead source', 'error');
                  }
                }}
                className="flex gap-2"
              >
                <input required placeholder="Source Name" value={srcName} onChange={(e) => setSrcName(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <button
                  type="submit"
                  disabled={createSrcMut.isPending}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createSrcMut.isPending ? 'Adding...' : 'Add Source'}
                </button>
              </form>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {filteredSources.length === 0 ? (
                <div className={`col-span-full py-6 text-center ${mutedText}`}>No lead sources found.</div>
              ) : (
                filteredSources.map((s) => (
                  <div key={s.id} className={`p-3 rounded-xl border ${itemBorder} flex items-center justify-between`}>
                    <span className="font-medium">{s.name}</span>
                    <StatusBadge status={s.is_active ? 'active' : 'inactive'} />
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
