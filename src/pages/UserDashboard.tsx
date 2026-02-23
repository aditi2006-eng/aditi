import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Package, Clock, CheckCircle, Truck, Pizza } from 'lucide-react';
import { io } from 'socket.io-client';

interface Order {
  id: number;
  items: string;
  total: number;
  address: string;
  status: string;
  created_at: string;
}

const statusIcons: Record<string, any> = {
  received: Clock,
  in_kitchen: Pizza,
  sent_to_delivery: Truck,
};

const statusLabels: Record<string, string> = {
  received: 'Order Received',
  in_kitchen: 'In the Kitchen',
  sent_to_delivery: 'Out for Delivery',
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const { data } = await api.get(`/orders/user/${user.id}`);
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    const socket = io();
    socket.emit('join', user.id);

    socket.on('order_status_update', ({ orderId, status }) => {
      setOrders(prev => prev.map(order => 
        order.id === parseInt(orderId) ? { ...order, status } : order
      ));
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  if (loading) return <div className="text-center py-12">Loading orders...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-stone-900">My Orders</h1>
        <div className="bg-orange-100 text-orange-600 px-4 py-2 rounded-full font-medium flex items-center gap-2">
          <Package className="w-5 h-5" />
          {orders.length} Orders
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-stone-300 text-center">
          <Pizza className="w-16 h-16 text-stone-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-stone-900 mb-2">No orders yet</h3>
          <p className="text-stone-600 mb-6">Build your first custom pizza now!</p>
          <a href="/custom-pizza" className="bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition-colors">
            Start Building
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const StatusIcon = statusIcons[order.status] || CheckCircle;
            const items = JSON.parse(order.items);
            
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <span className="text-sm text-stone-500">Order #{order.id}</span>
                    <h3 className="text-lg font-bold text-stone-900">
                      {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </h3>
                  </div>
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm ${
                    order.status === 'sent_to_delivery' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                  }`}>
                    <StatusIcon className="w-4 h-4" />
                    {statusLabels[order.status]}
                  </div>
                </div>

                <div className="border-t border-stone-100 pt-4 flex flex-wrap gap-2 mb-4">
                  <span className="bg-stone-100 text-stone-600 px-3 py-1 rounded-lg text-sm font-medium">{items.base}</span>
                  <span className="bg-stone-100 text-stone-600 px-3 py-1 rounded-lg text-sm font-medium">{items.sauce}</span>
                  <span className="bg-stone-100 text-stone-600 px-3 py-1 rounded-lg text-sm font-medium">{items.cheese}</span>
                  {items.veggies.map((v: string) => (
                    <span key={v} className="bg-stone-100 text-stone-600 px-3 py-1 rounded-lg text-sm font-medium">{v}</span>
                  ))}
                </div>

                {order.address && (
                  <div className="mb-4 text-sm text-stone-500 italic">
                    Delivering to: {order.address}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-stone-600">Total Paid</span>
                  <span className="text-xl font-bold text-stone-900">₹{order.total}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
