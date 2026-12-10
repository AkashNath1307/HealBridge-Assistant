
import { useCallback, useEffect, useMemo, useState } from 'react'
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
  Activity,
  ShieldCheck,
  ArrowUpRight,
  TestTube2,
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
  if (!dateString) return 'Date unavailable'

  const [year, month, day] = dateString.split('-').map(Number)

  if (!year || !month || !day) return dateString

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(timeString: string) {
  if (!timeString) return 'Time unavailable'

  const [hours, minutes] = timeString.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function formatAmount(amount: number) {
  return Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function getStatusStyle(status: string) {
  const value = status.toLowerCase()

  if (value === 'confirmed') {
    return {
      badge: 'border-[#cce9d8] bg-[#eaf7ef] text-[#24784e]',
      dot: 'bg-[#2e9b65]',
      icon: CheckCircle2,
      label: 'Confirmed',
    }
  }

  if (value === 'cancelled') {
    return {
      badge: 'border-[#f2d5d1] bg-[#fff0ee] text-[#b84e43]',
      dot: 'bg-[#d66b5d]',
      icon: XCircle,
      label: 'Cancelled',
    }
  }

  if (value === 'completed') {
    return {
      badge: 'border-[#d4e2f4] bg-[#eef4fc] text-[#4c70a5]',
      dot: 'bg-[#668bc0]',
      icon: ShieldCheck,
      label: 'Completed',
    }
  }

  return {
    badge: 'border-[#f0dfbd] bg-[#fff7e8] text-[#a9792b]',
    dot: 'bg-[#d6a34d]',
    icon: Clock,
    label: status || 'Pending',
  }
}

function BloodTestBookings() {
  const [bookings, setBookings] = useState<BloodTestBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState<number | null>(null)
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [filter, setFilter] = useState('All')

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
      setBookings(Array.isArray(data) ? data : data.bookings || [])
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

    if (!confirmed) return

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

  const totalBookings = bookings.length

  const pendingBookings = bookings.filter(
    (booking) => booking.status.toLowerCase() === 'pending'
  ).length

  const confirmedBookings = bookings.filter(
    (booking) => booking.status.toLowerCase() === 'confirmed'
  ).length

  const completedBookings = bookings.filter(
    (booking) => booking.status.toLowerCase() === 'completed'
  ).length

  const totalBookingValue = bookings
    .filter((booking) => booking.status.toLowerCase() !== 'cancelled')
    .reduce(
      (total, booking) => total + (Number(booking.total_amount) || 0),
      0
    )

  const filteredBookings = useMemo(() => {
    if (filter === 'All') return bookings

    return bookings.filter(
      (booking) => booking.status.toLowerCase() === filter.toLowerCase()
    )
  }, [bookings, filter])

  const filters = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled']

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="relative mb-6 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#075d55] via-[#10796c] to-[#329783] px-5 py-6 text-white shadow-[0_12px_35px_rgba(16,94,85,0.14)] sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-[#b8e7d0]/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[#d9f4e8]">
              <FlaskConical size={13} />
              HEALTHCARE SERVICES
            </div>

            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Blood Test Bookings
            </h2>

            <p className="mt-2 max-w-md text-xs leading-6 text-white/75 sm:text-[13px]">
              Manage your home blood sample collection appointments and keep
              track of your laboratory test bookings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm sm:flex">
              <TestTube2 size={32} strokeWidth={1.5} />
            </div>

            <button
              onClick={fetchBookings}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-[10px] text-white/70">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Secure booking information
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={13} />
            Home sample collection
          </span>
        </div>
      </div>

      {actionMessage && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#cce9d8] bg-[#eff9f2] p-4 text-xs text-[#24784e]">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{actionMessage}</p>
          <button
            onClick={() => setActionMessage('')}
            className="ml-auto text-[#24784e]/70 hover:text-[#24784e]"
            aria-label="Dismiss message"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {actionError && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#f2d5d1] bg-[#fff3f1] p-4 text-xs text-[#b84e43]">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{actionError}</p>
          <button
            onClick={() => setActionError('')}
            className="ml-auto text-[#b84e43]/70 hover:text-[#b84e43]"
            aria-label="Dismiss error"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e4ede6] bg-white p-4 shadow-[0_3px_14px_rgba(23,60,56,0.025)] sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9f4ed] text-[#167c70]">
              <FlaskConical size={18} />
            </div>
            <ArrowUpRight size={15} className="text-[#a2b3a9]" />
          </div>
          <p className="mt-4 text-[11px] font-medium text-[#82958c]">
            Total Bookings
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#173c38]">
            {totalBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ede6] bg-white p-4 shadow-[0_3px_14px_rgba(23,60,56,0.025)] sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff5e5] text-[#b48332]">
            <Clock size={18} />
          </div>
          <p className="mt-4 text-[11px] font-medium text-[#82958c]">
            Pending
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#b48332]">
            {pendingBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ede6] bg-white p-4 shadow-[0_3px_14px_rgba(23,60,56,0.025)] sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf7ef] text-[#2e8b59]">
            <CheckCircle2 size={18} />
          </div>
          <p className="mt-4 text-[11px] font-medium text-[#82958c]">
            Confirmed
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#2e8b59]">
            {confirmedBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4ede6] bg-white p-4 shadow-[0_3px_14px_rgba(23,60,56,0.025)] sm:p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef3fb] text-[#6685b3]">
            <Activity size={18} />
          </div>
          <p className="mt-4 text-[11px] font-medium text-[#82958c]">
            Completed
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#6685b3]">
            {completedBookings}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4ede6] bg-white px-5 py-5 shadow-[0_3px_14px_rgba(23,60,56,0.025)] sm:px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#82958c]">
            Booking Summary
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#173c38]">
            ₹{formatAmount(totalBookingValue)}
          </p>
          <p className="mt-1 text-xs text-[#82958c]">
            Total value of non-cancelled bookings
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e9f4ed] text-[#167c70]">
          <IndianRupee size={23} />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#23483e]">
            Your collection bookings
          </h3>
          <p className="mt-1 text-[11px] text-[#87988e]">
            View your test details, collection schedule and booking status.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-[#eaf3ec] p-1">
          <span className="px-2 text-[10px] font-semibold text-[#547267]">
            {filteredBookings.length} shown
          </span>
        </div>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => {
          const active = filter === item

          return (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition ${
                active
                  ? 'border-[#167c70] bg-[#167c70] text-white shadow-sm'
                  : 'border-[#e2ebe4] bg-white text-[#71877b] hover:border-[#a9d2bf] hover:bg-[#f1f8f3]'
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e4ede6] bg-white py-20">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf5ee] text-[#167c70]">
            <LoaderCircle size={25} className="animate-spin" />
          </div>
          <p className="mt-4 text-xs font-semibold text-[#45645a]">
            Loading your blood test bookings...
          </p>
          <p className="mt-1 text-[11px] text-[#94a49a]">
            Please wait a moment.
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#f0d9d5] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0ee] text-[#c45b50]">
            <AlertCircle size={24} />
          </div>
          <h3 className="mt-4 text-sm font-bold text-[#79463f]">
            Unable to load bookings
          </h3>
          <p className="mt-2 text-xs text-[#a16c64]">{error}</p>
          <button
            onClick={fetchBookings}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#167c70] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#105e55]"
          >
            <RefreshCw size={14} />
            Try Again
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-[#e4ede6] bg-white px-6 py-14 text-center shadow-[0_3px_14px_rgba(23,60,56,0.025)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf5ee] text-[#167c70]">
            <FlaskConical size={29} strokeWidth={1.6} />
          </div>

          <h3 className="mt-5 text-sm font-bold text-[#31564d]">
            {filter === 'All'
              ? 'No blood test bookings yet'
              : `No ${filter.toLowerCase()} bookings`}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#87988e]">
            {filter === 'All'
              ? 'Your home blood sample collection bookings will appear here after you book them through HealBridge Assistant.'
              : `You currently have no blood test bookings with ${filter.toLowerCase()} status.`}
          </p>

          {filter !== 'All' && (
            <button
              onClick={() => setFilter('All')}
              className="mt-4 rounded-lg border border-[#cfe3d5] px-4 py-2 text-xs font-semibold text-[#167c70] transition hover:bg-[#eff7f1]"
            >
              View all bookings
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const status = booking.status.toLowerCase()
            const isCancelling = cancellingId === booking.id
            const isActionInProgress = cancellingId !== null
            const statusStyle = getStatusStyle(booking.status)
            const StatusIcon = statusStyle.icon
            const tests = Array.isArray(booking.tests) ? booking.tests : []

            return (
              <article
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-[#e3ece5] bg-white shadow-[0_3px_16px_rgba(23,60,56,0.035)] transition duration-200 hover:border-[#c9e0d1] hover:shadow-[0_8px_24px_rgba(23,60,56,0.06)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ee] bg-gradient-to-r from-[#f3f8f3] to-white px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#91a197]">
                      Booking reference
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#24483e]">
                      #{booking.id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${statusStyle.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                    {statusStyle.label}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e4f3e9] to-[#d4ebe0] text-[#167c70]">
                      <FlaskConical size={24} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-[#24483e] sm:text-base">
                        Home Blood Sample Collection
                      </h3>
                      <p className="mt-1 text-[11px] text-[#81948a]">
                        {tests.length} test{tests.length !== 1 ? 's' : ''} selected
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f0f7f1] px-3 py-2 text-right">
                      <p className="text-[9px] font-semibold uppercase tracking-wide text-[#91a197]">
                        Total amount
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#167c70]">
                        ₹{formatAmount(booking.total_amount)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ee] text-[#167c70]">
                        <CalendarDays size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#91a197]">
                          Collection date
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#34564b]">
                          {formatDate(booking.booking_date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ee] text-[#167c70]">
                        <Clock size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#91a197]">
                          Collection time
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#34564b]">
                          {formatTime(booking.booking_time)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ee] text-[#167c70]">
                        <UserRound size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#91a197]">
                          Customer name
                        </p>
                        <p className="mt-1 break-words text-xs font-semibold text-[#34564b]">
                          {booking.customer_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ee] text-[#167c70]">
                        <Phone size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#91a197]">
                          Phone number
                        </p>
                        <p className="mt-1 break-words text-xs font-semibold text-[#34564b]">
                          {booking.phone_number}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:col-span-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ee] text-[#167c70]">
                        <MapPin size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#91a197]">
                          Collection address
                        </p>
                        <p className="mt-1 break-words text-xs font-semibold leading-5 text-[#34564b]">
                          {booking.collection_address}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#edf2ee] pt-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-[#31564d]">
                        Selected blood tests
                      </h4>
                      <span className="text-[10px] font-medium text-[#91a197]">
                        {tests.length} item{tests.length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {tests.map((test) => (
                        <div
                          key={test.blood_test_id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#edf2ee] bg-[#f8faf8] px-3.5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e4f2e9] text-[#167c70]">
                              <CheckCircle2 size={14} />
                            </div>
                            <span className="text-xs font-medium text-[#456258]">
                              {test.test_name}
                            </span>
                          </div>

                          <span className="text-xs font-bold text-[#34564b]">
                            ₹{formatAmount(test.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {status === 'confirmed' && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#d6ebdc] bg-[#f0f8f2] p-3.5 text-[11px] leading-5 text-[#367950]">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                      <p>
                        Your collection booking has been confirmed.
                      </p>
                    </div>
                  )}

                  {status === 'cancelled' && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#f1dcd8] bg-[#fff4f2] p-3.5 text-[11px] leading-5 text-[#ad574c]">
                      <XCircle size={17} className="mt-0.5 shrink-0" />
                      <p>
                        This collection booking has been cancelled.
                      </p>
                    </div>
                  )}

                  {status === 'completed' && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#d9e5f4] bg-[#f2f6fc] p-3.5 text-[11px] leading-5 text-[#56749f]">
                      <ShieldCheck size={17} className="mt-0.5 shrink-0" />
                      <p>
                        This blood test collection booking has been completed.
                      </p>
                    </div>
                  )}

                  {status !== 'cancelled' && status !== 'completed' && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] pt-4">
                      <p className="text-[10px] text-[#91a197]">
                        Need to cancel this collection?
                      </p>

                      <button
                        onClick={() => handleCancelBooking(booking)}
                        disabled={isActionInProgress}
                        className="flex items-center justify-center gap-2 rounded-xl border border-[#f0d6d2] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#bb5b50] transition hover:border-[#e7bcb5] hover:bg-[#fff3f1] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isCancelling ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <XCircle size={15} />
                        )}
                        {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#e8eee9] pt-3">
                    <span className="text-[9px] text-[#a0aea5]">
                      HealBridge Assistant
                    </span>
                    <span className="flex items-center gap-1 text-[9px] font-medium text-[#8da096]">
                      <StatusIcon size={11} />
                      {statusStyle.label}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-[#e3ece5] bg-[#f0f6f0] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#167c70] shadow-sm">
            <ShieldCheck size={18} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#34564b]">
              Your healthcare information matters
            </h4>
            <p className="mt-1 text-[10px] leading-5 text-[#81948a]">
              Please check your collection date, time and address carefully.
              Contact HealBridge support if any booking information needs
              attention.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BloodTestBookings
