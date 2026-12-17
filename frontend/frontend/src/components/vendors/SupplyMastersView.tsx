import React, { useMemo, useState } from 'react';
import { MapPin, Hotel as HotelIcon, Car, UserCheck, Share2, Plus, AlertTriangle, Trash2, Search } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  useCreateDestinationMutation,
  useCreateDriverMutation,
  useCreateHotelMutation,
  useCreateLeadSourceMutation,
  useCreateVehicleMutation,
  useDeleteDestinationMutation,
  useDestinationsQuery,
  useDriversQuery,
  useHotelsQuery,
  useLeadSourcesQuery,
  useRevealDriverLicenceMutation,
  useVehiclesQuery,
  useVendorsQuery,
} from '../../api/useStep4Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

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
  const [hotelCat, setHotelCat] = useState('4_star');

  const [vehVendor, setVehVendor] = useState('');
  const [vehCat, setVehCat] = useState('suv');
  const [vehReg, setVehReg] = useState('');
  const [vehCap, setVehCap] = useState(6);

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
  const { data: drvRes } = useDriversQuery(can('drivers', 'view'));
  const { data: srcRes } = useLeadSourcesQuery();

  const createDestMut = useCreateDestinationMutation();
  const deleteDestMut = useDeleteDestinationMutation();
  const createHotelMut = useCreateHotelMutation();
  const createVehMut = useCreateVehicleMutation();
  const createDrvMut = useCreateDriverMutation();
  const revealLicMut = useRevealDriverLicenceMutation();
  const createSrcMut = useCreateLeadSourceMutation();

  const vendors = vendorsRes?.data || [];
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
      !q
        ? hotels
        : hotels.filter(
            (h) => h.name.toLowerCase().includes(q) || (h.vendor?.name || '').toLowerCase().includes(q)
          ),
    [hotels, q]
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
                    await createHotelMut.mutateAsync({ vendor_id: hotelVendor, name: hotelName.trim(), category: hotelCat });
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
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <input required placeholder="Hotel Name" value={hotelName} onChange={(e) => setHotelName(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                <select value={hotelCat} onChange={(e) => setHotelCat(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                  <option value="3_star">3 Star</option>
                  <option value="4_star">4 Star</option>
                  <option value="5_star">5 Star</option>
                  <option value="resort">Resort</option>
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
            <div className="space-y-2 text-xs">
              {filteredHotels.length === 0 ? (
                <div className={`py-6 text-center ${mutedText}`}>No hotels found.</div>
              ) : (
                filteredHotels.map((h) => (
                  <div key={h.id} className={`p-3 rounded-xl border ${itemBorder} flex justify-between`}>
                    <span className="font-semibold">
                      {h.name} ({h.category.replace('_', ' ')})
                    </span>
                    <span className={mutedText}>{h.vendor?.name}</span>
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
                  {vendors.map((v) => (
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
                  {vendors.map((v) => (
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
