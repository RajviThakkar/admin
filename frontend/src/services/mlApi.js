// frontend/src/services/mlApi.js
// All calls to the Flask ML service live here.
// Set VITE_ML_API_URL in your .env file (default: http://localhost:5000)

const BASE = import.meta.env.VITE_ML_API_URL || 'http://localhost:5000'

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`)
  return json
}

export async function checkHealth() {
  try {
    const res = await fetch(`${BASE}/health`)
    return res.ok
  } catch {
    return false
  }
}

/**
 * Risk prediction — used on /faculty/predict-risk
 *
 * @param {object} payload
 * @param {number[]} payload.quiz_scores         e.g. [8, 7, 9]
 * @param {number[]} payload.quiz_max            e.g. [10, 10, 10]
 * @param {number[]} payload.assignment_scores   e.g. [18, 20]
 * @param {number[]} payload.assignment_max      e.g. [20, 20]
 * @param {number[]} payload.exam_scores         e.g. [55]
 * @param {number[]} payload.exam_max            e.g. [100]
 * @param {number}   payload.classes_attended    e.g. 62
 * @param {number}   payload.total_classes       e.g. 80
 *
 * @returns {{ risk_level, confidence, reason, computed }}
 */
export function predictRisk(payload) {
  return post('/predict', payload)
}

/**
 * GPA / score forecast — used on /student/predict-cgpa
 *
 * @param {object} payload
 * @param {number} payload.quiz_avg         already-computed percentage
 * @param {number} payload.assignment_avg
 * @param {number} payload.exam_avg
 * @param {number} payload.attendance_pct
 * @param {number} payload.prev_gpa         previous semester GPA (0–100 scale)
 * @param {number} payload.study_hours      hours per day
 *
 * @returns {{ predicted_score, grade, improvement, suggestions }}
 */
export function predictScore(payload) {
  return post('/predict-score', payload)
}
