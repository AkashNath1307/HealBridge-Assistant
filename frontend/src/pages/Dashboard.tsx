
import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Clock,
  FlaskConical,
  HeartPulse,
  MessageCircle,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserRound
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

type ApiRecord = Record<string, unknown>

type DashboardData = {
  orders: ApiRecord[]
  appointments: ApiRecord[]
  bloodTests: ApiRecord[]
}

type ActivityItem = {
  id: string
  title: string
  description: string
  date: string
  type: 'order' | 'appointment' | 'blood-test'
  status: string
}

function getRecords(data: unknown): ApiRecord[] {
  if (Array.isArray(data)) {
    return data.filter(
      (item): item is ApiRecord =>
        typeof item === 'object' && item !== null
    )
  }

  if (typeof data === 'object' && data !== null) {
    const object = data as Record<string, unknown>

    for (const key of [
      'items',
      'orders',
      'appointments',
      'bookings',
      'data',
      'results'
    ]) {
      if (Array.isArray(object[key])) {
        return getRecords(object[key])
      }
    }
  }

  return []
}

function getField(record: ApiRecord, keys: string[]): string {
  for (const key of keys) {
    const value = record[key]

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ''
    ) {
      return String(value)
    }
  }

  return ''
}

function getDate(record: ApiRecord): string {
  return getField(record, [
    'created_at',
    'booking_date',
    'appointment_date',
    'date',
    'scheduled_date'
  ])
}

function formatDate(value: string): string {
  if (!value) return 'Date unavailable'

  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) return value

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function getStatusClass(status: string): string {
  const value = status.toLowerCase()

  if (value.includes('complete') || value.includes('deliver')) {
    return 'bg-[#e7f4eb] text-[#28754d]'
  }

  if (value.includes('cancel')) {
    return 'bg-red-50 text-red-600'
  }

  if (value.includes('confirm') || value.includes('accept')) {
    return 'bg-[#e8f2f8] text-[#477b9a]'
  }

  return 'bg-[#fff4e5] text-[#a87532]'
}

function isActive(status: string, type: ActivityItem['type']): boolean {
  const value = status.toLowerCase()

  if (
    value.includes('cancel') ||
    value.includes('complete') ||
    value.includes('deliver')
  ) {
    return false
  }

  if (type === 'order' && value.includes('delivered')) {
    return false
  }

  return true
}

function Dashboard({
  onNavigate
}: {
  onNavigate: (page: string) => void
}) {
  const [data, setData] = useState<DashboardData>({
    orders: [],
    appointments: [],
    bloodTests: []
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [customerName, setCustomerName] = useState('there')

  useEffect(() => {
    const savedProfile = localStorage.getItem('healbridge_customer_profile')

    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile)

        if (profile.fullName?.trim()) {
          setCustomerName(profile.fullName.trim().split(' ')[0])
        }
      } catch {
        localStorage.removeItem('healbridge_customer_profile')
      }
    }
  }, [])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const chatsResponse = await fetch(`${API_URL}/chats`)

      if (!chatsResponse.ok) {
        throw new Error('Unable to load your conversations.')
      }

      const chats = getRecords(await chatsResponse.json())

      const sessionIds = [
        ...new Set(
          chats
            .map((chat) => Number(chat.id))
            .filter((id) => Number.isInteger(id) && id > 0)
        )
      ]

      const [appointmentsResponse, bloodTestsResponse] =
        await Promise.all([
          fetch(`${API_URL}/appointments`),
          fetch(`${API_URL}/blood-tests/bookings/all`)
        ])

      if (!appointmentsResponse.ok) {
        throw new Error('Unable to load doctor appointments.')
      }

      if (!bloodTestsResponse.ok) {
        throw new Error('Unable to load blood test bookings.')
      }

      const appointments = getRecords(
        await appointmentsResponse.json()
      )

      const bloodTestData = await bloodTestsResponse.json()
      const bloodTests = getRecords(bloodTestData)

      const orderResponses = await Promise.all(
        sessionIds.map((id) =>
          fetch(`${API_URL}/orders?session_id=${id}`)
        )
      )

      const failedOrderResponse = orderResponses.find(
        (response) => !response.ok
      )

      if (failedOrderResponse) {
        throw new Error('Unable to load medicine orders.')
      }

      const orderResults = await Promise.all(
        orderResponses.map((response) => response.json())
      )

      const orders = orderResults.flatMap((result) =>
        getRecords(result)
      )

      const uniqueOrders = Array.from(
        new Map(
          orders.map((order) => [
            getField(order, ['id', 'order_id']),
            order
          ])
        ).values()
      )

      setData({
        orders: uniqueOrders,
        appointments,
        bloodTests
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard information.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const allActivities: ActivityItem[] = [
    ...data.orders.map((item) => {
      const id = getField(item, ['id', 'order_id'])
      const status = getField(item, ['status']) || 'Pending'

      return {
        id: `order-${id}`,
        title: `Medicine Order #${id}`,
        description: 'Medicine order update',
        date: getDate(item),
        type: 'order' as const,
        status
      }
    }),

    ...data.appointments.map((item) => {
      const id = getField(item, ['id', 'appointment_id'])
      const doctor = getField(item, ['doctor_name']) || 'Doctor'
      const status = getField(item, ['status']) || 'Pending'

      return {
        id: `appointment-${id}`,
        title: `Appointment with ${doctor}`,
        description: `Appointment #${id}`,
        date: getDate(item),
        type: 'appointment' as const,
        status
      }
    }),

    ...data.bloodTests.map((item) => {
      const id = getField(item, ['id', 'booking_id'])
      const test =
        getField(item, ['test_name', 'blood_test_name']) || 'Blood test'
      const status = getField(item, ['status']) || 'Pending'

      return {
        id: `blood-test-${id}`,
        title: test,
        description: `Blood test booking #${id}`,
        date: getDate(item),
        type: 'blood-test' as const,
        status
      }
    })
  ]

  allActivities.sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()

    if (Number.isNaN(dateA)) return 1
    if (Number.isNaN(dateB)) return -1

    return dateB - dateA
  })

  const activeOrders = data.orders.filter((item) =>
    isActive(getField(item, ['status']), 'order')
  ).length

  const activeAppointments = data.appointments.filter((item) =>
    isActive(getField(item, ['status']), 'appointment')
  ).length

  const activeBloodTests = data.bloodTests.filter((item) =>
    isActive(getField(item, ['status']), 'blood-test')
  ).length

  const quickActions = [
    {
      title: 'My Orders',
      description: 'Track your medicine purchases',
      icon: ShoppingBag,
      color: 'bg-[#f3eee5] text-[#a27b43]',
      page: 'My Orders'
    },
    {
      title: 'Appointments',
      description: 'Manage your doctor visits',
      icon: Stethoscope,
      color: 'bg-[#e7f2ed] text-[#167c70]',
      page: 'Appointments'
    },
    {
      title: 'Blood Test Bookings',
      description: 'View your test bookings',
      icon: FlaskConical,
      color: 'bg-[#eaf0f8] text-[#557ca2]',
      page: 'Blood Test Bookings'
    },
    {
      title: 'Health Records',
      description: 'View your health information',
      icon: Activity,
      color: 'bg-[#f2eefa] text-[#8066a6]',
      page: 'Health Records'
    }
  ]

  const getActivityIcon = (type: ActivityItem['type']) => {
    if (type === 'order') return <Package size={16} />
    if (type === 'appointment') return <CalendarDays size={16} />
    return <FlaskConical size={16} />
  }

  const navigateForActivity = (type: ActivityItem['type']) => {
    if (type === 'order') onNavigate('My Orders')
    if (type === 'appointment') onNavigate('Appointments')
    if (type === 'blood-test') onNavigate('Blood Test Bookings')
  }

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
                Welcome back, {customerName}
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Your healthcare journey, appointments and medicine services in one place. How can we help you today?
              </p>

              <button
                onClick={() => onNavigate('New Chat')}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#c5f1df] px-4 py-2.5 text-[11px] font-bold text-[#07584e] shadow-sm transition hover:bg-white"
              >
                <MessageCircle size={15} />
                Chat with HealBridge
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-4 sm:block">
              <HeartPulse size={38} strokeWidth={1.4} />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <button
            onClick={() => onNavigate('My Orders')}
            className="rounded-2xl border border-[#e4ece5] bg-white p-4 text-left shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#c5dfd0]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Total medicine orders
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <ShoppingBag size={17} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#173c38]">
              {loading ? '—' : data.orders.length}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              {loading ? 'Loading information' : `${activeOrders} active orders`}
            </p>
          </button>

          <button
            onClick={() => onNavigate('Appointments')}
            className="rounded-2xl border border-[#e4ece5] bg-white p-4 text-left shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#c5dfd0]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Doctor appointments
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf0f8] text-[#557ca2]">
                <CalendarDays size={17} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#173c38]">
              {loading ? '—' : data.appointments.length}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              {loading ? 'Loading information' : `${activeAppointments} active appointments`}
            </p>
          </button>

          <button
            onClick={() => onNavigate('Blood Test Bookings')}
            className="rounded-2xl border border-[#e4ece5] bg-white p-4 text-left shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#c5dfd0]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Blood test bookings
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3eee5] text-[#a27b43]">
                <FlaskConical size={17} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#173c38]">
              {loading ? '—' : data.bloodTests.length}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              {loading ? 'Loading information' : `${activeBloodTests} active bookings`}
            </p>
          </button>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Overall activity
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2eefa] text-[#8066a6]">
                <TrendingUp size={17} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#173c38]">
              {loading ? '—' : allActivities.length}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              Total service records
            </p>
          </div>
        </section>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
            <p className="text-xs text-red-600">{error}</p>
            <button
              onClick={() => void loadDashboard()}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-700"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        <section>
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[#173c38]">
              Quick access
            </h2>
            <p className="mt-1 text-[10px] text-[#82938c]">
              Open and manage your healthcare services.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon

              return (
                <button
                  key={action.title}
                  onClick={() => onNavigate(action.page)}
                  className="group flex items-center gap-3 rounded-2xl border border-[#e4ece5] bg-white p-4 text-left shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:-translate-y-0.5 hover:border-[#c5dfd0] hover:shadow-md"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${action.color}`}>
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-[#36574c]">
                      {action.title}
                    </span>
                    <span className="mt-1 block text-[10px] text-[#91a198]">
                      {action.description}
                    </span>
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-[#a0aea6] transition group-hover:translate-x-1 group-hover:text-[#167c70]" />
                </button>
              )
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)]">
          <div className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#edf2ed] px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#173c38]">
                  Recent activity
                </h2>
                <p className="mt-1 text-[10px] text-[#82938c]">
                  Your latest orders and bookings.
                </p>
              </div>

              <button
                onClick={() => void loadDashboard()}
                disabled={loading}
                className="rounded-lg p-2 text-[#648077] transition hover:bg-[#eaf4ed] disabled:opacity-50"
                aria-label="Refresh dashboard"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="divide-y divide-[#edf2ed]">
              {loading ? (
                <div className="flex items-center justify-center gap-2 px-5 py-12 text-xs text-[#82938c]">
                  <RefreshCw size={15} className="animate-spin" />
                  Loading your activity...
                </div>
              ) : allActivities.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf4ed] text-[#167c70]">
                    <Activity size={21} />
                  </div>
                  <p className="mt-3 text-xs font-bold text-[#36574c]">
                    No activity yet
                  </p>
                  <p className="mt-1 text-[10px] text-[#91a198]">
                    Your orders and bookings will appear here.
                  </p>
                </div>
              ) : (
                allActivities.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigateForActivity(item.type)}
                    className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-[#f8fbf8]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf4ed] text-[#167c70]">
                      {getActivityIcon(item.type)}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[#36574c]">
                        {item.title}
                      </span>
                      <span className="mt-1 block truncate text-[10px] text-[#91a198]">
                        {item.description} · {formatDate(item.date)}
                      </span>
                    </span>

                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${getStatusClass(item.status)}`}>
                      {item.status}
                    </span>
                    <ArrowRight size={14} className="shrink-0 text-[#a0aea6]" />
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-4 border-t border-[#edf2ed] bg-[#fbfcfb] px-5 py-3">
              <button
                onClick={() => onNavigate('My Orders')}
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#167c70] hover:text-[#105e55]"
              >
                View orders <ArrowRight size={13} />
              </button>
              <button
                onClick={() => onNavigate('Appointments')}
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#167c70] hover:text-[#105e55]"
              >
                View appointments <ArrowRight size={13} />
              </button>
              <button
                onClick={() => onNavigate('Blood Test Bookings')}
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#167c70] hover:text-[#105e55]"
              >
                View blood tests <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[#dcebe1] bg-gradient-to-br from-[#eaf4ed] to-[#f7faf6] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#167c70] shadow-sm">
                <ShieldCheck size={19} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#173c38]">
                Your health comes first.
              </h3>
              <p className="mt-1.5 text-[10px] leading-5 text-[#71877b]">
                HealBridge Assistant helps you access healthcare services and manage your bookings in one convenient place.
              </p>
              <button
                onClick={() => onNavigate('New Chat')}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#167c70] px-4 py-2.5 text-[10px] font-semibold text-white transition hover:bg-[#105e55]"
              >
                Ask the assistant
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="rounded-2xl border border-[#e4ece5] bg-white p-5 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#167c70]" />
                <h3 className="text-xs font-bold text-[#36574c]">
                  Need assistance?
                </h3>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-[#82938c]">
                Have a question about an order, appointment or health service? Visit our support section.
              </p>
              <button
                onClick={() => onNavigate('Help & Support')}
                className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#167c70] hover:text-[#105e55]"
              >
                Help & Support
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 pb-2 text-[10px] text-[#91a198]">
          <UserRound size={13} />
          HealBridge Assistant · Your healthcare companion
        </div>

      </div>
    </div>
  )
}

export default Dashboard
