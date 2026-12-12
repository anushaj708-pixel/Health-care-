import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock, Video, XCircle } from 'lucide-react';
import type { Appointment, AppointmentStatus, Doctor, Patient, VisitType } from '../types.ts';

interface AppointmentsPageProps {
  patients: Patient[];
  activePatientId: number | null;
  doctors: Doctor[];
  appointments: Appointment[];
  preselectedDoctorId: number | null;
  prefilledReason: string;
  onClearPreselection: () => void;
  onAppointmentCreated: (appt: Appointment) => void;
  onAppointmentUpdated: (appt: Appointment) => void;
}

export function AppointmentsPage({
  patients,
  activePatientId,
  doctors,
  appointments,
  preselectedDoctorId,
  prefilledReason,
  onClearPreselection,
  onAppointmentCreated,
  onAppointmentUpdated,
}: AppointmentsPageProps) {
  const [patientId, setPatientId] = useState<number>(activePatientId ?? patients[0]?.id ?? 0);
  const [doctorId, setDoctorId] = useState<number>(preselectedDoctorId ?? doctors[0]?.id ?? 0);
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState<VisitType>('In-Person');
  const [reason, setReason] = useState(prefilledReason);
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activePatientId) setPatientId(activePatientId);
  }, [activePatientId]);

  useEffect(() => {
    if (preselectedDoctorId) setDoctorId(preselectedDoctorId);
  }, [preselectedDoctorId]);

  useEffect(() => {
    if (prefilledReason) setReason(prefilledReason);
  }, [prefilledReason]);

  const selectedDoctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];

  useEffect(() => {
    if (selectedDoctor && !selectedDoctor.time_slots.includes(timeSlot)) {
      setTimeSlot(selectedDoctor.time_slots[0] ?? '09:00 AM');
    }
  }, [selectedDoctor, timeSlot]);

  const filteredAppointments = appointments.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter
  );

  async function handleBook(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patientId,
          doctor_id: doctorId,
          appointment_date: appointmentDate,
          time_slot: timeSlot,
          visit_type: visitType,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to schedule appointment.');
      }
      onAppointmentCreated(data.appointment);
      onClearPreselection();
      setReason('');
      setSuccessMsg(
        `Appointment confirmed with ${data.appointment.doctor_name} on ${data.appointment.appointment_date} at ${data.appointment.time_slot}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to schedule appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to cancel appointment.');
      }
      onAppointmentUpdated(data.appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed.');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Booking Form */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Calendar className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Book Appointment</h1>
            <p className="text-xs text-slate-500">Schedule an in-person clinic visit or video consultation</p>
          </div>
        </div>

        <form onSubmit={handleBook} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              {successMsg}
            </div>
          )}

          <div>
            <label htmlFor="appt-patient" className="block text-xs font-medium text-slate-700 mb-1.5">
              Patient Profile
            </label>
            <select
              id="appt-patient"
              value={patientId}
              onChange={(e) => setPatientId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.age} yrs · {p.blood_group})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="appt-doctor" className="block text-xs font-medium text-slate-700 mb-1.5">
              Medical Specialist
            </label>
            <select
              id="appt-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name} — {d.specialty} (${d.consultation_fee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="appt-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Preferred Date
              </label>
              <input
                id="appt-date"
                type="date"
                required
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Visit Format</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['In-Person', 'Video Consult'] as VisitType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setVisitType(type)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      visitType === type ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedDoctor && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Available Time Slots ({selectedDoctor.available_days})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectedDoctor.time_slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2 px-2 rounded-lg border text-xs font-mono-tabular transition-colors whitespace-nowrap cursor-pointer ${
                      timeSlot === slot
                        ? 'bg-teal-700 border-teal-700 text-white font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="appt-reason" className="block text-xs font-medium text-slate-700 mb-1.5">
              Reason for Consultation
            </label>
            <textarea
              id="appt-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly describe symptoms, follow-up needs, or checkup purpose..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || patients.length === 0 || doctors.length === 0}
            className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      </section>

      {/* Appointments Schedule List */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Appointments Schedule</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review confirmed visits, video consultations, and past history
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Confirmed', 'Completed', 'Cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No appointments match this status filter.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 mt-2">
            {filteredAppointments.map((appt) => (
              <li key={appt.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{appt.doctor_name}</h3>
                    <span className="text-xs text-slate-500">· {appt.doctor_specialty}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        appt.status === 'Confirmed'
                          ? 'text-emerald-700'
                          : appt.status === 'Completed'
                          ? 'text-teal-700'
                          : 'text-red-700'
                      }`}
                    >
                      {appt.status === 'Confirmed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {appt.status === 'Cancelled' && <XCircle className="h-3.5 w-3.5" />}
                      <span>{appt.status}</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    Patient: <span className="font-medium text-slate-800">{appt.patient_name}</span> ·{' '}
                    <span className="inline-flex items-center gap-1">
                      {appt.visit_type === 'Video Consult' && <Video className="h-3 w-3 text-teal-700" />}
                      {appt.visit_type}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">{appt.reason}</p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900 font-mono-tabular">
                      {appt.appointment_date}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-tabular inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {appt.time_slot}
                    </p>
                  </div>

                  {appt.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(appt.id)}
                      className="text-xs font-medium text-red-700 hover:text-red-800 px-2.5 py-1 rounded border border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
