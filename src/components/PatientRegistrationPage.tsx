import { useState, type FormEvent } from 'react';
import { Check, Search, UserPlus } from 'lucide-react';
import type { Patient } from '../types.ts';

interface PatientRegistrationPageProps {
  patients: Patient[];
  activePatientId: number | null;
  onSelectActivePatient: (id: number) => void;
  onPatientCreated: (patient: Patient) => void;
}

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export function PatientRegistrationPage({
  patients,
  activePatientId,
  onSelectActivePatient,
  onPatientCreated,
}: PatientRegistrationPageProps) {
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Patient['gender']>('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [allergies, setAllergies] = useState('');
  const [chronicConditions, setChronicConditions] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.full_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.blood_group.toLowerCase().includes(q)
    );
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          age: Number(age),
          gender,
          blood_group: bloodGroup,
          phone,
          email,
          allergies: allergies || 'None reported',
          chronic_conditions: chronicConditions || 'None reported',
          emergency_contact: emergencyContact,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register patient.');
      }
      onPatientCreated(data.patient);
      setSuccessMsg(`Registered ${data.patient.full_name} and set as active patient profile.`);
      setFullName('');
      setAge('');
      setPhone('');
      setEmail('');
      setAllergies('');
      setChronicConditions('');
      setEmergencyContact('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register patient.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Intake Registration Form */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <UserPlus className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <div>
            <h1 className="text-lg font-semibold text-slate-900">New Patient Registration</h1>
            <p className="text-xs text-slate-500">Create a clinical profile for triage, bookings, and prescriptions</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
            <label htmlFor="patient-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="patient-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Rohan Verma"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="patient-age" className="block text-xs font-medium text-slate-700 mb-1.5">
                Age
              </label>
              <input
                id="patient-age"
                type="number"
                min={0}
                max={120}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="28"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="patient-gender" className="block text-xs font-medium text-slate-700 mb-1.5">
                Gender
              </label>
              <select
                id="patient-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Patient['gender'])}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label htmlFor="patient-blood" className="block text-xs font-medium text-slate-700 mb-1.5">
                Blood Group
              </label>
              <select
                id="patient-blood"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="patient-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                id="patient-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 010-2030"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="patient-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                id="patient-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rohan@example.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="patient-allergies" className="block text-xs font-medium text-slate-700 mb-1.5">
              Known Allergies
            </label>
            <input
              id="patient-allergies"
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g., Penicillin, Peanuts (or leave blank)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div>
            <label htmlFor="patient-conditions" className="block text-xs font-medium text-slate-700 mb-1.5">
              Existing Conditions
            </label>
            <input
              id="patient-conditions"
              type="text"
              value={chronicConditions}
              onChange={(e) => setChronicConditions(e.target.value)}
              placeholder="e.g., Asthma, Hypertension (or leave blank)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div>
            <label htmlFor="patient-emergency" className="block text-xs font-medium text-slate-700 mb-1.5">
              Emergency Contact
            </label>
            <input
              id="patient-emergency"
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Name and phone number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {submitting ? 'Registering Patient...' : 'Register Patient Profile'}
          </button>
        </form>
      </section>

      {/* Registered Patient Directory */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Registered Patient Profiles</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a profile to link symptom checks, bookings, and medication reminders
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, blood..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>
        </div>

        {filteredPatients.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No matching patient profiles found.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 mt-2">
            {filteredPatients.map((patient) => {
              const isActive = patient.id === activePatientId;
              return (
                <li
                  key={patient.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-sm font-semibold text-slate-900">{patient.full_name}</h3>
                      {isActive && (
                        <span className="text-xs font-medium text-teal-700">· Active Profile</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      <span className="font-mono-tabular">{patient.age} yrs</span> · {patient.gender} · Blood{' '}
                      <span className="font-mono-tabular font-medium">{patient.blood_group}</span> ·{' '}
                      {patient.phone}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Allergies: {patient.allergies} · Conditions: {patient.chronic_conditions}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectActivePatient(patient.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-teal-50 text-teal-800 border border-teal-200'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isActive && <Check className="h-3.5 w-3.5" />}
                    <span>{isActive ? 'Selected' : 'Set Active'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
