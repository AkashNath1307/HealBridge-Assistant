
import {
  History,
  MessageSquare,
  Search,
  Clock,
} from 'lucide-react'

function ChatHistory() {
  return (
    <div className="mx-auto w-full max-w-5xl p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Chat History
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Access your previous conversations with HealBridge Assistant.
        </p>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <Search size={20} className="text-slate-400" />
        <input
          type="text"
          placeholder="Search conversations..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <History size={30} />
        </div>

        <h3 className="text-lg font-semibold text-slate-800">
          No conversations yet
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Your previous conversations will appear here.
          Start a new conversation with HealBridge Assistant to build your history.
        </p>

        <div className="mx-auto mt-8 flex max-w-sm items-center gap-3 rounded-xl bg-slate-50 p-4 text-left">
          <MessageSquare size={22} className="text-teal-600" />
          <div>
            <p className="text-sm font-semibold text-slate-700">
              Your conversations
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Easily revisit earlier discussions.
            </p>
          </div>
          <Clock size={18} className="ml-auto text-slate-400" />
        </div>
      </div>
    </div>
  )
}

export default ChatHistory
