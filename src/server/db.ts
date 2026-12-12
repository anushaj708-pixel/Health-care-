import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import type {
  Appointment,
  AppointmentStatus,
  Doctor,
  HealthTip,
  MedicineReminder,
  Patient,
  PredictionRecord,
  UrgencyLevel,
  VisitType,
} from '../types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'healthcare.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    allergies TEXT NOT NULL DEFAULT 'None reported',
    chronic_conditions TEXT NOT NULL DEFAULT 'None reported',
    emergency_contact TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    qualification TEXT NOT NULL,
    experience_years INTEGER NOT NULL,
    department TEXT NOT NULL,
    consultation_fee INTEGER NOT NULL,
    available_days TEXT NOT NULL,
    time_slots_json TEXT NOT NULL,
    avatar_url TEXT,
    bio TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    visit_type TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Confirmed',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS medicine_reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    medicine_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    schedule_times_json TEXT NOT NULL,
    instructions TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    doses_taken INTEGER NOT NULL DEFAULT 0,
    last_taken_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER REFERENCES patients(id) ON DELETE SET NULL,
    symptoms_json TEXT NOT NULL,
    free_text TEXT NOT NULL DEFAULT '',
    severity INTEGER NOT NULL,
    duration_days INTEGER NOT NULL,
    predicted_condition TEXT NOT NULL,
    confidence REAL NOT NULL,
    urgency TEXT NOT NULL,
    recommended_specialty TEXT NOT NULL,
    candidates_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS health_tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    action_steps_json TEXT NOT NULL,
    evidence_note TEXT NOT NULL,
    is_ai_generated INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

function seedInitialData() {
  const doctorCount = (db.prepare('SELECT COUNT(*) as count FROM doctors').get() as { count: number }).count;
  if (doctorCount === 0) {
    const insertDoctor = db.prepare(`
      INSERT INTO doctors (
        full_name, specialty, qualification, experience_years, department,
        consultation_fee, available_days, time_slots_json, avatar_url, bio, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const seedDoctors = [
      [
        'Dr. Sarah Jenkins',
        'Cardiology',
        'MD, FACC',
        14,
        'Heart & Vascular Care',
        150,
        'Mon - Fri',
        JSON.stringify(['09:00 AM', '10:30 AM', '02:00 PM', '04:00 PM']),
        '/src/assets/images/doctor_cardiology_portrait_1797072734832.jpg',
        'Board-certified cardiologist specializing in preventive cardiology, hypertension, arrhythmias, and non-invasive cardiac diagnostics.',
      ],
      [
        'Dr. Michael Harrison',
        'Pulmonology',
        'MD, FCCP',
        18,
        'Respiratory Medicine',
        140,
        'Mon, Tue, Thu, Fri',
        JSON.stringify(['09:30 AM', '11:30 AM', '01:30 PM', '03:30 PM']),
        '/src/assets/images/doctor_pulmonology_portrait_1797072733548.jpg',
        'Pulmonary specialist focused on asthma, acute bronchitis, chronic cough, sleep-disordered breathing, and post-viral lung recovery.',
      ],
      [
        'Dr. Priya Sharma',
        'Neurology',
        'MD, DNB',
        11,
        'Brain & Spine Institute',
        160,
        'Tue - Sat',
        JSON.stringify(['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM']),
        '/src/assets/images/doctor_neurology_portrait_1797072734699.jpg',
        'Neurologist treating migraine disorders, tension headaches, vertigo, peripheral neuropathy, and preventive stroke evaluation.',
      ],
      [
        'Dr. Mark Thompson',
        'General Medicine',
        'MD, MRCGP',
        16,
        'Primary & Preventive Care',
        95,
        'Mon - Sat',
        JSON.stringify(['08:30 AM', '10:00 AM', '01:00 PM', '04:30 PM']),
        '/src/assets/images/doctor_general_portrait_1797072733566.jpg',
        'Primary care physician overseeing acute viral illnesses, annual preventive screenings, chronic metabolic care, and care coordination.',
      ],
      [
        'Dr. Elena Alvarez',
        'Gastroenterology',
        'MD, FACG',
        12,
        'Digestive Health',
        145,
        'Mon, Wed, Fri',
        JSON.stringify(['09:00 AM', '11:00 AM', '02:30 PM']),
        null,
        'Digestive specialist managing acid reflux (GERD), irritable bowel syndrome, acute gastritis, and nutritional malabsorption.',
      ],
      [
        'Dr. Arjun Nair',
        'Dermatology',
        'MD, FAAD',
        9,
        'Clinical Dermatology',
        125,
        'Tue, Thu, Sat',
        JSON.stringify(['10:30 AM', '01:00 PM', '03:30 PM']),
        null,
        'Clinical dermatologist specializing in eczema, allergic contact dermatitis, urticaria, and skin infection diagnostics.',
      ],
      [
        'Dr. Hannah Lin',
        'Endocrinology',
        'MD, FACE',
        13,
        'Metabolic & Endocrine Clinic',
        155,
        'Mon, Wed, Thu',
        JSON.stringify(['09:00 AM', '11:30 AM', '02:00 PM']),
        null,
        'Endocrinologist focused on thyroid disorders, diabetes management, metabolic health, and chronic fatigue workups.',
      ],
      [
        'Dr. David Okafor',
        'ENT & Allergy',
        'MD, FACS',
        15,
        'Otolaryngology',
        130,
        'Mon, Tue, Thu, Fri',
        JSON.stringify(['08:30 AM', '11:00 AM', '03:00 PM']),
        null,
        'Ear, nose, and throat specialist treating allergic rhinitis, acute sinusitis, recurring tonsillitis, and balance symptoms.',
      ],
    ];

    for (const d of seedDoctors) {
      insertDoctor.run(...d);
    }
  }

  const patientCount = (db.prepare('SELECT COUNT(*) as count FROM patients').get() as { count: number }).count;
  if (patientCount === 0) {
    const insertPatient = db.prepare(`
      INSERT INTO patients (
        full_name, age, gender, blood_group, phone, email, allergies, chronic_conditions, emergency_contact
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertPatient.run(
      'Aarav Mehta',
      32,
      'Male',
      'O+',
      '+1 (555) 234-8910',
      'aarav.mehta@example.com',
      'Penicillin',
      'Seasonal Allergic Rhinitis',
      'Riya Mehta · +1 (555) 234-8911'
    );
    insertPatient.run(
      'Maya Patel',
      46,
      'Female',
      'A+',
      '+1 (555) 481-3302',
      'maya.patel@example.com',
      'None reported',
      'Mild Hypertension',
      'Dev Patel · +1 (555) 481-3309'
    );
  }

  const apptCount = (db.prepare('SELECT COUNT(*) as count FROM appointments').get() as { count: number }).count;
  if (apptCount === 0) {
    const insertAppt = db.prepare(`
      INSERT INTO appointments (patient_id, doctor_id, appointment_date, time_slot, visit_type, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertAppt.run(1, 4, '2026-12-16', '10:00 AM', 'In-Person', 'Annual preventive checkup and seasonal allergy review', 'Confirmed');
    insertAppt.run(2, 1, '2026-12-18', '02:00 PM', 'Video Consult', 'Routine blood pressure medication follow-up', 'Confirmed');
  }

  const remCount = (db.prepare('SELECT COUNT(*) as count FROM medicine_reminders').get() as { count: number }).count;
  if (remCount === 0) {
    const insertRem = db.prepare(`
      INSERT INTO medicine_reminders (
        patient_id, medicine_name, dosage, frequency, schedule_times_json,
        instructions, start_date, end_date, is_active, doses_taken
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertRem.run(
      1,
      'Cetirizine Hydrochloride',
      '10 mg',
      'Once daily',
      JSON.stringify(['08:30']),
      'Take after breakfast with water',
      '2026-12-01',
      '2026-12-30',
      11
    );
    insertRem.run(
      2,
      'Amlodipine',
      '5 mg',
      'Once daily',
      JSON.stringify(['08:00']),
      'Take at the same time each morning; monitor blood pressure',
      '2026-11-15',
      '2027-02-15',
      27
    );
  }

  const tipCount = (db.prepare('SELECT COUNT(*) as count FROM health_tips').get() as { count: number }).count;
  if (tipCount === 0) {
    const insertTip = db.prepare(`
      INSERT INTO health_tips (title, category, summary, action_steps_json, evidence_note, is_ai_generated)
      VALUES (?, ?, ?, ?, ?, 0)
    `);
    const tips = [
      [
        'Consistent 7–8 Hour Sleep Architecture',
        'Sleep & Recovery',
        'Regular sleep and wake times stabilize circadian cortisol rhythms, support immune memory, and improve daytime metabolic regulation.',
        JSON.stringify([
          'Keep wake time within a 30-minute window even on weekends.',
          'Dim overhead screens 45 minutes before bed to support melatonin release.',
          'Keep bedroom temperature cool (18–20 °C / 65–68 °F).',
        ]),
        'Sleep Health Foundation & AASM adult sleep duration guidelines',
      ],
      [
        'Structured Aerobic & Mobility Micro-Breaks',
        'Cardio & Mobility',
        'Breaking up prolonged sitting with 5 minutes of light movement every hour lowers post-meal glucose spikes and supports vascular health.',
        JSON.stringify([
          'Aim for 150 minutes of moderate brisk walking or cycling per week.',
          'Add two 15-minute resistance or bodyweight sessions weekly.',
          'Stand and stretch thoracic spine and calves between study or desk blocks.',
        ]),
        'WHO Physical Activity & Sedentary Behavior Guidelines',
      ],
      [
        'Balanced Plate & Fiber-First Meals',
        'Nutrition',
        'Prioritizing non-starchy vegetables, legumes, and lean protein slows carbohydrate absorption and supports gut microbiome diversity.',
        JSON.stringify([
          'Fill half your plate with colorful vegetables at lunch and dinner.',
          'Target 25–30g of dietary fiber daily from whole grains, oats, and pulses.',
          'Limit ultra-processed snacks and sugar-sweetened beverages.',
        ]),
        'Harvard Healthy Eating Plate & Dietary Guidelines',
      ],
      [
        'Electrolyte & Fluid Balance Across the Day',
        'Hydration',
        'Even mild dehydration (1–2% body weight) can trigger tension headaches, fatigue, and reduced cognitive concentration.',
        JSON.stringify([
          'Drink a glass of water within 30 minutes of waking.',
          'Increase intake during fever, warm weather, or exercise.',
          'Monitor urine color—pale straw indicates adequate hydration.',
        ]),
        'National Academies Fluid Intake Recommendations',
      ],
      [
        'Annual Preventive Screenings & Vitals Tracking',
        'Preventive Care',
        'Baseline tracking of blood pressure, fasting lipids, and HbA1c catches silent metabolic shifts years before symptoms appear.',
        JSON.stringify([
          'Record resting blood pressure once monthly if you have family history.',
          'Keep an up-to-date list of allergies and active medications.',
          'Stay current on seasonal vaccinations recommended by your physician.',
        ]),
        'USPSTF Adult Preventive Health Guidelines',
      ],
      [
        'Box Breathing for Acute Stress Regulation',
        'Mental Wellness',
        'Slow paced breathing activates parasympathetic vagal tone, reducing heart rate and muscular tension within 3–5 minutes.',
        JSON.stringify([
          'Inhale quietly through the nose for 4 seconds.',
          'Hold gently for 4 seconds, then exhale steadily for 4–6 seconds.',
          'Repeat for 5 cycles during high-stress periods or before sleep.',
        ]),
        'Clinical autonomic biofeedback research',
      ],
    ];
    for (const t of tips) {
      insertTip.run(...t);
    }
  }
}

seedInitialData();

export function listPatients(): Patient[] {
  return db.prepare('SELECT * FROM patients ORDER BY id DESC').all() as unknown as Patient[];
}

export function getPatientById(id: number): Patient | undefined {
  return db.prepare('SELECT * FROM patients WHERE id = ?').get(id) as unknown as Patient | undefined;
}

export function createPatient(data: Omit<Patient, 'id' | 'created_at'>): Patient {
  const res = db
    .prepare(
      `INSERT INTO patients (full_name, age, gender, blood_group, phone, email, allergies, chronic_conditions, emergency_contact)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.full_name,
      data.age,
      data.gender,
      data.blood_group,
      data.phone,
      data.email,
      data.allergies || 'None reported',
      data.chronic_conditions || 'None reported',
      data.emergency_contact || ''
    );
  return getPatientById(Number(res.lastInsertRowid))!;
}

export function updatePatient(id: number, data: Partial<Omit<Patient, 'id' | 'created_at'>>): Patient | undefined {
  const existing = getPatientById(id);
  if (!existing) return undefined;
  db.prepare(
    `UPDATE patients SET
      full_name = ?, age = ?, gender = ?, blood_group = ?, phone = ?, email = ?,
      allergies = ?, chronic_conditions = ?, emergency_contact = ?
     WHERE id = ?`
  ).run(
    data.full_name ?? existing.full_name,
    data.age ?? existing.age,
    data.gender ?? existing.gender,
    data.blood_group ?? existing.blood_group,
    data.phone ?? existing.phone,
    data.email ?? existing.email,
    data.allergies ?? existing.allergies,
    data.chronic_conditions ?? existing.chronic_conditions,
    data.emergency_contact ?? existing.emergency_contact,
    id
  );
  return getPatientById(id);
}

export function deletePatient(id: number): boolean {
  const res = db.prepare('DELETE FROM patients WHERE id = ?').run(id);
  return res.changes > 0;
}

interface DoctorRow {
  id: number;
  full_name: string;
  specialty: string;
  qualification: string;
  experience_years: number;
  department: string;
  consultation_fee: number;
  available_days: string;
  time_slots_json: string;
  avatar_url: string | null;
  bio: string;
  is_active: number;
}

function mapDoctorRow(row: DoctorRow): Doctor {
  return {
    id: row.id,
    full_name: row.full_name,
    specialty: row.specialty,
    qualification: row.qualification,
    experience_years: row.experience_years,
    department: row.department,
    consultation_fee: row.consultation_fee,
    available_days: row.available_days,
    time_slots: JSON.parse(row.time_slots_json) as string[],
    avatar_url: row.avatar_url,
    bio: row.bio,
    is_active: row.is_active === 1,
  };
}

export function listDoctors(includeInactive = false): Doctor[] {
  const rows = (
    includeInactive
      ? db.prepare('SELECT * FROM doctors ORDER BY id ASC').all()
      : db.prepare('SELECT * FROM doctors WHERE is_active = 1 ORDER BY id ASC').all()
  ) as unknown as DoctorRow[];
  return rows.map(mapDoctorRow);
}

export function getDoctorById(id: number): Doctor | undefined {
  const row = db.prepare('SELECT * FROM doctors WHERE id = ?').get(id) as unknown as DoctorRow | undefined;
  return row ? mapDoctorRow(row) : undefined;
}

export function createDoctor(data: Omit<Doctor, 'id'>): Doctor {
  const res = db
    .prepare(
      `INSERT INTO doctors (
        full_name, specialty, qualification, experience_years, department,
        consultation_fee, available_days, time_slots_json, avatar_url, bio, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.full_name,
      data.specialty,
      data.qualification,
      data.experience_years,
      data.department,
      data.consultation_fee,
      data.available_days,
      JSON.stringify(data.time_slots),
      data.avatar_url || null,
      data.bio,
      data.is_active ? 1 : 0
    );
  return getDoctorById(Number(res.lastInsertRowid))!;
}

export function updateDoctor(id: number, data: Partial<Omit<Doctor, 'id'>>): Doctor | undefined {
  const existing = getDoctorById(id);
  if (!existing) return undefined;
  db.prepare(
    `UPDATE doctors SET
      full_name = ?, specialty = ?, qualification = ?, experience_years = ?,
      department = ?, consultation_fee = ?, available_days = ?, time_slots_json = ?,
      avatar_url = ?, bio = ?, is_active = ?
     WHERE id = ?`
  ).run(
    data.full_name ?? existing.full_name,
    data.specialty ?? existing.specialty,
    data.qualification ?? existing.qualification,
    data.experience_years ?? existing.experience_years,
    data.department ?? existing.department,
    data.consultation_fee ?? existing.consultation_fee,
    data.available_days ?? existing.available_days,
    JSON.stringify(data.time_slots ?? existing.time_slots),
    data.avatar_url !== undefined ? data.avatar_url : existing.avatar_url,
    data.bio ?? existing.bio,
    (data.is_active ?? existing.is_active) ? 1 : 0,
    id
  );
  return getDoctorById(id);
}

export function deleteDoctor(id: number): boolean {
  const res = db.prepare('DELETE FROM doctors WHERE id = ?').run(id);
  return res.changes > 0;
}

export function listAppointments(): Appointment[] {
  return db
    .prepare(
      `SELECT a.*, p.full_name AS patient_name, d.full_name AS doctor_name, d.specialty AS doctor_specialty
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       ORDER BY a.appointment_date ASC, a.id DESC`
    )
    .all() as unknown as Appointment[];
}

export function createAppointment(data: {
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  time_slot: string;
  visit_type: VisitType;
  reason: string;
}): Appointment {
  const res = db
    .prepare(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, time_slot, visit_type, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Confirmed')`
    )
    .run(data.patient_id, data.doctor_id, data.appointment_date, data.time_slot, data.visit_type, data.reason);
  const id = Number(res.lastInsertRowid);
  return db
    .prepare(
      `SELECT a.*, p.full_name AS patient_name, d.full_name AS doctor_name, d.specialty AS doctor_specialty
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = ?`
    )
    .get(id) as unknown as Appointment;
}

export function updateAppointmentStatus(id: number, status: AppointmentStatus): Appointment | undefined {
  const res = db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  if (res.changes === 0) return undefined;
  return db
    .prepare(
      `SELECT a.*, p.full_name AS patient_name, d.full_name AS doctor_name, d.specialty AS doctor_specialty
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = ?`
    )
    .get(id) as unknown as Appointment;
}

interface ReminderRow {
  id: number;
  patient_id: number;
  patient_name: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  schedule_times_json: string;
  instructions: string;
  start_date: string;
  end_date: string;
  is_active: number;
  doses_taken: number;
  last_taken_at: string | null;
  created_at: string;
}

function mapReminder(r: ReminderRow): MedicineReminder {
  return {
    id: r.id,
    patient_id: r.patient_id,
    patient_name: r.patient_name,
    medicine_name: r.medicine_name,
    dosage: r.dosage,
    frequency: r.frequency,
    schedule_times: JSON.parse(r.schedule_times_json) as string[],
    instructions: r.instructions,
    start_date: r.start_date,
    end_date: r.end_date,
    is_active: r.is_active === 1,
    doses_taken: r.doses_taken,
    last_taken_at: r.last_taken_at,
    created_at: r.created_at,
  };
}

export function listReminders(): MedicineReminder[] {
  const rows = db
    .prepare(
      `SELECT m.*, p.full_name AS patient_name
       FROM medicine_reminders m
       JOIN patients p ON m.patient_id = p.id
       ORDER BY m.is_active DESC, m.id DESC`
    )
    .all() as unknown as ReminderRow[];
  return rows.map(mapReminder);
}

export function createReminder(data: {
  patient_id: number;
  medicine_name: string;
  dosage: string;
  frequency: string;
  schedule_times: string[];
  instructions: string;
  start_date: string;
  end_date: string;
}): MedicineReminder {
  const res = db
    .prepare(
      `INSERT INTO medicine_reminders (
        patient_id, medicine_name, dosage, frequency, schedule_times_json,
        instructions, start_date, end_date, is_active, doses_taken
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0)`
    )
    .run(
      data.patient_id,
      data.medicine_name,
      data.dosage,
      data.frequency,
      JSON.stringify(data.schedule_times),
      data.instructions,
      data.start_date,
      data.end_date
    );
  const row = db
    .prepare(
      `SELECT m.*, p.full_name AS patient_name
       FROM medicine_reminders m
       JOIN patients p ON m.patient_id = p.id
       WHERE m.id = ?`
    )
    .get(Number(res.lastInsertRowid)) as unknown as ReminderRow;
  return mapReminder(row);
}

export function logReminderDose(id: number): MedicineReminder | undefined {
  const now = new Date().toISOString();
  const res = db
    .prepare('UPDATE medicine_reminders SET doses_taken = doses_taken + 1, last_taken_at = ? WHERE id = ?')
    .run(now, id);
  if (res.changes === 0) return undefined;
  const row = db
    .prepare(
      `SELECT m.*, p.full_name AS patient_name
       FROM medicine_reminders m
       JOIN patients p ON m.patient_id = p.id
       WHERE m.id = ?`
    )
    .get(id) as unknown as ReminderRow;
  return mapReminder(row);
}

export function toggleReminderActive(id: number, isActive: boolean): MedicineReminder | undefined {
  const res = db.prepare('UPDATE medicine_reminders SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, id);
  if (res.changes === 0) return undefined;
  const row = db
    .prepare(
      `SELECT m.*, p.full_name AS patient_name
       FROM medicine_reminders m
       JOIN patients p ON m.patient_id = p.id
       WHERE m.id = ?`
    )
    .get(id) as unknown as ReminderRow;
  return mapReminder(row);
}

export function deleteReminder(id: number): boolean {
  return db.prepare('DELETE FROM medicine_reminders WHERE id = ?').run(id).changes > 0;
}

interface PredictionRow {
  id: number;
  patient_id: number | null;
  patient_name: string | null;
  symptoms_json: string;
  free_text: string;
  severity: number;
  duration_days: number;
  predicted_condition: string;
  confidence: number;
  urgency: UrgencyLevel;
  recommended_specialty: string;
  candidates_json: string;
  created_at: string;
}

export function savePrediction(data: Omit<PredictionRecord, 'id' | 'created_at' | 'patient_name'>): PredictionRecord {
  const res = db
    .prepare(
      `INSERT INTO predictions (
        patient_id, symptoms_json, free_text, severity, duration_days,
        predicted_condition, confidence, urgency, recommended_specialty, candidates_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.patient_id,
      JSON.stringify(data.symptoms),
      data.free_text,
      data.severity,
      data.duration_days,
      data.predicted_condition,
      data.confidence,
      data.urgency,
      data.recommended_specialty,
      JSON.stringify(data.candidates)
    );
  const row = db
    .prepare(
      `SELECT pr.*, p.full_name AS patient_name
       FROM predictions pr
       LEFT JOIN patients p ON pr.patient_id = p.id
       WHERE pr.id = ?`
    )
    .get(Number(res.lastInsertRowid)) as unknown as PredictionRow;
  return {
    id: row.id,
    patient_id: row.patient_id,
    patient_name: row.patient_name ?? undefined,
    symptoms: JSON.parse(row.symptoms_json),
    free_text: row.free_text,
    severity: row.severity,
    duration_days: row.duration_days,
    predicted_condition: row.predicted_condition,
    confidence: row.confidence,
    urgency: row.urgency,
    recommended_specialty: row.recommended_specialty,
    candidates: JSON.parse(row.candidates_json),
    created_at: row.created_at,
  };
}

export function listPredictions(limit = 25): PredictionRecord[] {
  const rows = db
    .prepare(
      `SELECT pr.*, p.full_name AS patient_name
       FROM predictions pr
       LEFT JOIN patients p ON pr.patient_id = p.id
       ORDER BY pr.id DESC LIMIT ?`
    )
    .all(limit) as unknown as PredictionRow[];
  return rows.map((row) => ({
    id: row.id,
    patient_id: row.patient_id,
    patient_name: row.patient_name ?? undefined,
    symptoms: JSON.parse(row.symptoms_json),
    free_text: row.free_text,
    severity: row.severity,
    duration_days: row.duration_days,
    predicted_condition: row.predicted_condition,
    confidence: row.confidence,
    urgency: row.urgency,
    recommended_specialty: row.recommended_specialty,
    candidates: JSON.parse(row.candidates_json),
    created_at: row.created_at,
  }));
}

interface HealthTipRow {
  id: number;
  title: string;
  category: HealthTip['category'];
  summary: string;
  action_steps_json: string;
  evidence_note: string;
  is_ai_generated: number;
  created_at: string;
}

export function listHealthTips(): HealthTip[] {
  const rows = db.prepare('SELECT * FROM health_tips ORDER BY is_ai_generated DESC, id DESC').all() as unknown as HealthTipRow[];
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    summary: r.summary,
    action_steps: JSON.parse(r.action_steps_json) as string[],
    evidence_note: r.evidence_note,
    is_ai_generated: r.is_ai_generated === 1,
    created_at: r.created_at,
  }));
}

export function createHealthTip(tip: Omit<HealthTip, 'id' | 'created_at'>): HealthTip {
  const res = db
    .prepare(
      `INSERT INTO health_tips (title, category, summary, action_steps_json, evidence_note, is_ai_generated)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(tip.title, tip.category, tip.summary, JSON.stringify(tip.action_steps), tip.evidence_note, tip.is_ai_generated ? 1 : 0);
  const r = db.prepare('SELECT * FROM health_tips WHERE id = ?').get(Number(res.lastInsertRowid)) as unknown as HealthTipRow;
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    summary: r.summary,
    action_steps: JSON.parse(r.action_steps_json),
    evidence_note: r.evidence_note,
    is_ai_generated: r.is_ai_generated === 1,
    created_at: r.created_at,
  };
}

export function getAdminSetting(key: string): string | null {
  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setAdminSetting(key: string, value: string): void {
  db.prepare(
    `INSERT INTO admin_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, value);
}
