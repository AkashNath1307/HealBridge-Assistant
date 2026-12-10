
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  UserRound,
  Clock,
  Stethoscope,
  RefreshCw,
  Phone,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  XCircle,
  CalendarClock,
  Sparkles,
  Filter,
  CalendarCheck,
  CalendarX,
  ChevronRight,
  Activity,
  ShieldCheck,
  IndianRupee
} from 'lucide-react'

interface Appointment {
  id: number
  session_id: number
  patient_name: string
  phone_number: string
  doctor_id: number
  doctor_name: string
  specialty: string
  qualification: string
  appointment_date: string
  appointment_time: string
  consultation_fee: number
  status: string
  created_at: string
}

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function formatTime(timeString: string) {
  const [hours, minutes] = timeString.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase()

  if (normalized === 'confirmed') {
    return 'border-emerald-100 bg-emerald-50 text-emerald-700'
  }

  if (normalized === 'cancelled') {
    return 'border-rose-100 bg-rose-50 text-rose-700'
  }

  if (normalized === 'completed') {
    return 'border-sky-100 bg-sky-50 text-sky-700'
  }

  return 'border-amber-100 bg-amber-50 text-amber-700'
}

function getStatusIcon(status: string) {
  const normalized = status.toLowerCase()

  if (normalized === 'confirmed') return <CheckCircle2 size={14} />
  if (normalized === 'cancelled') return <XCircle size={14} />
  if (normalized === 'completed') return <ShieldCheck size={14} />

  return <Clock size={14} />
}

function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState<number | null>(null)
  const [reschedulingId, setReschedulingId] = useState<number | null>(null)
  const [savingRescheduleId, setSavingRescheduleId] = useState<number | null>(null)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://127.0.0.1:8000/appointments')

      if (!response.ok) {
        throw new Error('Unable to load appointments.')
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('The server returned an invalid appointments response.')
      }

      setAppointments(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading appointments.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleCancelAppointment = async (appointment: Appointment) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel appointment #${appointment.id} with ${appointment.doctor_name}?`
    )

    if (!confirmed) return

    setCancellingId(appointment.id)
    setActionMessage('')
    setActionError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/appointments/${appointment.id}`,
        { method: 'DELETE' }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
            data.message ||
            'Unable to cancel this appointment.'
        )
      }

      setAppointments(previous =>
        previous.map(item =>
          item.id === appointment.id
            ? { ...item, status: 'Cancelled' }
            : item
        )
      )

      if (reschedulingId === appointment.id) {
        setReschedulingId(null)
      }

      setActionMessage(
        `Appointment #${appointment.id} has been cancelled successfully.`
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while cancelling the appointment.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  const openRescheduleForm = (appointment: Appointment) => {
    setReschedulingId(appointment.id)
    setNewDate(appointment.appointment_date)
    setNewTime(appointment.appointment_time)
    setActionMessage('')
    setActionError('')
  }

  const handleRescheduleAppointment = async (appointment: Appointment) => {
    if (!newDate || !newTime) {
      setActionError('Please select both a new date and time.')
      return
    }

    if (newDate < getLocalDate()) {
      setActionError('Please choose today or a future date.')
      return
    }

    setSavingRescheduleId(appointment.id)
    setActionMessage('')
    setActionError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/appointments/${appointment.id}/reschedule`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            new_date: newDate,
            new_time: newTime
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
            data.message ||
            'Unable to reschedule this appointment.'
        )
      }

      setAppointments(previous =>
        previous.map(item =>
          item.id === appointment.id
            ? {
                ...item,
                appointment_date: data.new_date,
                appointment_time: data.new_time
              }
            : item
        )
      )

      setReschedulingId(null)
      setActionMessage(
        `Appointment #${appointment.id} has been rescheduled successfully.`
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while rescheduling the appointment.'
      )
    } finally {
      setSavingRescheduleId(null)
    }
  }

  const today = getLocalDate()

  const upcomingAppointments = appointments.filter(
    appointment =>
      appointment.appointment_date >= today &&
      !['cancelled', 'completed'].includes(appointment.status.toLowerCase())
  )

  const completedAppointments = appointments.filter(
    appointment => appointment.status.toLowerCase() === 'completed'
  )

  const cancelledAppointments = appointments.filter(
    appointment => appointment.status.toLowerCase() === 'cancelled'
  )

  const totalAppointmentValue = appointments
    .filter(appointment => appointment.status.toLowerCase() !== 'cancelled')
    .reduce(
      (total, appointment) => total + (Number(appointment.consultation_fee) || 0),
      0
    )

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter(appointment => {
        const status = appointment.status.toLowerCase()

        if (activeFilter === 'Upcoming') {
          return (
            appointment.appointment_date >= today &&
            !['cancelled', 'completed'].includes(status)
          )
        }

        if (activeFilter === 'Completed') return status === 'completed'
        if (activeFilter === 'Cancelled') return status === 'cancelled'
        if (activeFilter === 'Pending') return status === 'pending'
        if (activeFilter === 'Confirmed') return status === 'confirmed'

        return true
      })
      .sort((a, b) => {
        const first = `${a.appointment_date} ${a.appointment_time}`
        const second = `${b.appointment_date} ${b.appointment_time}`
        return first.localeCompare(second)
      })
  }, [appointments, activeFilter, today])

  const filters = [
    { label: 'All', count: appointments.length },
    { label: 'Upcoming', count: upcomingAppointments.length },
    { label: 'Pending', count: appointments.filter(item => item.status.toLowerCase() === 'pending').length },
    { label: 'Confirmed', count: appointments.filter(item => item.status.toLowerCase() === 'confirmed').length },
    { label: 'Completed', count: completedAppointments.length },
    { label: 'Cancelled', count: cancelledAppointments.length }
  ]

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
                My Appointments
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Your consultations, doctor visits and appointment schedule in one place.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-3 sm:block">
                <CalendarDays size={27} strokeWidth={1.5} />
              </div>

              <button
                onClick={fetchAppointments}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <CalendarDays size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">All time</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{appointments.length}</p>
            <p className="mt-1 text-xs text-[#82938c]">Total appointments</p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff4df] text-[#b77b2d]">
                <CalendarClock size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">Scheduled</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{upcomingAppointments.length}</p>
            <p className="mt-1 text-xs text-[#82938c]">Upcoming appointments</p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf2fa] text-[#4779a8]">
                <CalendarCheck size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">Completed</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{completedAppointments.length}</p>
            <p className="mt-1 text-xs text-[#82938c]">Completed visits</p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fceeee] text-[#bd6565]">
                <CalendarX size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">Cancelled</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{cancelledAppointments.length}</p>
            <p className="mt-1 text-xs text-[#82938c]">Cancelled visits</p>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4ece5] bg-white px-5 py-5 shadow-[0_3px_14px_rgba(31,71,57,0.035)] sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#82938c]">
              Appointment Summary
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#173c38]">
              ₹{totalAppointmentValue.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
            <p className="mt-1 text-xs text-[#82938c]">
              Total value of non-cancelled appointments
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
            <IndianRupee size={23} />
          </div>
        </section>

        {actionMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-800">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {actionError && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-xs text-rose-700">
            <AlertCircle size={18} className="shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#173c38]">Your appointments</h2>
              <p className="mt-1 text-xs text-[#82938c]">
                View consultation details and manage your bookings.
              </p>
            </div>

            <span className="rounded-full bg-[#e7f2ed] px-3 py-1.5 text-[10px] font-semibold text-[#167c70]">
              {filteredAppointments.length} shown
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Filter size={14} className="shrink-0 text-[#82938c]" />
            {filters.map(filter => (
              <button
                key={filter.label}
                onClick={() => setActiveFilter(filter.label)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-semibold transition ${
                  activeFilter === filter.label
                    ? 'bg-[#176d63] text-white shadow-sm'
                    : 'border border-[#e3ebe5] bg-white text-[#71847b] hover:border-[#9fc7b8] hover:text-[#176d63]'
                }`}
              >
                {filter.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                  activeFilter === filter.label
                    ? 'bg-white/15 text-white'
                    : 'bg-[#f0f4f0] text-[#82938c]'
                }`}>
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e4ece5] bg-white py-20">
            <LoaderCircle size={30} className="animate-spin text-[#167c70]" />
            <p className="mt-4 text-xs font-medium text-[#82938c]">
              Loading your appointments...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-100 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <AlertCircle size={24} />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#173c38]">
              Unable to load appointments
            </h3>
            <p className="mt-2 text-xs text-rose-600">{error}</p>
            <button
              onClick={fetchAppointments}
              className="mt-5 rounded-xl bg-[#176d63] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#105e55]"
            >
              Try Again
            </button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white">
            <div className="px-5 py-12 text-center sm:px-8">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e7f2ed] text-[#167c70]">
                <CalendarDays size={29} strokeWidth={1.5} />
              </div>

              <h3 className="text-base font-bold text-[#173c38]">
                No appointments scheduled
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#82938c]">
                Your doctor appointments will appear here after you book them through HealBridge Assistant.
              </p>
            </div>

            <div className="grid grid-cols-1 border-t border-[#edf1ed] bg-[#f9fbf9] sm:grid-cols-3">
              <div className="flex items-center gap-3 px-5 py-4 sm:justify-center">
                <Stethoscope size={19} className="text-[#167c70]" />
                <div>
                  <p className="text-[10px] font-bold text-[#36574c]">Choose a doctor</p>
                  <p className="mt-0.5 text-[9px] text-[#91a198]">Find a specialist</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-[#edf1ed] px-5 py-4 sm:justify-center sm:border-l sm:border-t-0">
                <CalendarDays size={19} className="text-[#167c70]" />
                <div>
                  <p className="text-[10px] font-bold text-[#36574c]">Select a date</p>
                  <p className="mt-0.5 text-[9px] text-[#91a198]">Choose your preferred day</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-[#edf1ed] px-5 py-4 sm:justify-center sm:border-l sm:border-t-0">
                <Clock size={19} className="text-[#167c70]" />
                <div>
                  <p className="text-[10px] font-bold text-[#36574c]">Confirm booking</p>
                  <p className="mt-0.5 text-[9px] text-[#91a198]">Select your time</p>
                </div>
              </div>
            </div>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-2xl border border-[#e4ece5] bg-white px-5 py-12 text-center">
            <CalendarDays size={27} className="mx-auto mb-3 text-[#9aada3]" />
            <h3 className="text-sm font-bold text-[#173c38]">No matching appointments</h3>
            <p className="mt-1 text-xs text-[#82938c]">
              There are no appointments in this category.
            </p>
            <button
              onClick={() => setActiveFilter('All')}
              className="mt-4 text-xs font-semibold text-[#167c70] hover:underline"
            >
              View all appointments
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map(appointment => {
              const status = appointment.status.toLowerCase()
              const isCancelling = cancellingId === appointment.id
              const isRescheduling = reschedulingId === appointment.id
              const isSavingReschedule = savingRescheduleId === appointment.id
              const isActionInProgress =
                cancellingId !== null || savingRescheduleId !== null

              return (
                <article
                  key={appointment.id}
                  className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#cbded2] hover:shadow-[0_8px_24px_rgba(31,71,57,0.06)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] bg-[#f9fbf9] px-4 py-4 sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                        <CalendarDays size={18} />
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#91a198]">
                          Appointment ID
                        </p>
                        <h3 className="mt-0.5 text-sm font-bold text-[#173c38]">
                          #{appointment.id}
                        </h3>
                      </div>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold capitalize ${getStatusStyle(appointment.status)}`}>
                      {getStatusIcon(appointment.status)}
                      {appointment.status}
                    </span>
                  </div>

                  <div className="space-y-5 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e7f2ed] to-[#dcebe1] text-[#176d63]">
                        <Stethoscope size={26} strokeWidth={1.6} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#173c38]">
                            {appointment.doctor_name}
                          </h3>
                          {status === 'confirmed' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                              <ShieldCheck size={11} />
                              Verified booking
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#167c70]">
                          {appointment.specialty}
                        </p>
                        <p className="mt-1 text-[10px] text-[#82938c]">
                          {appointment.qualification}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#f8faf8] px-3 py-2 text-right">
                        <p className="text-[9px] text-[#91a198]">Consultation fee</p>
                        <p className="mt-0.5 text-sm font-bold text-[#176d63]">
                          ₹{Number(appointment.consultation_fee || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-3 rounded-xl border border-[#edf1ed] bg-[#fbfcfb] p-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e7f2ed] text-[#167c70]">
                          <CalendarDays size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] text-[#91a198]">Appointment date</p>
                          <p className="mt-1 truncate text-[11px] font-semibold text-[#36574c]">
                            {formatDate(appointment.appointment_date)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#edf1ed] bg-[#fbfcfb] p-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fff4df] text-[#b77b2d]">
                          <Clock size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] text-[#91a198]">Appointment time</p>
                          <p className="mt-1 truncate text-[11px] font-semibold text-[#36574c]">
                            {formatTime(appointment.appointment_time)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#edf1ed] bg-[#fbfcfb] p-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2fa] text-[#4779a8]">
                          <UserRound size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] text-[#91a198]">Patient name</p>
                          <p className="mt-1 truncate text-[11px] font-semibold text-[#36574c]">
                            {appointment.patient_name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#edf1ed] bg-[#fbfcfb] p-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2edfa] text-[#8066a8]">
                          <Phone size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] text-[#91a198]">Phone number</p>
                          <p className="mt-1 truncate text-[11px] font-semibold text-[#36574c]">
                            {appointment.phone_number}
                          </p>
                        </div>
                      </div>
                    </div>

                    {status === 'confirmed' && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-[11px] text-emerald-800">
                        <CheckCircle2 size={16} />
                        Your appointment has been confirmed.
                      </div>
                    )}

                    {status === 'pending' && (
                      <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-[11px] text-amber-800">
                        <Clock size={16} />
                        Your appointment is awaiting confirmation.
                      </div>
                    )}

                    {status === 'cancelled' && (
                      <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-[11px] text-rose-800">
                        <XCircle size={16} />
                        This appointment has been cancelled.
                      </div>
                    )}

                    {status === 'completed' && (
                      <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-[11px] text-sky-800">
                        <ShieldCheck size={16} />
                        This appointment is marked as completed.
                      </div>
                    )}

                    {isRescheduling && (
                      <div className="rounded-xl border border-[#c7e0d4] bg-[#f5faf6] p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e2f0e7] text-[#167c70]">
                            <CalendarClock size={16} />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-[#254a40]">
                              Reschedule appointment
                            </h4>
                            <p className="mt-0.5 text-[10px] text-[#82938c]">
                              Select your new preferred date and time.
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 text-[10px] text-[#71847b]">
                          Current booking: {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`new-date-${appointment.id}`}
                              className="mb-1.5 block text-[10px] font-semibold text-[#36574c]"
                            >
                              New date
                            </label>
                            <input
                              id={`new-date-${appointment.id}`}
                              type="date"
                              min={getLocalDate()}
                              value={newDate}
                              onChange={event => setNewDate(event.target.value)}
                              className="w-full rounded-xl border border-[#dce8df] bg-white px-3 py-2.5 text-xs text-[#173c38] outline-none focus:border-[#70a99a] focus:ring-2 focus:ring-[#dcebe1]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`new-time-${appointment.id}`}
                              className="mb-1.5 block text-[10px] font-semibold text-[#36574c]"
                            >
                              New time
                            </label>
                            <input
                              id={`new-time-${appointment.id}`}
                              type="time"
                              value={newTime}
                              onChange={event => setNewTime(event.target.value)}
                              className="w-full rounded-xl border border-[#dce8df] bg-white px-3 py-2.5 text-xs text-[#173c38] outline-none focus:border-[#70a99a] focus:ring-2 focus:ring-[#dcebe1]"
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            onClick={() => handleRescheduleAppointment(appointment)}
                            disabled={isActionInProgress}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#176d63] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#105e55] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSavingReschedule ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                            {isSavingReschedule ? 'Saving...' : 'Save changes'}
                          </button>

                          <button
                            onClick={() => setReschedulingId(null)}
                            disabled={isActionInProgress}
                            className="rounded-xl border border-[#dce8df] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#71847b] transition hover:bg-[#f8faf8] disabled:opacity-50"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}

                    {status !== 'cancelled' && status !== 'completed' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf1ed] pt-4">
                        <div className="flex items-center gap-2 text-[10px] text-[#91a198]">
                          <Activity size={13} />
                          Appointment #{appointment.id}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {!isRescheduling && (
                            <button
                              onClick={() => openRescheduleForm(appointment)}
                              disabled={isActionInProgress}
                              className="flex items-center justify-center gap-2 rounded-xl border border-[#c7e0d4] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#176d63] transition hover:bg-[#f1f8f3] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CalendarClock size={14} />
                              Reschedule
                            </button>
                          )}

                          <button
                            onClick={() => handleCancelAppointment(appointment)}
                            disabled={isActionInProgress}
                            className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-[10px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isCancelling ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <XCircle size={14} />
                            )}
                            {isCancelling ? 'Cancelling...' : 'Cancel appointment'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 pb-3 pt-1 text-[10px] text-[#91a198]">
          <ChevronRight size={12} />
          Your healthcare journey, supported by HealBridge.
        </div>
      </div>
    </div>
  )
}

export default Appointments
