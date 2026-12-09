
import { useEffect, useState, type FormEvent } from 'react'
import {
  UserRound,
  Bell,
  ShieldCheck,
  Globe,
  Moon,
  Mail,
  Smartphone,
  CheckCircle2,
  Sparkles,
  Save,
  LockKeyhole,
  CalendarDays,
  Languages,
  BellRing,
  ChevronRight
} from 'lucide-react'

type Profile = {
  fullName: string
  email: string
  phone: string
}

type NotificationPreferences = {
  email: boolean
  whatsapp: boolean
  reminders: boolean
}

type Language = 'English' | 'Hindi' | 'Nepali'

const PROFILE_KEY = 'healbridge_customer_profile'
const NOTIFICATION_KEY = 'healbridge_notification_preferences'
const LANGUAGE_KEY = 'healbridge_language'

const defaultNotifications: NotificationPreferences = {
  email: true,
  whatsapp: true,
  reminders: true
}

function getSavedNotifications(): NotificationPreferences {
  try {
    const saved = localStorage.getItem(NOTIFICATION_KEY)

    if (saved) {
      return {
        ...defaultNotifications,
        ...JSON.parse(saved)
      }
    }
  } catch {
    localStorage.removeItem(NOTIFICATION_KEY)
  }

  return defaultNotifications
}

function getSavedLanguage(): Language {
  const saved = localStorage.getItem(LANGUAGE_KEY)

  if (saved === 'Hindi' || saved === 'Nepali' || saved === 'English') {
    return saved
  }

  return 'English'
}

function Settings() {
  const [profile, setProfile] = useState<Profile>({
    fullName: '',
    email: '',
    phone: ''
  })

  const [notifications, setNotifications] = useState<NotificationPreferences>(
    getSavedNotifications
  )

  const [language, setLanguage] = useState<Language>(getSavedLanguage)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const savedProfile = localStorage.getItem(PROFILE_KEY)

    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile))
      } catch {
        localStorage.removeItem(PROFILE_KEY)
      }
    }
  }, [])

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
      setMessage('Profile saved successfully.')
    } catch {
      setMessage('Unable to save your profile. Please try again.')
    }
  }

  const updateNotification = (
    key: keyof NotificationPreferences,
    checked: boolean
  ) => {
    const updated = {
      ...notifications,
      [key]: checked
    }

    setNotifications(updated)

    try {
      localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(updated))
    } catch {
      setMessage('Unable to save notification preferences.')
    }
  }

  const updateLanguage = (value: Language) => {
    setLanguage(value)

    try {
      localStorage.setItem(LANGUAGE_KEY, value)
      window.dispatchEvent(new Event('healbridge-language-change'))
    } catch {
      setMessage('Unable to save language preference.')
    }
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
                Account Settings
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Personalise your HealBridge experience. Manage your profile, communication preferences and account settings.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] text-teal-50/80">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} />
                  Account preferences
                </span>
                <span className="h-1 w-1 rounded-full bg-white/50" />
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole size={13} />
                  Privacy matters
                </span>
              </div>
            </div>

            <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-4 sm:block">
              <UserRound size={34} strokeWidth={1.4} />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">

          <div className="space-y-5">

            <section className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#edf2ed] px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                  <UserRound size={19} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#173c38]">
                    Profile Information
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#82938c]">
                    Manage your personal contact details.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="p-5">
                <div className="grid gap-4 sm:grid-cols-2">

                  <div className="sm:col-span-2">
                    <label htmlFor="profile-name" className="mb-2 block text-[11px] font-semibold text-[#526c61]">
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={profile.fullName}
                      onChange={(event) => {
                        setProfile({ ...profile, fullName: event.target.value })
                        setMessage('')
                      }}
                      placeholder="Enter your full name"
                      maxLength={150}
                      required
                      className="w-full rounded-xl border border-[#e3ebe4] bg-[#fbfcfb] px-4 py-3 text-xs text-[#36574c] outline-none transition focus:border-[#167c70] focus:bg-white focus:ring-2 focus:ring-[#167c70]/10"
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-email" className="mb-2 block text-[11px] font-semibold text-[#526c61]">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a198]" />
                      <input
                        id="profile-email"
                        type="email"
                        value={profile.email}
                        onChange={(event) => {
                          setProfile({ ...profile, email: event.target.value })
                          setMessage('')
                        }}
                        placeholder="Enter your email"
                        maxLength={254}
                        required
                        className="w-full rounded-xl border border-[#e3ebe4] bg-[#fbfcfb] py-3 pl-10 pr-3 text-xs text-[#36574c] outline-none transition focus:border-[#167c70] focus:bg-white focus:ring-2 focus:ring-[#167c70]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="profile-phone" className="mb-2 block text-[11px] font-semibold text-[#526c61]">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Smartphone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a198]" />
                      <input
                        id="profile-phone"
                        type="tel"
                        value={profile.phone}
                        onChange={(event) => {
                          setProfile({ ...profile, phone: event.target.value })
                          setMessage('')
                        }}
                        placeholder="Enter your phone number"
                        minLength={10}
                        maxLength={15}
                        pattern="[0-9]{10,15}"
                        required
                        className="w-full rounded-xl border border-[#e3ebe4] bg-[#fbfcfb] py-3 pl-10 pr-3 text-xs text-[#36574c] outline-none transition focus:border-[#167c70] focus:bg-white focus:ring-2 focus:ring-[#167c70]/10"
                      />
                    </div>
                  </div>
                </div>

                {message && (
                  <div
                    role="status"
                    className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] ${
                      message.includes('successfully')
                        ? 'bg-[#eaf5ee] text-[#267451]'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    {message}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ed] pt-4">
                  <p className="text-[10px] text-[#91a198]">
                    Your profile details are saved on this browser.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#167c70] px-5 py-2.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#105e55] active:scale-[0.98]"
                  >
                    <Save size={14} />
                    Save Profile
                  </button>
                </div>
              </form>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#edf2ed] px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                  <BellRing size={19} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#173c38]">
                    Notification Preferences
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#82938c]">
                    Choose how you receive updates from HealBridge.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#edf2ed] px-5">

                <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f5f1] text-[#638477]">
                      <Mail size={16} />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-[#36574c]">
                        Email notifications
                      </span>
                      <span className="mt-1 block text-[10px] text-[#91a198]">
                        Receive updates and confirmations by email.
                      </span>
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(event) => updateNotification('email', event.target.checked)}
                    className="h-4 w-4 shrink-0 cursor-pointer accent-[#167c70]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f5f1] text-[#638477]">
                      <Smartphone size={16} />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-[#36574c]">
                        WhatsApp notifications
                      </span>
                      <span className="mt-1 block text-[10px] text-[#91a198]">
                        Receive important updates through WhatsApp.
                      </span>
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={notifications.whatsapp}
                    onChange={(event) => updateNotification('whatsapp', event.target.checked)}
                    className="h-4 w-4 shrink-0 cursor-pointer accent-[#167c70]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f5f1] text-[#638477]">
                      <CalendarDays size={16} />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-[#36574c]">
                        Appointment and medicine reminders
                      </span>
                      <span className="mt-1 block text-[10px] text-[#91a198]">
                        Get reminders for your scheduled services.
                      </span>
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={notifications.reminders}
                    onChange={(event) => updateNotification('reminders', event.target.checked)}
                    className="h-4 w-4 shrink-0 cursor-pointer accent-[#167c70]"
                  />
                </label>

              </div>

              <div className="mx-5 mb-4 rounded-xl bg-[#f5f8f5] px-3 py-2.5 text-[10px] leading-5 text-[#82938c]">
                <ShieldCheck size={13} className="mr-1 inline text-[#167c70]" />
                Your notification preferences are saved automatically on this browser.
              </div>
            </section>
          </div>

          <div className="space-y-5">

            <section className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#edf2ed] px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                  <Languages size={19} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#173c38]">
                    Language Preferences
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#82938c]">
                    Select your preferred language.
                  </p>
                </div>
              </div>

              <div className="p-5">
                <label htmlFor="language-select" className="mb-2 block text-[11px] font-semibold text-[#526c61]">
                  Display Language
                </label>

                <select
                  id="language-select"
                  value={language}
                  onChange={(event) => updateLanguage(event.target.value as Language)}
                  className="w-full rounded-xl border border-[#e3ebe4] bg-[#fbfcfb] px-4 py-3 text-xs text-[#36574c] outline-none transition focus:border-[#167c70] focus:ring-2 focus:ring-[#167c70]/10"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Nepali">Nepali</option>
                </select>

                <div className="mt-4 rounded-xl bg-[#f5f8f5] p-3">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[#526c61]">
                    <Globe size={14} className="text-[#167c70]" />
                    Selected language
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-[#173c38]">
                    {language}
                  </p>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#edf2ed] px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#173c38]">
                    Privacy & Security
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#82938c]">
                    Your information matters.
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-center gap-3 rounded-xl bg-[#f5f8f5] p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#167c70]">
                    <LockKeyhole size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#36574c]">
                      Personal information
                    </p>
                    <p className="mt-1 text-[10px] text-[#91a198]">
                      Keep your account details secure.
                    </p>
                  </div>
                  <ShieldCheck size={16} className="text-[#167c70]" />
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#f5f8f5] p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#167c70]">
                    <Moon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#36574c]">
                      Dark mode
                    </p>
                    <p className="mt-1 text-[10px] text-[#91a198]">
                      Alternative appearance setting.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#edf1ed] px-2.5 py-1 text-[9px] font-semibold text-[#82938c]">
                    Coming soon
                  </span>
                </div>
              </div>
            </section>

            <div className="rounded-2xl border border-[#dcebe1] bg-gradient-to-br from-[#eaf4ed] to-[#f7faf6] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#167c70] shadow-sm">
                <Sparkles size={19} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#173c38]">
                Your care, your preferences.
              </h3>
              <p className="mt-1.5 text-[10px] leading-5 text-[#71877b]">
                Keep your contact details and communication preferences up to date for a smoother HealBridge experience.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-[10px] font-semibold text-[#167c70]">
                HealBridge Assistant
                <ChevronRight size={13} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 pb-2 text-[10px] text-[#91a198]">
          <ShieldCheck size={13} />
          HealBridge Assistant · Account preferences
        </div>

      </div>
    </div>
  )
}

export default Settings
