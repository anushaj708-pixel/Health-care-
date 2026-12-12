import { useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type {
  AiClinicalNotes,
  Doctor,
  Patient,
  PredictionRecord,
  SymptomDefinition,
} from '../types.ts';
import { DoctorAvatar } from './DoctorAvatar.tsx';
import { MedicalDisclaimer } from './MedicalDisclaimer.tsx';

interface SymptomCheckerPageProps {
  symptomsCatalog: SymptomDefinition[];
  activePatient: Patient | null;
  onPredictionSaved: (record: PredictionRecord) => void;
  onBookDoctor: (doctor: Doctor, reason: string) => void;
}

const CATEGORIES: Array<'All' | SymptomDefinition['category']> = [
  'All',
  'General',
  'Respiratory',
  'Cardiovascular',
  'Neurological',
  'Gastrointestinal',
  'Dermatological',
];

export function SymptomCheckerPage({
  symptomsCatalog,
  activePatient,
  onPredictionSaved,
  onBookDoctor,
}: SymptomCheckerPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SymptomDefinition['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [inspectedSymptom, setInspectedSymptom] = useState<SymptomDefinition | null>(null);
  const [freeText, setFreeText] = useState('');
  const [severity, setSeverity] = useState(5);
  const [durationDays, setDurationDays] = useState(2);
  const [includeAiNotes, setIncludeAiNotes] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    prediction: PredictionRecord;
    modelMetadata: { algorithm: string; featureCount: number; classCount: number };
    recommendedDoctors: Doctor[];
    aiNotes: AiClinicalNotes | null;
    aiError: string | null;
  } | null>(null);

  const filteredSymptoms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return symptomsCatalog.filter((s) => {
      const catMatch = selectedCategory === 'All' || s.category === selectedCategory;
      const textMatch =
        !q ||
        s.label.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q));
      return catMatch && textMatch;
    });
  }, [symptomsCatalog, selectedCategory, searchQuery]);

  function toggleSymptom(sym: SymptomDefinition) {
    setInspectedSymptom(sym);
    setSelectedSymptoms((prev) =>
      prev.includes(sym.id) ? prev.filter((id) => id !== sym.id) : [...prev, sym.id]
    );
  }

  async function handleRunAnalysis(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: activePatient?.id ?? null,
          symptoms: selectedSymptoms,
          free_text: freeText,
          severity,
          duration_days: durationDays,
          include_ai_notes: includeAiNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to run symptom analysis.');
      }
      setResult(data);
      onPredictionSaved(data.prediction);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  }

  function clearSelection() {
    setSelectedSymptoms([]);
    setFreeText('');
    setSeverity(5);
    setDurationDays(2);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <MedicalDisclaimer />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Symptom Selector & Inputs */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Symptom Checker</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {activePatient
                  ? `Evaluating for ${activePatient.full_name} (${activePatient.age} yrs)`
                  : 'Select symptoms or describe how you feel to view general health info & ML estimates'}
              </p>
            </div>
            {selectedSymptoms.length > 0 && (
              <button
                type="button"
                onClick={clearSelection}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset ({selectedSymptoms.length})
              </button>
            )}
          </div>

          {/* Search & Category Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search symptoms (e.g., fever, chest pain, migraine, rash)..."
                className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Symptom Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[290px] overflow-y-auto pr-1">
            {filteredSymptoms.map((sym) => {
              const checked = selectedSymptoms.includes(sym.id);
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => toggleSymptom(sym)}
                  className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    checked
                      ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{sym.label}</span>
                  <span
                    className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                      checked ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <CheckCircle2 className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* General Symptom Information Drawer */}
          {inspectedSymptom && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-teal-700" />
                  <span>{inspectedSymptom.label}</span>
                </span>
                <span className="text-slate-500">{inspectedSymptom.category}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{inspectedSymptom.info}</p>
            </div>
          )}

          {/* Free Text + Clinical Parameters */}
          <form onSubmit={handleRunAnalysis} className="space-y-4 pt-2 border-t border-slate-100">
            <div>
              <label htmlFor="free-text-symptoms" className="block text-xs font-medium text-slate-700 mb-1.5">
                Describe Additional Symptoms or Context
              </label>
              <textarea
                id="free-text-symptoms"
                rows={3}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder="e.g., Started two mornings ago with dry cough, mild chills, and fatigue after travel..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="severity-range" className="font-medium text-slate-700">
                    Symptom Severity
                  </label>
                  <span className="font-mono-tabular font-semibold text-slate-900">{severity} / 10</span>
                </div>
                <input
                  id="severity-range"
                  type="range"
                  min={1}
                  max={10}
                  value={severity}
                  onChange={(e) => setSeverity(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div>
                <label htmlFor="duration-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Duration (Days)
                </label>
                <input
                  id="duration-days"
                  type="number"
                  min={1}
                  max={365}
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeAiNotes}
                onChange={(e) => setIncludeAiNotes(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Include Gemini AI educational summary & doctor visit questions</span>
            </label>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Activity className="h-4 w-4" />
              <span>{loading ? 'Running ML Classifier...' : 'Analyze Symptoms & Predict Conditions'}</span>
            </button>
          </form>
        </section>

        {/* Right: ML Disease Prediction Results & Doctor Recommendations */}
        <section className="lg:col-span-6 space-y-6">
          {!result ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-teal-700">
                <Cpu className="h-6 w-6" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                ML Disease Estimation & Triage Panel
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Select one or more symptoms on the left and run the classifier. Our Multinomial Naive Bayes
                model evaluates 30 clinical symptom features across 14 conditions and recommends matching
                specialists.
              </p>
            </div>
          ) : (
            <>
              {/* ML Candidates */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">ML Condition Estimates</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {result.modelMetadata.algorithm} · {result.modelMetadata.featureCount} features ·{' '}
                      {result.modelMetadata.classCount} classes
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      result.prediction.urgency === 'Urgent'
                        ? 'text-red-700'
                        : result.prediction.urgency === 'Prompt'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{result.prediction.urgency} Triage Priority</span>
                  </span>
                </div>

                <div className="space-y-4">
                  {result.prediction.candidates.map((cand, index) => (
                    <div
                      key={cand.condition}
                      className={`rounded-lg border p-4 space-y-3 ${
                        index === 0 ? 'border-teal-200 bg-teal-50/30' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            Rank #{index + 1} · {cand.specialty} · {cand.urgency} Care
                          </p>
                          <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{cand.condition}</h3>
                        </div>
                        <span className="text-base font-bold font-mono-tabular text-teal-800 shrink-0">
                          {cand.probability.toFixed(1)}%
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${index === 0 ? 'bg-teal-700' : 'bg-slate-400'}`}
                          style={{ width: `${Math.min(100, Math.max(4, cand.probability))}%` }}
                        />
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{cand.description}</p>

                      {cand.contributions.length > 0 && (
                        <div className="pt-2 border-t border-slate-100">
                          <p className="text-xs font-medium text-slate-700 mb-1.5">
                            Matched Feature Contributions
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                            {cand.contributions.slice(0, 4).map((c) => (
                              <span key={c.symptomId}>
                                {c.label} (<span className="font-mono-tabular">{c.weight}%</span>)
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {index === 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                          <div>
                            <p className="font-semibold text-slate-800 mb-1">General Precautions</p>
                            <ul className="space-y-1 text-slate-600 list-disc list-inside">
                              {cand.precautions.map((p) => (
                                <li key={p}>{p}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-semibold text-red-800 mb-1">Seek Prompt Care If</p>
                            <ul className="space-y-1 text-slate-600 list-disc list-inside">
                              {cand.redFlags.map((rf) => (
                                <li key={rf}>{rf}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Gemini AI Educational Summary */}
              {(result.aiNotes || result.aiError) && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-teal-700" />
                      <h2 className="text-base font-semibold text-slate-900">
                        AI Educational Guidance
                      </h2>
                    </div>
                    {result.aiNotes && (
                      <span className="text-xs text-slate-500">Informational Summary</span>
                    )}
                  </div>

                  {result.aiError ? (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      AI educational summary unavailable: {result.aiError}
                    </p>
                  ) : (
                    result.aiNotes && (
                      <div className="space-y-4 text-xs text-slate-700">
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {result.aiNotes.educationalSummary}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="font-semibold text-slate-900 mb-1.5">Questions for Your Doctor</p>
                            <ul className="space-y-1 list-disc list-inside text-slate-600">
                              {result.aiNotes.questionsForDoctor.map((q) => (
                                <li key={q}>{q}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 mb-1.5">Supportive Self-Care</p>
                            <ul className="space-y-1 list-disc list-inside text-slate-600">
                              {result.aiNotes.selfCareGuidance.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Recommended Specialists */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-teal-700" />
                    <h2 className="text-base font-semibold text-slate-900">Recommended Specialists</h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    Matched to {result.prediction.recommended_specialty}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100">
                  {result.recommendedDoctors.map((doc) => (
                    <li
                      key={doc.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <DoctorAvatar name={doc.full_name} avatarUrl={doc.avatar_url} size="md" />
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900">{doc.full_name}</h3>
                          <p className="text-xs text-teal-700 font-medium">
                            {doc.specialty} · {doc.qualification}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            <span className="font-mono-tabular">{doc.experience_years} yrs</span> exp ·{' '}
                            {doc.available_days} ·{' '}
                            <span className="font-mono-tabular font-medium">${doc.consultation_fee}</span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onBookDoctor(
                            doc,
                            `Symptom check follow-up: ${result.prediction.predicted_condition} (${result.prediction.symptoms.join(', ')})`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book Visit</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
