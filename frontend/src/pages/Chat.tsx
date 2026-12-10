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

type Language = 'English' | 'Hindi' | 'Nepali'

const API_URL = 'http://127.0.0.1:8000'

const translations = {
  English: {
    newChat: 'New Chat',
    recentConversations: 'Recent Conversations',
    loadingChats: 'Loading chats...',
    noConversations: 'No conversations yet',
    deleteConversation: 'Are you sure you want to delete this conversation? This action cannot be undone.',
    deleteError: 'Unable to delete this conversation. Please try again.',
    cartLoadError: 'Unable to load your cart. Please try again.',
    updateQuantityError: 'Unable to update quantity.',
    removeMedicineError: 'Unable to remove medicine.',
    orderError: 'Unable to place your order. Please try again.',
    connectionError: 'Sorry, I could not connect to HealBridge. Please check whether the backend server is running.',
    orderSuccess: 'Order placed successfully',
    pendingConfirmation: 'Pending confirmation',
    hello: 'Hello! How can I help you today?',
    introduction: "I'm your HealBridge healthcare assistant. I can help you explore medicines, book appointments and manage your healthcare activities.",
    findMedicines: 'Find Medicines',
    searchMedicines: 'Search for medicines',
    bookAppointment: 'Book Appointment',
    findDoctorSlots: 'Find a doctor and available slots',
    bookBloodTest: 'Book Blood Test',
    homeCollection: 'Arrange a home sample collection',
    prescriptionHelp: 'Prescription Help',
    understandPrescription: 'Get help with a prescription',
    responding: 'HealBridge is responding...',
    placeholder: 'Ask HealBridge anything...',
    send: 'Send message',
    disclaimer: 'HealBridge provides healthcare assistance, not a medical diagnosis.',
    yourCart: 'Your Cart',
    item: 'item',
    items: 'items',
    closeCart: 'Close cart',
    backToCart: 'Back to cart',
    deliveryDetails: 'Delivery details',
    checkoutDescription: 'Enter your details to place this demo order.',
    fullName: 'Full name',
    enterFullName: 'Enter your full name',
    emailAddress: 'Email address (optional)',
    emailPlaceholder: 'Enter your email for order confirmation',
    phoneNumber: 'Phone number',
    phonePlaceholder: '10–15 digit phone number',
    phoneTitle: 'Enter 10 to 15 digits without spaces or symbols',
    deliveryAddress: 'Delivery address',
    addressPlaceholder: 'House number, street, city, state and PIN code',
    orderSummary: 'Order summary',
    totalQuantity: 'Total quantity',
    grandTotal: 'Grand total',
    placingOrder: 'Placing order...',
    placeOrder: 'Place Order',
    demoCheckout: 'Demo checkout only. No payment or delivery is processed.',
    loadingCart: 'Loading your cart...',
    tryAgain: 'Try again',
    emptyCart: 'Your cart is empty',
    emptyCartDescription: 'Ask HealBridge to find medicines and add them to your cart.',
    continueChatting: 'Continue chatting',
    brand: 'Brand',
    perUnit: 'per unit',
    remove: 'Remove',
    decreaseQuantity: 'Decrease quantity',
    increaseQuantity: 'Increase quantity',
    proceedCheckout: 'Proceed to Checkout',
    closeOverlay: 'Close cart overlay',
    dismissConfirmation: 'Dismiss order confirmation',
    total: 'Grand Total',
  },
  Hindi: {
    newChat: 'नई चैट',
    recentConversations: 'हाल की बातचीत',
    loadingChats: 'चैट लोड हो रही हैं...',
    noConversations: 'अभी कोई बातचीत नहीं है',
    deleteConversation: 'क्या आप वाकई इस बातचीत को हटाना चाहते हैं? यह वापस नहीं की जा सकती।',
    deleteError: 'बातचीत हटाई नहीं जा सकी। कृपया फिर कोशिश करें।',
    cartLoadError: 'आपकी कार्ट लोड नहीं हो सकी। कृपया फिर कोशिश करें।',
    updateQuantityError: 'मात्रा अपडेट नहीं हो सकी।',
    removeMedicineError: 'दवा हटाई नहीं जा सकी।',
    orderError: 'ऑर्डर नहीं दिया जा सका। कृपया फिर कोशिश करें।',
    connectionError: 'माफ़ कीजिए, HealBridge से कनेक्ट नहीं हो पाया। कृपया बैकएंड सर्वर चालू है या नहीं जांचें।',
    orderSuccess: 'ऑर्डर सफलतापूर्वक दिया गया',
    pendingConfirmation: 'पुष्टि लंबित है',
    hello: 'नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूँ?',
    introduction: 'मैं आपका HealBridge स्वास्थ्य सहायक हूँ। मैं दवाइयाँ खोजने, डॉक्टर से अपॉइंटमेंट लेने और आपकी स्वास्थ्य संबंधी गतिविधियों में मदद कर सकता हूँ।',
    findMedicines: 'दवाइयाँ खोजें',
    searchMedicines: 'दवाइयाँ खोजें',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    findDoctorSlots: 'डॉक्टर और उपलब्ध समय खोजें',
    bookBloodTest: 'ब्लड टेस्ट बुक करें',
    homeCollection: 'घर से सैंपल कलेक्शन की व्यवस्था करें',
    prescriptionHelp: 'प्रिस्क्रिप्शन सहायता',
    understandPrescription: 'प्रिस्क्रिप्शन समझने में मदद पाएँ',
    responding: 'HealBridge जवाब दे रहा है...',
    placeholder: 'HealBridge से कुछ भी पूछें...',
    send: 'मैसेज भेजें',
    disclaimer: 'HealBridge स्वास्थ्य संबंधी सहायता देता है, मेडिकल निदान नहीं।',
    yourCart: 'आपकी कार्ट',
    item: 'आइटम',
    items: 'आइटम',
    closeCart: 'कार्ट बंद करें',
    backToCart: 'कार्ट पर वापस जाएँ',
    deliveryDetails: 'डिलीवरी की जानकारी',
    checkoutDescription: 'डेमो ऑर्डर देने के लिए अपनी जानकारी भरें।',
    fullName: 'पूरा नाम',
    enterFullName: 'अपना पूरा नाम लिखें',
    emailAddress: 'ईमेल पता (वैकल्पिक)',
    emailPlaceholder: 'ऑर्डर की पुष्टि के लिए ईमेल दर्ज करें',
    phoneNumber: 'फोन नंबर',
    phonePlaceholder: '10–15 अंकों का फोन नंबर',
    phoneTitle: 'बिना स्पेस या चिन्ह के 10 से 15 अंक दर्ज करें',
    deliveryAddress: 'डिलीवरी का पता',
    addressPlaceholder: 'मकान नंबर, सड़क, शहर, राज्य और पिन कोड',
    orderSummary: 'ऑर्डर का विवरण',
    totalQuantity: 'कुल मात्रा',
    grandTotal: 'कुल राशि',
    placingOrder: 'ऑर्डर दिया जा रहा है...',
    placeOrder: 'ऑर्डर दें',
    demoCheckout: 'यह केवल डेमो चेकआउट है। कोई भुगतान या डिलीवरी नहीं होगी।',
    loadingCart: 'आपकी कार्ट लोड हो रही है...',
    tryAgain: 'फिर कोशिश करें',
    emptyCart: 'आपकी कार्ट खाली है',
    emptyCartDescription: 'HealBridge से दवाइयाँ खोजने और कार्ट में जोड़ने के लिए कहें।',
    continueChatting: 'चैट जारी रखें',
    brand: 'ब्रांड',
    perUnit: 'प्रति यूनिट',
    remove: 'हटाएँ',
    decreaseQuantity: 'मात्रा घटाएँ',
    increaseQuantity: 'मात्रा बढ़ाएँ',
    proceedCheckout: 'चेकआउट पर जाएँ',
    closeOverlay: 'कार्ट बंद करें',
    dismissConfirmation: 'ऑर्डर की पुष्टि हटाएँ',
    total: 'कुल राशि',
  },
  Nepali: {
    newChat: 'नयाँ कुराकानी',
    recentConversations: 'हालका कुराकानीहरू',
    loadingChats: 'कुराकानी लोड हुँदैछ...',
    noConversations: 'अहिलेसम्म कुनै कुराकानी छैन',
    deleteConversation: 'के तपाईं यो कुराकानी मेटाउन चाहनुहुन्छ? यो कार्य फिर्ता गर्न सकिँदैन।',
    deleteError: 'कुराकानी मेटाउन सकिएन। कृपया फेरि प्रयास गर्नुहोस्।',
    cartLoadError: 'तपाईंको कार्ट लोड गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।',
    updateQuantityError: 'मात्रा अपडेट गर्न सकिएन।',
    removeMedicineError: 'औषधि हटाउन सकिएन।',
    orderError: 'अर्डर गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।',
    connectionError: 'माफ गर्नुहोस्, HealBridge सँग जडान हुन सकेन। कृपया ब्याकएन्ड सर्भर चलिरहेको छ कि छैन जाँच गर्नुहोस्।',
    orderSuccess: 'अर्डर सफलतापूर्वक गरियो',
    pendingConfirmation: 'पुष्टि हुन बाँकी',
    hello: 'नमस्कार! आज म तपाईंलाई कसरी मद्दत गर्न सक्छु?',
    introduction: 'म तपाईंको HealBridge स्वास्थ्य सहायक हुँ। म औषधि खोज्न, डाक्टरसँग अपोइन्टमेन्ट लिन र तपाईंको स्वास्थ्यसम्बन्धी गतिविधिहरू व्यवस्थापन गर्न मद्दत गर्न सक्छु।',
    findMedicines: 'औषधि खोज्नुहोस्',
    searchMedicines: 'औषधि खोज्नुहोस्',
    bookAppointment: 'अपोइन्टमेन्ट लिनुहोस्',
    findDoctorSlots: 'डाक्टर र उपलब्ध समय खोज्नुहोस्',
    bookBloodTest: 'रगत परीक्षण बुक गर्नुहोस्',
    homeCollection: 'घरमै नमुना संकलनको व्यवस्था गर्नुहोस्',
    prescriptionHelp: 'प्रिस्क्रिप्सन सहायता',
    understandPrescription: 'प्रिस्क्रिप्सन बुझ्न मद्दत लिनुहोस्',
    responding: 'HealBridge ले जवाफ दिँदैछ...',
    placeholder: 'HealBridge लाई केही पनि सोध्नुहोस्...',
    send: 'सन्देश पठाउनुहोस्',
    disclaimer: 'HealBridge ले स्वास्थ्यसम्बन्धी सहायता दिन्छ, मेडिकल निदान गर्दैन।',
    yourCart: 'तपाईंको कार्ट',
    item: 'वस्तु',
    items: 'वस्तुहरू',
    closeCart: 'कार्ट बन्द गर्नुहोस्',
    backToCart: 'कार्टमा फर्कनुहोस्',
    deliveryDetails: 'डेलिभरी विवरण',
    checkoutDescription: 'डेमो अर्डर गर्न आफ्नो विवरण भर्नुहोस्।',
    fullName: 'पूरा नाम',
    enterFullName: 'आफ्नो पूरा नाम लेख्नुहोस्',
    emailAddress: 'इमेल ठेगाना (वैकल्पिक)',
    emailPlaceholder: 'अर्डर पुष्टि गर्न इमेल लेख्नुहोस्',
    phoneNumber: 'फोन नम्बर',
    phonePlaceholder: '१०–१५ अंकको फोन नम्बर',
    phoneTitle: 'स्पेस वा चिन्ह बिना १० देखि १५ अंक लेख्नुहोस्',
    deliveryAddress: 'डेलिभरी ठेगाना',
    addressPlaceholder: 'घर नम्बर, सडक, शहर, राज्य र पिन कोड',
    orderSummary: 'अर्डर विवरण',
    totalQuantity: 'जम्मा मात्रा',
    grandTotal: 'जम्मा रकम',
    placingOrder: 'अर्डर हुँदैछ...',
    placeOrder: 'अर्डर गर्नुहोस्',
    demoCheckout: 'यो डेमो चेकआउट मात्र हो। कुनै भुक्तानी वा डेलिभरी हुँदैन।',
    loadingCart: 'तपाईंको कार्ट लोड हुँदैछ...',
    tryAgain: 'फेरि प्रयास गर्नुहोस्',
    emptyCart: 'तपाईंको कार्ट खाली छ',
    emptyCartDescription: 'HealBridge लाई औषधि खोज्न र कार्टमा थप्न भन्नुहोस्।',
    continueChatting: 'कुराकानी जारी राख्नुहोस्',
    brand: 'ब्रान्ड',
    perUnit: 'प्रति युनिट',
    remove: 'हटाउनुहोस्',
    decreaseQuantity: 'मात्रा घटाउनुहोस्',
    increaseQuantity: 'मात्रा बढाउनुहोस्',
    proceedCheckout: 'चेकआउटमा जानुहोस्',
    closeOverlay: 'कार्ट बन्द गर्नुहोस्',
    dismissConfirmation: 'अर्डर पुष्टि हटाउनुहोस्',
    total: 'जम्मा रकम',
  },
}

function getSavedLanguage(): Language {
  const saved = localStorage.getItem('healbridge_language')

  if (saved === 'Hindi' || saved === 'Nepali' || saved === 'English') {
    return saved
  }

  return 'English'
}

function Chat() {
  const [language, setLanguage] = useState<Language>(getSavedLanguage)
  const t = translations[language]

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
  const [customerEmail, setCustomerEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [orderConfirmation, setOrderConfirmation] = useState<{ order_id: number; total_amount: number } | null>(null)

  const hasRestoredSession = useRef(false)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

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
      setCartError(t.cartLoadError)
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
        throw new Error(data.detail?.message || t.updateQuantityError)
      }

      setCart(data.cart)
    } catch (error) {
      console.error('Update cart error:', error)
      window.alert(
        error instanceof Error ? error.message : t.updateQuantityError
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
        throw new Error(data.detail?.message || t.removeMedicineError)
      }

      setCart(data.cart)
    } catch (error) {
      console.error('Remove cart item error:', error)
      window.alert(
        error instanceof Error ? error.message : t.removeMedicineError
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
    const confirmed = window.confirm(t.deleteConversation)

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
      window.alert(t.deleteError)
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
          customer_email: customerEmail.trim() || null,
          phone_number: phoneNumber.trim(),
          delivery_address: deliveryAddress.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const detail = typeof data.detail === 'string' ? data.detail : data.detail?.message
        throw new Error(detail || t.orderError)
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
      setCustomerEmail('')
      setPhoneNumber('')
      setDeliveryAddress('')
      setIsCheckoutOpen(false)

      await loadChats()
    } catch (error) {
      console.error('Place order error:', error)
      setCheckoutError(error instanceof Error ? error.message : t.orderError)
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
          text: t.connectionError,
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
    <div className="relative flex h-[calc(100vh-5rem)] min-h-0 flex-1 overflow-hidden bg-[#f3f8f5]">
      <aside className="hidden w-[248px] flex-shrink-0 flex-col border-r border-[#e2ece5] bg-[#f8fbf8] p-4 md:flex">
        <button
          onClick={startNewChat}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#167c70] to-[#236b60] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(22,124,112,0.18)] transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <Plus size={18} />
          {t.newChat}
        </button>

        <div className="mb-3 mt-7 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#82958a]">
          <MessageSquare size={15} />
          {t.recentConversations}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto">
          {isLoadingChats ? (
            <p className="text-sm text-slate-400">{t.loadingChats}</p>
          ) : chats.length === 0 ? (
            <p className="text-sm text-slate-400">{t.noConversations}</p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`flex items-center gap-1 rounded-xl border border-transparent ${
                  sessionId === chat.id ? 'border-[#d7e9df] bg-[#eaf4ed]' : 'hover:bg-[#edf4ef]'
                }`}
              >
                <button
                  onClick={() => loadChat(chat.id)}
                  title={chat.title}
                  className={`min-w-0 flex-1 truncate px-3 py-2.5 text-left text-[12px] transition ${
                    sessionId === chat.id
                      ? 'font-medium text-teal-700'
                      : 'text-slate-600'
                  }`}
                >
                  {chat.title}
                </button>

                <button
                  onClick={() => deleteChat(chat.id)}
                  title={t.deleteConversation}
                  aria-label={`${t.deleteConversation} ${chat.title}`}
                  className="mr-1 rounded-lg p-1.5 text-[#9aaba1] transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-end border-b border-[#e5eee7] bg-[#f8fbf8]/90 px-4 py-2.5 sm:px-7">
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={t.yourCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#dce9e0] bg-white text-[#315b50] shadow-sm transition hover:border-[#9bc9b5] hover:bg-[#edf6ef] hover:text-[#167c70]"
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
          <div className="mx-4 mt-3 flex items-start gap-3 rounded-2xl border border-[#cce6d5] bg-[#edf8f0] p-3.5 sm:mx-7">
            <CheckCircle2 className="mt-0.5 flex-shrink-0 text-emerald-600" size={22} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-emerald-800">{t.orderSuccess}</p>
              <p className="mt-1 text-sm text-emerald-700">
                Order #{orderConfirmation.order_id} · ₹{Number(orderConfirmation.total_amount).toFixed(2)} · {t.pendingConfirmation}
              </p>
            </div>
            <button
              onClick={() => setOrderConfirmation(null)}
              aria-label={t.dismissConfirmation}
              className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div
          ref={messagesContainerRef}
          className="min-h-0 flex-1 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_rgba(216,237,224,0.45),_transparent_52%)] px-4 py-6 sm:px-7 sm:py-7"
        >
          <div className="mx-auto w-full max-w-4xl">
            {messages.length === 0 ? (
              <div className="relative flex min-h-[58vh] flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[#e1ece4] bg-white/80 px-5 py-9 text-center shadow-[0_18px_55px_rgba(39,87,67,0.06)] sm:px-10">
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#e4f2e8]/70 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#e8f2ed]/80 blur-3xl" />

                <div className="relative mb-5 flex h-[58px] w-[58px] items-center justify-center rounded-[20px] bg-gradient-to-br from-[#d9efe2] to-[#edf6ef] text-[#167c70] shadow-inner">
                  <HeartPulse size={30} />
                </div>

                <div className="relative mb-2 rounded-full border border-[#dcebe1] bg-[#f1f8f3] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#54806b]">
                  Your health, made simpler
                </div>

                <h2 className="relative text-[22px] font-bold tracking-[-0.04em] text-[#1d4037] sm:text-[25px]">
                  {t.hello}
                </h2>

                <p className="relative mt-2.5 max-w-xl text-[13px] leading-6 text-[#71847a]">
                  {t.introduction}
                </p>

                <div className="relative mt-7 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    onClick={() => startConversation('I want to find a medicine')}
                    className="group flex items-center gap-3 rounded-2xl border border-[#e2ece5] bg-[#fbfdfb] p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#a8d1bc] hover:bg-[#f1f8f3] hover:shadow-[0_10px_24px_rgba(34,91,66,0.08)]"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#e7f3eb] text-[#167c70] transition group-hover:bg-[#d9ede1]">
                      <Pill size={21} />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold text-[#29483d]">{t.findMedicines}</p>
                      <p className="mt-1 text-[11px] text-[#82938a]">{t.searchMedicines}</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I want to book a doctor appointment')}
                    className="group flex items-center gap-3 rounded-2xl border border-[#e2ece5] bg-[#fbfdfb] p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#a8d1bc] hover:bg-[#f1f8f3] hover:shadow-[0_10px_24px_rgba(34,91,66,0.08)]"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#edf0e7] text-[#71834e] transition group-hover:bg-[#e3ead8]">
                      <CalendarDays size={21} />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold text-[#29483d]">{t.bookAppointment}</p>
                      <p className="mt-1 text-[11px] text-[#82938a]">{t.findDoctorSlots}</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I want to book a blood test')}
                    className="group flex items-center gap-3 rounded-2xl border border-[#e2ece5] bg-[#fbfdfb] p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#a8d1bc] hover:bg-[#f1f8f3] hover:shadow-[0_10px_24px_rgba(34,91,66,0.08)]"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#e8f0f3] text-[#477c8a] transition group-hover:bg-[#dcebef]">
                      <TestTube size={21} />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold text-[#29483d]">{t.bookBloodTest}</p>
                      <p className="mt-1 text-[11px] text-[#82938a]">{t.homeCollection}</p>
                    </div>
                  </button>

                  <button
                    onClick={() => startConversation('I need help understanding my prescription')}
                    className="group flex items-center gap-3 rounded-2xl border border-[#e2ece5] bg-[#fbfdfb] p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#a8d1bc] hover:bg-[#f1f8f3] hover:shadow-[0_10px_24px_rgba(34,91,66,0.08)]"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#f3ede4] text-[#a17b4e] transition group-hover:bg-[#eee3d5]">
                      <Paperclip size={21} />
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold text-[#29483d]">{t.prescriptionHelp}</p>
                      <p className="mt-1 text-[11px] text-[#82938a]">{t.understandPrescription}</p>
                    </div>
                  </button>
                </div>

                <p className="relative mt-7 text-[10px] font-medium tracking-wide text-[#9aaa9f]">
                  A simpler way to manage your healthcare
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-2.5 ${
                      message.sender === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[13px] ${
                        message.sender === 'user'
                          ? 'bg-[#e2ebe5] text-[#456052]'
                          : 'bg-[#dff0e5] text-[#167c70]'
                      }`}
                    >
                      {message.sender === 'user' ? (
                        <UserRound size={17} />
                      ) : (
                        <Bot size={18} />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-[20px] px-4 py-3 text-[13px] leading-[1.7] shadow-sm ${
                        message.sender === 'user'
                          ? 'rounded-br-md bg-gradient-to-br from-[#167c70] to-[#236b60] text-white shadow-[0_8px_20px_rgba(22,124,112,0.14)]'
                          : 'rounded-bl-md border border-[#e2ece5] bg-white text-[#40594e]'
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
                              <strong className="font-semibold text-[#29483d]">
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
                    <div className="flex h-8 w-8 items-center justify-center rounded-[13px] bg-[#dff0e5] text-[#167c70]">
                      <Bot size={18} />
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border border-[#e2ece5] bg-white px-4 py-3 text-[12px] text-[#82938a] shadow-sm">
                      <LoaderCircle size={16} className="animate-spin" />
                      {t.responding}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 border-t border-[#e3ece5] bg-[#f9fcf9] px-4 py-3 sm:px-7">
          <div className="mx-auto w-full max-w-4xl">
            <div className="flex items-end gap-2 overflow-hidden rounded-[22px] border border-[#dce9e0] bg-white p-2 shadow-[0_8px_28px_rgba(37,82,60,0.07)] transition focus-within:border-[#83bda3] focus-within:shadow-[0_0_0_3px_rgba(131,189,163,0.15)]">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder={t.placeholder}
                rows={1}
                className="max-h-32 min-h-10 min-w-0 flex-1 resize-none rounded-[14px] border-0 bg-transparent px-3 py-2.5 text-[13px] text-[#29483d] outline-none ring-0 placeholder:text-[#9aaba1] focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
              />

              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[14px] bg-[#167c70] text-white shadow-sm transition hover:bg-[#105e55] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={t.send}
              >
                <Send size={18} />
              </button>
            </div>

            <p className="mt-2 text-center text-[10px] text-[#9aaa9f]">
              {t.disclaimer}
            </p>
          </div>
        </div>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#183d32]/10 backdrop-blur-[2px]">
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label={t.closeOverlay}
            className="absolute inset-0 bg-slate-900/30"
          />

          <div className="relative flex h-full w-full max-w-md flex-col border-l border-[#e2ece5] bg-[#fbfdfb] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e3ece5] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f3eb] text-[#167c70]">
                  <ShoppingCart size={21} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#29483d]">{t.yourCart}</h2>
                  <p className="text-[11px] text-[#82938a]">
                    {cart.total_items} {cart.total_items !== 1 ? t.items : t.item}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                aria-label={t.closeCart}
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
                    className="mb-5 flex items-center gap-2 text-[12px] font-medium text-[#62776c] hover:text-teal-700"
                  >
                    <ArrowLeft size={17} /> {t.backToCart}
                  </button>

                  <div className="mb-5">
                    <h3 className="text-base font-bold text-[#29483d]">{t.deliveryDetails}</h3>
                    <p className="mt-1 text-[12px] text-[#82938a]">{t.checkoutDescription}</p>
                  </div>

                  <form onSubmit={handlePlaceOrder} className="space-y-4">
                    <div>
                      <label htmlFor="checkout-name" className="mb-1.5 block text-[13px] font-medium text-[#40594e]">{t.fullName}</label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        required
                        maxLength={150}
                        autoComplete="name"
                        placeholder={t.enterFullName}
                        className="w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-3 py-2.5 text-[13px] outline-none transition focus:border-[#70ad91] focus:ring-2 focus:ring-[#e1f1e7]"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="mb-1.5 block text-[13px] font-medium text-[#40594e]">{t.phoneNumber}</label>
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
                        placeholder={t.phonePlaceholder}
                        title={t.phoneTitle}
                        className="w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-3 py-2.5 text-[13px] outline-none transition focus:border-[#70ad91] focus:ring-2 focus:ring-[#e1f1e7]"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-email" className="mb-1.5 block text-[13px] font-medium text-[#40594e]">{t.emailAddress}</label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={customerEmail}
                        onChange={(event) => setCustomerEmail(event.target.value)}
                        maxLength={254}
                        autoComplete="email"
                        placeholder={t.emailPlaceholder}
                        className="w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-3 py-2.5 text-[13px] outline-none transition focus:border-[#70ad91] focus:ring-2 focus:ring-[#e1f1e7]"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-address" className="mb-1.5 block text-[13px] font-medium text-[#40594e]">{t.deliveryAddress}</label>
                      <textarea
                        id="checkout-address"
                        value={deliveryAddress}
                        onChange={(event) => setDeliveryAddress(event.target.value)}
                        required
                        maxLength={1000}
                        rows={3}
                        autoComplete="street-address"
                        placeholder={t.addressPlaceholder}
                        className="w-full resize-y rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-3 py-2.5 text-[13px] outline-none transition focus:border-[#70ad91] focus:ring-2 focus:ring-[#e1f1e7]"
                      />
                    </div>

                    <div className="rounded-xl bg-[#f0f6f1] p-4">
                      <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#40594e]">
                        <MapPin size={16} className="text-teal-600" /> {t.orderSummary}
                      </div>
                      <div className="flex justify-between text-[12px] text-[#82938a]">
                        <span>{t.totalQuantity}</span>
                        <span>{cart.total_items}</span>
                      </div>
                      <div className="mt-2 flex justify-between text-[13px] font-semibold text-[#29483d]">
                        <span>{t.grandTotal}</span>
                        <span>₹{cart.grand_total.toFixed(2)}</span>
                      </div>
                    </div>

                    {checkoutError && (
                      <p role="alert" className="rounded-lg bg-red-50 p-3 text-[12px] text-red-700">{checkoutError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={isPlacingOrder || cart.items.length === 0}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#167c70] px-4 py-3 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#105e55] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPlacingOrder ? (
                        <>
                          <LoaderCircle size={17} className="animate-spin" />
                          {t.placingOrder}
                        </>
                      ) : (
                        t.placeOrder
                      )}
                    </button>

                    <p className="text-center text-[10px] text-[#9aaa9f]">{t.demoCheckout}</p>
                  </form>
                </div>
              ) : (
                <>
                  {isLoadingCart ? (
                    <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-[#82938a]">
                      <LoaderCircle size={17} className="animate-spin" />
                      {t.loadingCart}
                    </div>
                  ) : cartError ? (
                    <div className="py-10 text-center">
                      <p className="text-[13px] text-red-600">{cartError}</p>
                      <button
                        onClick={() => sessionId !== null && loadCart(sessionId)}
                        className="mt-3 rounded-lg bg-[#167c70] px-4 py-2 text-[12px] font-semibold text-white"
                      >
                        {t.tryAgain}
                      </button>
                    </div>
                  ) : cart.items.length === 0 ? (
                    <div className="py-12 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7f3eb] text-[#167c70]">
                        <ShoppingCart size={25} />
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-[#29483d]">{t.emptyCart}</h3>
                      <p className="mt-2 text-[12px] leading-5 text-[#82938a]">{t.emptyCartDescription}</p>
                      <button
                        onClick={() => setIsCartOpen(false)}
                        className="mt-5 rounded-xl bg-[#167c70] px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#105e55]"
                      >
                        {t.continueChatting}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3">
                        {cart.items.map((item) => {
                          const itemKey = `${item.medicine}-${item.brand}`
                          const isUpdating = updatingCartItem === itemKey

                          return (
                            <div
                              key={itemKey}
                              className="rounded-2xl border border-[#e2ece5] bg-white p-4 shadow-sm"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <h3 className="truncate text-[13px] font-semibold text-[#29483d]">{item.medicine}</h3>
                                  <p className="mt-1 text-[11px] text-[#82938a]">{t.brand}: {item.brand}</p>
                                  <p className="mt-2 text-[12px] font-medium text-[#456052]">
                                    ₹{Number(item.unit_price).toFixed(2)} {t.perUnit}
                                  </p>
                                </div>

                                <button
                                  onClick={() => removeCartItem(item)}
                                  disabled={isUpdating || updatingCartItem !== null}
                                  aria-label={`${t.remove} ${item.medicine}`}
                                  className="rounded-lg p-2 text-[#9aaba1] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                                >
                                  {isUpdating ? (
                                    <LoaderCircle size={16} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              </div>

                              <div className="mt-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => updateCartQuantity(item, item.quantity - 1)}
                                    disabled={item.quantity <= 1 || updatingCartItem !== null}
                                    aria-label={t.decreaseQuantity}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce9e0] text-[#456052] transition hover:bg-[#edf6ef] disabled:opacity-40"
                                  >
                                    <Minus size={14} />
                                  </button>

                                  <span className="min-w-6 text-center text-[13px] font-semibold text-[#29483d]">
                                    {item.quantity}
                                  </span>

                                  <button
                                    onClick={() => updateCartQuantity(item, item.quantity + 1)}
                                    disabled={updatingCartItem !== null}
                                    aria-label={t.increaseQuantity}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce9e0] text-[#456052] transition hover:bg-[#edf6ef] disabled:opacity-40"
                                  >
                                    <Plus size={14} />
                                  </button>
                                </div>

                                <p className="text-[13px] font-bold text-[#29483d]">
                                  ₹{Number(item.subtotal).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <div className="mt-5 rounded-2xl border border-[#dce9e0] bg-[#f0f6f1] p-4">
                        <div className="flex justify-between text-[12px] text-[#82938a]">
                          <span>{t.totalQuantity}</span>
                          <span>{cart.total_items}</span>
                        </div>
                        <div className="mt-2 flex justify-between text-[14px] font-bold text-[#29483d]">
                          <span>{t.total}</span>
                          <span>₹{cart.grand_total.toFixed(2)}</span>
                        </div>

                        <button
                          onClick={() => {
                            setIsCheckoutOpen(true)
                            setCheckoutError('')
                          }}
                          disabled={updatingCartItem !== null}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#167c70] px-4 py-3 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#105e55] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {t.proceedCheckout}
                          <ArrowLeft size={16} className="rotate-180" />
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Chat