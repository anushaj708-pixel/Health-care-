import { ArrowRight, Calendar, ClipboardCheck, Pill, Stethoscope, UserPlus } from 'lucide-react';
import type { Appointment, Doctor, MedicineReminder, Patient, PredictionRecord } from '../types.ts';
import { MedicalDisclaimer } from './MedicalDisclaimer.tsx';

export type NavSection =
  | 'overview'
  | 'patients'
  | 'symptom-checker'
  | 'doctors'
  | 'appointments'
  | 'reminders'
  | 'health-tips'
  | 'admin';

interface OverviewPageProps {
  patients: Patient[];
  activePatient: Patient | null;
  doctors: Doctor[];
  appointments: Appointment[];
  reminders: MedicineReminder[];
  predictions: PredictionRecord[];
  onNavigate: (section: NavSection) => void;
}

export function OverviewPage({
  patients,
  activePatient,
  doctors,
  appointments,
  reminders,
  predictions,
  onNavigate,
}: OverviewPageProps) {
  const confirmedAppointments = appointments.filter((a) => a.status === 'Confirmed');
  const activeReminders = reminders.filter((r) => r.is_active);
  const patientAppointments = activePatient
    ? confirmedAppointments.filter((a) => a.patient_id === activePatient.id)
    : confirmedAppointments;
  const patientReminders = activePatient
    ? activeReminders.filter((r) => r.patient_id === activePatient.id)
    : activeReminders;

  return (
    <div className="space-y-8">
      <MedicalDisclaimer />

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-xs font-medium text-teal-700 tracking-wide">
              CareBridge Clinical Workspace
              {activePatient ? ` · Active Patient: ${activePatient.full_name}` : ''}
            </p>
            <h1 className="text-2xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight text-balance">
              Intelligent Triage, Specialist Matching & Daily Health Continuity
            </h1>
            <p className="text-slate-600 text-sm lg:text-base leading-relaxed max-w-2xl">
              Manage patient intake records, evaluate symptoms with our Multinomial Naive Bayes clinical
              classifier, discover suited medical specialists, coordinate clinic visits, and stay consistent with
              prescribed medication schedules.
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('symptom-checker')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Stethoscope className="h-4 w-4" />
              <span>Run Symptom Checker</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-slate-600" />
              <span>Book Appointment</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('patients')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="h-4 w-4 text-slate-600" />
              <span>Register Patient</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[240px]">
          <img
            src="/src/assets/images/clinic_hero_banner_1797072735418.jpg"
            alt="CareBridge outpatient clinic consultation lounge"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-column Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Registered Patients</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">{patients.length}</p>
          <p className="mt-1 text-xs text-slate-500">Active clinical profiles</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Medical Specialists</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">{doctors.length}</p>
          <p className="mt-1 text-xs text-slate-500">Across 8 departments</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Confirmed Visits</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
            {confirmedAppointments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Scheduled consultations</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Reminders</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
            {activeReminders.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Daily medication plans</p>
        </div>
      </section>

      {/* Active Care Continuity Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Appointments</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activePatient ? `Filtered for ${activePatient.full_name}` : 'All registered patients'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage all
            </button>
          </div>

          {patientAppointments.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">No upcoming confirmed visits.</p>
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="mt-3 px-3.5 py-2 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Schedule a Consultation
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {patientAppointments.slice(0, 4).map((appt) => (
                <li key={appt.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{appt.doctor_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {appt.doctor_specialty} · {appt.visit_type} · {appt.patient_name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-slate-900 font-mono-tabular">
                      {appt.appointment_date}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-tabular">{appt.time_slot}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Medication Schedule</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activePatient ? `Prescriptions for ${activePatient.full_name}` : 'Active clinic reminders'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open reminders
            </button>
          </div>

          {patientReminders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">No active medicine reminders yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="mt-3 px-3.5 py-2 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Add Prescription Reminder
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {patientReminders.slice(0, 4).map((rem) => (
                <li key={rem.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex items-start gap-3">
                    <Pill className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {rem.medicine_name} · {rem.dosage}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {rem.frequency} · {rem.instructions}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-slate-900 font-mono-tabular">
                      {rem.schedule_times.join(', ')}
                    </p>
                    <p className="text-xs text-emerald-700 font-mono-tabular">
                      {rem.doses_taken} logged
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recent ML Symptom Evaluations */}
      {predictions.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">Recent Symptom Assessments</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('symptom-checker')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              New assessment
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-medium">Patient</th>
                  <th className="py-3 pr-4 font-medium">Top ML Estimate</th>
                  <th className="py-3 pr-4 font-medium">Recommended Specialty</th>
                  <th className="py-3 pr-4 font-medium">Urgency</th>
                  <th className="py-3 text-right font-medium">Model Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {predictions.slice(0, 5).map((pr) => (
                  <tr key={pr.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 text-slate-700">
                      {pr.patient_name || 'Guest Assessment'}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{pr.predicted_condition}</td>
                    <td className="py-3 pr-4 text-slate-600">{pr.recommended_specialty}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-medium ${
                          pr.urgency === 'Urgent'
                            ? 'text-red-700'
                            : pr.urgency === 'Prompt'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {pr.urgency}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono-tabular text-slate-900">
                      {pr.confidence.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
