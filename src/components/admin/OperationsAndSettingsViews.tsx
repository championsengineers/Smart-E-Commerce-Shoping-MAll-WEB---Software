import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Car,
  Check,
  Copy,
  Database,
  KeyRound,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { useMall } from '../../context/MallContext';
import { getSupabaseProjectHost } from '../../lib/supabase';
import {
  CctvCamera,
  EmployeeRecord,
  Feedback,
  Offer,
  ParkingRecord,
  StaffMember,
  StaffRole,
} from '../../types/mall';
import { formatINR } from '../../utils/exportReports';

export function OffersManagementView() {
  const { offers, saveOffer, deleteOffer } = useMall();
  const [form, setForm] = useState<Partial<Offer>>({
    offerType: 'festival',
    discountPercent: 15,
    maxDiscount: 1500,
    minPurchase: 1000,
    usageLimit: 500,
    categoryId: 'all',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '2027-01-31',
    active: true,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.couponCode) return;
    await saveOffer({
      id: form.id || `offer-${Date.now()}`,
      title: form.title,
      description: form.description || `${form.discountPercent}% promotional savings`,
      offerType: form.offerType || 'flat',
      couponCode: form.couponCode.toUpperCase(),
      discountPercent: Number(form.discountPercent) || 10,
      maxDiscount: Number(form.maxDiscount) || 1000,
      minPurchase: Number(form.minPurchase) || 0,
      categoryId: form.categoryId || 'all',
      usageLimit: Number(form.usageLimit) || 500,
      usedCount: form.usedCount || 0,
      startDate: form.startDate || '',
      endDate: form.endDate || '',
      active: form.active ?? true,
      createdAt: new Date().toISOString(),
    });
    setForm({
      offerType: 'festival',
      discountPercent: 15,
      maxDiscount: 1500,
      minPurchase: 1000,
      usageLimit: 500,
      categoryId: 'all',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2027-01-31',
      active: true,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
      >
        <h3 className="text-base font-bold">Create / Edit Offer</h3>
        <input
          required
          placeholder="Offer Title"
          value={form.title || ''}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.offerType}
            onChange={(e) => setForm({ ...form, offerType: e.target.value as Offer['offerType'] })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            <option value="daily">Daily Deal</option>
            <option value="weekly">Weekly Offer</option>
            <option value="monthly">Monthly Offer</option>
            <option value="festival">Festival Offer</option>
            <option value="clearance">Clearance Sale</option>
            <option value="bogo">Buy 1 Get 1</option>
            <option value="flat">Flat %</option>
            <option value="flash">Flash Sale</option>
            <option value="first_order">First Order</option>
            <option value="loyalty">Loyalty Reward</option>
          </select>
          <input
            required
            placeholder="COUPON CODE"
            value={form.couponCode || ''}
            onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
            className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            placeholder="Disc %"
            value={form.discountPercent ?? 10}
            onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={form.maxDiscount ?? 1000}
            onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="number"
            placeholder="Min ₹"
            value={form.minPurchase ?? 500}
            onChange={(e) => setForm({ ...form, minPurchase: Number(e.target.value) })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={form.startDate || ''}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="date"
            value={form.endDate || ''}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Description"
          value={form.description || ''}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
        <button type="submit" className="w-full py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg">
          Publish Offer
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {offers.map((o) => (
          <div
            key={o.id}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-blue-700">{o.couponCode}</span>
                <span className="text-slate-400">·</span>
                <span className="uppercase text-orange-600 font-semibold">{o.offerType}</span>
                <span className="text-slate-400">·</span>
                <span className="tabular-nums">
                  Used {o.usedCount}/{o.usageLimit}
                </span>
              </div>
              <p className="text-sm font-bold mt-1">{o.title}</p>
              <p className="text-xs text-slate-500">
                {o.discountPercent}% off · Ends {o.endDate}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => saveOffer({ ...o, active: !o.active })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                  o.active ? 'border-emerald-400 text-emerald-700' : 'border-slate-300 text-slate-500'
                }`}
              >
                {o.active ? 'Active' : 'Paused'}
              </button>
              <button
                onClick={() => deleteOffer(o.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BirthdayOffersView() {
  const { birthdayConfig, updateBirthdayConfig } = useMall();
  const [form, setForm] = useState(birthdayConfig);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateBirthdayConfig(form);
      }}
      className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
    >
      <h3 className="text-lg font-bold">Birthday Month Customer Offer Configuration</h3>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
        />
        <span>Enable Automatic Birthday Month Coupons</span>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">Coupon Code</label>
          <input
            value={form.couponCode}
            onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Discount %</label>
          <input
            type="number"
            min={1}
            max={80}
            value={form.discountPercent}
            onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Validity (Days)</label>
          <input
            type="number"
            min={1}
            max={60}
            value={form.validityDays}
            onChange={(e) => setForm({ ...form, validityDays: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">Greeting Headline</label>
        <input
          value={form.greetingTitle}
          onChange={(e) => setForm({ ...form, greetingTitle: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">Greeting Message</label>
        <textarea
          rows={2}
          value={form.greetingMessage}
          onChange={(e) => setForm({ ...form, greetingMessage: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
      </div>
      <button type="submit" className="px-5 py-2.5 bg-purple-700 text-white text-xs font-semibold rounded-lg">
        Save Birthday Offer Settings
      </button>
    </form>
  );
}

export function CctvManagementView() {
  const {
    cctvCameras,
    saveCctvCamera,
    securityLogs,
    addSecurityLog,
    resolveSecurityLog,
    serverIntegrations,
    userProfile,
  } = useMall();

  const [selectedCam, setSelectedCam] = useState<CctvCamera | null>(cctvCameras[0] || null);
  const [incidentTitle, setIncidentTitle] = useState('');
  const [incidentDesc, setIncidentDesc] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');

  const handleLogIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentTitle.trim() || !selectedCam) return;
    await addSecurityLog({
      cameraId: selectedCam.id,
      cameraName: selectedCam.name,
      location: selectedCam.location,
      severity,
      incidentTitle: incidentTitle.trim(),
      description: incidentDesc.trim(),
      reportedByUid: userProfile?.uid || 'security',
      reportedByName: userProfile?.fullName || 'Security Officer',
      status: 'open',
      incidentTime: new Date().toISOString(),
    });
    setIncidentTitle('');
    setIncidentDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <Shield className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Authorized CCTV & NVR Integration Boundary</p>
          <p className="mt-0.5">
            {serverIntegrations.cctvConfigured
              ? 'NVR gateway connected via server environment. Streams require valid HLS/WebRTC endpoint configuration per camera.'
              : 'No NVR/IP camera gateway configured (CCTV_NVR_GATEWAY_URL unset). Camera feeds remain cleanly offline — simulated video footage is strictly prohibited.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera Feed Monitor + Selected Config */}
        <div className="lg:col-span-7 space-y-4">
          {selectedCam && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="aspect-video bg-slate-950 text-slate-300 flex flex-col items-center justify-center p-6 text-center">
                {selectedCam.streamEndpoint && selectedCam.status === 'online' ? (
                  <div className="space-y-2">
                    <Camera className="w-10 h-10 text-emerald-400 mx-auto" />
                    <p className="text-sm font-semibold text-white">
                      Authorized Stream Endpoint Configured
                    </p>
                    <p className="text-xs font-mono text-slate-400">
                      {selectedCam.streamProtocol.toUpperCase()} · {selectedCam.streamEndpoint}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-w-md">
                    <CameraOff className="w-10 h-10 text-slate-500 mx-auto" />
                    <p className="text-sm font-bold text-white">
                      {selectedCam.cameraCode} — Camera Not Connected / Offline
                    </p>
                    <p className="text-xs text-slate-400">
                      Section: {selectedCam.section} ({selectedCam.location}). Connect an authorized NVR/RTSP gateway endpoint below to view live video.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {selectedCam.name} ({selectedCam.cameraCode})
                  </p>
                  <p className="text-slate-500">
                    Status: <span className="font-semibold uppercase">{selectedCam.status}</span> · Recording:{' '}
                    {selectedCam.recordingAvailable ? 'Available' : 'Not Connected'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      saveCctvCamera({
                        ...selectedCam,
                        status: selectedCam.status === 'offline' ? 'unconfigured' : 'offline',
                      })
                    }
                    className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg font-semibold"
                  >
                    Mark Offline
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 9-Zone Camera Registry Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {cctvCameras.map((cam) => (
              <button
                key={cam.id}
                onClick={() => setSelectedCam(cam)}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  selectedCam?.id === cam.id
                    ? 'border-blue-700 bg-blue-50/40 dark:bg-blue-950/30'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold">{cam.cameraCode}</span>
                  <span
                    className={
                      cam.status === 'online'
                        ? 'text-emerald-600 font-semibold'
                        : 'text-slate-500 font-semibold'
                    }
                  >
                    {cam.status}
                  </span>
                </div>
                <p className="text-xs font-semibold mt-1 truncate">{cam.section}</p>
                <p className="text-[11px] text-slate-500 truncate">{cam.location}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Security Incident Log */}
        <div className="lg:col-span-5 space-y-4">
          <form
            onSubmit={handleLogIncident}
            className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-sm font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <span>Log Security Incident</span>
            </h3>
            <input
              required
              value={incidentTitle}
              onChange={(e) => setIncidentTitle(e.target.value)}
              placeholder="Incident Title"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as typeof severity)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="low">Low Severity</option>
              <option value="medium">Medium Severity</option>
              <option value="high">High Severity</option>
              <option value="critical">Critical Alert</option>
            </select>
            <textarea
              rows={2}
              value={incidentDesc}
              onChange={(e) => setIncidentDesc(e.target.value)}
              placeholder="Incident details & action taken..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button type="submit" className="w-full py-2 bg-slate-900 dark:bg-blue-700 text-white text-xs font-semibold rounded-lg">
              Record Security Incident
            </button>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Incident Log ({securityLogs.length})
            </h4>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {securityLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{log.incidentTitle}</span>
                    <span className="uppercase font-semibold text-orange-600">{log.severity}</span>
                  </div>
                  <p className="text-slate-500">
                    {log.cameraName} · {new Date(log.incidentTime).toLocaleString('en-IN')}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">{log.description}</p>
                  {log.status !== 'resolved' && (
                    <button
                      onClick={() => resolveSecurityLog(log.id, 'resolved')}
                      className="text-blue-700 font-semibold hover:underline"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ParkingManagementView() {
  const {
    parkingSlots,
    parkingRecords,
    checkInVehicle,
    checkOutVehicle,
    updateSlotStatus,
  } = useMall();

  const [vehicleNumber, setVehicleNumber] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState(
    parkingSlots.find((s) => s.status === 'available')?.id || ''
  );
  const [activeTicket, setActiveTicket] = useState<ParkingRecord | null>(
    parkingRecords[0] || null
  );

  const availableSlots = useMemo(
    () => parkingSlots.filter((s) => s.status === 'available'),
    [parkingSlots]
  );

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim() || !selectedSlotId) return;
    const rec = await checkInVehicle(selectedSlotId, vehicleNumber);
    setActiveTicket(rec);
    setVehicleNumber('');
    const nextOpen = parkingSlots.find((s) => s.id !== selectedSlotId && s.status === 'available');
    if (nextOpen) setSelectedSlotId(nextOpen.id);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCheckIn}
          className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
        >
          <h3 className="text-base font-bold flex items-center gap-2">
            <Car className="w-4 h-4 text-blue-700" />
            <span>Vehicle Entry & QR Ticket</span>
          </h3>
          <input
            required
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
            placeholder="Registration Number (e.g. KA-01-AB-1234)"
            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <select
            value={selectedSlotId}
            onChange={(e) => setSelectedSlotId(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            {availableSlots.map((s) => (
              <option key={s.id} value={s.id}>
                Slot {s.slotCode} — {s.zone}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={availableSlots.length === 0}
            className="w-full py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg"
          >
            Issue Entry QR Ticket
          </button>

          {activeTicket && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="text-xs space-y-1">
                <p className="font-mono font-bold text-blue-700">{activeTicket.ticketCode}</p>
                <p className="font-bold">{activeTicket.vehicleNumber}</p>
                <p className="text-slate-500">
                  Slot {activeTicket.slotCode} · {activeTicket.status.toUpperCase()}
                </p>
                <p className="font-semibold tabular-nums">
                  Fee: {formatINR(activeTicket.feeAmount)} ({activeTicket.paymentStatus})
                </p>
              </div>
              <div className="p-1.5 bg-white rounded-lg border">
                <QRCodeSVG
                  value={`PARKING:${activeTicket.ticketCode}|VEH:${activeTicket.vehicleNumber}|SLOT:${activeTicket.slotCode}`}
                  size={68}
                />
              </div>
            </div>
          )}
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold">Parking Slot Control (Green=Open, Red=Occupied, Yellow=Reserved)</h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {parkingSlots.map((slot) => {
              const cls =
                slot.status === 'available'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : slot.status === 'occupied'
                    ? 'bg-red-50 border-red-400 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                    : 'bg-amber-50 border-amber-400 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300';
              return (
                <button
                  key={slot.id}
                  onClick={() => {
                    const next =
                      slot.status === 'available'
                        ? 'reserved'
                        : slot.status === 'reserved'
                          ? 'occupied'
                          : 'available';
                    updateSlotStatus(slot.id, next);
                  }}
                  className={`p-2.5 rounded-lg border text-center text-xs ${cls}`}
                >
                  <p className="font-mono font-bold">{slot.slotCode}</p>
                  <p className="text-[10px] capitalize">{slot.status}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vehicle Entry/Exit Log */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3 text-left">Ticket</th>
              <th className="p-3 text-left">Vehicle</th>
              <th className="p-3 text-left">Slot</th>
              <th className="p-3 text-left">Entry Time</th>
              <th className="p-3 text-right">Fee</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {parkingRecords.map((rec) => (
              <tr key={rec.id}>
                <td className="p-3 font-mono font-semibold">{rec.ticketCode}</td>
                <td className="p-3 font-mono">{rec.vehicleNumber}</td>
                <td className="p-3">{rec.slotCode}</td>
                <td className="p-3">{new Date(rec.entryTime).toLocaleString('en-IN')}</td>
                <td className="p-3 text-right font-bold tabular-nums">{formatINR(rec.feeAmount)}</td>
                <td className="p-3 text-right">
                  {rec.status === 'parked' ? (
                    <button
                      onClick={async () => {
                        const out = await checkOutVehicle(rec.id);
                        if (out) setActiveTicket(out);
                      }}
                      className="px-3 py-1 bg-emerald-600 text-white rounded font-semibold"
                    >
                      Check Out & Receipt
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveTicket(rec)}
                      className="text-blue-700 font-semibold hover:underline"
                    >
                      View Receipt
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FeedbackModerationView() {
  const { feedbacks, replyFeedback } = useMall();
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [ratingFilter, setRatingFilter] = useState<number>(0);

  const list = useMemo(
    () => (ratingFilter === 0 ? feedbacks : feedbacks.filter((f) => f.rating === ratingFilter)),
    [feedbacks, ratingFilter]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(Number(e.target.value))}
          className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value={0}>All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} Stars Only
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {list.map((fb) => (
          <div
            key={fb.id}
            className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap justify-between gap-2 text-xs">
              <span className="font-bold">
                {fb.userName} · {fb.feedbackType} · {fb.rating}/5 Stars
              </span>
              <span className="uppercase font-semibold text-blue-700">{fb.status}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{fb.comment}</p>
            <div className="flex flex-wrap gap-2">
              <input
                value={replyDrafts[fb.id] ?? fb.adminReply ?? ''}
                onChange={(e) => setReplyDrafts({ ...replyDrafts, [fb.id]: e.target.value })}
                placeholder="Write reply to customer..."
                className="flex-1 min-w-[220px] px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                onClick={() =>
                  replyFeedback(fb.id, replyDrafts[fb.id] ?? fb.adminReply ?? '', 'reviewed')
                }
                className="px-3 py-1.5 text-xs font-semibold bg-blue-700 text-white rounded-lg"
              >
                Reply & Mark Reviewed
              </button>
              <button
                onClick={() =>
                  replyFeedback(fb.id, replyDrafts[fb.id] ?? fb.adminReply ?? '', 'resolved')
                }
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg"
              >
                Resolve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StaffManagementView() {
  const {
    staffList,
    saveStaffMember,
    staffLogs,
    employees,
    saveEmployee,
    deleteEmployee,
    loginRecords,
    showToast,
  } = useMall();

  const [activeTab, setActiveTab] = useState<'rbac' | 'employees' | 'logins'>('rbac');

  // Staff RBAC form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [uid, setUid] = useState('');
  const [role, setRole] = useState<StaffRole>('billing_staff');
  const [department, setDepartment] = useState('Central POS');

  // Employee HR form state
  const [empForm, setEmpForm] = useState<Partial<EmployeeRecord>>({
    employeeCode: `SSM-EMP-${String(employees.length + 1).padStart(3, '0')}`,
    department: 'Sales & Floor Operations',
    shift: 'Morning (9 AM - 6 PM)',
    monthlySalary: 32000,
    joinedDate: new Date().toISOString().slice(0, 10),
    status: 'active',
  });

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const id = uid.trim() || `staff-${Date.now()}`;
    const member: StaffMember = {
      id,
      uid: uid.trim() || id,
      name: name.trim(),
      email: email.trim(),
      phone: '+91 80 4920 8800',
      role,
      department,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await saveStaffMember(member);
    setName('');
    setEmail('');
    setUid('');
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empForm.fullName?.trim() || !empForm.email?.trim() || !empForm.designation?.trim()) {
      showToast('Please enter employee name, email, and designation');
      return;
    }
    const record: EmployeeRecord = {
      id: empForm.id || `emp-${Date.now()}`,
      employeeCode:
        empForm.employeeCode?.trim() || `SSM-EMP-${String(employees.length + 1).padStart(3, '0')}`,
      fullName: empForm.fullName.trim(),
      email: empForm.email.trim(),
      phone: empForm.phone?.trim() || '+91 98450 00000',
      designation: empForm.designation.trim(),
      department: empForm.department?.trim() || 'Mall Operations',
      shift: empForm.shift?.trim() || 'Morning (9 AM - 6 PM)',
      monthlySalary: Number(empForm.monthlySalary) || 25000,
      joinedDate: empForm.joinedDate || new Date().toISOString().slice(0, 10),
      status: empForm.status || 'active',
      createdAt: empForm.createdAt || new Date().toISOString(),
    };
    await saveEmployee(record);
    setEmpForm({
      employeeCode: `SSM-EMP-${String(employees.length + 2).padStart(3, '0')}`,
      department: 'Sales & Floor Operations',
      shift: 'Morning (9 AM - 6 PM)',
      monthlySalary: 32000,
      joinedDate: new Date().toISOString().slice(0, 10),
      status: 'active',
    });
  };

  const totalMonthlyPayroll = useMemo(
    () =>
      employees
        .filter((e) => e.status === 'active')
        .reduce((sum, e) => sum + e.monthlySalary, 0),
    [employees]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('rbac')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1.5 ${
            activeTab === 'rbac'
              ? 'bg-blue-700 text-white border-blue-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Staff RBAC & Activity ({staffList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1.5 ${
            activeTab === 'employees'
              ? 'bg-purple-700 text-white border-purple-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Employees HR & Payroll ({employees.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('logins')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1.5 ${
            activeTab === 'logins'
              ? 'bg-slate-900 dark:bg-blue-700 text-white border-slate-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Admin & User Login Records ({loginRecords.length})</span>
        </button>
      </div>

      {activeTab === 'rbac' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddStaff}
              className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <h3 className="text-base font-bold">Assign Mall Staff / Admin Role</h3>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Staff Full Name"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Staff Email (used for Supabase/Google login)"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="Auth UID (optional)"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="super_admin">Super Admin</option>
                <option value="store_manager">Store Manager</option>
                <option value="sales_manager">Sales Manager</option>
                <option value="billing_staff">Billing Staff</option>
                <option value="inventory_manager">Inventory Manager</option>
                <option value="security_staff">Security Staff</option>
                <option value="parking_staff">Parking Staff</option>
                <option value="customer_support">Customer Support</option>
              </select>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Department"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Save Staff Member</span>
              </button>
            </form>

            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3 text-left">Staff</th>
                    <th className="p-3 text-left">Role</th>
                    <th className="p-3 text-left">Department</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {staffList.map((s) => (
                    <tr key={s.id}>
                      <td className="p-3">
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-[11px] text-slate-500">{s.email}</p>
                      </td>
                      <td className="p-3 capitalize font-medium text-purple-700 dark:text-purple-400">
                        {s.role.replace('_', ' ')}
                      </td>
                      <td className="p-3 text-slate-500">{s.department}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => saveStaffMember({ ...s, active: !s.active })}
                          className={`px-2.5 py-1 rounded text-xs font-semibold ${
                            s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {s.active ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold">Staff Activity Audit Log</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto text-xs">
              {staffLogs.map((log) => (
                <div key={log.id} className="py-2 flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-semibold">{log.action}</span>{' '}
                    <span className="text-slate-500">({log.module})</span> — {log.details}
                  </div>
                  <span className="text-slate-400 font-mono">
                    {log.staffEmail} · {new Date(log.createdAt).toLocaleTimeString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveEmployee}
            className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-base font-bold">
              {empForm.id ? 'Edit Employee Record' : 'Add Mall Employee'}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={empForm.employeeCode || ''}
                onChange={(e) => setEmpForm({ ...empForm, employeeCode: e.target.value })}
                placeholder="Employee Code"
                className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={empForm.status || 'active'}
                onChange={(e) =>
                  setEmpForm({ ...empForm, status: e.target.value as EmployeeRecord['status'] })
                }
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <input
              required
              value={empForm.fullName || ''}
              onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })}
              placeholder="Employee Full Name"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="email"
                value={empForm.email || ''}
                onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                placeholder="Email"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={empForm.phone || ''}
                onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                placeholder="Phone"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <input
              required
              value={empForm.designation || ''}
              onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
              placeholder="Designation (e.g. Floor Supervisor)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={empForm.department || ''}
                onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                placeholder="Department"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={empForm.shift || ''}
                onChange={(e) => setEmpForm({ ...empForm, shift: e.target.value })}
                placeholder="Shift Timing"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={empForm.monthlySalary ?? 25000}
                onChange={(e) => setEmpForm({ ...empForm, monthlySalary: Number(e.target.value) })}
                placeholder="Monthly Salary ₹"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="date"
                value={empForm.joinedDate || ''}
                onChange={(e) => setEmpForm({ ...empForm, joinedDate: e.target.value })}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Save Employee to Supabase</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Total Employees</p>
                <p className="text-xl font-bold mt-1 tabular-nums">{employees.length}</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Active Workforce</p>
                <p className="text-xl font-bold mt-1 text-emerald-600 tabular-nums">
                  {employees.filter((e) => e.status === 'active').length}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500">Monthly Payroll</p>
                <p className="text-xl font-bold mt-1 text-blue-700 dark:text-blue-400 tabular-nums">
                  {formatINR(totalMonthlyPayroll)}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3 text-left">Employee</th>
                    <th className="p-3 text-left">Designation & Shift</th>
                    <th className="p-3 text-right">Salary</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="p-3">
                        <p className="font-mono text-[11px] text-blue-700 font-semibold">
                          {emp.employeeCode}
                        </p>
                        <p className="font-semibold">{emp.fullName}</p>
                        <p className="text-[11px] text-slate-500">{emp.email}</p>
                      </td>
                      <td className="p-3">
                        <p className="font-medium">{emp.designation}</p>
                        <p className="text-[11px] text-slate-500">
                          {emp.department} · {emp.shift}
                        </p>
                      </td>
                      <td className="p-3 text-right font-bold tabular-nums">
                        {formatINR(emp.monthlySalary)}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                            emp.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : emp.status === 'on_leave'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {emp.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEmpForm(emp)}
                            className="text-blue-700 font-semibold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteEmployee(emp.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logins' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Admin & User Login Records (Supabase Audit)</h3>
              <p className="text-xs text-slate-500">
                Every Supabase Email, Google Sign-In, and Sandbox authentication event recorded in `admin_login_records`.
              </p>
            </div>
          </div>
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3 text-left">Timestamp</th>
                <th className="p-3 text-left">Account</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Provider</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Client / Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loginRecords.map((rec) => (
                <tr key={rec.id}>
                  <td className="p-3 font-mono whitespace-nowrap">
                    {new Date(rec.loggedInAt).toLocaleString('en-IN')}
                  </td>
                  <td className="p-3">
                    <p className="font-semibold">{rec.fullName}</p>
                    <p className="text-[11px] text-slate-500">{rec.email}</p>
                  </td>
                  <td className="p-3 capitalize font-medium text-purple-700 dark:text-purple-400">
                    {rec.role.replace('_', ' ')}
                  </td>
                  <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                    {rec.authProvider}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                        rec.loginStatus === 'success'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {rec.loginStatus}
                    </span>
                  </td>
                  <td className="p-3 text-slate-500 max-w-xs truncate">{rec.userAgent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function WebsiteSettingsView() {
  const {
    mallConfig,
    updateMallConfig,
    supabaseStatus,
    supabaseMessage,
    isSyncingSupabase,
    refreshSupabaseStatus,
    syncAllToSupabase,
    products,
    categories,
    orders,
    invoices,
    payments,
    parkingRecords,
    cctvCameras,
    staffList,
    employees,
    expenses,
    loginRecords,
    showToast,
  } = useMall();

  const [form, setForm] = useState(mallConfig);
  const [schemaSql, setSchemaSql] = useState<string | null>(null);
  const [loadingSql, setLoadingSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleLoadSchema = async () => {
    if (schemaSql) {
      setSchemaSql(null);
      return;
    }
    setLoadingSql(true);
    try {
      const res = await fetch('/api/supabase/schema');
      if (!res.ok) throw new Error('Unable to load SQL schema from server');
      const data = (await res.json()) as { sql: string };
      setSchemaSql(data.sql);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load SQL schema');
    } finally {
      setLoadingSql(false);
    }
  };

  const handleCopySql = async () => {
    if (!schemaSql) return;
    await navigator.clipboard.writeText(schemaSql);
    setCopiedSql(true);
    showToast('Supabase SQL schema copied to clipboard');
    window.setTimeout(() => setCopiedSql(false), 2500);
  };

  const statusBadgeClass =
    supabaseStatus === 'connected'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
      : supabaseStatus === 'schema_missing'
        ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
        : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <div className="space-y-6">
      {/* Supabase Database Connection & Full Sync Card */}
      <div className="max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600" />
              <span>Supabase Database Connection & Storage Sync</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Project Host:{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {getSupabaseProjectHost()}
              </span>{' '}
              · Configured via environment variables
            </p>
          </div>
          <span className={`px-3 py-1 rounded-lg border text-xs font-semibold uppercase ${statusBadgeClass}`}>
            {supabaseStatus.replace('_', ' ')}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
          {supabaseMessage}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-[11px]">
          {[
            { label: 'Products', count: products.length },
            { label: 'Categories', count: categories.length },
            { label: 'Orders / Sales', count: orders.length },
            { label: 'Invoices & UPI', count: invoices.length + payments.length },
            { label: 'Parking & CCTV', count: parkingRecords.length + cctvCameras.length },
            { label: 'Staff, HR & Logins', count: staffList.length + employees.length + expenses.length + loginRecords.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50"
            >
              <p className="text-slate-500 truncate">{stat.label}</p>
              <p className="font-bold text-sm tabular-nums mt-0.5">{stat.count} records</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => refreshSupabaseStatus()}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-600 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Test Connection</span>
          </button>

          <button
            type="button"
            disabled={isSyncingSupabase}
            onClick={() => syncAllToSupabase()}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-60"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{isSyncingSupabase ? 'Syncing All Tables...' : 'Sync All Mall Data to Supabase'}</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSchema}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-800 text-white flex items-center gap-1.5"
          >
            <span>{loadingSql ? 'Loading SQL...' : schemaSql ? 'Hide SQL Schema' : 'View / Copy SQL Schema'}</span>
          </button>
        </div>

        {schemaSql && (
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Paste this SQL once in Supabase Dashboard → SQL Editor → Run, then click &ldquo;Sync All Mall Data to Supabase&rdquo;:
              </span>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1 bg-blue-700 text-white rounded-md font-semibold flex items-center gap-1"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-slate-950 text-slate-200 text-[11px] font-mono max-h-64 overflow-y-auto whitespace-pre-wrap">
              {schemaSql}
            </pre>
          </div>
        )}
      </div>

      {/* Website Branding & GST Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMallConfig(form);
        }}
        className="max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-lg font-bold">Website Branding, GST & Business Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Website / Mall Name</label>
            <input
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Contact Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Support Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GSTIN</label>
            <input
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GST Rate (%)</label>
            <input
              type="number"
              min={0}
              max={28}
              value={form.gstRatePercent}
              onChange={(e) => setForm({ ...form, gstRatePercent: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Delivery Charge (INR)</label>
            <input
              type="number"
              min={0}
              value={form.deliveryCharge}
              onChange={(e) => setForm({ ...form, deliveryCharge: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Mall Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Top Announcement Text</label>
          <input
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Hero Headline</label>
          <input
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <button type="submit" className="px-5 py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg">
          Save Website Settings
        </button>
      </form>
    </div>
  );
}
