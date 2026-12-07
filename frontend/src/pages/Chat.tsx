
import { useEffect, useRef, useState, type FormEvent } from 'react'
import ReactMarkdown from 'react-markdown'
import {
  Send,
  HeartPulse,
  Paperclip,
  Bot,
  UserRound,
  Pill,
  CalendarDays,
  TestTube,
  LoaderCircle,
  Plus,
  Minus,
  MessageSquare,
  Trash2,
  ShoppingCart,
  X,
  ArrowLeft,
  CheckCircle2,
  MapPin,
} from 'lucide-react'

type Message = {
  id: number
  text: string
  sender: 'user' | 'assistant'
}

type ChatSession = {
  id: number
  title: string
  created_at: string
}

type CartItem = {
  medicine: string
  brand: string
  quantity: number
  unit_price: number
  subtotal: number
}

type CartData = {
  success: boolean
  items: CartItem[]
  total_items: number
  grand_total: number
}

const API_URL = 'http://127.0.0.1:8000'

function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [chats, setChats] = useState<ChatSession[]>([])
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingChats, setIsLoadingChats] = useState(true)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cart, setCart] = useState<CartData>({
    success: true,
    items: [],
    total_items: 0,
    grand_total: 0,
  })
  const [isLoadingCart, setIsLoadingCart] = useState(false)
  const [cartError, setCartError] = useState('')
  const [updatingCartItem, setUpdatingCartItem] = useState<string | null>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [orderConfirmation, setOrderConfirmation] = useState<{ order_id: number; total_amount: number } | null>(null)

  const hasRestoredSession = useRef(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  const loadChats = async () => {
    try {
      const response = await fetch(`${API_URL}/chats`)

      if (!response.ok) {
        throw new Error('Could not load chats')
      }

      const data = await response.json()
      setChats(data)
    } catch (error) {
      console.error('Chat history error:', error)
    } finally {
      setIsLoadingChats(false)
    }
  }

  const loadCart = async (id: number) => {
    setIsLoadingCart(true)
    setCartError('')

    try {
      const response = await fetch(`${API_URL}/cart/${id}`)

      if (!response.ok) {
        throw new Error('Could not load cart')
      }

      const data: CartData = await response.json()
      setCart(data)
    } catch (error) {
      console.error('Cart error:', error)
      setCartError('Unable to load your cart. Please try again.')
    } finally {
      setIsLoadingCart(false)
    }
  }

  const updateCartQuantity = async (item: CartItem, quantity: number) => {
    if (sessionId === null || quantity < 1 || updatingCartItem !== null) return

    const itemKey = `${item.medicine}-${item.brand}`
    setUpdatingCartItem(itemKey)
    setCartError('')

    try {
      const response = await fetch(`${API_URL}/cart/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          search_term: item.brand || item.medicine,
          quantity,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail?.message || 'Unable to update quantity.')
      }

      setCart(data.cart)
    } catch (error) {
      console.error('Update cart error:', error)
      window.alert(
        error instanceof Error ? error.message : 'Unable to update quantity.'
      )
      await loadCart(sessionId)
    } finally {
      setUpdatingCartItem(null)
    }
  }

  const removeCartItem = async (item: CartItem) => {
    if (sessionId === null || updatingCartItem !== null) return

    const itemKey = `${item.medicine}-${item.brand}`
    setUpdatingCartItem(itemKey)
    setCartError('')

    try {
      const response = await fetch(
        `${API_URL}/cart/${sessionId}/${encodeURIComponent(item.brand || item.medicine)}`,
        {
          method: 'DELETE',
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail?.message || 'Unable to remove medicine.')
      }

      setCart(data.cart)
    } catch (error) {
      console.error('Remove cart item error:', error)
      window.alert(
        error instanceof Error ? error.message : 'Unable to remove medicine.'
      )
      await loadCart(sessionId)
    } finally {
      setUpdatingCartItem(null)
    }
  }

  const loadChat = async (id: number) => {
    if (isLoading) return

    try {
      const response = await fetch(`${API_URL}/chats/${id}`)

      if (!response.ok) {
        throw new Error('Could not load conversation')
      }

      const data = await response.json()

      setSessionId(data.id)
      setMessages(data.messages)
      setInput('')
    } catch (error) {
      console.error('Conversation error:', error)
    }
  }

  const deleteChat = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this conversation? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/chats/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Could not delete conversation')
      }

      setChats((previous) => previous.filter((chat) => chat.id !== id))

      if (sessionId === id) {
        setSessionId(null)
        setMessages([])
        setInput('')
        setCart({
          success: true,
          items: [],
          total_items: 0,
          grand_total: 0,
        })
      }
    } catch (error) {
      console.error('Delete chat error:', error)
      window.alert('Unable to delete this conversation. Please try again.')
    }
  }

  const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (sessionId === null || isPlacingOrder) return

    setIsPlacingOrder(true)
    setCheckoutError('')

    try {
      const response = await fetch(`${API_URL}/orders/${sessionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone_number: phoneNumber.trim(),
          delivery_address: deliveryAddress.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const detail = typeof data.detail === 'string' ? data.detail : data.detail?.message
        throw new Error(detail || 'Unable to place your order. Please try again.')
      }

      setOrderConfirmation({
        order_id: data.order_id,
        total_amount: data.total_amount,
      })

      setCart({
        success: true,
        items: [],
        total_items: 0,
        grand_total: 0,
      })

      setCustomerName('')
      setPhoneNumber('')
      setDeliveryAddress('')
      setIsCheckoutOpen(false)

      await loadChats()
    } catch (error) {
      console.error('Place order error:', error)
      setCheckoutError(error instanceof Error ? error.message : 'Unable to place your order.')
    } finally {
      setIsPlacingOrder(false)
    }
  }

  useEffect(() => {
    loadChats()
  }, [])

  useEffect(() => {
    if (isLoadingChats || hasRestoredSession.current) return

    hasRestoredSession.current = true

    const savedSessionId = localStorage.getItem('healbridge_session_id')

    if (savedSessionId) {
      const id = Number(savedSessionId)

      if (Number.isInteger(id) && chats.some((chat) => chat.id === id)) {
        loadChat(id)
        return
      }

      localStorage.removeItem('healbridge_session_id')
    }

    if (chats.length === 0) {
      setSessionId(null)
      setMessages([])
    }
  }, [chats, isLoadingChats])

  useEffect(() => {
    if (sessionId !== null) {
      localStorage.setItem('healbridge_session_id', String(sessionId))
    } else {
      localStorage.removeItem('healbridge_session_id')
    }
  }, [sessionId])

  useEffect(() => {
    if (sessionId !== null) {
      loadCart(sessionId)
    } else {
      setCart({
        success: true,
        items: [],
        total_items: 0,
        grand_total: 0,
      })
      setCartError('')
    }
  }, [sessionId, isCartOpen])

  useEffect(() => {
    const container = messagesContainerRef.current

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages, isLoading])

  const sendMessage = async () => {
    const message = input.trim()

    if (!message || isLoading) return

    const userMessage: Message = {
      id: Date.now(),
      text: message,
      sender: 'user',
    }

    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          history: updatedMessages.map(({ sender, text }) => ({
            sender,
            text,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error('Backend request failed')
      }

      const data = await response.json()

      setSessionId(data.session_id)

      const assistantMessage: Message = {
        id: Date.now() + 1,
        text: data.reply,
        sender: 'assistant',
      }

      setMessages((previous) => [...previous, assistantMessage])

      await loadChats()
      await loadCart(data.session_id)
    } catch (error) {
      console.error('Chat error:', error)

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          text: 'Sorry, I could not connect to HealBridge. Please check whether the backend server is running.',
          sender: 'assistant',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const startNewChat = () => {
    setSessionId(null)
    setMessages([])
    setInput('')
    setCart({
      success: true,
      items: [],
      total_items: 0,
      grand_total: 0,
    })
    setIsCartOpen(false)
    setIsCheckoutOpen(false)
    setOrderConfirmation(null)
  }

  const startConversation = (message: string) => {
    setInput(message)
  }

  return (
    <div className="relative flex h-[calc(100vh-5rem)] min-h-0 flex-1 overflow-hidden bg-slate-50">
      <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <button
          onClick={startNewChat}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Plus size={18} />
          New Chat
        </button>

        <div className="mb-3 mt-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <MessageSquare size={15} />
          Recent Conversations
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto">
          {isLoadingChats ? (
            <p className="text-sm text-slate-400">Loading chats...</p>
          ) : chats.length === 0 ? (
            <p className="text-sm text-slate-400">No conversations yet</p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`flex items-center gap-1 rounded-lg ${
                  sessionId === chat.id ? 'bg-teal-50' : 'hover:bg-slate-100'
                }`}
              >
                <button
                  onClick={() => loadChat(chat.id)}
                  title={chat.title}
                  className={`min-w-0 flex-1 truncate px-3 py-3 text-left text-sm transition ${
                    sessionId === chat.id
                      ? 'font-medium text-teal-700'
                      : 'text-slate-600'
                  }`}
                >
                  {chat.title}
                </button>

                <button
                  onClick={() => deleteChat(chat.id)}
                  title="Delete conversation"
                  aria-label={`Delete ${chat.title}`}
                  className="mr-2 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-end border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
          >
            <ShoppingCart size={21} />
            {cart.total_items > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-600 px-1 text-xs font-bold text-white">
                {cart.total_items}
              </span>
            )}
          </button>
        </div>

        {orderConfirmation && (
          <div className="mx-4 mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:mx-8">
            <CheckCircle2 className="mt-0.5 flex-shrink-0 text-emerald-600" size={22} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-emerald-800">Order placed successfully</p>
              <p className="mt-1 text-sm text-emerald-700">
                Order #{orderConfirmation.order_id} · ₹{Number(orderConfirmation.total_amount).toFixed(2)} · Pending confirmation
              </p>
            </div>
            <button
              onClick={() => setOrderConfirmation(null)}
              aria-label="Dismiss order confirmation"
              className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div
          ref={messagesContainerRef}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8"
        >
          <div className="mx-auto w-full max-w-3xl">
            {messages.length === 0 ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <HeartPulse size={34} />
                </div>

                <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                  Hello! How can I help you today?
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
                  I'm your HealBridge healthcare assistant. I can help you
                  explore medicines, book appointments and manage your
                  healthcare activities.
                </p>

                <div className="mt-9 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    onClick={() => startConversation('I want to find a medicine')}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    <Pill className="text-teal-600" size={23} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Find Medicines</p>
                      <p className="mt-1 text-xs text-slate-500">Search for medicines</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I want to book a doctor appointment')}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    <CalendarDays className="text-teal-600" size={23} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Book Appointment</p>
                      <p className="mt-1 text-xs text-slate-500">Find a doctor and available slots</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I want to book a blood test')}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    <TestTube className="text-teal-600" size={23} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Book Blood Test</p>
                      <p className="mt-1 text-xs text-slate-500">Arrange a home sample collection</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I need help understanding my prescription')}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    <Paperclip className="text-teal-600" size={23} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Prescription Help</p>
                      <p className="mt-1 text-xs text-slate-500">Get help with a prescription</p>
                    </div>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-3 ${
                      message.sender === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${
                        message.sender === 'user'
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-teal-100 text-teal-700'
                      }`}
                    >
                      {message.sender === 'user' ? (
                        <UserRound size={19} />
                      ) : (
                        <Bot size={19} />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                        message.sender === 'user'
                          ? 'bg-teal-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {message.sender === 'assistant' ? (
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => (
                              <p className="mb-2 last:mb-0">{children}</p>
                            ),
                            ul: ({ children }) => (
                              <ul className="mb-2 list-disc space-y-1 pl-5">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="mb-2 list-decimal space-y-1 pl-5">
                                {children}
                              </ol>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-semibold text-slate-800">
                                {children}
                              </strong>
                            ),
                          }}
                        >
                          {message.text}
                        </ReactMarkdown>
                      ) : (
                        message.text
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                      <Bot size={19} />
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                      <LoaderCircle size={16} className="animate-spin" />
                      HealBridge is responding...
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 border-t border-slate-200 bg-white px-4 py-4 sm:px-8">
          <div className="mx-auto w-full max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm focus-within:border-teal-400">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Ask HealBridge anything..."
                rows={1}
                className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={19} />
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">
              HealBridge provides healthcare assistance, not a medical diagnosis.
            </p>
          </div>
        </div>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart overlay"
            className="absolute inset-0 bg-slate-900/30"
          />

          <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <ShoppingCart size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Your Cart</h2>
                  <p className="text-xs text-slate-500">
                    {cart.total_items} item{cart.total_items !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={21} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {isCheckoutOpen ? (
                <div>
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false)
                      setCheckoutError('')
                    }}
                    className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
                  >
                    <ArrowLeft size={17} /> Back to cart
                  </button>

                  <div className="mb-5">
                    <h3 className="text-lg font-bold text-slate-800">Delivery details</h3>
                    <p className="mt-1 text-sm text-slate-500">Enter your details to place this demo order.</p>
                  </div>

                  <form onSubmit={handlePlaceOrder} className="space-y-4">
                    <div>
                      <label htmlFor="checkout-name" className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        required
                        maxLength={150}
                        autoComplete="name"
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="mb-1.5 block text-sm font-medium text-slate-700">Phone number</label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(event) => setPhoneNumber(event.target.value)}
                        required
                        minLength={10}
                        maxLength={15}
                        pattern="[0-9]{10,15}"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="10–15 digit phone number"
                        title="Enter 10 to 15 digits without spaces or symbols"
                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-address" className="mb-1.5 block text-sm font-medium text-slate-700">Delivery address</label>
                      <textarea
                        id="checkout-address"
                        value={deliveryAddress}
                        onChange={(event) => setDeliveryAddress(event.target.value)}
                        required
                        maxLength={1000}
                        rows={3}
                        autoComplete="street-address"
                        placeholder="House number, street, city, state and PIN code"
                        className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      />
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <MapPin size={16} className="text-teal-600" /> Order summary
                      </div>
                      <div className="flex justify-between text-sm text-slate-500">
                        <span>Total quantity</span>
                        <span>{cart.total_items}</span>
                      </div>
                      <div className="mt-2 flex justify-between font-semibold text-slate-800">
                        <span>Grand total</span>
                        <span>₹{cart.grand_total.toFixed(2)}</span>
                      </div>
                    </div>

                    {checkoutError && (
                      <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{checkoutError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={isPlacingOrder || cart.items.length === 0}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPlacingOrder && <LoaderCircle size={17} className="animate-spin" />}
                      {isPlacingOrder ? 'Placing order...' : `Place Order · ₹${cart.grand_total.toFixed(2)}`}
                    </button>
                    <p className="text-center text-xs text-slate-400">Demo checkout only. No payment or delivery is processed.</p>
                  </form>
                </div>
              ) : isLoadingCart ? (
                <div className="flex h-40 items-center justify-center gap-2 text-sm text-slate-500">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading your cart...
                </div>
              ) : cartError ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-red-600">{cartError}</p>
                  {sessionId !== null && (
                    <button
                      onClick={() => loadCart(sessionId)}
                      className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                    >
                      Try again
                    </button>
                  )}
                </div>
              ) : cart.items.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <ShoppingCart size={29} />
                  </div>
                  <h3 className="font-semibold text-slate-800">Your cart is empty</h3>
                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Ask HealBridge to find medicines and add them to your cart.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    Continue chatting
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.items.map((item, index) => {
                    const itemKey = `${item.medicine}-${item.brand}`
                    const isUpdating = updatingCartItem === itemKey

                    return (
                      <div
                        key={`${item.medicine}-${item.brand}-${index}`}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                            <Pill size={22} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-slate-800">
                              {item.medicine}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              Brand: {item.brand}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                              ₹{item.unit_price.toFixed(2)} per unit
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-bold text-slate-800">
                            ₹{item.subtotal.toFixed(2)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateCartQuantity(item, item.quantity - 1)}
                              disabled={isUpdating || updatingCartItem !== null || item.quantity <= 1}
                              aria-label={`Decrease ${item.medicine} quantity`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus size={15} />
                            </button>

                            <span className="min-w-6 text-center text-sm font-semibold text-slate-800">
                              {isUpdating ? (
                                <LoaderCircle size={15} className="mx-auto animate-spin" />
                              ) : (
                                item.quantity
                              )}
                            </span>

                            <button
                              onClick={() => updateCartQuantity(item, item.quantity + 1)}
                              disabled={isUpdating || updatingCartItem !== null}
                              aria-label={`Increase ${item.medicine} quantity`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-teal-50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus size={15} />
                            </button>
                          </div>

                          <button
                            onClick={() => removeCartItem(item)}
                            disabled={isUpdating || updatingCartItem !== null}
                            className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                            Remove
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {cart.items.length > 0 && !isLoadingCart && !cartError && (
              <div className="border-t border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-slate-500">Total quantity</span>
                  <span className="text-sm font-semibold text-slate-800">
                    {cart.total_items}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Grand Total</span>
                  <span className="text-2xl font-bold text-teal-700">
                    ₹{cart.grand_total.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setCheckoutError('')
                    setIsCheckoutOpen(true)
                  }}
                  className="mt-5 w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Chat
