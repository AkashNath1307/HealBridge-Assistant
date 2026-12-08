
import { useState } from 'react'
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
} from 'lucide-react'

import Orders from './pages/Orders'
import Appointments from './pages/Appointments'
import BloodTestBookings from './pages/BloodTestBookings'
import HealthRecords from './pages/HealthRecords'
import ChatHistory from './pages/ChatHistory'
import Settings from './pages/Settings'
import HelpSupport from './pages/HelpSupport'
import Chat from './pages/Chat'

const navigation = [
  { name: 'New Chat', icon: Plus },
  { name: 'Chat History', icon: History },
  { name: 'My Orders', icon: ShoppingBag },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Blood Test Bookings', icon: FlaskConical },
  { name: 'Health Records', icon: Activity },
]

function App() {
  const [activePage, setActivePage] = useState('New Chat')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigateTo = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-800">
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white transition-transform duration-300 md:static md:z-auto md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-24 flex-shrink-0 items-center justify-center border-b border-slate-100 px-5">
          <img
            src="/healbridge-logo.png"
            alt="HealBridge"
            className="h-16 w-full object-contain"
          />
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-shrink-0 p-4">
          <button
            onClick={() => navigateTo('New Chat')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 font-medium text-white shadow-sm transition hover:bg-teal-700"
          >
            <Plus size={19} />
            New Conversation
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activePage === item.name

              return (
                <button
                  key={item.name}
                  onClick={() => navigateTo(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    active
                      ? 'bg-teal-50 font-semibold text-teal-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="flex-shrink-0 space-y-1 border-t border-slate-100 p-3">
          <button
            onClick={() => navigateTo('Help & Support')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
              activePage === 'Help & Support'
                ? 'bg-teal-50 font-semibold text-teal-700'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <HelpCircle size={19} />
            Help & Support
          </button>

          <button
            onClick={() => navigateTo('Settings')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
              activePage === 'Settings'
                ? 'bg-teal-50 font-semibold text-teal-700'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SettingsIcon size={19} />
            Settings
          </button>

          <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-teal-700">
              <UserRound size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Guest User</p>
              <p className="text-xs text-slate-500">Welcome to HealBridge</p>
            </div>

            <ChevronDown size={16} className="text-slate-400" />
          </div>
        </div>
      </aside>

      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-20 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex-shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold sm:text-lg">
                HealBridge Assistant
              </h1>
              <p className="truncate text-xs text-slate-500">
                Your healthcare companion
              </p>
            </div>
          </div>

          <button
            className="relative flex-shrink-0 rounded-full p-2.5 text-slate-600 hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell size={21} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>
        </header>

        <section
          className={`flex min-h-0 min-w-0 flex-1 ${
            activePage === 'New Chat'
              ? 'overflow-hidden'
              : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {activePage === 'New Chat' ? (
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
            <ChatHistory />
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
