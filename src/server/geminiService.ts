import { GoogleGenAI, Type } from '@google/genai';
import type { AiClinicalNotes, DiseaseCandidate, HealthTip } from '../types.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateClinicalExplanation(params: {
  symptoms: string[];
  freeText: string;
  severity: number;
  durationDays: number;
  candidates: DiseaseCandidate[];
}): Promise<AiClinicalNotes> {
  const ai = getGeminiClient();
  const topCandidate = params.candidates[0];

  const prompt = [
    `A user entered the following health symptoms for an informational ML symptom check:`,
    `- Selected symptoms: ${params.symptoms.join(', ') || 'None'}`,
    `- Additional notes: ${params.freeText || 'None'}`,
    `- Self-reported severity: ${params.severity}/10`,
    `- Duration: ${params.durationDays} day(s)`,
    `- Top ML classifier estimate: ${topCandidate?.condition} (${topCandidate?.probability}%), recommended specialty: ${topCandidate?.specialty}`,
    `Provide a calm, objective, educational health summary. Do NOT diagnose the user or prescribe medications. Remind them clearly to consult a licensed physician.`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are a careful medical education assistant. Provide informational, non-diagnostic health context, self-care comfort tips, warning signs requiring prompt care, and helpful questions for a doctor visit.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          educationalSummary: {
            type: Type.STRING,
            description: '2-3 concise sentences explaining the symptom pattern in plain language without making a medical diagnosis.',
          },
          questionsForDoctor: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 practical questions the patient can ask their doctor.',
          },
          selfCareGuidance: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 safe, general supportive wellness steps.',
          },
          warningSigns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 red-flag signs that warrant urgent or emergency evaluation.',
          },
        },
        required: ['educationalSummary', 'questionsForDoctor', 'selfCareGuidance', 'warningSigns'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<AiClinicalNotes, 'modelUsed'>;
  return {
    ...parsed,
    modelUsed: 'gemini-4-hydrogen',
  };
}

export async function generatePersonalizedHealthTip(
  category: HealthTip['category'],
  focusTopic: string
): Promise<Omit<HealthTip, 'id' | 'created_at'>> {
  const ai = getGeminiClient();

  const prompt = `Generate one evidence-aligned, practical general health and wellness tip in the category "${category}"${
    focusTopic ? ` focusing on: ${focusTopic}` : ''
  }. Keep it clear, safe, and non-prescriptive.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You provide general preventive health and wellness tips suitable for a patient portal. Never prescribe medications or diagnose diseases.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Short descriptive title (4-8 words).' },
          summary: { type: Type.STRING, description: '2 concise educational sentences.' },
          action_steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 concrete daily action steps.',
          },
          evidence_note: { type: Type.STRING, description: 'Brief citation or guideline basis.' },
        },
        required: ['title', 'summary', 'action_steps', 'evidence_note'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    title: string;
    summary: string;
    action_steps: string[];
    evidence_note: string;
  };

  return {
    title: parsed.title,
    category,
    summary: parsed.summary,
    action_steps: parsed.action_steps,
    evidence_note: parsed.evidence_note,
    is_ai_generated: true,
  };
}
