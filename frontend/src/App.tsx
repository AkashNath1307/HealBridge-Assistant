
import { useEffect, useState } from 'react'
import {
  Plus,
  History,
  ShoppingBag,
  CalendarDays,
  Activity,
  Settings as SettingsIcon,
  HelpCircle,
  Menu,
  Bell,
  UserRound,
  ChevronDown,
  X,
  FlaskConical,
  Package,
  Clock,
  CheckCheck,
  RefreshCw,
  XCircle,
  Sparkles,
  LayoutDashboard,
} from 'lucide-react'

import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import Appointments from './pages/Appointments'
import BloodTestBookings from './pages/BloodTestBookings'
import HealthRecords from './pages/HealthRecords'
import ChatHistory from './pages/ChatHistory'
import Settings from './pages/Settings'
import HelpSupport from './pages/HelpSupport'
import Chat from './pages/Chat'

const API_URL = 'http://127.0.0.1:8000'
const READ_NOTIFICATIONS_KEY = 'healbridge_read_notifications'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'New Chat', icon: Plus },
  { name: 'Chat History', icon: History },
  { name: 'My Orders', icon: ShoppingBag },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Blood Test Bookings', icon: FlaskConical },
  { name: 'Health Records', icon: Activity },
]

const translations = {
  English: {
    navigation: {
      Dashboard: 'Dashboard',
      'New Chat': 'New Conversation',
      'Chat History': 'Chat History',
      'My Orders': 'My Orders',
      Appointments: 'Appointments',
      'Blood Test Bookings': 'Blood Test Bookings',
      'Health Records': 'Health Records',
      'Help & Support': 'Help & Support',
      Settings: 'Settings',
    },
    workspace: 'Workspace',
    headerTitle: 'HealBridge Assistant',
    headerSubtitle: 'Your healthcare companion',
    welcome: 'Welcome to HealBridge',
    guest: 'Guest User',
  },
  Hindi: {
    navigation: {
      Dashboard: 'डैशबोर्ड',
      'New Chat': 'नई बातचीत',
      'Chat History': 'चैट इतिहास',
      'My Orders': 'मेरे ऑर्डर',
      Appointments: 'अपॉइंटमेंट',
      'Blood Test Bookings': 'ब्लड टेस्ट बुकिंग',
      'Health Records': 'स्वास्थ्य रिकॉर्ड',
      'Help & Support': 'सहायता और समर्थन',
      Settings: 'सेटिंग्स',
    },
    workspace: 'कार्यस्थान',
    headerTitle: 'हीलब्रिज असिस्टेंट',
    headerSubtitle: 'आपका स्वास्थ्य सहायक',
    welcome: 'हीलब्रिज में आपका स्वागत है',
    guest: 'अतिथि उपयोगकर्ता',
  },
  Nepali: {
    navigation: {
      Dashboard: 'ड्यासबोर्ड',
      'New Chat': 'नयाँ कुराकानी',
      'Chat History': 'कुराकानी इतिहास',
      'My Orders': 'मेरा अर्डरहरू',
      Appointments: 'अपोइन्टमेन्टहरू',
      'Blood Test Bookings': 'रगत परीक्षण बुकिङ',
      'Health Records': 'स्वास्थ्य अभिलेख',
      'Help & Support': 'सहयोग र समर्थन',
      Settings: 'सेटिङहरू',
    },
    workspace: 'कार्यस्थान',
    headerTitle: 'हिलब्रिज असिस्टेन्ट',
    headerSubtitle: 'तपाईंको स्वास्थ्य सहयोगी',
    welcome: 'हिलब्रिजमा स्वागत छ',
    guest: 'अतिथि प्रयोगकर्ता',
  },
}

type Language = keyof typeof translations

type NotificationItem = {
  id: string
  title: string
  message: string
  date: string
  type: 'order' | 'appointment' | 'blood-test'
}

type ApiRecord = Record<string, unknown>

function getSavedLanguage(): Language {
  const saved = localStorage.getItem('healbridge_language')

  if (saved === 'Hindi' || saved === 'Nepali' || saved === 'English') {
    return saved
  }

  return 'English'
}

function getReadNotificationIds(): string[] {
  try {
    const saved = localStorage.getItem(READ_NOTIFICATIONS_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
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

    for (const key of ['items', 'orders', 'appointments', 'bookings', 'data', 'results']) {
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

    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return String(value)
    }
  }

  return ''
}

function getDisplayDate(record: ApiRecord): string {
  const value = getField(record, [
    'created_at',
    'booking_date',
    'appointment_date',
    'date',
  ])

  if (!value) return 'Date unavailable'

  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) return value

  return parsed.toLocaleString()
}

function getSessionId(): number | null {
  const saved = localStorage.getItem('healbridge_session_id')
  if (!saved) return null

  const parsed = Number(saved)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [language, setLanguage] = useState<Language>(getSavedLanguage)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(
    getReadNotificationIds
  )
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationError, setNotificationError] = useState('')

  const t = translations[language]

  const unreadCount = notifications.filter(
    (item) => !readNotificationIds.includes(item.id)
  ).length

  useEffect(() => {
    const updateLanguage = () => {
      setLanguage(getSavedLanguage())
    }

    window.addEventListener('storage', updateLanguage)
    window.addEventListener('healbridge-language-change', updateLanguage)

    return () => {
      window.removeEventListener('storage', updateLanguage)
      window.removeEventListener('healbridge-language-change', updateLanguage)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      READ_NOTIFICATIONS_KEY,
      JSON.stringify(readNotificationIds)
    )
  }, [readNotificationIds])

  const loadNotifications = async () => {
    const sessionId = getSessionId()

    if (!sessionId) {
      setNotifications([])
      setNotificationError('Start a chat before checking your notifications.')
      return
    }

    setNotificationLoading(true)
    setNotificationError('')

    try {
      const [ordersResponse, appointmentsResponse, bloodTestsResponse] =
        await Promise.all([
          fetch(`${API_URL}/orders?session_id=${sessionId}`),
          fetch(`${API_URL}/appointments`),
          fetch(`${API_URL}/blood-tests/bookings/all`),
        ])

      if (!ordersResponse.ok) {
        throw new Error('Could not load order notifications.')
      }

      const ordersData = await ordersResponse.json()
      const orders = getRecords(ordersData)

      let appointments: ApiRecord[] = []
      let bloodTests: ApiRecord[] = []

      if (appointmentsResponse.ok) {
        const data = await appointmentsResponse.json()
        appointments = getRecords(data).filter((item) => {
          return Number(item.session_id) === sessionId
        })
      }

      if (bloodTestsResponse.ok) {
        const data = await bloodTestsResponse.json()
        bloodTests = getRecords(data).filter((item) => {
          return Number(item.session_id) === sessionId
        })
      }

      const orderNotifications: NotificationItem[] = orders.map((item) => {
        const id = getField(item, ['id', 'order_id'])
        const status = getField(item, ['status']) || 'Pending'

        return {
          id: `order-${id}`,
          title: `Order #${id}`,
          message: `Your order status is ${status}.`,
          date: getDisplayDate(item),
          type: 'order',
        }
      })

      const appointmentNotifications: NotificationItem[] =
        appointments.map((item) => {
          const id = getField(item, ['id', 'appointment_id'])
          const status = getField(item, ['status']) || 'Pending'
          const doctor = getField(item, ['doctor_name']) || 'your doctor'

          return {
            id: `appointment-${id}`,
            title: `Appointment #${id}`,
            message: `Appointment with ${doctor}: ${status}.`,
            date: getDisplayDate(item),
            type: 'appointment',
          }
        })

      const bloodTestNotifications: NotificationItem[] = bloodTests.map((item) => {
        const id = getField(item, ['id', 'booking_id'])
        const status = getField(item, ['status']) || 'Pending'

        return {
          id: `blood-test-${id}`,
          title: `Blood Test Booking #${id}`,
          message: `Your blood test booking status is ${status}.`,
          date: getDisplayDate(item),
          type: 'blood-test',
        }
      })

      const combined = [
        ...orderNotifications,
        ...appointmentNotifications,
        ...bloodTestNotifications,
      ]

      combined.sort((a, b) => {
        const dateA = new Date(a.date).getTime()
        const dateB = new Date(b.date).getTime()

        if (Number.isNaN(dateA)) return 1
        if (Number.isNaN(dateB)) return -1

        return dateB - dateA
      })

      setNotifications(combined)
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : 'Unable to load notifications.'
      )
    } finally {
      setNotificationLoading(false)
    }
  }

  const toggleNotifications = () => {
    const nextState = !notificationOpen
    setNotificationOpen(nextState)

    if (nextState) {
      void loadNotifications()
    }
  }

  const markAllAsRead = () => {
    setReadNotificationIds((current) => {
      const updated = new Set(current)
      notifications.forEach((item) => updated.add(item.id))
      return Array.from(updated)
    })
  }

  const markAsRead = (id: string) => {
    setReadNotificationIds((current) =>
      current.includes(id) ? current : [...current, id]
    )
  }

  const navigateTo = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
    setNotificationOpen(false)
  }

  const getNotificationIcon = (type: NotificationItem['type']) => {
    if (type === 'order') return <Package size={17} />
    if (type === 'appointment') return <CalendarDays size={17} />
    return <FlaskConical size={17} />
  }

  const openNotification = (item: NotificationItem) => {
    markAsRead(item.id)

    if (item.type === 'order') navigateTo('My Orders')
    if (item.type === 'appointment') navigateTo('Appointments')
    if (item.type === 'blood-test') navigateTo('Blood Test Bookings')
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f3f8f4] text-[#173c38]">
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-[#062e2a]/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[260px] flex-shrink-0 flex-col overflow-hidden border-r border-white/10 bg-gradient-to-b from-[#075d55] via-[#064c47] to-[#063a38] text-white shadow-2xl transition-transform duration-300 md:static md:z-auto md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 top-28 h-64 w-64 rounded-full bg-teal-300/10 blur-3xl" />
          <div className="absolute -left-20 bottom-32 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />
          <svg
            className="absolute bottom-0 left-0 h-[220px] w-full opacity-25"
            viewBox="0 0 400 240"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 164L48 112L76 143L132 60L184 132L218 91L270 150L318 80L400 164V240H0V164Z"
              fill="#a5d6c1"
            />
            <path
              d="M0 190L68 135L112 176L172 112L234 174L296 119L354 169L400 143V240H0V190Z"
              fill="#d2eadb"
              fillOpacity=".45"
            />
            <path
              d="M0 211L70 174L120 198L184 158L248 207L320 163L400 201V240H0V211Z"
              fill="#062f2c"
            />
          </svg>
        </div>

        <div className="relative z-10 flex h-24 flex-shrink-0 items-center justify-between border-b border-white/10 px-5">
          <img
            src="/healbridge-logo.png"
            alt="HealBridge"
            className="h-[84px] w-[240px] object-contain"
          />

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative z-10 flex-shrink-0 px-4 pb-4 pt-5">
          <button
            onClick={() => navigateTo('New Chat')}
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-white/60 bg-gradient-to-r from-[#c5f1df] to-[#9de2cc] px-3 py-3 text-[13px] font-bold text-[#07584e] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:from-white hover:to-[#b8eed9]"
          >
            <Plus size={17} />
            {t.navigation['New Chat']}
          </button>
        </div>

        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-100/55">
            {t.workspace}
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activePage === item.name

              return (
                <button
                  key={item.name}
                  onClick={() => navigateTo(item.name)}
                  className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium transition-all ${
                    active
                      ? 'border-white/15 bg-white/15 text-white shadow-inner'
                      : 'border-transparent text-teal-50/75 hover:border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition ${
                      active
                        ? 'bg-[#c0efdc] text-[#07584e]'
                        : 'bg-white/10 text-teal-50 group-hover:bg-white/15'
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <span className="flex-1">
                    {t.navigation[item.name as keyof typeof t.navigation]}
                  </span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#a8efd1]" />}
                </button>
              )
            })}
          </nav>

          <div className="mx-3 my-5 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-100/55">
            Support
          </p>

          <button
            onClick={() => navigateTo('Help & Support')}
            className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium transition ${
              activePage === 'Help & Support'
                ? 'border-white/15 bg-white/15 text-white'
                : 'border-transparent text-teal-50/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-teal-50 group-hover:bg-white/15">
              <HelpCircle size={16} />
            </span>
            {t.navigation['Help & Support']}
          </button>

          <button
            onClick={() => navigateTo('Settings')}
            className={`group mt-1 flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium transition ${
              activePage === 'Settings'
                ? 'border-white/15 bg-white/15 text-white'
                : 'border-transparent text-teal-50/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-teal-50 group-hover:bg-white/15">
              <SettingsIcon size={16} />
            </span>
            {t.navigation.Settings}
          </button>
        </div>

        <div className="relative z-10 flex-shrink-0 border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-sm">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#b9ebd9] text-[#07584e]">
              <UserRound size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{t.guest}</p>
              <p className="mt-0.5 truncate text-[10px] text-teal-100/65">{t.welcome}</p>
            </div>

            <ChevronDown size={14} className="text-teal-100/70" />
          </div>
          <p className="mt-2 text-center text-[9px] tracking-wide text-teal-100/40">
            CARE THAT CONNECTS
          </p>
        </div>
      </aside>

      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-30 flex h-[76px] flex-shrink-0 items-center justify-between border-b border-[#e4eee7] bg-white/90 px-4 shadow-[0_3px_20px_rgba(22,76,59,0.025)] backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex-shrink-0 rounded-lg p-2 text-[#42665d] transition hover:bg-[#eaf4ed] md:hidden"
              aria-label="Toggle sidebar"
            >
              <Menu size={19} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-bold tracking-tight text-[#173c38] sm:text-[17px]">
                  {t.headerTitle}
                </h1>
                <span className="hidden items-center gap-1 rounded-full bg-[#e6f4ec] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#167c70] sm:inline-flex">
                  <Sparkles size={9} />
                  AI Powered
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#82958c]">
                {t.headerSubtitle}
              </p>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={toggleNotifications}
              className={`group relative rounded-xl border p-2.5 transition-all ${
                notificationOpen
                  ? 'border-[#b8ded0] bg-[#e8f5ee] text-[#167c70]'
                  : 'border-[#e7eee9] bg-[#f8faf8] text-[#47645b] hover:border-[#c5e1d2] hover:bg-[#eaf5ee]'
              }`}
              aria-label="Notifications"
              aria-expanded={notificationOpen}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-[#d66b5d] px-1 text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <>
                <button
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setNotificationOpen(false)}
                  aria-label="Close notifications"
                />

                <div className="absolute right-0 top-12 z-50 w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#e1ebe4] bg-white shadow-2xl shadow-[#173c38]/15">
                  <div className="flex items-center justify-between border-b border-[#edf2ee] bg-gradient-to-r from-[#f0f8f2] to-white px-4 py-3">
                    <div>
                      <h2 className="text-sm font-bold text-[#173c38]">Notifications</h2>
                      <p className="mt-0.5 text-[11px] text-[#81948a]">
                        {unreadCount} unread
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => void loadNotifications()}
                        disabled={notificationLoading}
                        className="rounded-lg p-2 text-[#648077] hover:bg-[#e7f2eb] disabled:opacity-50"
                        aria-label="Refresh notifications"
                        title="Refresh"
                      >
                        <RefreshCw size={15} className={notificationLoading ? 'animate-spin' : ''} />
                      </button>

                      <button
                        onClick={() => setNotificationOpen(false)}
                        className="rounded-lg p-2 text-[#648077] hover:bg-[#e7f2eb]"
                        aria-label="Close notifications"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  {notifications.length > 0 && (
                    <div className="flex justify-end border-b border-[#edf2ee] px-4 py-2">
                      <button
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-[#167c70] hover:text-[#105e55] disabled:cursor-default disabled:text-[#aab8b0]"
                      >
                        <CheckCheck size={14} />
                        Mark all as read
                      </button>
                    </div>
                  )}

                  <div className="max-h-[400px] overflow-y-auto">
                    {notificationLoading && notifications.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 px-4 py-9 text-xs text-[#82958c]">
                        <RefreshCw size={15} className="animate-spin" />
                        Loading notifications...
                      </div>
                    ) : notificationError ? (
                      <div className="px-5 py-7 text-center">
                        <XCircle className="mx-auto mb-2 text-[#9aaca3]" size={23} />
                        <p className="text-xs text-[#587067]">{notificationError}</p>
                        <button
                          onClick={() => void loadNotifications()}
                          className="mt-3 text-xs font-semibold text-[#167c70] hover:underline"
                        >
                          Try again
                        </button>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="px-5 py-9 text-center">
                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf5ee] text-[#167c70]">
                          <Bell size={20} />
                        </div>
                        <p className="text-xs font-bold text-[#31564d]">No notifications yet</p>
                        <p className="mt-1 text-[11px] text-[#82958c]">
                          Your order and booking updates will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((item) => {
                        const isRead = readNotificationIds.includes(item.id)

                        return (
                          <button
                            key={item.id}
                            onClick={() => openNotification(item)}
                            className={`flex w-full gap-3 border-b border-[#edf2ee] px-4 py-3 text-left transition hover:bg-[#f5faf6] ${
                              isRead ? 'bg-white' : 'bg-[#f0f8f3]'
                            }`}
                          >
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#e2f2e9] text-[#167c70]">
                              {getNotificationIcon(item.type)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-[#294d43]">{item.title}</p>
                                {!isRead && <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#167c70]" />}
                              </div>
                              <p className="mt-1 text-[11px] leading-5 text-[#70867b]">{item.message}</p>
                              <p className="mt-1.5 flex items-center gap-1 text-[10px] text-[#9aaba2]">
                                <Clock size={11} />
                                {item.date}
                              </p>
                            </div>
                          </button>
                        )
                      })
                    )}
                  </div>

                  <div className="border-t border-[#edf2ee] bg-[#f7faf7] px-4 py-2.5 text-center">
                    <p className="text-[10px] font-medium text-[#8a9b91]">
                      HealBridge Assistant notification centre
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <section
          className={`flex min-h-0 min-w-0 flex-1 flex-col bg-[#f3f8f4] ${
            activePage === 'New Chat'
              ? 'overflow-hidden'
              : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {activePage === 'Dashboard' ? (
            <Dashboard onNavigate={navigateTo} />
          ) : activePage === 'New Chat' ? (
            <Chat />
          ) : activePage === 'My Orders' ? (
            <Orders />
          ) : activePage === 'Appointments' ? (
            <Appointments />
          ) : activePage === 'Blood Test Bookings' ? (
            <BloodTestBookings />
          ) : activePage === 'Health Records' ? (
            <HealthRecords />
          ) : activePage === 'Chat History' ? (
            <ChatHistory onNavigate={navigateTo} />
          ) : activePage === 'Settings' ? (
            <Settings />
          ) : activePage === 'Help & Support' ? (
            <HelpSupport />
          ) : null}
        </section>
      </main>
    </div>
  )
}

export default App
