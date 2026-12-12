import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import type { HealthTip } from '../types.ts';

interface HealthTipsPageProps {
  tips: HealthTip[];
  onTipCreated: (tip: HealthTip) => void;
}

const CATEGORIES: Array<'All' | HealthTip['category']> = [
  'All',
  'Nutrition',
  'Preventive Care',
  'Sleep & Recovery',
  'Cardio & Mobility',
  'Mental Wellness',
  'Hydration',
];

export function HealthTipsPage({ tips, onTipCreated }: HealthTipsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | HealthTip['category']>('All');
  const [genCategory, setGenCategory] = useState<HealthTip['category']>('Preventive Care');
  const [focusTopic, setFocusTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredTips = useMemo(
    () => tips.filter((t) => selectedCategory === 'All' || t.category === selectedCategory),
    [tips, selectedCategory]
  );

  async function handleGenerateTip(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch('/api/health-tips/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: genCategory, focusTopic }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate wellness tip.');
      }
      onTipCreated(data.tip);
      setFocusTopic('');
      setSelectedCategory('All');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate tip.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* AI Wellness Tip Generator */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Sparkles className="h-4 w-4 text-teal-700" />
            <h1 className="text-base font-semibold text-slate-900">Generate Wellness Suggestion</h1>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Request a focused, non-prescriptive preventive health suggestion tailored to a daily habit or
            wellness goal.
          </p>

          <form onSubmit={handleGenerateTip} className="space-y-3">
            <div>
              <label htmlFor="tip-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="tip-cat"
                value={genCategory}
                onChange={(e) => setGenCategory(e.target.value as HealthTip['category'])}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tip-focus" className="block text-xs font-medium text-slate-700 mb-1.5">
                Specific Focus (Optional)
              </label>
              <input
                id="tip-focus"
                type="text"
                value={focusTopic}
                onChange={(e) => setFocusTopic(e.target.value)}
                placeholder="e.g., desk posture, evening sleep routine"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={generating}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              {generating ? 'Generating Guidance...' : 'Create Personalized Tip'}
            </button>
          </form>
        </section>

        {/* Curated & Generated Tips Library */}
        <section className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-700" />
              <h2 className="text-base font-semibold text-slate-900">Health & Wellness Guidance</h2>
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTips.map((tip) => (
              <article
                key={tip.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500">
                    {tip.category}
                    {tip.is_ai_generated ? ' · AI Personalized' : ' · Clinical Wellness Guide'}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900">{tip.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{tip.summary}</p>
                  <ul className="space-y-1.5 pt-1 text-xs text-slate-700 list-disc list-inside">
                    {tip.action_steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>

                <p className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                  Reference: {tip.evidence_note}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
