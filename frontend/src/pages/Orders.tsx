
import { useEffect, useState } from 'react'
import {
  ShoppingBag,
  Package,
  Clock,
  Truck,
  MapPin,
  RefreshCw,
  AlertCircle,
  CheckCircle2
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
  customer_name: string
  phone_number: string
  delivery_address: string
  total_amount: number
  status: string
  created_at: string
  items: OrderItem[]
}

function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchOrders = async () => {
    const sessionId = localStorage.getItem('healbridge_session_id')

    if (!sessionId) {
      setOrders([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `http://127.0.0.1:8000/orders/${sessionId}`
      )

      if (!response.ok) {
        throw new Error('Unable to retrieve your orders.')
      }

      const data = await response.json()
      setOrders(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading orders.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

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

    if (normalizedStatus === 'delivered') {
      return <CheckCircle2 size={17} />
    }

    if (
      normalizedStatus === 'out for delivery' ||
      normalizedStatus === 'shipped'
    ) {
      return <Truck size={17} />
    }

    if (
      normalizedStatus === 'processing' ||
      normalizedStatus === 'confirmed'
    ) {
      return <Package size={17} />
    }

    return <Clock size={17} />
  }

  const getStatusStyle = (status: string) => {
    const normalizedStatus = status.toLowerCase()

    if (normalizedStatus === 'delivered') {
      return 'bg-green-50 text-green-700'
    }

    if (
      normalizedStatus === 'cancelled' ||
      normalizedStatus === 'failed'
    ) {
      return 'bg-red-50 text-red-700'
    }

    if (
      normalizedStatus === 'confirmed' ||
      normalizedStatus === 'processing' ||
      normalizedStatus === 'out for delivery'
    ) {
      return 'bg-blue-50 text-blue-700'
    }

    return 'bg-amber-50 text-amber-700'
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            My Orders
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            View and track your medicine orders.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <RefreshCw className="mx-auto mb-4 animate-spin text-teal-600" size={30} />
          <p className="text-sm text-slate-500">
            Loading your orders...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
          <h3 className="font-semibold text-red-800">
            Unable to load orders
          </h3>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <ShoppingBag size={30} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800">
            No orders yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Your medicine orders will appear here once you place an order.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <Package className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Order Placed</p>
              <p className="mt-1 text-xs text-slate-500">Order confirmation</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <Clock className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Processing</p>
              <p className="mt-1 text-xs text-slate-500">Preparing your order</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <Truck className="mb-3 text-teal-600" size={22} />
              <p className="text-sm font-semibold">Delivered</p>
              <p className="mt-1 text-xs text-slate-500">Order delivered</p>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Order ID
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-800">
                    #{order.id}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${getStatusStyle(order.status)}`}
                >
                  {getStatusIcon(order.status)}
                  {order.status}
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-slate-700">
                    Order Items
                  </h4>

                  <div className="space-y-3">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.medicine_id}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                            <Package size={20} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {item.medicine_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.brand || 'HealBridge'} · {item.quantity} pack(s)
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-slate-800">
                          ₹{item.subtotal.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                  <MapPin className="mt-0.5 shrink-0 text-teal-600" size={19} />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Delivery Address
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {order.delivery_address}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-medium text-slate-500">
                    Total Amount
                  </span>
                  <span className="text-xl font-bold text-teal-700">
                    ₹{order.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
