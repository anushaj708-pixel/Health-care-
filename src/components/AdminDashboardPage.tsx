import { useEffect, useState, type FormEvent } from 'react';
import { Lock, Plus, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import type {
  AdminAuthStatus,
  Appointment,
  AppointmentStatus,
  Doctor,
  Patient,
  PredictionRecord,
} from '../types.ts';

interface AdminDashboardPageProps {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  predictions: PredictionRecord[];
  onRefreshAll: () => Promise<void>;
}

export function AdminDashboardPage({
  patients,
  doctors,
  appointments,
  predictions,
  onRefreshAll,
}: AdminDashboardPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'doctors' | 'patients' | 'appointments' | 'ml-audit'>('doctors');

  // Add Doctor Form State
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('General Medicine');
  const [docQualification, setDocQualification] = useState('MD');
  const [docExp, setDocExp] = useState('8');
  const [docFee, setDocFee] = useState('120');
  const [docDays, setDocDays] = useState('Mon - Fri');
  const [docBio, setDocBio] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/status', {
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    })
      .then((r) => r.json())
      .then((data) => setAuthStatus(data))
      .catch(() => {});
  }, [adminToken]);

  async function handleClaim(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to set passcode.');
      setAdminToken(data.token);
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Claim failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      setAdminToken(data.token);
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function adminFetch(url: string, init: RequestInit = {}) {
    if (!adminToken) throw new Error('Admin session locked.');
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${adminToken}`);
    if (typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(url, { ...init, headers });
  }

  async function handleAddDoctor(e: FormEvent) {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await adminFetch('/api/admin/doctors', {
        method: 'POST',
        body: JSON.stringify({
          full_name: docName,
          specialty: docSpecialty,
          qualification: docQualification,
          experience_years: Number(docExp),
          department: `${docSpecialty} Department`,
          consultation_fee: Number(docFee),
          available_days: docDays,
          time_slots: ['09:00 AM', '11:30 AM', '02:30 PM', '04:30 PM'],
          bio: docBio || `Board-certified specialist in ${docSpecialty}.`,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add doctor.');
      setDocName('');
      setDocBio('');
      setActionSuccess(`Added ${data.doctor.full_name} to the specialist roster.`);
      await onRefreshAll();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to add doctor.');
    }
  }

  async function handleToggleDoctorActive(doc: Doctor) {
    setActionError(null);
    const res = await adminFetch(`/api/admin/doctors/${doc.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: !doc.is_active }),
    });
    if (res.ok) {
      await onRefreshAll();
    }
  }

  async function handleDeleteDoctor(id: number) {
    setActionError(null);
    const res = await adminFetch(`/api/admin/doctors/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshAll();
    }
  }

  async function handleDeletePatient(id: number) {
    setActionError(null);
    const res = await adminFetch(`/api/admin/patients/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshAll();
    }
  }

  async function handleAppointmentStatus(id: number, status: AppointmentStatus) {
    setActionError(null);
    const res = await adminFetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await onRefreshAll();
    }
  }

  if (!authStatus) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
        Checking admin console access...
      </div>
    );
  }

  if (!adminToken || !authStatus.isAuthenticated) {
    const needsSetup = !authStatus.isClaimed;
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-teal-700">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              {needsSetup ? 'Set Up Admin Passcode' : 'Admin Dashboard Sign-In'}
            </h1>
            <p className="text-xs text-slate-500">
              {needsSetup
                ? 'First-run security: claim an admin passcode to manage doctors and patients'
                : 'Enter your administrator passcode to unlock management controls'}
            </p>
          </div>
        </div>

        <form onSubmit={needsSetup ? handleClaim : handleLogin} className="space-y-4">
          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {authError}
            </div>
          )}

          <div>
            <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-700 mb-1.5">
              {needsSetup ? 'Choose Admin Passcode (min. 6 characters)' : 'Admin Passcode'}
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              minLength={needsSetup ? 6 : 1}
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="Enter passcode..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {authLoading
              ? 'Verifying...'
              : needsSetup
              ? 'Claim & Open Admin Dashboard'
              : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-teal-700" />
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Clinical Administration Console</h1>
            <p className="text-xs text-slate-500">
              Manage specialist roster, patient records, appointment statuses, and ML prediction logs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['doctors', 'Doctors'],
                ['patients', 'Patients'],
                ['appointments', 'Appointments'],
                ['ml-audit', 'ML Audit'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {actionSuccess}
        </div>
      )}

      {/* Doctors Tab */}
      {activeTab === 'doctors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
              <Plus className="h-4 w-4 text-teal-700" />
              <span>Add Specialist Doctor</span>
            </h2>

            <form onSubmit={handleAddDoctor} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Dr. Kavita Rao"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Specialty</label>
                  <select
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Pulmonology</option>
                    <option>Neurology</option>
                    <option>Gastroenterology</option>
                    <option>Dermatology</option>
                    <option>Endocrinology</option>
                    <option>ENT & Allergy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Qualification</label>
                  <input
                    type="text"
                    required
                    value={docQualification}
                    onChange={(e) => setDocQualification(e.target.value)}
                    placeholder="MD, FACP"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Years Exp</label>
                  <input
                    type="number"
                    min={1}
                    value={docExp}
                    onChange={(e) => setDocExp(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fee ($)</label>
                  <input
                    type="number"
                    min={20}
                    value={docFee}
                    onChange={(e) => setDocFee(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Days</label>
                  <input
                    type="text"
                    value={docDays}
                    onChange={(e) => setDocDays(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Clinical Bio</label>
                <textarea
                  rows={2}
                  value={docBio}
                  onChange={(e) => setDocBio(e.target.value)}
                  placeholder="Areas of specialization..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium cursor-pointer"
              >
                Add Doctor to Directory
              </button>
            </form>
          </section>

          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Doctor Roster ({doctors.length})
            </h2>
            <table className="w-full text-left border-collapse text-sm mt-2">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4 font-medium">Physician</th>
                  <th className="py-3 pr-4 font-medium">Specialty</th>
                  <th className="py-3 pr-4 font-medium text-right">Exp</th>
                  <th className="py-3 pr-4 font-medium text-right">Fee</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">{doc.full_name}</p>
                      <p className="text-xs text-slate-500">{doc.qualification}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{doc.specialty}</td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">{doc.experience_years}y</td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">${doc.consultation_fee}</td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => handleToggleDoctorActive(doc)}
                        className={`text-xs font-medium cursor-pointer ${
                          doc.is_active ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {doc.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${doc.full_name}`}
                        onClick={() => handleDeleteDoctor(doc.id)}
                        className="p-1.5 rounded text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* Patients Tab */}
      {activeTab === 'patients' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
          <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
            Patient Registry ({patients.length})
          </h2>
          <table className="w-full text-left border-collapse text-sm mt-2">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-4 font-medium">Name</th>
                <th className="py-3 pr-4 font-medium text-right">Age</th>
                <th className="py-3 pr-4 font-medium">Blood</th>
                <th className="py-3 pr-4 font-medium">Contact</th>
                <th className="py-3 pr-4 font-medium">Allergies & History</th>
                <th className="py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-medium text-slate-900">{p.full_name}</td>
                  <td className="py-3 pr-4 text-right font-mono-tabular">{p.age}</td>
                  <td className="py-3 pr-4 font-mono-tabular">{p.blood_group}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {p.phone} · {p.email}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {p.allergies} / {p.chronic_conditions}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Remove ${p.full_name}`}
                      onClick={() => handleDeletePatient(p.id)}
                      className="p-1.5 rounded text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
          <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
            Clinic Appointments Queue ({appointments.length})
          </h2>
          <table className="w-full text-left border-collapse text-sm mt-2">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-4 font-medium">Patient</th>
                <th className="py-3 pr-4 font-medium">Doctor</th>
                <th className="py-3 pr-4 font-medium">Date & Slot</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 text-right font-medium">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-medium text-slate-900">{a.patient_name}</td>
                  <td className="py-3 pr-4 text-slate-700">
                    {a.doctor_name} · <span className="text-xs text-slate-500">{a.doctor_specialty}</span>
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-600">
                    {a.appointment_date} · {a.time_slot}
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium">{a.status}</td>
                  <td className="py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleAppointmentStatus(a.id, 'Completed')}
                      className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
                    >
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAppointmentStatus(a.id, 'Cancelled')}
                      className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* ML Audit Tab */}
      {activeTab === 'ml-audit' && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Classification Architecture</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                Multinomial Naive Bayes + Cosine Weighting
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Feature Vector Dimensionality</p>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900">
                30 Symptoms × 14 Conditions
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Logged Assessments</p>
              <p className="mt-1 text-xl font-bold font-mono-tabular text-slate-900">
                {predictions.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Recent ML Symptom Assessment Audit
            </h2>
            {predictions.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No symptom assessments logged yet. Run a prediction in the Symptom Checker tab.
              </p>
            ) : (
              <table className="w-full text-left border-collapse text-sm mt-2">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 pr-4 font-medium">Patient</th>
                    <th className="py-3 pr-4 font-medium">Symptoms</th>
                    <th className="py-3 pr-4 font-medium">Top Estimate</th>
                    <th className="py-3 pr-4 font-medium">Urgency</th>
                    <th className="py-3 text-right font-medium">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {predictions.map((pr) => (
                    <tr key={pr.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 text-slate-700">{pr.patient_name || 'Guest'}</td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{pr.symptoms.join(', ')}</td>
                      <td className="py-3 pr-4 font-medium text-slate-900">{pr.predicted_condition}</td>
                      <td className="py-3 pr-4 text-xs font-medium">{pr.urgency}</td>
                      <td className="py-3 text-right font-mono-tabular">{pr.confidence.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
