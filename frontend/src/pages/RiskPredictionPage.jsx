// frontend/src/pages/RiskPredictionPage.jsx
// Replaces whatever was in this file — fully wired to POST /predict

import { useState } from 'react'
import { predictRisk } from '../services/mlApi'

// ── tiny helpers ──────────────────────────────────────────────────────────────
const parseList = (str) =>
  str
    .split(',')
    .map((v) => parseFloat(v.trim()))
    .filter((v) => !isNaN(v))

const RISK_STYLES = {
  High:   'bg-red-50 border-red-300 text-red-700',
  Medium: 'bg-yellow-50 border-yellow-300 text-yellow-700',
  Low:    'bg-green-50 border-green-300 text-green-700',
}

const INITIAL = {
  quiz_scores:        '',
  quiz_max:           '',
  assignment_scores:  '',
  assignment_max:     '',
  exam_scores:        '',
  exam_max:           '',
  classes_attended:   '',
  total_classes:      '',
}

export default function RiskPredictionPage() {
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
        quiz_scores:        parseList(form.quiz_scores),
        quiz_max:           parseList(form.quiz_max),
        assignment_scores:  parseList(form.assignment_scores),
        assignment_max:     parseList(form.assignment_max),
        exam_scores:        parseList(form.exam_scores),
        exam_max:           parseList(form.exam_max),
        classes_attended:   parseFloat(form.classes_attended),
        total_classes:      parseFloat(form.total_classes),
      }
      const data = await predictRisk(payload)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const riskKey = result?.risk_level?.split(' ')[0] // "High", "Medium", "Low"

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      <h1 className="text-2xl font-bold text-edu-navy">Student Risk Prediction</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-6 space-y-5">

        {/* Quiz */}
        <Section title="Quizzes">
          <ListField label="Quiz scores (comma-separated)"     name="quiz_scores"  value={form.quiz_scores}  onChange={set} placeholder="e.g. 8, 7, 9" />
          <ListField label="Quiz max marks (comma-separated)"  name="quiz_max"     value={form.quiz_max}     onChange={set} placeholder="e.g. 10, 10, 10" />
        </Section>

        {/* Assignments */}
        <Section title="Assignments">
          <ListField label="Assignment scores"     name="assignment_scores" value={form.assignment_scores} onChange={set} placeholder="e.g. 18, 20" />
          <ListField label="Assignment max marks"  name="assignment_max"    value={form.assignment_max}    onChange={set} placeholder="e.g. 20, 20" />
        </Section>

        {/* Exams */}
        <Section title="Exams">
          <ListField label="Exam scores"     name="exam_scores" value={form.exam_scores} onChange={set} placeholder="e.g. 55" />
          <ListField label="Exam max marks"  name="exam_max"    value={form.exam_max}    onChange={set} placeholder="e.g. 100" />
        </Section>

        {/* Attendance */}
        <Section title="Attendance">
          <div className="grid grid-cols-2 gap-4">
            <NumberField label="Classes attended" name="classes_attended" value={form.classes_attended} onChange={set} placeholder="e.g. 62" />
            <NumberField label="Total classes"    name="total_classes"    value={form.total_classes}    onChange={set} placeholder="e.g. 80" />
          </div>
        </Section>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-edu-navy text-white font-semibold hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? 'Analyzing…' : 'Predict Risk'}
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
        <div className={`p-5 rounded-2xl border ${RISK_STYLES[riskKey] || 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold">{result.risk_level}</h2>
            <span className="text-sm font-medium opacity-75">Confidence: {result.confidence}</span>
          </div>

          <p className="text-sm mb-4">
            <span className="font-semibold">Main reason: </span>{result.reason}
          </p>

          {result.computed && (
            <div className="grid grid-cols-2 gap-2 text-sm mb-4">
              <Stat label="Quiz avg"        value={`${result.computed.quiz_avg}%`} />
              <Stat label="Assignment avg"  value={`${result.computed.assignment_avg}%`} />
              <Stat label="Exam avg"        value={`${result.computed.exam_avg}%`} />
              <Stat label="Attendance"      value={`${result.computed.attendance_pct}%`} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── sub-components ─────────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function ListField({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-edu-navy"
      />
    </div>
  )
}

function NumberField({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      <input
        type="number"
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

function Stat({ label, value }) {
  return (
    <div className="flex justify-between bg-white bg-opacity-60 rounded-lg px-3 py-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}
