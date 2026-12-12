import { Info } from 'lucide-react';

interface MedicalDisclaimerProps {
  compact?: boolean;
}

export function MedicalDisclaimer({ compact = false }: MedicalDisclaimerProps) {
  return (
    <div
      role="note"
      aria-label="Medical Informational Disclaimer"
      className={`rounded-lg border border-amber-200 bg-amber-50/70 text-amber-950 ${
        compact ? 'px-4 py-3 text-xs' : 'px-5 py-4 text-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold">Informational Notice — Not a Medical Diagnosis:</span>{' '}
          AI and Machine Learning symptom estimates are provided strictly for educational and informational
          purposes. They do not replace professional clinical evaluation. Always consult a qualified doctor or
          licensed healthcare provider for medical advice, diagnosis, or treatment, and seek emergency care
          immediately for severe or life-threatening symptoms.
        </p>
      </div>
    </div>
  );
}
