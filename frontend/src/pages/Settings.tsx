
import {
  Settings as SettingsIcon,
  UserRound,
  Bell,
  ShieldCheck,
  Globe,
  Moon,
  Mail,
  Smartphone,
} from 'lucide-react'

function Settings() {
  return (
    <div className="mx-auto w-full max-w-5xl p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
        <p className="mt-2 text-sm text-slate-500">
          Manage your account and HealBridge preferences.
        </p>
      </div>

      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <UserRound className="text-teal-600" size={22} />
            <div>
              <h3 className="font-semibold">Profile Information</h3>
              <p className="text-sm text-slate-500">
                Manage your personal details.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter your phone number"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <button className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700">
            Save Profile
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Bell className="text-teal-600" size={22} />
            <div>
              <h3 className="font-semibold">Notifications</h3>
              <p className="text-sm text-slate-500">
                Manage how you receive updates.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3 text-sm text-slate-700">
                <Mail size={18} className="text-slate-400" />
                Email notifications
              </span>
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-teal-600" />
            </label>

            <label className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3 text-sm text-slate-700">
                <Smartphone size={18} className="text-slate-400" />
                WhatsApp notifications
              </span>
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-teal-600" />
            </label>

            <label className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3 text-sm text-slate-700">
                <Bell size={18} className="text-slate-400" />
                Appointment and medicine reminders
              </span>
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-teal-600" />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Globe className="text-teal-600" size={22} />
            <div>
              <h3 className="font-semibold">Language Preferences</h3>
              <p className="text-sm text-slate-500">
                Choose your preferred language.
              </p>
            </div>
          </div>

          <select
            defaultValue="English"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 sm:max-w-xs"
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Nepali</option>
          </select>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-teal-600" size={22} />
            <div>
              <h3 className="font-semibold">Privacy & Security</h3>
              <p className="text-sm text-slate-500">
                Your personal information and health data deserve protection.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3 text-sm text-slate-600">
            <Moon size={18} className="text-slate-400" />
            Dark mode
            <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
              Coming soon
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Settings
