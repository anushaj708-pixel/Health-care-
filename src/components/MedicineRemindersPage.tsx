import { useEffect, useState, type FormEvent } from 'react';
import { Bell, Check, Pause, Pill, Play, Trash2 } from 'lucide-react';
import type { MedicineReminder, Patient } from '../types.ts';

interface MedicineRemindersPageProps {
  patients: Patient[];
  activePatientId: number | null;
  reminders: MedicineReminder[];
  onReminderCreated: (reminder: MedicineReminder) => void;
  onReminderUpdated: (reminder: MedicineReminder) => void;
  onReminderDeleted: (id: number) => void;
}

export function MedicineRemindersPage({
  patients,
  activePatientId,
  reminders,
  onReminderCreated,
  onReminderUpdated,
  onReminderDeleted,
}: MedicineRemindersPageProps) {
  const [patientId, setPatientId] = useState<number>(activePatientId ?? patients[0]?.id ?? 0);
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once daily');
  const [timesText, setTimesText] = useState('08:00');
  const [instructions, setInstructions] = useState('After breakfast with water');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [dueBanner, setDueBanner] = useState<string | null>(null);

  useEffect(() => {
    if (activePatientId) setPatientId(activePatientId);
  }, [activePatientId]);

  useEffect(() => {
    const checkDue = () => {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dueNow = reminders.filter(
        (r) => r.is_active && r.schedule_times.some((t) => t === currentHHMM)
      );
      if (dueNow.length > 0) {
        const names = dueNow.map((d) => `${d.medicine_name} (${d.dosage})`).join(', ');
        setDueBanner(`Scheduled dose due now: ${names}`);
        if (notifPermission === 'granted') {
          new Notification('CareBridge Medicine Reminder', { body: `Time to take: ${names}` });
        }
      }
    };
    const timer = setInterval(checkDue, 30000);
    return () => clearInterval(timer);
  }, [reminders, notifPermission]);

  async function requestNotifications() {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const scheduleTimes = timesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patientId,
          medicine_name: medicineName,
          dosage,
          frequency,
          schedule_times: scheduleTimes.length > 0 ? scheduleTimes : ['08:00'],
          instructions,
          start_date: startDate,
          end_date: endDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add reminder.');
      }
      onReminderCreated(data.reminder);
      setMedicineName('');
      setDosage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create reminder.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTakeDose(id: number) {
    const res = await fetch(`/api/reminders/${id}/take`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      onReminderUpdated(data.reminder);
    }
  }

  async function handleToggle(rem: MedicineReminder) {
    const res = await fetch(`/api/reminders/${rem.id}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !rem.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      onReminderUpdated(data.reminder);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onReminderDeleted(id);
    }
  }

  return (
    <div className="space-y-6">
      {dueBanner && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-950 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 text-teal-700 shrink-0" />
            <span className="font-medium">{dueBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setDueBanner(null)}
            className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Reminder Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Pill className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Add Medicine Reminder</h1>
              <p className="text-xs text-slate-500">Configure prescribed dosing times and adherence tracking</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="rem-patient" className="block text-xs font-medium text-slate-700 mb-1.5">
                Patient
              </label>
              <select
                id="rem-patient"
                value={patientId}
                onChange={(e) => setPatientId(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-med" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Medicine Name
                </label>
                <input
                  id="rem-med"
                  type="text"
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="e.g., Metformin"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="rem-dosage" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Dosage
                </label>
                <input
                  id="rem-dosage"
                  type="text"
                  required
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="e.g., 500 mg"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-freq" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Frequency
                </label>
                <select
                  id="rem-freq"
                  value={frequency}
                  onChange={(e) => {
                    const f = e.target.value;
                    setFrequency(f);
                    if (f === 'Once daily') setTimesText('08:00');
                    if (f === 'Twice daily') setTimesText('08:00, 20:00');
                    if (f === 'Three times daily') setTimesText('08:00, 14:00, 20:00');
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                >
                  <option value="Once daily">Once daily</option>
                  <option value="Twice daily">Twice daily</option>
                  <option value="Three times daily">Three times daily</option>
                  <option value="As needed">As needed</option>
                </select>
              </div>

              <div>
                <label htmlFor="rem-times" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Reminder Time(s) (24h)
                </label>
                <input
                  id="rem-times"
                  type="text"
                  required
                  value={timesText}
                  onChange={(e) => setTimesText(e.target.value)}
                  placeholder="08:00, 20:00"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rem-inst" className="block text-xs font-medium text-slate-700 mb-1.5">
                Administration Instructions
              </label>
              <input
                id="rem-inst"
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., After meals with a full glass of water"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-start" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Start Date
                </label>
                <input
                  id="rem-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="rem-end" className="block text-xs font-medium text-slate-700 mb-1.5">
                  End Date
                </label>
                <input
                  id="rem-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 font-mono-tabular"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || patients.length === 0}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {submitting ? 'Saving Reminder...' : 'Save Medicine Reminder'}
            </button>
          </form>
        </section>

        {/* Reminders List */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Medication Adherence Log</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Log taken doses and manage active medication alerts
              </p>
            </div>
            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={requestNotifications}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5 text-teal-700" />
                <span>Enable Desktop Alerts</span>
              </button>
            )}
            {notifPermission === 'granted' && (
              <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                Browser alerts enabled
              </span>
            )}
          </div>

          {reminders.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No medication reminders configured yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 mt-2">
              {reminders.map((rem) => (
                <li
                  key={rem.id}
                  className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    !rem.is_active ? 'opacity-65' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {rem.medicine_name} · {rem.dosage}
                      </h3>
                      <span
                        className={`text-xs font-medium ${
                          rem.is_active ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        · {rem.is_active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {rem.patient_name} · {rem.frequency} at{' '}
                      <span className="font-mono-tabular font-medium text-slate-800">
                        {rem.schedule_times.join(', ')}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {rem.instructions} · <span className="font-mono-tabular">{rem.doses_taken}</span>{' '}
                      dose(s) logged
                      {rem.last_taken_at
                        ? ` · Last taken ${new Date(rem.last_taken_at).toLocaleString()}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTakeDose(rem.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Mark Taken</span>
                    </button>
                    <button
                      type="button"
                      aria-label={rem.is_active ? 'Pause reminder' : 'Resume reminder'}
                      onClick={() => handleToggle(rem)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                    >
                      {rem.is_active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete reminder"
                      onClick={() => handleDelete(rem.id)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-red-50 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
