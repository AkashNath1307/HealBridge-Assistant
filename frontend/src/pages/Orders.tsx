
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ShoppingBag,
  Package,
  Clock,
  Truck,
  MapPin,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Ban,
  Search,
  ArrowUpRight,
  CalendarDays,
  Pill,
  Receipt,
  PackageCheck,
  CircleDot,
  Filter,
  Sparkles
} from 'lucide-react'

type OrderItem = {
  medicine_id: number
  medicine_name: string
  brand: string | null
  quantity: number
  unit_price: number
  subtotal: number
}

type Order = {
  id: number
  session_id: number
  customer_name: string
  phone_number: string
  delivery_address: string
  total_amount: number
  status: string
  created_at: string
  items: OrderItem[]
}

const API_URL = 'http://127.0.0.1:8000'

const trackingSteps = [
  { label: 'Placed', description: 'Order received', icon: ShoppingBag },
  { label: 'Confirmed', description: 'Order confirmed', icon: CheckCircle2 },
  { label: 'On the way', description: 'Out for delivery', icon: Truck },
  { label: 'Delivered', description: 'Order completed', icon: PackageCheck }
]

const statusFilters = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
]

function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchOrders = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/orders`, {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        const message =
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to retrieve your orders.'

        throw new Error(message)
      }

      if (!Array.isArray(data)) {
        throw new Error('The server returned an invalid orders response.')
      }

      setOrders(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading orders.'
      )
    } finally {
      if (showLoader) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  useEffect(() => {
    const handleFocus = () => {
      fetchOrders(false)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchOrders(false)
      }
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchOrders])

  const cancelOrder = async (order: Order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${order.id}?`
    )

    if (!confirmed) return

    if (!order.session_id) {
      window.alert('The original chat session for this order could not be found.')
      return
    }

    try {
      setCancellingOrderId(order.id)

      const response = await fetch(
        `${API_URL}/orders/${order.id}?session_id=${order.session_id}`,
        {
          method: 'DELETE'
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const message =
          typeof data.detail === 'string'
            ? data.detail
            : data.detail?.message || 'Unable to cancel this order.'

        throw new Error(message)
      }

      window.alert('Your order has been cancelled successfully.')
      await fetchOrders(false)
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : 'Unable to cancel your order. Please try again.'
      )
    } finally {
      setCancellingOrderId(null)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusIcon = (status: string) => {
    const normalizedStatus = status.toLowerCase()

    if (normalizedStatus === 'delivered') return <CheckCircle2 size={15} />
    if (['cancelled', 'failed'].includes(normalizedStatus)) return <XCircle size={15} />
    if (['out for delivery', 'shipped'].includes(normalizedStatus)) return <Truck size={15} />
    if (['processing', 'confirmed'].includes(normalizedStatus)) return <Package size={15} />

    return <Clock size={15} />
  }

  const getStatusStyle = (status: string) => {
    const normalizedStatus = status.toLowerCase()

    if (normalizedStatus === 'delivered') return 'bg-emerald-50 text-emerald-700 border-emerald-100'
    if (['cancelled', 'failed'].includes(normalizedStatus)) return 'bg-rose-50 text-rose-700 border-rose-100'
    if (['confirmed', 'processing', 'out for delivery', 'shipped'].includes(normalizedStatus)) {
      return 'bg-sky-50 text-sky-700 border-sky-100'
    }

    return 'bg-amber-50 text-amber-700 border-amber-100'
  }

  const getTrackingStep = (status: string) => {
    const normalizedStatus = status.toLowerCase()

    if (normalizedStatus === 'delivered') return 3
    if (['out for delivery', 'shipped'].includes(normalizedStatus)) return 2
    if (['confirmed', 'processing'].includes(normalizedStatus)) return 1

    return 0
  }

  const isCancellable = (status: string) => status.toLowerCase() === 'pending'

  const totalSpent = orders
    .filter(order => !['cancelled', 'failed'].includes(order.status.toLowerCase()))
    .reduce((sum, order) => sum + order.total_amount, 0)

  const activeOrders = orders.filter(
    order => !['delivered', 'cancelled', 'failed'].includes(order.status.toLowerCase())
  ).length

  const deliveredOrders = orders.filter(
    order => order.status.toLowerCase() === 'delivered'
  ).length

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Shipped'
          ? ['shipped', 'out for delivery'].includes(order.status.toLowerCase())
          : order.status.toLowerCase() === activeFilter.toLowerCase())

      const query = searchQuery.trim().toLowerCase()

      const matchesSearch =
        !query ||
        String(order.id).includes(query) ||
        order.items.some(item => item.medicine_name.toLowerCase().includes(query)) ||
        order.status.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [orders, activeFilter, searchQuery])

  return (
    <div className="w-full min-w-0 min-h-full bg-[#f5f8f5] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1440px] space-y-6">

        <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#124d48] via-[#176d63] to-[#258779] px-5 py-6 text-white shadow-[0_14px_40px_rgba(20,93,82,0.16)] sm:px-7 sm:py-7">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-12 h-44 w-44 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-white/[0.05] blur-2xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-teal-50">
                <Sparkles size={12} />
                HEALBRIDGE PHARMACY
              </div>

              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                My Orders
              </h1>

              <p className="mt-2 max-w-md text-xs leading-5 text-teal-50/80 sm:text-sm">
                Your medicines, deliveries and order updates, all in one place.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-3 sm:block">
                <ShoppingBag size={27} strokeWidth={1.5} />
              </div>

              <button
                onClick={() => fetchOrders()}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                <ShoppingBag size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">All time</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{orders.length}</p>
            <p className="mt-1 text-xs text-[#82938c]">Total orders</p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff4df] text-[#b77b2d]">
                <Truck size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">In progress</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{activeOrders}</p>
            <p className="mt-1 text-xs text-[#82938c]">Active orders</p>
          </div>

          <div className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)]">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ed] text-[#39815d]">
                <Receipt size={17} />
              </div>
              <span className="text-[10px] font-medium text-[#82938c]">Completed</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#173c38]">{deliveredOrders}</p>
            <p className="mt-1 text-xs text-[#82938c]">Delivered orders</p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e4ece5] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,57,0.035)] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#82938c]">
                Order summary
              </p>
              <p className="mt-1 text-xl font-bold text-[#173c38]">
                ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="mt-1 text-[11px] text-[#82938c]">Total value of non-cancelled orders</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7f2ed] text-[#167c70]">
              <Receipt size={22} />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#173c38]">Your order history</h2>
              <p className="mt-1 text-xs text-[#82938c]">Manage and track your medicine purchases.</p>
            </div>
            <span className="rounded-full bg-[#e7f2ed] px-3 py-1.5 text-[10px] font-semibold text-[#167c70]">
              {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'} shown
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a39a]" />
              <input
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                placeholder="Search by order ID or medicine..."
                className="w-full rounded-xl border border-[#e3ebe5] bg-white py-3 pl-10 pr-4 text-xs text-[#173c38] outline-none transition placeholder:text-[#a0afa7] focus:border-[#70a99a] focus:ring-2 focus:ring-[#dcebe1]"
              />
            </div>
            <div className="flex items-center gap-2 text-[#82938c]">
              <Filter size={14} />
              <span className="text-[11px] font-medium">Filter orders</span>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {statusFilters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${
                  activeFilter === filter
                    ? 'bg-[#176d63] text-white shadow-sm'
                    : 'border border-[#e3ebe5] bg-white text-[#71847b] hover:border-[#9fc7b8] hover:text-[#176d63]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {loading && (
          <div className="rounded-2xl border border-[#e4ece5] bg-white p-12 text-center">
            <RefreshCw className="mx-auto mb-3 animate-spin text-[#167c70]" size={27} />
            <p className="text-xs font-medium text-[#71847b]">Loading your orders...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-100 bg-white p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <AlertCircle size={23} />
            </div>
            <h3 className="text-sm font-bold text-[#173c38]">Unable to load orders</h3>
            <p className="mt-2 text-xs text-rose-600">{error}</p>
            <button
              onClick={() => fetchOrders()}
              className="mt-5 rounded-xl bg-[#176d63] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#105e55]"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white">
            <div className="px-5 py-12 text-center sm:px-8">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e7f2ed] text-[#167c70]">
                <ShoppingBag size={29} strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-bold text-[#173c38]">
                Your order journey starts here
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#82938c]">
                Your medicine orders will appear here once you place your first order through HealBridge.
              </p>
            </div>
            <div className="grid grid-cols-3 border-t border-[#edf1ed] bg-[#f9fbf9]">
              {[
                { icon: ShoppingBag, label: 'Order placed' },
                { icon: Package, label: 'Processing' },
                { icon: Truck, label: 'Delivered' }
              ].map(item => (
                <div key={item.label} className="flex flex-col items-center gap-2 px-2 py-4 text-center">
                  <item.icon size={19} className="text-[#167c70]" />
                  <span className="text-[10px] font-semibold text-[#71847b]">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && orders.length > 0 && filteredOrders.length === 0 && (
          <div className="rounded-2xl border border-[#e4ece5] bg-white px-5 py-12 text-center">
            <Search size={25} className="mx-auto mb-3 text-[#9aada3]" />
            <h3 className="text-sm font-bold text-[#173c38]">No matching orders</h3>
            <p className="mt-1 text-xs text-[#82938c]">Try another search or status filter.</p>
            <button
              onClick={() => {
                setSearchQuery('')
                setActiveFilter('All')
              }}
              className="mt-4 text-xs font-semibold text-[#167c70] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && filteredOrders.length > 0 && (
          <div className="space-y-4">
            {filteredOrders.map(order => {
              const cancelled = ['cancelled', 'failed'].includes(order.status.toLowerCase())
              const currentStep = getTrackingStep(order.status)

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-[#e4ece5] bg-white shadow-[0_3px_14px_rgba(31,71,57,0.035)] transition hover:border-[#cbded2] hover:shadow-[0_8px_24px_rgba(31,71,57,0.06)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] px-4 py-4 sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                        <Package size={19} />
                      </div>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#91a198]">
                          Order number
                        </p>
                        <h3 className="mt-0.5 text-sm font-bold text-[#173c38]">#{order.id}</h3>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="hidden items-center gap-1.5 text-[10px] text-[#82938c] sm:flex">
                        <CalendarDays size={13} />
                        {formatDate(order.created_at)}
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold capitalize ${getStatusStyle(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-4 sm:p-5">
                    {!cancelled ? (
                      <div className="rounded-xl border border-[#e9efea] bg-[#f8faf8] p-4">
                        <div className="mb-5 flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-[#254a40]">Delivery progress</h4>
                            <p className="mt-1 text-[10px] text-[#82938c]">Track your order journey</p>
                          </div>
                          <span className="rounded-full bg-[#e7f2ed] px-2.5 py-1 text-[9px] font-semibold text-[#167c70]">
                            {currentStep === 0 ? 'Received' : trackingSteps[currentStep].label}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-1">
                          {trackingSteps.map((step, index) => {
                            const StepIcon = step.icon
                            const completed = index <= currentStep

                            return (
                              <div key={step.label} className="relative flex flex-col items-center text-center">
                                {index < trackingSteps.length - 1 && (
                                  <div className={`absolute left-1/2 top-[17px] h-[2px] w-full ${
                                    index < currentStep ? 'bg-[#4b9d83]' : 'bg-[#dfe8e1]'
                                  }`} />
                                )}
                                <div className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full transition ${
                                  completed
                                    ? 'bg-[#176d63] text-white shadow-[0_3px_9px_rgba(23,109,99,0.2)]'
                                    : 'border border-[#dfe8e1] bg-white text-[#a2b1a8]'
                                }`}>
                                  <StepIcon size={15} />
                                </div>
                                <p className={`mt-2.5 text-[9px] font-bold sm:text-[10px] ${
                                  completed ? 'text-[#176d63]' : 'text-[#91a198]'
                                }`}>
                                  {step.label}
                                </p>
                                <p className="mt-1 hidden text-[9px] text-[#9aa9a1] sm:block">
                                  {step.description}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50/70 p-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500">
                          <Ban size={18} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-rose-800">Order cancelled</p>
                          <p className="mt-1 text-[10px] text-rose-600">Tracking is no longer available for this order.</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-xs font-bold text-[#254a40]">Items in this order</h4>
                        <span className="text-[10px] text-[#91a198]">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {order.items.map((item, index) => (
                          <div
                            key={`${item.medicine_id}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#edf1ed] bg-[#fbfcfb] p-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f2ed] text-[#167c70]">
                                <Pill size={17} />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#254a40]">{item.medicine_name}</p>
                                <p className="mt-1 text-[10px] text-[#82938c]">
                                  {item.brand || 'HealBridge'} · Qty {item.quantity}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-xs font-bold text-[#254a40]">
                                ₹{item.subtotal.toFixed(2)}
                              </p>
                              <p className="mt-0.5 text-[9px] text-[#91a198]">
                                ₹{item.unit_price.toFixed(2)} each
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-[#f8faf8] p-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#167c70]">
                        <MapPin size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#82938c]">
                          Delivery address
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#36574c]">{order.delivery_address}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf1ed] pt-4">
                      <div>
                        <p className="text-[10px] font-medium text-[#82938c]">Order total</p>
                        <p className="mt-1 text-xl font-bold tracking-tight text-[#176d63]">
                          ₹{order.total_amount.toFixed(2)}
                        </p>
                      </div>

                      {isCancellable(order.status) && (
                        <button
                          onClick={() => cancelOrder(order)}
                          disabled={cancellingOrderId === order.id}
                          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancellingOrderId === order.id ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <XCircle size={14} />
                          )}
                          {cancellingOrderId === order.id ? 'Cancelling...' : 'Cancel order'}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-[#9aa9a1]">
                      <CircleDot size={11} />
                      Placed on {formatDate(order.created_at)}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 pb-3 pt-1 text-[10px] text-[#91a198]">
          <ArrowUpRight size={12} />
          Your healthcare journey, supported by HealBridge.
        </div>
      </div>
    </div>
  )
}

export default Orders
