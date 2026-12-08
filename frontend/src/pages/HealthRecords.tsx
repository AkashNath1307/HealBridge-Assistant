
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  HeartPulse,
  Droplets,
  Weight,
  Thermometer,
  TrendingUp,
  Plus,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const API_URL = 'http://127.0.0.1:8000'

type HealthReading = {
  id: number
  metric_type: string
  value: number
  unit: string
  notes: string | null
  recorded_at: string
}

type ChatSession = {
  id: number
  title: string
  created_at: string
}

const metricOptions = [
  { value: 'Blood Pressure (Systolic)', label: 'Blood Pressure - Systolic', unit: 'mmHg' },
  { value: 'Blood Pressure (Diastolic)', label: 'Blood Pressure - Diastolic', unit: 'mmHg' },
  { value: 'Blood Sugar', label: 'Blood Sugar', unit: 'mg/dL' },
  { value: 'Weight', label: 'Body Weight', unit: 'kg' },
  { value: 'Temperature', label: 'Body Temperature', unit: '°C' },
]

function HealthRecords() {
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [readings, setReadings] = useState<HealthReading[]>([])
  const [selectedMetric, setSelectedMetric] = useState('Weight')
  const [value, setValue] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [chartMetric, setChartMetric] = useState('Weight')

  const selectedOption = metricOptions.find(
    (metric) => metric.value === selectedMetric
  )!

  const loadReadings = useCallback(async (id: number) => {
    const response = await fetch(`${API_URL}/health/readings/${id}`)

    if (!response.ok) {
      throw new Error('Unable to load health records.')
    }

    const data = await response.json()
    setReadings(data.readings || [])
  }, [])

  const loadHealthData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const chatsResponse = await fetch(`${API_URL}/chats`)

      if (!chatsResponse.ok) {
        throw new Error('Unable to retrieve chat sessions.')
      }

      const chats: ChatSession[] = await chatsResponse.json()

      if (chats.length === 0) {
        setSessionId(null)
        setReadings([])
        return
      }

      const latestSession = chats[0]
      setSessionId(latestSession.id)
      await loadReadings(latestSession.id)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }, [loadReadings])

  useEffect(() => {
    loadHealthData()
  }, [loadHealthData])

  const handleSaveReading = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (sessionId === null) {
      setError('Start a chat before recording health measurements.')
      return
    }

    const numericValue = Number(value)

    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setError('Please enter a valid measurement greater than zero.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}/health/readings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          metric_type: selectedOption.value,
          value: numericValue,
          unit: selectedOption.unit,
          notes: notes.trim() || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to save the health reading.'
        )
      }

      setValue('')
      setNotes('')
      setSuccess('Health reading saved successfully.')
      await loadReadings(sessionId)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  const latestReading = (metric: string) => {
    return readings.find((reading) => reading.metric_type === metric)
  }

  const metricCards = [
    {
      name: 'Blood Pressure',
      metrics: [
        'Blood Pressure (Systolic)',
        'Blood Pressure (Diastolic)',
      ],
      icon: HeartPulse,
      unit: 'mmHg',
    },
    {
      name: 'Blood Sugar',
      metrics: ['Blood Sugar'],
      icon: Droplets,
      unit: 'mg/dL',
    },
    {
      name: 'Body Weight',
      metrics: ['Weight'],
      icon: Weight,
      unit: 'kg',
    },
    {
      name: 'Temperature',
      metrics: ['Temperature'],
      icon: Thermometer,
      unit: '°C',
    },
  ]

  const chartData = useMemo(() => {
    return readings
      .filter((reading) => reading.metric_type === chartMetric)
      .slice()
      .reverse()
      .map((reading) => ({
        date: new Date(reading.recorded_at).toLocaleDateString(),
        value: reading.value,
      }))
  }, [readings, chartMetric])

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Health Records
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Record and monitor your personal health measurements.
          </p>
        </div>

        <button
          onClick={loadHealthData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-700">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => {
          const Icon = metric.icon

          const first = latestReading(metric.metrics[0])
          const second = metric.metrics[1]
            ? latestReading(metric.metrics[1])
            : null

          return (
            <div
              key={metric.name}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {metric.name}
                  </p>
                  <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                    <Icon size={23} />
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-800">
                    {first
                      ? `${first.value}${second ? `/${second.value}` : ''}`
                      : '--'}
                  </span>
                  <span className="text-sm text-slate-500">
                    {metric.unit}
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {first ? `Last recorded: ${formatDate(first.recorded_at)}` : 'No readings recorded yet'}
                </p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <Plus size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">
                Add Health Reading
              </h3>
              <p className="text-xs text-slate-500">
                Enter a new measurement
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveReading} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Measurement type
              </label>
              <select
                value={selectedMetric}
                onChange={(event) => setSelectedMetric(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              >
                {metricOptions.map((metric) => (
                  <option key={metric.value} value={metric.value}>
                    {metric.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Measurement value
              </label>
              <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-teal-500">
                <input
                  type="number"
                  step="any"
                  min="0"
                  required
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  placeholder="Enter value"
                  className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
                />
                <span className="flex items-center bg-slate-50 px-4 text-sm text-slate-500">
                  {selectedOption.unit}
                </span>
              </div>
              {selectedMetric.startsWith('Blood Pressure') && (
                <p className="mt-2 text-xs text-slate-400">
                  Record systolic and diastolic as two separate readings.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add any additional details..."
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <button
              type="submit"
              disabled={saving || loading || sessionId === null}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Save Reading
                </>
              )}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                <TrendingUp size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">
                  Health Trends
                </h3>
                <p className="text-xs text-slate-500">
                  Your recorded measurements over time
                </p>
              </div>
            </div>

            <select
              value={chartMetric}
              onChange={(event) => setChartMetric(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
            >
              {metricOptions.map((metric) => (
                <option key={metric.value} value={metric.value}>
                  {metric.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={45}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Activity size={38} className="mb-3 text-slate-300" />
                <p className="font-medium text-slate-700">
                  No trend data available
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Record this measurement more than once to see its trend.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <h3 className="font-semibold text-slate-800">
              Health History
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              All measurements saved in your health log
            </p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            {readings.length} Records
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <LoaderCircle size={19} className="animate-spin" />
            Loading health records...
          </div>
        ) : readings.length === 0 ? (
          <div className="p-12 text-center">
            <Activity size={38} className="mx-auto mb-3 text-slate-300" />
            <p className="font-medium text-slate-700">
              No health records available
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your saved measurements will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Measurement</th>
                  <th className="px-6 py-4 font-medium">Value</th>
                  <th className="px-6 py-4 font-medium">Notes</th>
                  <th className="px-6 py-4 font-medium">Recorded at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr key={reading.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-700">
                      {reading.metric_type}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {reading.value} {reading.unit}
                    </td>
                    <td className="max-w-[200px] truncate px-6 py-4 text-slate-500">
                      {reading.notes || '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(reading.recorded_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs leading-relaxed text-slate-400">
        Health readings are manually entered records and are not medical diagnoses.
        Consult a qualified healthcare professional when interpreting your measurements.
      </p>
    </div>
  )
}

export default HealthRecords
