import { useMemo, useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import type { Doctor } from '../types.ts';
import { DoctorAvatar } from './DoctorAvatar.tsx';

interface DoctorsPageProps {
  doctors: Doctor[];
  onBookDoctor: (doctor: Doctor) => void;
}

export function DoctorsPage({ doctors, onBookDoctor }: DoctorsPageProps) {
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const specialties = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialty));
    return ['All', ...Array.from(set)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((d) => {
      const specOk = selectedSpecialty === 'All' || d.specialty === selectedSpecialty;
      const textOk =
        !q ||
        d.full_name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.bio.toLowerCase().includes(q);
      return specOk && textOk;
    });
  }, [doctors, selectedSpecialty, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Medical Specialists Directory</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Browse qualified physicians by clinical specialty and book directly
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, specialty, department..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSpecialty === spec
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No doctors matched your filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDoctors.map((doc) => (
            <article
              key={doc.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <DoctorAvatar name={doc.full_name} avatarUrl={doc.avatar_url} size="lg" />
                  <div className="min-w-0 space-y-1">
                    <h2 className="text-base font-semibold text-slate-900">{doc.full_name}</h2>
                    <p className="text-xs font-medium text-teal-700">
                      {doc.specialty} · {doc.qualification}
                    </p>
                    <p className="text-xs text-slate-500">
                      {doc.department} · <span className="font-mono-tabular">{doc.experience_years} yrs</span>{' '}
                      experience
                    </p>
                    <p className="text-xs text-slate-700 font-medium">
                      Schedule: {doc.available_days} · Consultation{' '}
                      <span className="font-mono-tabular">${doc.consultation_fee}</span>
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{doc.bio}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 truncate">
                  Slots: {doc.time_slots.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => onBookDoctor(doc)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Schedule Visit</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
