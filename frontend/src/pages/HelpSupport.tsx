
import {
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  ChevronDown,
  Headphones,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
  LifeBuoy,
} from 'lucide-react'

const faqs = [
  {
    question: 'How can I order medicines?',
    answer:
      'Start a new conversation with HealBridge Assistant and tell it which medicine you need. The assistant will guide you through the ordering process.',
  },
  {
    question: 'How can I book a doctor appointment?',
    answer:
      'Use the assistant to select a medical specialty, doctor, preferred date and available appointment slot.',
  },
  {
    question: 'Can I track my medicine order?',
    answer:
      'Visit My Orders to view your medicine orders and their delivery status.',
  },
  {
    question: 'How can I view my health records?',
    answer:
      'Open Health Records from the sidebar to view your health readings and trends.',
  },
  {
    question: 'Can I upload a prescription?',
    answer:
      'Yes. You will be able to upload a prescription image through the chat assistant for information extraction and confirmation.',
  },
]

function HelpSupport() {
  return (
    <div className="h-full overflow-y-auto bg-[#f5f8f5]">
      <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-7 lg:px-9">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#167c70]">
              <LifeBuoy size={13} />
              Customer Care
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#173c38]">
              Help & Support
            </h1>
            <p className="mt-1 text-[12px] text-[#82938c]">
              Find answers and get assistance with HealBridge.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#dcebe1] bg-white px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-[#70ad88]" />
            <span className="text-[10px] font-semibold text-[#52766b]">
              Support Centre
            </span>
          </div>
        </div>

        <div className="relative mb-7 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#105e55] via-[#167c70] to-[#29988a] px-6 py-7 text-white shadow-[0_12px_35px_rgba(16,94,85,0.16)] sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-white/5 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10">
                <Headphones size={21} />
              </div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#c5e7d8]">
                <Sparkles size={12} />
                We're here to help
              </div>
              <h2 className="text-[23px] font-bold tracking-tight sm:text-[26px]">
                How can we help you today?
              </h2>
              <p className="mt-2 max-w-lg text-[12px] leading-6 text-teal-50/85">
                Whether you need help with medicines, appointments or your
                health records, find the information you need below.
              </p>
            </div>

            <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 sm:flex">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10">
                <MessageCircle size={37} strokeWidth={1.4} />
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-7 flex flex-wrap gap-2 border-t border-white/15 pt-5">
            <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-medium text-white/90">
              <ShieldCheck size={13} />
              Patient-first assistance
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-medium text-white/90">
              <MessageCircle size={13} />
              Easy-to-find answers
            </div>
          </div>
        </div>

        <div className="mb-7 grid gap-6 lg:grid-cols-[1.55fr_0.85fr]">
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8ba096]">
                  Knowledge Base
                </div>
                <h3 className="text-[16px] font-bold text-[#173c38]">
                  Frequently Asked Questions
                </h3>
                <p className="mt-1 text-[11px] text-[#82938c]">
                  Quick answers to common questions.
                </p>
              </div>
              <span className="rounded-full bg-[#e4f2ed] px-3 py-1.5 text-[10px] font-semibold text-[#167c70]">
                {faqs.length} articles
              </span>
            </div>

            <div className="space-y-2.5">
              {faqs.map((faq, index) => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-[#e5ede7] bg-white shadow-[0_2px_8px_rgba(23,60,56,0.025)] transition-all open:border-[#c9e2d7] open:shadow-[0_5px_18px_rgba(23,60,56,0.05)]"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#edf5ef] text-[10px] font-bold text-[#548b78]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 text-[12px] font-semibold text-[#31534b]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={16}
                      className="shrink-0 text-[#91a59a] transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <div className="ml-14 mr-4 border-t border-[#edf2ed] py-3.5">
                    <p className="text-[11px] leading-6 text-[#788b82]">
                      {faq.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8ba096]">
                Get in touch
              </div>
              <h3 className="text-[16px] font-bold text-[#173c38]">
                Contact Support
              </h3>
              <p className="mt-1 text-[11px] text-[#82938c]">
                Reach out when you need additional assistance.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-[#e5ede7] bg-white p-4 shadow-[0_2px_8px_rgba(23,60,56,0.025)]">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f3ed] text-[#167c70]">
                    <Mail size={19} />
                  </div>
                  <span className="rounded-full bg-[#f3f6f2] px-2.5 py-1 text-[9px] font-semibold text-[#8a9b91]">
                    Email
                  </span>
                </div>
                <h4 className="mt-4 text-[13px] font-bold text-[#31534b]">
                  Email Support
                </h4>
                <p className="mt-1 text-[11px] leading-5 text-[#82938c]">
                  Contact our support team through email for assistance.
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#edf2ed] pt-3">
                  <span className="text-[10px] font-semibold text-[#167c70]">
                    Support email to be configured
                  </span>
                  <ArrowUpRight size={14} className="text-[#9aafa4]" />
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5ede7] bg-white p-4 shadow-[0_2px_8px_rgba(23,60,56,0.025)]">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f2e7] text-[#7b9164]">
                    <Phone size={19} />
                  </div>
                  <span className="rounded-full bg-[#f3f6f2] px-2.5 py-1 text-[9px] font-semibold text-[#8a9b91]">
                    Phone
                  </span>
                </div>
                <h4 className="mt-4 text-[13px] font-bold text-[#31534b]">
                  Phone Support
                </h4>
                <p className="mt-1 text-[11px] leading-5 text-[#82938c]">
                  Speak with the support team for help with your queries.
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#edf2ed] pt-3">
                  <span className="text-[10px] font-semibold text-[#167c70]">
                    Support number to be configured
                  </span>
                  <ArrowUpRight size={14} className="text-[#9aafa4]" />
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#e2ebe3] bg-[#edf4ed] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#638c76] shadow-sm">
              <Clock size={17} />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-[#31534b]">
                Support availability
              </h4>
              <p className="mt-0.5 text-[10px] text-[#82938c]">
                Support hours will be announced by HealBridge.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-[#dce8dd] bg-white/70 px-3 py-2 sm:self-auto">
            <MessageCircle size={14} className="text-[#167c70]" />
            <span className="text-[10px] font-semibold text-[#52766b]">
              HealBridge Care
            </span>
          </div>
        </div>

        <p className="mt-5 pb-3 text-center text-[10px] text-[#a0afa6]">
          HealBridge Assistant · Here to make healthcare simpler
        </p>
      </div>
    </div>
  )
}

export default HelpSupport
