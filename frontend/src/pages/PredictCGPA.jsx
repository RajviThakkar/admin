// frontend/src/pages/PredictCGPA.jsx
// Replaces whatever was in this file — fully wired to POST /predict-score

import { useState } from 'react'
import { predictScore } from '../services/mlApi'

const INITIAL = {
  quiz_avg:       '',
  assignment_avg: '',
  exam_avg:       '',
  attendance_pct: '',
  prev_gpa:       '',
  study_hours:    '',
}

const GRADE_STYLES = {
  'Distinction':        'bg-green-50  border-green-300  text-green-700',
  'First Class':        'bg-blue-50   border-blue-300   text-blue-700',
  'Second Class':       'bg-yellow-50 border-yellow-300 text-yellow-700',
  'Pass':               'bg-orange-50 border-orange-300 text-orange-700',
  'At Risk of Failing': 'bg-red-50    border-red-300    text-red-700',
}

export default function PredictCGPA() {
  const [form, setForm]       = useState(INITIAL)
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const set = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const payload = {
        quiz_avg:       parseFloat(form.quiz_avg),
        assignment_avg: parseFloat(form.assignment_avg),
        exam_avg:       parseFloat(form.exam_avg),
        attendance_pct: parseFloat(form.attendance_pct),
        prev_gpa:       parseFloat(form.prev_gpa),
        study_hours:    parseFloat(form.study_hours),
      }
      const data = await predictScore(payload)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto py-6 space-y-6">
      <h1 className="text-2xl font-bold text-edu-navy">Predict My Score</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-6 space-y-4">

        <Field label="Quiz average (%)"        name="quiz_avg"       value={form.quiz_avg}       onChange={set} placeholder="e.g. 72" />
        <Field label="Assignment average (%)"  name="assignment_avg" value={form.assignment_avg} onChange={set} placeholder="e.g. 85" />
        <Field label="Exam average (%)"        name="exam_avg"       value={form.exam_avg}       onChange={set} placeholder="e.g. 60" />
        <Field label="Attendance (%)"          name="attendance_pct" value={form.attendance_pct} onChange={set} placeholder="e.g. 80" />
        <Field label="Previous semester GPA (0–100)" name="prev_gpa" value={form.prev_gpa}       onChange={set} placeholder="e.g. 65" />
        <Field label="Daily study hours"       name="study_hours"    value={form.study_hours}    onChange={set} placeholder="e.g. 2.5" step="0.5" />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-edu-navy text-white font-semibold hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? 'Predicting…' : 'Predict My Score'}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          ⚠️ {error}
          {error.toLowerCase().includes('fetch') && (
            <p className="mt-1 text-xs">Make sure <code>python api.py</code> is running on port 5000.</p>
          )}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`p-5 rounded-2xl border ${GRADE_STYLES[result.grade] || 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-2xl font-bold">{result.predicted_score}<span className="text-base font-normal opacity-60"> / 100</span></h2>
            <span className="text-sm font-semibold px-3 py-1 rounded-full bg-white bg-opacity-60">{result.grade}</span>
          </div>

          <p className="text-sm mb-4 opacity-80">{result.improvement}</p>

          {result.suggestions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-2">Suggestions</p>
              <ul className="space-y-1">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span>•</span><span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Field({ label, name, value, onChange, placeholder, step = 'any' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      <input
        type="number"
        step={step}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        min={0}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-edu-navy"
      />
    </div>
  )
}
