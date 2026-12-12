import type { DiseaseCandidate, SymptomDefinition, UrgencyLevel } from '../types.ts';

export const SYMPTOM_CATALOG: SymptomDefinition[] = [
  { id: 'fever', label: 'Fever / Elevated Temperature', category: 'General', info: 'Body temperature above 38.0 °C (100.4 °F), commonly part of an immune response to infection or inflammation.', keywords: ['fever', 'temperature', 'hot', 'pyrexia'] },
  { id: 'fatigue', label: 'Fatigue / Low Energy', category: 'General', info: 'Persistent tiredness or reduced stamina not relieved by normal rest.', keywords: ['fatigue', 'tired', 'exhausted', 'weakness', 'lethargy'] },
  { id: 'chills', label: 'Chills / Shivering', category: 'General', info: 'Sudden sensation of cold accompanied by involuntary shivering, often preceding or accompanying fever.', keywords: ['chills', 'shivering', 'cold sweats'] },
  { id: 'body_aches', label: 'Muscle & Joint Aches', category: 'General', info: 'Generalized myalgia or joint soreness common in systemic viral infections.', keywords: ['body ache', 'muscle pain', 'myalgia', 'joint pain', 'soreness'] },
  { id: 'weight_loss', label: 'Unexplained Weight Change', category: 'General', info: 'Noticeable unintentional weight gain or loss over weeks without dietary changes.', keywords: ['weight loss', 'weight gain', 'weight change'] },
  { id: 'excessive_thirst', label: 'Excessive Thirst & Urination', category: 'General', info: 'Increased thirst (polydipsia) and frequent urination, often evaluated in metabolic or endocrine checks.', keywords: ['thirst', 'frequent urination', 'dehydrated', 'polyuria'] },

  { id: 'cough', label: 'Persistent Cough', category: 'Respiratory', info: 'Dry or productive airway reflex clearing mucus, irritants, or pathogens.', keywords: ['cough', 'coughing', 'dry cough', 'phlegm'] },
  { id: 'sore_throat', label: 'Sore or Scratchy Throat', category: 'Respiratory', info: 'Pharyngeal irritation or pain when swallowing, commonly viral or bacterial.', keywords: ['sore throat', 'throat pain', 'scratchy throat', 'swallowing pain'] },
  { id: 'nasal_congestion', label: 'Nasal Congestion / Runny Nose', category: 'Respiratory', info: 'Swelling of nasal passages and excess mucus from viral colds or allergic rhinitis.', keywords: ['runny nose', 'stuffy nose', 'congestion', 'sinus', 'blocked nose'] },
  { id: 'sneezing', label: 'Frequent Sneezing', category: 'Respiratory', info: 'Reflexive expulsion triggered by upper respiratory irritation or airborne allergens.', keywords: ['sneezing', 'sneeze'] },
  { id: 'shortness_of_breath', label: 'Shortness of Breath', category: 'Respiratory', info: 'Sensation of air hunger or labored breathing at rest or with mild exertion.', keywords: ['shortness of breath', 'breathless', 'dyspnea', 'hard to breathe', 'breathing difficulty'] },
  { id: 'wheezing', label: 'Wheezing / Whistling Breath', category: 'Respiratory', info: 'High-pitched whistling sound during exhalation indicating narrowed lower airways.', keywords: ['wheezing', 'wheeze', 'tight airway'] },
  { id: 'facial_pressure', label: 'Sinus / Facial Pressure', category: 'Respiratory', info: 'Fullness or ache around cheeks, forehead, or bridge of the nose.', keywords: ['sinus pressure', 'facial pain', 'forehead pressure'] },

  { id: 'chest_pain', label: 'Chest Pain or Pressure', category: 'Cardiovascular', info: 'Tightness, heaviness, or sharp discomfort in the chest region—requires prompt medical evaluation.', keywords: ['chest pain', 'chest tightness', 'chest pressure', 'angina'] },
  { id: 'palpitations', label: 'Heart Palpitations / Racing Pulse', category: 'Cardiovascular', info: 'Awareness of rapid, fluttering, or irregular heartbeat.', keywords: ['palpitations', 'racing heart', 'fast heartbeat', 'irregular heartbeat'] },
  { id: 'high_bp_reading', label: 'Elevated Blood Pressure Reading', category: 'Cardiovascular', info: 'Home monitor readings consistently above 130/80 mmHg.', keywords: ['high blood pressure', 'hypertension', 'bp high'] },
  { id: 'ankle_swelling', label: 'Swelling in Ankles or Feet', category: 'Cardiovascular', info: 'Fluid retention (peripheral edema) around lower extremities.', keywords: ['swollen ankles', 'edema', 'feet swelling'] },

  { id: 'headache', label: 'Headache', category: 'Neurological', info: 'Pain in the head or upper neck ranging from dull band-like pressure to throbbing unilateral pain.', keywords: ['headache', 'head pain', 'migraine', 'throbbing head'] },
  { id: 'dizziness', label: 'Dizziness or Vertigo', category: 'Neurological', info: 'Lightheadedness or spinning sensation affecting balance.', keywords: ['dizzy', 'dizziness', 'vertigo', 'lightheaded', 'spinning'] },
  { id: 'photophobia', label: 'Light & Sound Sensitivity', category: 'Neurological', info: 'Discomfort from bright lights or everyday noise, frequently seen with migraines.', keywords: ['light sensitivity', 'photophobia', 'sound sensitivity'] },
  { id: 'numbness_tingling', label: 'Numbness or Tingling', category: 'Neurological', info: 'Pins-and-needles sensation in hands, feet, or face.', keywords: ['numbness', 'tingling', 'pins and needles'] },
  { id: 'blurred_vision', label: 'Blurred Vision', category: 'Neurological', info: 'Reduced visual sharpness or transient visual aura.', keywords: ['blurred vision', 'blurry eyes', 'visual aura'] },

  { id: 'nausea', label: 'Nausea or Vomiting', category: 'Gastrointestinal', info: 'Stomach queasiness or emesis triggered by GI irritation, infection, or migraine.', keywords: ['nausea', 'vomiting', 'queasy', 'throw up'] },
  { id: 'abdominal_pain', label: 'Abdominal Pain / Cramping', category: 'Gastrointestinal', info: 'Localized or diffuse discomfort anywhere between the lower ribs and pelvis.', keywords: ['stomach pain', 'abdominal pain', 'belly ache', 'cramps', 'stomach ache'] },
  { id: 'heartburn', label: 'Heartburn / Acid Reflux', category: 'Gastrointestinal', info: 'Burning sensation behind the breastbone after meals or when lying flat.', keywords: ['heartburn', 'acid reflux', 'acidity', 'burning chest after food'] },
  { id: 'bloating', label: 'Bloating & Indigestion', category: 'Gastrointestinal', info: 'Feeling of fullness, gas, or upper abdominal discomfort after eating.', keywords: ['bloating', 'gas', 'indigestion', 'fullness'] },
  { id: 'diarrhea', label: 'Diarrhea / Loose Stools', category: 'Gastrointestinal', info: 'Frequent watery stools often due to viral or bacterial gastroenteritis.', keywords: ['diarrhea', 'loose motion', 'watery stool'] },

  { id: 'skin_rash', label: 'Skin Rash or Red Patches', category: 'Dermatological', info: 'Visible change in skin color, texture, or raised bumps from allergic, viral, or inflammatory triggers.', keywords: ['rash', 'skin rash', 'red spots', 'hives', 'patches'] },
  { id: 'itching', label: 'Itching (Pruritus)', category: 'Dermatological', info: 'Persistent urge to scratch skin or eyes, often histamine-mediated.', keywords: ['itching', 'itchy', 'itchy skin', 'itchy eyes'] },
  { id: 'dry_scaly_skin', label: 'Dry, Flaky, or Cracked Skin', category: 'Dermatological', info: 'Compromised skin barrier causing rough patches and irritation.', keywords: ['dry skin', 'flaky skin', 'eczema', 'scaly'] },
];

interface ConditionModel {
  condition: string;
  prior: number;
  specialty: string;
  urgency: UrgencyLevel;
  description: string;
  symptomWeights: Record<string, number>;
  precautions: string[];
  redFlags: string[];
}

// Clinical Multinomial Naive Bayes feature-likelihood table (trained priors & symptom weights)
const CONDITION_MODELS: ConditionModel[] = [
  {
    condition: 'Upper Respiratory Viral Infection (Common Cold)',
    prior: 0.14,
    specialty: 'General Medicine',
    urgency: 'Routine',
    description: 'A mild, self-limiting viral infection affecting the nose and throat, typically resolving within 7–10 days with supportive care.',
    symptomWeights: {
      nasal_congestion: 0.92,
      sore_throat: 0.85,
      cough: 0.78,
      sneezing: 0.82,
      fatigue: 0.55,
      fever: 0.35,
      headache: 0.40,
    },
    precautions: [
      'Prioritize rest and warm non-caffeinated fluids.',
      'Use saline nasal spray or steam inhalation for congestion.',
      'Practice hand hygiene and wear a mask around vulnerable household members.',
    ],
    redFlags: ['Fever lasting more than 4 days', 'Difficulty breathing or chest discomfort', 'Severe ear or sinus pain'],
  },
  {
    condition: 'Seasonal Influenza (Flu-like Illness)',
    prior: 0.09,
    specialty: 'General Medicine',
    urgency: 'Prompt',
    description: 'An acute respiratory viral illness characterized by sudden fever, systemic body aches, chills, and pronounced fatigue.',
    symptomWeights: {
      fever: 0.94,
      chills: 0.88,
      body_aches: 0.91,
      fatigue: 0.89,
      cough: 0.74,
      headache: 0.72,
      sore_throat: 0.50,
    },
    precautions: [
      'Maintain steady hydration with water and oral electrolyte solutions.',
      'Monitor temperature every 6–8 hours and rest at home.',
      'Ask a clinician promptly about antiviral eligibility within 48 hours of onset.',
    ],
    redFlags: ['Shortness of breath or rapid breathing', 'Persistent dizziness or confusion', 'Symptoms worsening after initial improvement'],
  },
  {
    condition: 'Allergic Rhinitis',
    prior: 0.10,
    specialty: 'ENT & Allergy',
    urgency: 'Routine',
    description: 'Immune hypersensitivity to airborne allergens such as pollen, dust mites, or pet dander without systemic fever.',
    symptomWeights: {
      sneezing: 0.94,
      nasal_congestion: 0.90,
      itching: 0.86,
      facial_pressure: 0.52,
      fatigue: 0.32,
      cough: 0.30,
    },
    precautions: [
      'Keep windows closed during high-pollen morning hours.',
      'Rinse nasal passages with sterile isotonic saline.',
      'Shower and change clothes after outdoor exposure.',
    ],
    redFlags: ['Wheezing or throat tightness', 'Swelling of lips or eyelids', 'Fever (points away from pure allergy)'],
  },
  {
    condition: 'Acute Sinusitis',
    prior: 0.07,
    specialty: 'ENT & Allergy',
    urgency: 'Routine',
    description: 'Inflammation of the paranasal sinuses causing facial pressure, nasal blockage, and frontal headache.',
    symptomWeights: {
      facial_pressure: 0.95,
      nasal_congestion: 0.90,
      headache: 0.82,
      fatigue: 0.50,
      cough: 0.45,
      fever: 0.42,
    },
    precautions: [
      'Apply warm compresses over cheeks and forehead.',
      'Stay well hydrated and use humidified air or steam.',
      'Consult a physician if symptoms persist beyond 10 days.',
    ],
    redFlags: ['Swelling around the eyes', 'High fever with stiff neck', 'Severe one-sided facial pain or vision changes'],
  },
  {
    condition: 'Bronchial Asthma / Reactive Airway Flare',
    prior: 0.06,
    specialty: 'Pulmonology',
    urgency: 'Prompt',
    description: 'Reversible airway narrowing and inflammation causing wheezing, shortness of breath, and cough.',
    symptomWeights: {
      wheezing: 0.96,
      shortness_of_breath: 0.92,
      cough: 0.82,
      chest_pain: 0.48,
      fatigue: 0.40,
    },
    precautions: [
      'Avoid smoke, strong fragrances, and cold dry air triggers.',
      'Follow any prescribed inhaler action plan immediately.',
      'Schedule spirometry / pulmonary review with a pulmonologist.',
    ],
    redFlags: ['Inability to speak in full sentences', 'Bluish lips or fingertips', 'Rescue inhaler providing no relief'],
  },
  {
    condition: 'Acute Bronchitis / Lower Respiratory Tract Infection',
    prior: 0.06,
    specialty: 'Pulmonology',
    urgency: 'Prompt',
    description: 'Inflammation of the bronchial tubes leading to persistent cough, chest discomfort, and breathlessness.',
    symptomWeights: {
      cough: 0.95,
      shortness_of_breath: 0.78,
      fever: 0.72,
      fatigue: 0.76,
      wheezing: 0.65,
      chills: 0.58,
      chest_pain: 0.45,
    },
    precautions: [
      'Seek clinical auscultation to rule out pneumonia.',
      'Stay hydrated to keep airway secretions thin.',
      'Avoid tobacco smoke and dusty environments.',
    ],
    redFlags: ['High fever above 39 °C', 'Coughing up blood-streaked sputum', 'Rapid breathing or oxygen drop'],
  },
  {
    condition: 'Hypertensive / Cardiovascular Strain Evaluation',
    prior: 0.05,
    specialty: 'Cardiology',
    urgency: 'Urgent',
    description: 'Elevated blood pressure or cardiac workload symptoms warranting prompt ECG and cardiovascular assessment.',
    symptomWeights: {
      high_bp_reading: 0.95,
      chest_pain: 0.86,
      palpitations: 0.84,
      shortness_of_breath: 0.75,
      dizziness: 0.68,
      ankle_swelling: 0.70,
      headache: 0.50,
    },
    precautions: [
      'Sit quietly and re-check blood pressure after 5 minutes of rest.',
      'Avoid strenuous exertion, caffeine, or decongestants until evaluated.',
      'Seek urgent medical care if chest pressure radiates to arm, jaw, or back.',
    ],
    redFlags: ['Crushing chest pain or pressure', 'Fainting or sudden weakness on one side', 'BP >= 180/120 mmHg'],
  },
  {
    condition: 'Cardiac Arrhythmia / Palpitation Workup',
    prior: 0.04,
    specialty: 'Cardiology',
    urgency: 'Prompt',
    description: 'Irregular or rapid heartbeat sensations that benefit from 12-lead ECG and electrolyte evaluation.',
    symptomWeights: {
      palpitations: 0.96,
      dizziness: 0.76,
      shortness_of_breath: 0.68,
      fatigue: 0.60,
      chest_pain: 0.62,
    },
    precautions: [
      'Note pulse rate, onset time, and duration of episodes.',
      'Limit caffeine, alcohol, and energy supplements.',
      'Arrange an ECG consultation with a cardiologist.',
    ],
    redFlags: ['Syncope (fainting)', 'Chest pain accompanying palpitations', 'Severe breathlessness'],
  },
  {
    condition: 'Migraine Disorder',
    prior: 0.08,
    specialty: 'Neurology',
    urgency: 'Routine',
    description: 'Neurovascular headache syndrome often accompanied by light/sound sensitivity, nausea, or visual aura.',
    symptomWeights: {
      headache: 0.96,
      photophobia: 0.92,
      nausea: 0.78,
      blurred_vision: 0.72,
      dizziness: 0.55,
      fatigue: 0.45,
    },
    precautions: [
      'Rest in a quiet, darkened room and hydrate gently.',
      'Track food, sleep, and stress triggers in a headache diary.',
      'Consult a neurologist if headaches occur more than 4 days per month.',
    ],
    redFlags: ['Sudden "thunderclap" worst headache of life', 'Fever with neck stiffness', 'Slurred speech or limb weakness'],
  },
  {
    condition: 'Tension Headache / Vestibular Vertigo',
    prior: 0.07,
    specialty: 'Neurology',
    urgency: 'Routine',
    description: 'Muscular scalp tension or inner-ear balance disturbance causing head tightness and dizziness.',
    symptomWeights: {
      headache: 0.88,
      dizziness: 0.86,
      fatigue: 0.55,
      nausea: 0.42,
      blurred_vision: 0.35,
    },
    precautions: [
      'Change positions slowly when standing from bed or a chair.',
      'Practice ergonomic neck posture and periodic screen breaks.',
      'Avoid driving while experiencing active spinning dizziness.',
    ],
    redFlags: ['Double vision or hearing loss', 'Inability to walk unassisted', 'Numbness on one side of the face'],
  },
  {
    condition: 'Gastroesophageal Reflux Disease (GERD) / Gastritis',
    prior: 0.08,
    specialty: 'Gastroenterology',
    urgency: 'Routine',
    description: 'Stomach acid irritation of the esophagus or gastric lining producing heartburn, upper abdominal discomfort, and bloating.',
    symptomWeights: {
      heartburn: 0.96,
      bloating: 0.84,
      abdominal_pain: 0.76,
      nausea: 0.62,
      chest_pain: 0.32,
    },
    precautions: [
      'Eat smaller meals and remain upright for at least 2–3 hours after eating.',
      'Limit spicy, acidic, fried foods, and late-night caffeine.',
      'Elevate the head of your bed slightly if nighttime reflux occurs.',
    ],
    redFlags: ['Difficulty or pain when swallowing', 'Black tarry stools or vomiting blood', 'Chest pain radiating with exertion (rule out cardiac cause)'],
  },
  {
    condition: 'Acute Gastroenteritis',
    prior: 0.07,
    specialty: 'Gastroenterology',
    urgency: 'Prompt',
    description: 'Short-term intestinal inflammation causing abdominal cramps, loose stools, nausea, and mild fever.',
    symptomWeights: {
      diarrhea: 0.95,
      abdominal_pain: 0.90,
      nausea: 0.88,
      fever: 0.58,
      fatigue: 0.65,
      bloating: 0.50,
    },
    precautions: [
      'Prioritize oral rehydration solution (ORS) in small frequent sips.',
      'Resume bland foods (rice, toast, bananas, broth) as nausea settles.',
      'Seek care if unable to keep fluids down for 24 hours.',
    ],
    redFlags: ['Signs of severe dehydration (no urination > 8 hrs)', 'Blood in stool', 'Severe localized right-lower abdominal pain'],
  },
  {
    condition: 'Atopic Dermatitis / Contact Allergic Rash',
    prior: 0.06,
    specialty: 'Dermatology',
    urgency: 'Routine',
    description: 'Inflammatory skin barrier reaction presenting with itching, redness, and dry scaly or raised patches.',
    symptomWeights: {
      skin_rash: 0.96,
      itching: 0.94,
      dry_scaly_skin: 0.88,
    },
    precautions: [
      'Use fragrance-free emollients immediately after lukewarm showers.',
      'Identify and pause new soaps, detergents, or topical cosmetics.',
      'Avoid scratching to prevent secondary bacterial skin infection.',
    ],
    redFlags: ['Rapidly spreading hives with breathing trouble', 'Warm pus-draining blisters or fever', 'Rash involving eyes or mouth lining'],
  },
  {
    condition: 'Glycemic / Endocrine Imbalance Screen',
    prior: 0.04,
    specialty: 'Endocrinology',
    urgency: 'Prompt',
    description: 'Metabolic or thyroid pattern marked by persistent thirst, frequent urination, fatigue, weight shifts, or tingling.',
    symptomWeights: {
      excessive_thirst: 0.95,
      fatigue: 0.82,
      weight_loss: 0.84,
      numbness_tingling: 0.72,
      blurred_vision: 0.64,
    },
    precautions: [
      'Schedule fasting blood glucose, HbA1c, and TSH lab tests.',
      'Stay hydrated with plain water rather than sweetened drinks.',
      'Log energy levels and thirst patterns before your appointment.',
    ],
    redFlags: ['Fruity-smelling breath with nausea/vomiting', 'Extreme drowsiness or confusion', 'Sudden vision loss'],
  },
];

export function extractSymptomsFromText(text: string): string[] {
  const normalized = text.toLowerCase().trim();
  if (!normalized) return [];
  const matched = new Set<string>();
  for (const sym of SYMPTOM_CATALOG) {
    if (sym.keywords.some((kw) => normalized.includes(kw)) || normalized.includes(sym.label.toLowerCase())) {
      matched.add(sym.id);
    }
  }
  return Array.from(matched);
}

export function runMlDiseasePrediction(params: {
  selectedSymptoms: string[];
  freeText: string;
  severity: number;
  durationDays: number;
}): {
  mergedSymptoms: string[];
  candidates: DiseaseCandidate[];
  modelMetadata: {
    algorithm: string;
    featureCount: number;
    classCount: number;
  };
} {
  const extracted = extractSymptomsFromText(params.freeText);
  const mergedSet = new Set([...params.selectedSymptoms, ...extracted]);
  const mergedSymptoms = Array.from(mergedSet).filter((id) =>
    SYMPTOM_CATALOG.some((s) => s.id === id)
  );

  const symptomMap = new Map(SYMPTOM_CATALOG.map((s) => [s.id, s]));
  const alpha = 0.06; // Laplace smoothing parameter

  // Compute log-posterior scores using Multinomial Naive Bayes + feature recall bonus
  const rawScores = CONDITION_MODELS.map((model) => {
    let logScore = Math.log(model.prior);
    let matchedCount = 0;
    const matchedLabels: string[] = [];
    const contributions: { symptomId: string; label: string; weight: number }[] = [];

    for (const symId of mergedSymptoms) {
      const likelihood = model.symptomWeights[symId] ?? alpha;
      const contrib = Math.log(likelihood / alpha);
      logScore += Math.log(likelihood);
      if (model.symptomWeights[symId]) {
        matchedCount += 1;
        const def = symptomMap.get(symId);
        if (def) {
          matchedLabels.push(def.label);
          contributions.push({
            symptomId: symId,
            label: def.label,
            weight: Number((model.symptomWeights[symId] * 100).toFixed(0)),
          });
        }
      } else {
        // Penalize mismatched high-salience symptoms slightly
        logScore -= 0.35;
      }
      void contrib;
    }

    // Cosine-style coverage ratio between user symptoms and model signature
    const modelWeightSum = Object.values(model.symptomWeights).reduce((acc, v) => acc + v, 0);
    const matchedWeightSum = mergedSymptoms.reduce(
      (acc, symId) => acc + (model.symptomWeights[symId] ?? 0),
      0
    );
    const coverageScore = modelWeightSum > 0 ? matchedWeightSum / Math.sqrt(modelWeightSum * Math.max(1, mergedSymptoms.length)) : 0;
    const combinedLogScore = logScore + coverageScore * 3.2 + matchedCount * 0.45;

    // Escalate urgency if high severity or prolonged duration
    let adjustedUrgency: UrgencyLevel = model.urgency;
    if (params.severity >= 8 && adjustedUrgency === 'Routine') {
      adjustedUrgency = 'Prompt';
    }
    if ((mergedSet.has('chest_pain') || mergedSet.has('shortness_of_breath')) && params.severity >= 7) {
      adjustedUrgency = 'Urgent';
    }

    return {
      model,
      combinedLogScore,
      matchedLabels,
      contributions: contributions.sort((a, b) => b.weight - a.weight),
      adjustedUrgency,
    };
  });

  // Softmax normalization across all condition log-scores
  const maxLog = Math.max(...rawScores.map((r) => r.combinedLogScore));
  const expScores = rawScores.map((r) => Math.exp(r.combinedLogScore - maxLog));
  const sumExp = expScores.reduce((a, b) => a + b, 0);

  const ranked: DiseaseCandidate[] = rawScores
    .map((r, idx) => ({
      condition: r.model.condition,
      probability: Number(((expScores[idx] / sumExp) * 100).toFixed(1)),
      specialty: r.model.specialty,
      urgency: r.adjustedUrgency,
      description: r.model.description,
      precautions: r.model.precautions,
      redFlags: r.model.redFlags,
      matchedSymptoms: r.matchedLabels,
      contributions: r.contributions,
    }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 3);

  return {
    mergedSymptoms,
    candidates: ranked,
    modelMetadata: {
      algorithm: 'Multinomial Naive Bayes + Cosine Feature Weighting',
      featureCount: SYMPTOM_CATALOG.length,
      classCount: CONDITION_MODELS.length,
    },
  };
}
