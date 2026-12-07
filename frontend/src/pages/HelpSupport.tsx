
import {
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  ChevronDown,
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
    <div className="mx-auto w-full max-w-5xl p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Help & Support
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Find answers and get assistance with HealBridge.
        </p>
      </div>

      <div className="mb-8 rounded-2xl bg-teal-700 p-8 text-white">
        <div className="flex items-center gap-3">
          <HelpCircle size={30} />
          <h3 className="text-xl font-semibold">
            How can we help you?
          </h3>
        </div>

        <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50">
          Explore frequently asked questions or contact our support team
          if you need additional assistance.
        </p>
      </div>

      <section className="mb-8">
        <h3 className="mb-4 text-lg font-semibold text-slate-800">
          Frequently Asked Questions
        </h3>

        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-700">
                {faq.question}
                <ChevronDown
                  size={19}
                  className="flex-shrink-0 text-slate-400 transition group-open:rotate-180"
                />
              </summary>

              <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-500">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-800">
          Contact Support
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Mail className="mb-3 text-teal-600" size={25} />
            <h4 className="font-semibold text-slate-800">
              Email Support
            </h4>
            <p className="mt-2 text-sm text-slate-500">
              Contact our support team through email.
            </p>
            <p className="mt-3 text-sm font-medium text-teal-700">
              Support email to be configured
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Phone className="mb-3 text-teal-600" size={25} />
            <h4 className="font-semibold text-slate-800">
              Phone Support
            </h4>
            <p className="mt-2 text-sm text-slate-500">
              Contact information will be provided here.
            </p>
            <p className="mt-3 text-sm font-medium text-teal-700">
              Support number to be configured
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-100 p-4 text-sm text-slate-500">
          <Clock size={19} />
          Support hours will be announced by HealBridge.
          <MessageCircle size={19} className="ml-auto" />
        </div>
      </section>
    </div>
  )
}

export default HelpSupport
