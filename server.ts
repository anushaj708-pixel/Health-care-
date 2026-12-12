import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  createAppointment,
  createDoctor,
  createHealthTip,
  createPatient,
  createReminder,
  deleteDoctor,
  deletePatient,
  deleteReminder,
  getDoctorById,
  getPatientById,
  listAppointments,
  listDoctors,
  listHealthTips,
  listPatients,
  listPredictions,
  listReminders,
  logReminderDose,
  savePrediction,
  toggleReminderActive,
  updateAppointmentStatus,
  updateDoctor,
  updatePatient,
} from './src/server/db.ts';
import {
  authenticateAdminPasscode,
  claimAdminPasscode,
  getAdminAuthState,
  requireAdmin,
} from './src/server/auth.ts';
import { runMlDiseasePrediction, SYMPTOM_CATALOG } from './src/server/mlEngine.ts';
import { generateClinicalExplanation, generatePersonalizedHealthTip } from './src/server/geminiService.ts';
import type { AppointmentStatus, HealthTip, Patient, VisitType } from './src/types.ts';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Catalog of symptoms
app.get('/api/symptoms', (_req, res) => {
  res.json({ symptoms: SYMPTOM_CATALOG });
});

// Patients CRUD
app.get('/api/patients', (_req, res) => {
  res.json({ patients: listPatients() });
});

app.post('/api/patients', (req, res) => {
  const body = req.body as Partial<Patient>;
  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const age = Number(body.age);
  const gender = body.gender;
  const bloodGroup = typeof body.blood_group === 'string' ? body.blood_group.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';

  if (!fullName || fullName.length < 2) {
    res.status(400).json({ error: 'Patient full name is required.' });
    return;
  }
  if (!Number.isInteger(age) || age < 0 || age > 120) {
    res.status(400).json({ error: 'Age must be a valid number between 0 and 120.' });
    return;
  }
  if (!gender || !['Female', 'Male', 'Non-Binary', 'Prefer not to say'].includes(gender)) {
    res.status(400).json({ error: 'Please select a valid gender option.' });
    return;
  }
  if (!bloodGroup || !phone || !email) {
    res.status(400).json({ error: 'Blood group, phone, and email are required.' });
    return;
  }

  const patient = createPatient({
    full_name: fullName,
    age,
    gender,
    blood_group: bloodGroup,
    phone,
    email,
    allergies: typeof body.allergies === 'string' && body.allergies.trim() ? body.allergies.trim() : 'None reported',
    chronic_conditions:
      typeof body.chronic_conditions === 'string' && body.chronic_conditions.trim()
        ? body.chronic_conditions.trim()
        : 'None reported',
    emergency_contact: typeof body.emergency_contact === 'string' ? body.emergency_contact.trim() : '',
  });
  res.status(201).json({ patient });
});

app.put('/api/admin/patients/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid patient ID.' });
    return;
  }
  const updated = updatePatient(id, req.body as Partial<Patient>);
  if (!updated) {
    res.status(404).json({ error: 'Patient not found.' });
    return;
  }
  res.json({ patient: updated });
});

app.delete('/api/admin/patients/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid patient ID.' });
    return;
  }
  const deleted = deletePatient(id);
  if (!deleted) {
    res.status(404).json({ error: 'Patient not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Doctors Directory & Admin Management
app.get('/api/doctors', (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  res.json({ doctors: listDoctors(includeInactive) });
});

app.post('/api/admin/doctors', requireAdmin, (req, res) => {
  const body = req.body as {
    full_name?: string;
    specialty?: string;
    qualification?: string;
    experience_years?: number;
    department?: string;
    consultation_fee?: number;
    available_days?: string;
    time_slots?: string[];
    bio?: string;
    is_active?: boolean;
  };
  if (!body.full_name?.trim() || !body.specialty?.trim() || !body.qualification?.trim()) {
    res.status(400).json({ error: 'Doctor name, specialty, and qualification are required.' });
    return;
  }
  const doctor = createDoctor({
    full_name: body.full_name.trim(),
    specialty: body.specialty.trim(),
    qualification: body.qualification.trim(),
    experience_years: Number(body.experience_years) || 5,
    department: body.department?.trim() || body.specialty.trim(),
    consultation_fee: Number(body.consultation_fee) || 120,
    available_days: body.available_days?.trim() || 'Mon - Fri',
    time_slots:
      Array.isArray(body.time_slots) && body.time_slots.length > 0
        ? body.time_slots
        : ['09:00 AM', '11:30 AM', '03:00 PM'],
    avatar_url: null,
    bio: body.bio?.trim() || `${body.specialty.trim()} specialist providing patient-centered care.`,
    is_active: body.is_active ?? true,
  });
  res.status(201).json({ doctor });
});

app.put('/api/admin/doctors/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid doctor ID.' });
    return;
  }
  const updated = updateDoctor(id, req.body);
  if (!updated) {
    res.status(404).json({ error: 'Doctor not found.' });
    return;
  }
  res.json({ doctor: updated });
});

app.delete('/api/admin/doctors/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid doctor ID.' });
    return;
  }
  const deleted = deleteDoctor(id);
  if (!deleted) {
    res.status(404).json({ error: 'Doctor not found.' });
    return;
  }
  res.json({ deleted: true });
});

// ML Disease Prediction + Specialist Recommendation + Optional Gemini Explanation
app.post('/api/predict', async (req, res) => {
  const body = req.body as {
    patient_id?: number | null;
    symptoms?: string[];
    free_text?: string;
    severity?: number;
    duration_days?: number;
    include_ai_notes?: boolean;
  };

  const selectedSymptoms = Array.isArray(body.symptoms)
    ? body.symptoms.filter((s): s is string => typeof s === 'string')
    : [];
  const freeText = typeof body.free_text === 'string' ? body.free_text.trim() : '';
  const severity = Math.min(10, Math.max(1, Number(body.severity) || 5));
  const durationDays = Math.min(365, Math.max(1, Number(body.duration_days) || 2));

  if (selectedSymptoms.length === 0 && freeText.length < 3) {
    res.status(400).json({ error: 'Please select at least one symptom or describe your symptoms in text.' });
    return;
  }

  let validPatientId: number | null = null;
  if (body.patient_id !== null && body.patient_id !== undefined) {
    const pid = Number(body.patient_id);
    if (Number.isInteger(pid) && getPatientById(pid)) {
      validPatientId = pid;
    }
  }

  const mlResult = runMlDiseasePrediction({
    selectedSymptoms,
    freeText,
    severity,
    durationDays,
  });

  if (mlResult.mergedSymptoms.length === 0) {
    res.status(400).json({
      error:
        'No recognizable clinical symptoms matched in your input. Please select symptoms from the checklist or add descriptive terms such as fever, cough, headache, nausea, or chest pain.',
    });
    return;
  }

  const top = mlResult.candidates[0];
  const saved = savePrediction({
    patient_id: validPatientId,
    symptoms: mlResult.mergedSymptoms,
    free_text: freeText,
    severity,
    duration_days: durationDays,
    predicted_condition: top.condition,
    confidence: top.probability,
    urgency: top.urgency,
    recommended_specialty: top.specialty,
    candidates: mlResult.candidates,
  });

  const allDoctors = listDoctors(false);
  const targetSpecialties = new Set(mlResult.candidates.map((c) => c.specialty));
  const recommendedDoctors = allDoctors
    .filter((d) => targetSpecialties.has(d.specialty) || d.specialty === 'General Medicine')
    .sort((a, b) => {
      const aPrimary = a.specialty === top.specialty ? 0 : 1;
      const bPrimary = b.specialty === top.specialty ? 0 : 1;
      return aPrimary - bPrimary || b.experience_years - a.experience_years;
    });

  let aiNotes = null;
  let aiError: string | null = null;
  if (body.include_ai_notes !== false) {
    try {
      const symptomLabels = mlResult.mergedSymptoms.map(
        (id) => SYMPTOM_CATALOG.find((s) => s.id === id)?.label ?? id
      );
      aiNotes = await generateClinicalExplanation({
        symptoms: symptomLabels,
        freeText,
        severity,
        durationDays,
        candidates: mlResult.candidates,
      });
    } catch (err) {
      aiError = err instanceof Error ? err.message : 'Unable to fetch Gemini AI clinical notes.';
    }
  }

  res.json({
    prediction: saved,
    modelMetadata: mlResult.modelMetadata,
    recommendedDoctors,
    aiNotes,
    aiError,
  });
});

app.get('/api/predictions', (_req, res) => {
  res.json({ predictions: listPredictions(30) });
});

// Appointments
app.get('/api/appointments', (_req, res) => {
  res.json({ appointments: listAppointments() });
});

app.post('/api/appointments', (req, res) => {
  const body = req.body as {
    patient_id?: number;
    doctor_id?: number;
    appointment_date?: string;
    time_slot?: string;
    visit_type?: VisitType;
    reason?: string;
  };
  const patientId = Number(body.patient_id);
  const doctorId = Number(body.doctor_id);
  const date = typeof body.appointment_date === 'string' ? body.appointment_date.trim() : '';
  const slot = typeof body.time_slot === 'string' ? body.time_slot.trim() : '';
  const visitType = body.visit_type === 'Video Consult' ? 'Video Consult' : 'In-Person';
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

  if (!getPatientById(patientId)) {
    res.status(400).json({ error: 'Please select a registered patient.' });
    return;
  }
  if (!getDoctorById(doctorId)) {
    res.status(400).json({ error: 'Please select a valid doctor.' });
    return;
  }
  if (!date || !slot || !reason) {
    res.status(400).json({ error: 'Appointment date, time slot, and visit reason are required.' });
    return;
  }

  const appointment = createAppointment({
    patient_id: patientId,
    doctor_id: doctorId,
    appointment_date: date,
    time_slot: slot,
    visit_type: visitType,
    reason,
  });
  res.status(201).json({ appointment });
});

app.patch('/api/appointments/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const status = req.body?.status as AppointmentStatus;
  if (!Number.isInteger(id) || !['Confirmed', 'Completed', 'Cancelled'].includes(status)) {
    res.status(400).json({ error: 'Invalid appointment ID or status.' });
    return;
  }
  // Allow patients to cancel their own bookings; require admin auth to mark Completed
  if (status === 'Completed') {
    const auth = getAdminAuthState(req.headers.authorization);
    if (!auth.isAuthenticated) {
      res.status(401).json({ error: 'Admin sign-in is required to mark appointments completed.' });
      return;
    }
  }
  const updated = updateAppointmentStatus(id, status);
  if (!updated) {
    res.status(404).json({ error: 'Appointment not found.' });
    return;
  }
  res.json({ appointment: updated });
});

// Medicine Reminders
app.get('/api/reminders', (_req, res) => {
  res.json({ reminders: listReminders() });
});

app.post('/api/reminders', (req, res) => {
  const body = req.body as {
    patient_id?: number;
    medicine_name?: string;
    dosage?: string;
    frequency?: string;
    schedule_times?: string[];
    instructions?: string;
    start_date?: string;
    end_date?: string;
  };
  const patientId = Number(body.patient_id);
  if (!getPatientById(patientId)) {
    res.status(400).json({ error: 'Please select a registered patient.' });
    return;
  }
  if (!body.medicine_name?.trim() || !body.dosage?.trim()) {
    res.status(400).json({ error: 'Medicine name and dosage are required.' });
    return;
  }
  const times = Array.isArray(body.schedule_times)
    ? body.schedule_times.map((t) => t.trim()).filter(Boolean)
    : ['08:00'];

  const reminder = createReminder({
    patient_id: patientId,
    medicine_name: body.medicine_name.trim(),
    dosage: body.dosage.trim(),
    frequency: body.frequency?.trim() || 'Once daily',
    schedule_times: times.length > 0 ? times : ['08:00'],
    instructions: body.instructions?.trim() || 'Take with water as prescribed',
    start_date: body.start_date?.trim() || new Date().toISOString().slice(0, 10),
    end_date: body.end_date?.trim() || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  });
  res.status(201).json({ reminder });
});

app.post('/api/reminders/:id/take', (req, res) => {
  const id = Number(req.params.id);
  const updated = logReminderDose(id);
  if (!updated) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ reminder: updated });
});

app.patch('/api/reminders/:id/toggle', (req, res) => {
  const id = Number(req.params.id);
  const isActive = Boolean(req.body?.is_active);
  const updated = toggleReminderActive(id, isActive);
  if (!updated) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ reminder: updated });
});

app.delete('/api/reminders/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!deleteReminder(id)) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Health Tips & Gemini Personalized Tip
app.get('/api/health-tips', (_req, res) => {
  res.json({ tips: listHealthTips() });
});

app.post('/api/health-tips/generate', async (req, res) => {
  const category = (req.body?.category as HealthTip['category']) || 'Preventive Care';
  const focusTopic = typeof req.body?.focusTopic === 'string' ? req.body.focusTopic.trim() : '';

  try {
    const generated = await generatePersonalizedHealthTip(category, focusTopic);
    const saved = createHealthTip(generated);
    res.status(201).json({ tip: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate wellness tip.';
    res.status(502).json({ error: message });
  }
});

// Admin Auth Routes
app.get('/api/admin/status', (req, res) => {
  res.json(getAdminAuthState(req.headers.authorization));
});

app.post('/api/admin/claim', (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  const result = claimAdminPasscode(passcode);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ token: result.token });
});

app.post('/api/admin/login', (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  const result = authenticateAdminPasscode(passcode);
  if (!result.ok) {
    res.status(401).json({ error: result.error });
    return;
  }
  res.json({ token: result.token });
});

// Vite / Static Asset Serving
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareBridge Smart Healthcare server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
