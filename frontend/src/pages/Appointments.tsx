
import { useCallback, useEffect, useState } from 'react'
import {
  CalendarDays,
  UserRound,
  Clock,
  Stethoscope,
  RefreshCw,
  Phone,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  XCircle,
  CalendarClock,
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
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(timeString: string) {
  const [hours, minutes] = timeString.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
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

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://127.0.0.1:8000/appointments')

      if (!response.ok) {
        throw new Error('Unable to load appointments.')
      }

      const data = await response.json()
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

    if (!confirmed) {
      return
    }

    setCancellingId(appointment.id)
    setActionMessage('')
    setActionError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/appointments/${appointment.id}`,
        {
          method: 'DELETE',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
            data.message ||
            'Unable to cancel this appointment.'
        )
      }

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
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

  const handleRescheduleAppointment = async (
    appointment: Appointment
  ) => {
    if (!newDate || !newTime) {
      setActionError('Please select both a new date and time.')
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
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            new_date: newDate,
            new_time: newTime,
          }),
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

      setAppointments((previousAppointments) =>
        previousAppointments.map((item) =>
          item.id === appointment.id
            ? {
                ...item,
                appointment_date: data.new_date,
                appointment_time: data.new_time,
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

  return (
    <div className="mx-auto w-full max-w-5xl p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            My Appointments
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            View your doctor appointments and consultation details.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {actionMessage && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} />
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {actionError}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Appointments</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {appointments.length}
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <CalendarDays size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending Appointments</p>
              <p className="mt-2 text-3xl font-bold text-amber-600">
                {appointments.filter(
                  (appointment) =>
                    appointment.status.toLowerCase() === 'pending'
                ).length}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={24} />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
          <LoaderCircle size={32} className="animate-spin text-teal-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading your appointments...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" size={30} />
          <p className="mt-3 font-semibold text-red-700">
            Unable to load appointments
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchAppointments}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <CalendarDays size={30} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800">
            No appointments scheduled
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Your doctor appointments will appear here after you book them
            through HealBridge Assistant.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <Stethoscope className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Choose a Doctor</p>
              <p className="mt-1 text-xs text-slate-500">
                Find the right specialist
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <CalendarDays className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Select a Date</p>
              <p className="mt-1 text-xs text-slate-500">
                Choose your preferred day
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <Clock className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Book an Appointment</p>
              <p className="mt-1 text-xs text-slate-500">
                Confirm your preferred time
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {appointments.map((appointment) => {
            const status = appointment.status.toLowerCase()
            const isCancelling = cancellingId === appointment.id
            const isRescheduling = reschedulingId === appointment.id
            const isSavingReschedule =
              savingRescheduleId === appointment.id
            const isActionInProgress =
              cancellingId !== null || savingRescheduleId !== null

            return (
              <div
                key={appointment.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Appointment ID
                    </p>
                    <p className="mt-1 font-bold text-slate-800">
                      #{appointment.id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      status === 'confirmed'
                        ? 'bg-green-100 text-green-700'
                        : status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : status === 'completed'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {appointment.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                      <Stethoscope size={27} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-slate-800">
                        {appointment.doctor_name}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-teal-700">
                        {appointment.specialty}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {appointment.qualification}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <CalendarDays
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Appointment Date
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatDate(appointment.appointment_date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Appointment Time
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatTime(appointment.appointment_time)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <UserRound
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">Patient Name</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {appointment.patient_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">Phone Number</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {appointment.phone_number}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <IndianRupee size={17} />
                      Consultation Fee
                    </div>

                    <p className="text-lg font-bold text-slate-800">
                      ₹{appointment.consultation_fee.toFixed(2)}
                    </p>
                  </div>

                  {status === 'confirmed' && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                      <CheckCircle2 size={18} />
                      Your appointment has been confirmed.
                    </div>
                  )}

                  {status === 'cancelled' && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      <XCircle size={18} />
                      This appointment has been cancelled.
                    </div>
                  )}

                  {isRescheduling && (
                    <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
                      <h4 className="flex items-center gap-2 font-semibold text-slate-800">
                        <CalendarClock size={19} className="text-teal-600" />
                        Reschedule Appointment
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Current appointment: {formatDate(appointment.appointment_date)} at {formatTime(appointment.appointment_time)}
                      </p>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`new-date-${appointment.id}`}
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            New Date
                          </label>
                          <input
                            id={`new-date-${appointment.id}`}
                            type="date"
                            min={getLocalDate()}
                            value={newDate}
                            onChange={(event) => setNewDate(event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`new-time-${appointment.id}`}
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            New Time
                          </label>
                          <input
                            id={`new-time-${appointment.id}`}
                            type="time"
                            value={newTime}
                            onChange={(event) => setNewTime(event.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          onClick={() =>
                            handleRescheduleAppointment(appointment)
                          }
                          disabled={isActionInProgress}
                          className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSavingReschedule ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={17} />
                          )}
                          {isSavingReschedule ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                          onClick={() => setReschedulingId(null)}
                          disabled={isActionInProgress}
                          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {status !== 'cancelled' && status !== 'completed' && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                      {!isRescheduling && (
                        <button
                          onClick={() => openRescheduleForm(appointment)}
                          disabled={isActionInProgress}
                          className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CalendarClock size={17} />
                          Reschedule
                        </button>
                      )}

                      <button
                        onClick={() => handleCancelAppointment(appointment)}
                        disabled={isActionInProgress}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isCancelling ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <XCircle size={17} />
                        )}
                        {isCancelling
                          ? 'Cancelling...'
                          : 'Cancel Appointment'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Appointments
