export type UrgencyLevel = 'Routine' | 'Prompt' | 'Urgent';

export type AppointmentStatus = 'Confirmed' | 'Completed' | 'Cancelled';

export type VisitType = 'In-Person' | 'Video Consult';

export interface Patient {
  id: number;
  full_name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Non-Binary' | 'Prefer not to say';
  blood_group: string;
  phone: string;
  email: string;
  allergies: string;
  chronic_conditions: string;
  emergency_contact: string;
  created_at: string;
}

export interface Doctor {
  id: number;
  full_name: string;
  specialty: string;
  qualification: string;
  experience_years: number;
  department: string;
  consultation_fee: number;
  available_days: string;
  time_slots: string[];
  avatar_url: string | null;
  bio: string;
  is_active: boolean;
}

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name?: string;
  doctor_id: number;
  doctor_name?: string;
  doctor_specialty?: string;
  appointment_date: string;
  time_slot: string;
  visit_type: VisitType;
  reason: string;
  status: AppointmentStatus;
  created_at: string;
}

export interface MedicineReminder {
  id: number;
  patient_id: number;
  patient_name?: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  schedule_times: string[];
  instructions: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  doses_taken: number;
  last_taken_at: string | null;
  created_at: string;
}

export interface SymptomFeatureContribution {
  symptomId: string;
  label: string;
  weight: number;
}

export interface DiseaseCandidate {
  condition: string;
  probability: number;
  specialty: string;
  urgency: UrgencyLevel;
  description: string;
  precautions: string[];
  redFlags: string[];
  matchedSymptoms: string[];
  contributions: SymptomFeatureContribution[];
}

export interface AiClinicalNotes {
  educationalSummary: string;
  questionsForDoctor: string[];
  selfCareGuidance: string[];
  warningSigns: string[];
  modelUsed: string;
}

export interface PredictionRecord {
  id: number;
  patient_id: number | null;
  patient_name?: string;
  symptoms: string[];
  free_text: string;
  severity: number;
  duration_days: number;
  predicted_condition: string;
  confidence: number;
  urgency: UrgencyLevel;
  recommended_specialty: string;
  candidates: DiseaseCandidate[];
  created_at: string;
}

export interface SymptomDefinition {
  id: string;
  label: string;
  category: 'General' | 'Respiratory' | 'Cardiovascular' | 'Neurological' | 'Gastrointestinal' | 'Dermatological';
  info: string;
  keywords: string[];
}

export interface HealthTip {
  id: number;
  title: string;
  category: 'Nutrition' | 'Preventive Care' | 'Sleep & Recovery' | 'Cardio & Mobility' | 'Mental Wellness' | 'Hydration';
  summary: string;
  action_steps: string[];
  evidence_note: string;
  is_ai_generated: boolean;
  created_at: string;
}

export interface AdminAuthStatus {
  isConfiguredViaEnv: boolean;
  isClaimed: boolean;
  isAuthenticated: boolean;
}
