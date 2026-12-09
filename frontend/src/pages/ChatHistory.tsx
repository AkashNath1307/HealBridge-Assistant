
import { useEffect, useMemo, useState } from 'react'
import {
  History,
  MessageSquare,
  Clock,
  Search,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  MessagesSquare,
  CalendarDays,
  Bot,
  Plus,
  RefreshCw,
  AlertCircle,
  ChevronRight,
  MessageCircle,
  X
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

type ChatSession = {
  id: number
  title: string
  created_at: string
}

type ChatHistoryProps = {
  onNavigate: (page: string) => void
}

function formatDate(value: string) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function formatTime(value: string) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit'
  })
}

function getRelativeDate(value: string) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return formatDate(value)

  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return formatDate(value)
}

function ChatHistory({ onNavigate }: ChatHistoryProps) {
  const [chats, setChats] = useState<ChatSession[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openingChat, setOpeningChat] = useState<number | null>(null)

  const loadChats = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/chats`)

      if (!response.ok) {
        throw new Error('Unable to load your conversations.')
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('Unexpected conversation data received.')
      }

      const validChats = data.filter(
        (item): item is ChatSession =>
          typeof item.id === 'number' &&
          typeof item.title === 'string'
      )

      validChats.sort((a, b) => {
        return new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      })

      setChats(validChats)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading conversations.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadChats()
  }, [])

  const filteredChats = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return chats

    return chats.filter((chat) =>
      chat.title.toLowerCase().includes(query)
    )
  }, [chats, search])

  const latestChat = chats.length > 0 ? chats[0] : null

  const openConversation = async (id: number) => {
    setOpeningChat(id)
    setError('')

    try {
      const response = await fetch(`${API_URL}/chats/${id}`)

      if (!response.ok) {
        throw new Error('Unable to open this conversation.')
      }

      const data = await response.json()

      if (!Array.isArray(data.messages)) {
        throw new Error('Conversation messages could not be loaded.')
      }

      localStorage.setItem('healbridge_session_id', String(id))
      onNavigate('New Chat')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to open this conversation.'
      )
    } finally {
      setOpeningChat(null)
    }
  }

  const startNewConversation = () => {
    localStorage.removeItem('healbridge_session_id')
    onNavigate('New Chat')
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
                Conversation History
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Your conversations with HealBridge Assistant, all in one place. Revisit previous discussions whenever you need them.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] text-teal-50/80">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} />
                  Private conversations
                </span>
                <span className="h-1 w-1 rounded-full bg-white/50" />
                <span className="inline-flex items-center gap-1.5">
                  <MessagesSquare size={13} />
                  Your chat archive
                </span>
              </div>
            </div>

            <button
              onClick={startNewConversation}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c5f1df] px-4 py-3 text-[11px] font-bold text-[#07584e] transition hover:bg-white"
            >
              <Plus size={15} />
              New conversation
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Total conversations
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <MessageSquare size={17} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-[#173c38]">
              {loading ? '—' : chats.length}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              Saved conversations
            </p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Recent activity
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1eee5] text-[#a27b43]">
                <Clock size={17} />
              </div>
            </div>
            <p className="mt-3 text-base font-bold text-[#173c38]">
              {loading ? 'Loading...' : latestChat ? getRelativeDate(latestChat.created_at) : 'No activity'}
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              {latestChat ? `Latest: ${formatTime(latestChat.created_at)}` : 'Start a conversation to see activity'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#82938c]">
                Chat assistant
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9f1f8] text-[#5482a4]">
                <Bot size={17} />
              </div>
            </div>
            <p className="mt-3 text-base font-bold text-[#173c38]">
              HealBridge AI
            </p>
            <p className="mt-1 text-[10px] text-[#91a198]">
              Your healthcare assistance companion
            </p>
          </div>
        </section>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-red-600">
              <AlertCircle size={15} />
              {error}
            </div>
            <button
              onClick={() => void loadChats()}
              className="text-[11px] font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)] sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#173c38]">
                All conversations
              </h2>
              <p className="mt-1 text-[10px] text-[#82938c]">
                Browse and reopen your previous interactions.
              </p>
            </div>

            <div className="flex w-full items-center gap-2 rounded-xl border border-[#e4ece5] bg-[#fbfcfb] px-3 py-2.5 sm:w-64">
              <Search size={15} className="shrink-0 text-[#91a198]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations..."
                className="w-full bg-transparent text-[11px] text-[#36574c] outline-none placeholder:text-[#a0aea6]"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-[#91a198] hover:text-[#167c70]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-[#82938c]">
                <RefreshCw size={24} className="animate-spin text-[#167c70]" />
                <p className="text-xs">Loading your conversations...</p>
              </div>
            ) : chats.length === 0 ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e6dc] bg-gradient-to-b from-[#f8fbf8] to-[#f3f8f4] px-5 py-10 text-center">
                <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[25px] bg-[#e2f0e7] text-[#167c70] shadow-sm">
                  <History size={34} strokeWidth={1.5} />
                </div>

                <span className="mt-5 rounded-full bg-[#e7f2ed] px-3 py-1 text-[9px] font-bold tracking-[0.1em] text-[#167c70]">
                  YOUR CHAT SPACE
                </span>

                <h3 className="mt-3 text-base font-bold text-[#173c38]">
                  No conversations yet
                </h3>

                <p className="mt-2 max-w-sm text-xs leading-5 text-[#82938c]">
                  Your saved conversations will appear here after you start chatting with HealBridge Assistant.
                </p>

                <button
                  onClick={startNewConversation}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#167c70] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#105e55]"
                >
                  <Plus size={14} />
                  Start a conversation
                </button>
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8e6dc] bg-[#f8fbf8] px-5 py-8 text-center">
                <Search size={28} className="text-[#9aaba2]" />
                <h3 className="mt-3 text-sm font-bold text-[#36574c]">
                  No matching conversations
                </h3>
                <p className="mt-1 text-[11px] text-[#82938c]">
                  Try another search term.
                </p>
                <button
                  onClick={() => setSearch('')}
                  className="mt-3 text-[10px] font-semibold text-[#167c70] hover:underline"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => void openConversation(chat.id)}
                    disabled={openingChat !== null}
                    className="group flex w-full min-w-0 items-center gap-3 rounded-xl border border-[#e8eee8] bg-white p-3.5 text-left transition hover:border-[#c5dfd0] hover:bg-[#f8fbf8] hover:shadow-sm disabled:cursor-wait disabled:opacity-60 sm:p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70] transition group-hover:bg-[#d9eee3]">
                      <MessageCircle size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#36574c]">
                        {chat.title || 'Untitled conversation'}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#91a198]">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={11} />
                          {formatDate(chat.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatTime(chat.created_at)}
                        </span>
                        <span>Chat #{chat.id}</span>
                      </div>
                    </div>

                    {openingChat === chat.id ? (
                      <RefreshCw size={16} className="shrink-0 animate-spin text-[#167c70]" />
                    ) : (
                      <ChevronRight size={17} className="shrink-0 text-[#a0aea6] transition group-hover:translate-x-0.5 group-hover:text-[#167c70]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!loading && chats.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ed] pt-4">
              <p className="text-[10px] text-[#82938c]">
                Showing {filteredChats.length} of {chats.length} conversations
              </p>
              <button
                onClick={() => void loadChats()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-semibold text-[#167c70] transition hover:bg-[#eaf4ed] disabled:opacity-50"
              >
                <RefreshCw size={13} />
                Refresh history
              </button>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-[#e4ece5] bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
            <ShieldCheck size={19} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#36574c]">
              Your conversations deserve privacy.
            </p>
            <p className="mt-1 text-[10px] leading-5 text-[#82938c]">
              Healthcare conversations may contain personal information. Keep your account credentials secure and avoid sharing sensitive information unnecessarily.
            </p>
          </div>
          <ArrowRight size={15} className="hidden shrink-0 text-[#a0aea6] sm:ml-auto sm:block" />
        </section>

      </div>
    </div>
  )
}

export default ChatHistory
