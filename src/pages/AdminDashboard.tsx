import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { LayoutDashboard, Package, ClipboardList, AlertTriangle, CheckCircle, Clock, Pizza, Truck, RefreshCw } from 'lucide-react';

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  stock: number;
  threshold: number;
}

interface Order {
  id: number;
  user_id: number;
  email: string;
  items: string;
  total: number;
  address: string;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('orders');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [invRes, ordRes] = await Promise.all([
        api.get('/inventory'),
        api.get('/orders')
      ]);
      setInventory(invRes.data);
      setOrders(ordRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStock = async (id: number, newStock: number) => {
    try {
      await api.put(`/inventory/${id}`, { stock: newStock });
      setInventory(prev => prev.map(item => item.id === id ? { ...item, stock: newStock } : item));
      toast.success('Stock updated');
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      setOrders(prev => prev.map(order => order.id === id ? { ...order, status } : order));
      toast.success('Status updated');
    } catch (error) {
      toast.error('Update failed');
    }
  };

  if (loading) return <div className="text-center py-12">Loading dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-stone-900 flex items-center gap-2">
          <LayoutDashboard className="w-8 h-8 text-orange-600" />
          Admin Dashboard
        </h1>
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-stone-200">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              activeTab === 'orders' ? 'bg-orange-600 text-white' : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <ClipboardList className="w-5 h-5" /> Orders
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              activeTab === 'inventory' ? 'bg-orange-600 text-white' : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <Package className="w-5 h-5" /> Inventory
          </button>
        </div>
      </div>

      {activeTab === 'inventory' ? (
        <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 text-sm font-bold text-stone-600 uppercase tracking-wider">Item Name</th>
                <th className="px-6 py-4 text-sm font-bold text-stone-600 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-sm font-bold text-stone-600 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-sm font-bold text-stone-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-sm font-bold text-stone-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-stone-900">{item.name}</td>
                  <td className="px-6 py-4 text-stone-600 capitalize">{item.category}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${item.stock < item.threshold ? 'text-red-600' : 'text-stone-900'}`}>
                        {item.stock}
                      </span>
                      <span className="text-stone-400 text-xs">/ min {item.threshold}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {item.stock < item.threshold ? (
                      <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
                        <CheckCircle className="w-3 h-3" /> Healthy
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateStock(item.id, item.stock + 10)}
                        className="p-2 text-stone-400 hover:text-orange-600 transition-colors"
                        title="Restock +10"
                      >
                        <RefreshCw className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const items = JSON.parse(order.items);
            return (
              <motion.div
                key={order.id}
                layout
                className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-orange-600">Order #{order.id}</span>
                      <span className="text-stone-300">•</span>
                      <span className="text-sm text-stone-500">{order.email}</span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {new Date(order.created_at).toLocaleString()}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateOrderStatus(order.id, 'received')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        order.status === 'received' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      <Clock className="w-4 h-4" /> Received
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'in_kitchen')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        order.status === 'in_kitchen' ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      <Pizza className="w-4 h-4" /> In Kitchen
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'sent_to_delivery')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        order.status === 'sent_to_delivery' ? 'bg-green-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      <Truck className="w-4 h-4" /> Delivered
                    </button>
                  </div>
                </div>

                <div className="bg-stone-50 p-4 rounded-xl mb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                    <div className="sm:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">Base</span>
                      <span className="text-sm font-bold text-stone-700">{items.base}</span>
                    </div>
                    <div className="sm:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">Sauce</span>
                      <span className="text-sm font-bold text-stone-700">{items.sauce}</span>
                    </div>
                    <div className="sm:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">Cheese</span>
                      <span className="text-sm font-bold text-stone-700">{items.cheese}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">Toppings</span>
                      <span className="text-sm font-bold text-stone-700">
                        {[...(items.veggies || []), ...(items.meat || [])].join(', ') || 'None'}
                      </span>
                    </div>
                  </div>
                </div>

                {order.address && (
                  <div className="mb-4 p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <span className="text-[10px] uppercase font-bold text-orange-400 block mb-1">Delivery Address</span>
                    <p className="text-sm text-stone-700">{order.address}</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-stone-500 text-sm">Payment ID: {order.payment_id}</span>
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
