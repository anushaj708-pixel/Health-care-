import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Calendar,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Pill,
  Shield,
  Stethoscope,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  Appointment,
  Doctor,
  HealthTip,
  MedicineReminder,
  Patient,
  PredictionRecord,
  SymptomDefinition,
} from './types.ts';
import { OverviewPage, type NavSection } from './components/OverviewPage.tsx';
import { PatientRegistrationPage } from './components/PatientRegistrationPage.tsx';
import { SymptomCheckerPage } from './components/SymptomCheckerPage.tsx';
import { DoctorsPage } from './components/DoctorsPage.tsx';
import { AppointmentsPage } from './components/AppointmentsPage.tsx';
import { MedicineRemindersPage } from './components/MedicineRemindersPage.tsx';
import { HealthTipsPage } from './components/HealthTipsPage.tsx';
import { AdminDashboardPage } from './components/AdminDashboardPage.tsx';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Clinical Overview', icon: LayoutDashboard },
  { id: 'patients', label: 'Patient Registration', icon: UserPlus },
  { id: 'symptom-checker', label: 'Symptom Checker & ML', icon: Activity },
  { id: 'doctors', label: 'Find Specialists', icon: Stethoscope },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'reminders', label: 'Medicine Reminders', icon: Pill },
  { id: 'health-tips', label: 'Health Tips', icon: BookOpen },
  { id: 'admin', label: 'Admin Dashboard', icon: Shield },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [activePatientId, setActivePatientId] = useState<number | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [allDoctorsAdmin, setAllDoctorsAdmin] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reminders, setReminders] = useState<MedicineReminder[]>([]);
  const [predictions, setPredictions] = useState<PredictionRecord[]>([]);
  const [symptomsCatalog, setSymptomsCatalog] = useState<SymptomDefinition[]>([]);
  const [healthTips, setHealthTips] = useState<HealthTip[]>([]);

  const [preselectedDoctorId, setPreselectedDoctorId] = useState<number | null>(null);
  const [prefilledReason, setPrefilledReason] = useState('');

  const loadWorkspaceData = useCallback(async () => {
    try {
      setLoadError(null);
      const [pRes, dRes, dAllRes, aRes, rRes, prRes, sRes, tRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/doctors'),
        fetch('/api/doctors?includeInactive=true'),
        fetch('/api/appointments'),
        fetch('/api/reminders'),
        fetch('/api/predictions'),
        fetch('/api/symptoms'),
        fetch('/api/health-tips'),
      ]);

      if (!pRes.ok || !dRes.ok || !aRes.ok || !rRes.ok || !sRes.ok) {
        throw new Error('Failed to load healthcare workspace records.');
      }

      const [pData, dData, dAllData, aData, rData, prData, sData, tData] = await Promise.all([
        pRes.json(),
        dRes.json(),
        dAllRes.json(),
        aRes.json(),
        rRes.json(),
        prRes.json(),
        sRes.json(),
        tRes.json(),
      ]);

      setPatients(pData.patients ?? []);
      setActivePatientId((prev) => prev ?? pData.patients?.[0]?.id ?? null);
      setDoctors(dData.doctors ?? []);
      setAllDoctorsAdmin(dAllData.doctors ?? []);
      setAppointments(aData.appointments ?? []);
      setReminders(rData.reminders ?? []);
      setPredictions(prData.predictions ?? []);
      setSymptomsCatalog(sData.symptoms ?? []);
      setHealthTips(tData.tips ?? []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const activePatient = patients.find((p) => p.id === activePatientId) ?? null;
  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  function handleNavigate(section: NavSection) {
    setActiveSection(section);
    setMobileMenuOpen(false);
  }

  function handleBookDoctor(doctor: Doctor, reason = '') {
    setPreselectedDoctorId(doctor.id);
    setPrefilledReason(reason);
    setActiveSection('appointments');
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-5 border-b border-slate-200 flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            CareBridge Health
          </span>
        </div>

        <nav aria-label="Primary Healthcare Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-slate-50/60">
          <label htmlFor="sidebar-active-patient" className="block text-xs font-medium text-slate-500 mb-1.5">
            Active Patient Profile
          </label>
          <select
            id="sidebar-active-patient"
            value={activePatientId ?? ''}
            onChange={(e) => setActivePatientId(e.target.value ? Number(e.target.value) : null)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
          >
            {patients.length === 0 ? (
              <option value="">No registered patients</option>
            ) : (
              patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.age}y · {p.blood_group})
                </option>
              ))
            )}
          </select>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-teal-700 text-white flex items-center justify-center">
                  <HeartPulse className="h-4 w-4" />
                </div>
                <span className="font-display text-base font-bold text-slate-900">CareBridge Health</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">CareBridge</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('symptom-checker')}
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check Symptoms
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1280px] w-full mx-auto">
          {loading ? (
            <div className="space-y-4">
              <div className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-32 rounded-xl bg-white border border-slate-200 animate-pulse" />
                <div className="h-32 rounded-xl bg-white border border-slate-200 animate-pulse" />
                <div className="h-32 rounded-xl bg-white border border-slate-200 animate-pulse" />
              </div>
            </div>
          ) : loadError ? (
            <div className="bg-white border border-red-200 rounded-xl p-6 text-center space-y-3">
              <p className="text-sm font-medium text-red-800">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadWorkspaceData()}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewPage
                  patients={patients}
                  activePatient={activePatient}
                  doctors={doctors}
                  appointments={appointments}
                  reminders={reminders}
                  predictions={predictions}
                  onNavigate={handleNavigate}
                />
              )}

              {activeSection === 'patients' && (
                <PatientRegistrationPage
                  patients={patients}
                  activePatientId={activePatientId}
                  onSelectActivePatient={(id) => setActivePatientId(id)}
                  onPatientCreated={(patient) => {
                    setPatients((prev) => [patient, ...prev]);
                    setActivePatientId(patient.id);
                  }}
                />
              )}

              {activeSection === 'symptom-checker' && (
                <SymptomCheckerPage
                  symptomsCatalog={symptomsCatalog}
                  activePatient={activePatient}
                  onPredictionSaved={(record) => setPredictions((prev) => [record, ...prev])}
                  onBookDoctor={handleBookDoctor}
                />
              )}

              {activeSection === 'doctors' && (
                <DoctorsPage doctors={doctors} onBookDoctor={(doc) => handleBookDoctor(doc)} />
              )}

              {activeSection === 'appointments' && (
                <AppointmentsPage
                  patients={patients}
                  activePatientId={activePatientId}
                  doctors={doctors}
                  appointments={appointments}
                  preselectedDoctorId={preselectedDoctorId}
                  prefilledReason={prefilledReason}
                  onClearPreselection={() => {
                    setPreselectedDoctorId(null);
                    setPrefilledReason('');
                  }}
                  onAppointmentCreated={(appt) => setAppointments((prev) => [...prev, appt])}
                  onAppointmentUpdated={(updated) =>
                    setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
                  }
                />
              )}

              {activeSection === 'reminders' && (
                <MedicineRemindersPage
                  patients={patients}
                  activePatientId={activePatientId}
                  reminders={reminders}
                  onReminderCreated={(rem) => setReminders((prev) => [rem, ...prev])}
                  onReminderUpdated={(updated) =>
                    setReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
                  }
                  onReminderDeleted={(id) => setReminders((prev) => prev.filter((r) => r.id !== id))}
                />
              )}

              {activeSection === 'health-tips' && (
                <HealthTipsPage
                  tips={healthTips}
                  onTipCreated={(tip) => setHealthTips((prev) => [tip, ...prev])}
                />
              )}

              {activeSection === 'admin' && (
                <AdminDashboardPage
                  patients={patients}
                  doctors={allDoctorsAdmin}
                  appointments={appointments}
                  predictions={predictions}
                  onRefreshAll={loadWorkspaceData}
                />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>CareBridge Smart Healthcare Management System</span>
            <span>
              AI & ML outputs are informational only and not a medical diagnosis. Consult a qualified physician.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
