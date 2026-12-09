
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
  ShieldCheck,
  CalendarDays,
  ClipboardList,
  Sparkles,
  ArrowUpRight,
  Stethoscope
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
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
  { value: 'Temperature', label: 'Body Temperature', unit: '°C' }
]

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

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
    metric => metric.value === selectedMetric
  )!

  const loadHealthData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const chatsResponse = await fetch(`${API_URL}/chats`)

      if (!chatsResponse.ok) {
        throw new Error('Unable to retrieve chat sessions.')
      }

      const chats: ChatSession[] = await chatsResponse.json()

      if (!Array.isArray(chats) || chats.length === 0) {
        setSessionId(null)
        setReadings([])
        return
      }

      const latestSession = chats[0]
      setSessionId(latestSession.id)

      const readingResponses = await Promise.all(
        chats.map(async chat => {
          const response = await fetch(`${API_URL}/health/readings/${chat.id}`)

          if (!response.ok) {
            throw new Error(`Unable to load health records for conversation ${chat.id}.`)
          }

          const data = await response.json()
          return Array.isArray(data.readings) ? data.readings : []
        })
      )

      const allReadings = readingResponses
        .flat()
        .sort((a: HealthReading, b: HealthReading) => {
          return new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
        })

      const uniqueReadings = Array.from(
        new Map(allReadings.map((reading: HealthReading) => [reading.id, reading])).values()
      ) as HealthReading[]

      setReadings(uniqueReadings)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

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
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          session_id: sessionId,
          metric_type: selectedOption.value,
          value: numericValue,
          unit: selectedOption.unit,
          notes: notes.trim() || null
        })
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
      await loadHealthData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  const latestReading = (metric: string) => {
    return readings.find(reading => reading.metric_type === metric)
  }

  const metricCards = [
    {
      name: 'Blood Pressure',
      metrics: [
        'Blood Pressure (Systolic)',
        'Blood Pressure (Diastolic)'
      ],
      icon: HeartPulse,
      unit: 'mmHg',
      color: 'bg-rose-50 text-rose-600',
      description: 'Systolic / Diastolic'
    },
    {
      name: 'Blood Sugar',
      metrics: ['Blood Sugar'],
      icon: Droplets,
      unit: 'mg/dL',
      color: 'bg-sky-50 text-sky-600',
      description: 'Glucose measurement'
    },
    {
      name: 'Body Weight',
      metrics: ['Weight'],
      icon: Weight,
      unit: 'kg',
      color: 'bg-violet-50 text-violet-600',
      description: 'Weight measurement'
    },
    {
      name: 'Temperature',
      metrics: ['Temperature'],
      icon: Thermometer,
      unit: '°C',
      color: 'bg-amber-50 text-amber-600',
      description: 'Body temperature'
    }
  ]

  const chartData = useMemo(() => {
    return readings
      .filter(reading => reading.metric_type === chartMetric)
      .slice()
      .reverse()
      .map(reading => ({
        date: new Date(reading.recorded_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short'
        }),
        value: reading.value
      }))
  }, [readings, chartMetric])

  return (
    <div className="min-h-full w-full min-w-0 bg-[#f5f8f5] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1440px] space-y-6">

        <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#124d48] via-[#176d63] to-[#258779] px-5 py-6 text-white shadow-[0_14px_40px_rgba(20,93,82,0.16)] sm:px-7 sm:py-7">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-12 h-44 w-44 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-white/[0.05] blur-2xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-teal-50">
                <Sparkles size={12} />
                HEALBRIDGE CARE
              </div>

              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                My Health Records
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Keep track of your recorded health measurements and monitor how they change over time.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] text-teal-50/80">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} />
                  Private health log
                </span>
                <span className="h-1 w-1 rounded-full bg-white/50" />
                <span className="inline-flex items-center gap-1.5">
                  <Activity size={13} />
                  Personal measurements
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-3 sm:block">
                <HeartPulse size={29} strokeWidth={1.5} />
              </div>

              <button
                onClick={loadHealthData}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-xs text-rose-700">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-800">
            <CheckCircle2 size={18} className="shrink-0" />
            {success}
          </div>
        )}

        <section className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#173c38]">
              Health overview
            </h2>
            <p className="mt-1 text-xs text-[#82938c]">
              Your latest recorded measurements.
            </p>
          </div>

          <span className="rounded-full bg-[#e7f2ed] px-3 py-1.5 text-[10px] font-semibold text-[#167c70]">
            {readings.length} total records
          </span>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map(metric => {
            const Icon = metric.icon
            const first = latestReading(metric.metrics[0])
            const second = metric.metrics[1]
              ? latestReading(metric.metrics[1])
              : null

            return (
              <div
                key={metric.name}
                className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#cbded2] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${metric.color}`}>
                    <Icon size={19} />
                  </div>
                  <span className="text-[9px] font-medium text-[#91a198]">
                    Latest reading
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold text-[#71847b]">
                  {metric.name}
                </p>

                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[#173c38]">
                    {first
                      ? `${first.value}${second ? `/${second.value}` : ''}`
                      : '--'}
                  </span>
                  <span className="text-[10px] text-[#82938c]">
                    {metric.unit}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#edf1ed] pt-3">
                  <span className="text-[9px] text-[#91a198]">
                    {first ? 'Last recorded measurement' : metric.description}
                  </span>
                  <ArrowUpRight size={13} className="text-[#9aada3]" />
                </div>
              </div>
            )
          })}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-5 shadow-[0_3px_14px_rgba(31,71,57,0.035)] xl:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <Plus size={19} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#173c38]">
                  Add health reading
                </h3>
                <p className="mt-0.5 text-[10px] text-[#82938c]">
                  Manually record a measurement.
                </p>
              </div>
            </div>

            {sessionId === null && !loading && (
              <div className="mb-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-[10px] leading-5 text-amber-800">
                Start a chat with HealBridge Assistant before recording your first measurement.
              </div>
            )}

            <form onSubmit={handleSaveReading} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#36574c]">
                  Measurement type
                </label>
                <select
                  value={selectedMetric}
                  onChange={event => setSelectedMetric(event.target.value)}
                  className="w-full rounded-xl border border-[#dfe9e1] bg-[#fbfcfb] px-3 py-3 text-xs text-[#36574c] outline-none transition focus:border-[#70a99a] focus:ring-2 focus:ring-[#dcebe1]"
                >
                  {metricOptions.map(metric => (
                    <option key={metric.value} value={metric.value}>
                      {metric.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#36574c]">
                  Measurement value
                </label>

                <div className="flex overflow-hidden rounded-xl border border-[#dfe9e1] bg-[#fbfcfb] transition focus-within:border-[#70a99a] focus-within:ring-2 focus-within:ring-[#dcebe1]">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={value}
                    onChange={event => setValue(event.target.value)}
                    placeholder="Enter measurement"
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-xs text-[#173c38] outline-none"
                  />
                  <span className="flex items-center border-l border-[#e5ede7] bg-[#f3f7f3] px-4 text-[10px] font-semibold text-[#71847b]">
                    {selectedOption.unit}
                  </span>
                </div>

                {selectedMetric.startsWith('Blood Pressure') && (
                  <p className="mt-2 text-[10px] leading-4 text-[#91a198]">
                    Record systolic and diastolic as two separate readings.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#36574c]">
                  Notes <span className="font-normal text-[#91a198]">(optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={event => setNotes(event.target.value)}
                  placeholder="Add additional details..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#dfe9e1] bg-[#fbfcfb] px-3 py-3 text-xs text-[#173c38] outline-none transition placeholder:text-[#a0aea6] focus:border-[#70a99a] focus:ring-2 focus:ring-[#dcebe1]"
                />
              </div>

              <button
                type="submit"
                disabled={saving || loading || sessionId === null}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176d63] px-4 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#105e55] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Saving reading...
                  </>
                ) : (
                  <>
                    <Plus size={15} />
                    Save health reading
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-5 shadow-[0_3px_14px_rgba(31,71,57,0.035)] xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                  <TrendingUp size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#173c38]">
                    Health trends
                  </h3>
                  <p className="mt-0.5 text-[10px] text-[#82938c]">
                    Recorded measurements over time.
                  </p>
                </div>
              </div>

              <select
                value={chartMetric}
                onChange={event => setChartMetric(event.target.value)}
                className="max-w-full rounded-xl border border-[#dfe9e1] bg-[#fbfcfb] px-3 py-2.5 text-[10px] font-medium text-[#36574c] outline-none focus:border-[#70a99a]"
              >
                {metricOptions.map(metric => (
                  <option key={metric.value} value={metric.value}>
                    {metric.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 h-[260px] w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 4 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#edf1ed"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10, fill: '#82938c' }}
                      axisLine={false}
                      tickLine={false}
                      dy={8}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#82938c' }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e4ece5',
                        fontSize: '11px',
                        boxShadow: '0 5px 20px rgba(31,71,57,0.08)'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#167c70"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#167c70', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl bg-[#f8faf8] text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7f2ed] text-[#167c70]">
                    <Activity size={22} />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#36574c]">
                    No trend data available
                  </p>
                  <p className="mt-1 max-w-xs text-[10px] leading-5 text-[#91a198]">
                    Save measurements to build a visual history of your selected metric.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#f4f8f4] p-3 text-[10px] text-[#71847b]">
              <Activity size={14} className="shrink-0 text-[#167c70]" />
              This chart displays your recorded values, not a medical assessment.
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <ClipboardList size={19} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#173c38]">
                  Health history
                </h3>
                <p className="mt-0.5 text-[10px] text-[#82938c]">
                  Your saved measurements and notes.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#e7f2ed] px-3 py-1.5 text-[10px] font-semibold text-[#167c70]">
              {readings.length} records
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#82938c]">
              <LoaderCircle size={18} className="animate-spin text-[#167c70]" />
              Loading health records...
            </div>
          ) : readings.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7f2ed] text-[#167c70]">
                <HeartPulse size={25} />
              </div>
              <h4 className="mt-4 text-sm font-bold text-[#173c38]">
                No health records yet
              </h4>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#82938c]">
                Your saved health measurements will appear here. Use the form above to record your first reading.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-[#f8faf8] text-[9px] font-semibold uppercase tracking-[0.08em] text-[#82938c]">
                  <tr>
                    <th className="px-5 py-3.5">Measurement</th>
                    <th className="px-5 py-3.5">Recorded value</th>
                    <th className="px-5 py-3.5">Notes</th>
                    <th className="px-5 py-3.5">Date and time</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1ed]">
                  {readings.map(reading => (
                    <tr
                      key={reading.id}
                      className="transition hover:bg-[#fbfcfb]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f2ed] text-[#167c70]">
                            <Activity size={15} />
                          </div>
                          <span className="text-[11px] font-semibold text-[#36574c]">
                            {reading.metric_type}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-bold text-[#173c38]">
                          {reading.value} {reading.unit}
                        </span>
                      </td>

                      <td className="max-w-[220px] truncate px-5 py-4 text-[10px] text-[#82938c]">
                        {reading.notes || 'No notes'}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2 text-[10px] text-[#71847b]">
                          <CalendarDays size={13} className="text-[#91a198]" />
                          {formatDate(reading.recorded_at)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-[#e4ece5] bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
            <Stethoscope size={19} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#36574c]">
              Your health information matters.
            </p>
            <p className="mt-1 text-[10px] leading-5 text-[#82938c]">
              These records contain manually entered measurements and are not medical diagnoses. Consult a qualified healthcare professional for interpretation.
            </p>
          </div>
          <div className="sm:ml-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f7f2] px-3 py-1.5 text-[9px] font-semibold text-[#54806d]">
              <ShieldCheck size={12} />
              Health information
            </span>
          </div>
        </section>

      </div>
    </div>
  )
}

export default HealthRecords
