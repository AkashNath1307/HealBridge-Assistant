
import { useCallback, useEffect, useState } from 'react'
import {
  CalendarDays,
  UserRound,
  Clock,
  RefreshCw,
  Phone,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  XCircle,
  MapPin,
  FlaskConical,
} from 'lucide-react'

interface BloodTestItem {
  blood_test_id: number
  test_name: string
  price: number
}

interface BloodTestBooking {
  id: number
  session_id: number
  customer_name: string
  phone_number: string
  collection_address: string
  booking_date: string
  booking_time: string
  total_amount: number
  status: string
  created_at: string
  tests: BloodTestItem[]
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

function BloodTestBookings() {
  const [bookings, setBookings] = useState<BloodTestBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState<number | null>(null)
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/blood-tests/bookings/all'
      )

      if (!response.ok) {
        throw new Error('Unable to load blood test bookings.')
      }

      const data = await response.json()
      setBookings(data.bookings || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading bookings.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handleCancelBooking = async (booking: BloodTestBooking) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel blood test booking #${booking.id}?`
    )

    if (!confirmed) {
      return
    }

    setCancellingId(booking.id)
    setActionMessage('')
    setActionError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/blood-tests/bookings/${booking.id}`,
        {
          method: 'DELETE',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.message ||
            data.message ||
            'Unable to cancel this booking.'
        )
      }

      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item.id === booking.id
            ? { ...item, status: 'Cancelled' }
            : item
        )
      )

      setActionMessage(
        `Blood test booking #${booking.id} has been cancelled successfully.`
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while cancelling the booking.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Blood Test Bookings
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            View and manage your home blood sample collection bookings.
          </p>
        </div>

        <button
          onClick={fetchBookings}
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
              <p className="text-sm text-slate-500">Total Bookings</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {bookings.length}
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <FlaskConical size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending Bookings</p>
              <p className="mt-2 text-3xl font-bold text-amber-600">
                {bookings.filter(
                  (booking) =>
                    booking.status.toLowerCase() === 'pending'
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
            Loading your blood test bookings...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" size={30} />
          <p className="mt-3 font-semibold text-red-700">
            Unable to load bookings
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchBookings}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <FlaskConical size={30} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800">
            No blood test bookings yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Your home blood sample collection bookings will appear here after
            you book them through HealBridge Assistant.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const status = booking.status.toLowerCase()
            const isCancelling = cancellingId === booking.id
            const isActionInProgress = cancellingId !== null

            return (
              <div
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Booking ID
                    </p>
                    <p className="mt-1 font-bold text-slate-800">
                      #{booking.id}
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
                    {booking.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                      <FlaskConical size={27} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-slate-800">
                        Home Blood Sample Collection
                      </h3>
                      <p className="mt-1 text-sm text-teal-700">
                        {booking.tests.length} test
                        {booking.tests.length !== 1 ? 's' : ''} selected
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
                          Collection Date
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatDate(booking.booking_date)}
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
                          Collection Time
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatTime(booking.booking_time)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <UserRound
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Customer Name
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {booking.customer_name}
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
                          {booking.phone_number}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:col-span-2">
                      <MapPin
                        size={19}
                        className="mt-0.5 shrink-0 text-teal-600"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          Collection Address
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {booking.collection_address}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <h4 className="mb-3 text-sm font-semibold text-slate-800">
                      Selected Blood Tests
                    </h4>

                    <div className="space-y-3">
                      {booking.tests.map((test) => (
                        <div
                          key={test.blood_test_id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3"
                        >
                          <div className="flex items-center gap-2">
                            <CheckCircle2
                              size={17}
                              className="shrink-0 text-teal-600"
                            />
                            <span className="text-sm font-medium text-slate-700">
                              {test.test_name}
                            </span>
                          </div>

                          <span className="text-sm font-semibold text-slate-800">
                            ₹{test.price.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <IndianRupee size={17} />
                      Total Amount
                    </div>

                    <p className="text-lg font-bold text-slate-800">
                      ₹{booking.total_amount.toFixed(2)}
                    </p>
                  </div>

                  {status === 'confirmed' && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                      <CheckCircle2 size={18} />
                      Your collection booking has been confirmed.
                    </div>
                  )}

                  {status === 'cancelled' && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      <XCircle size={18} />
                      This collection booking has been cancelled.
                    </div>
                  )}

                  {status !== 'cancelled' && status !== 'completed' && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                      <button
                        onClick={() => handleCancelBooking(booking)}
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
                        {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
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

export default BloodTestBookings
