import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Mail, ArrowRight, Pizza, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function Welcome() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleQuickAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const { data } = await api.post('/auth/quick-login', { email });
      login(data.token, data.user);
      toast.success('Welcome to SliceMaster!');
      navigate('/custom-pizza');
    } catch (error: any) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-600 font-bold text-sm mb-6">
            <Sparkles className="w-4 h-4" />
            Best Pizza in Town
          </div>
          <h1 className="text-5xl lg:text-7xl font-black text-stone-900 leading-tight mb-6">
            Craft Your <span className="text-orange-600">Perfect</span> Slice.
          </h1>
          <p className="text-xl text-stone-600 mb-8 leading-relaxed">
            No complicated logins. No long forms. Just enter your email and start building your dream pizza in seconds.
          </p>

          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-stone-900">30 Min Delivery</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600">
                <Pizza className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-stone-900">Fresh Ingredients</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-stone-900">Secure Payment</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-orange-900/5 border border-stone-100 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 -z-10" />
          
          <h2 className="text-2xl font-bold text-stone-900 mb-2">Get Started Instantly</h2>
          <p className="text-stone-500 mb-8">Enter your email to start building your pizza.</p>

          <form onSubmit={handleQuickAccess} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="email"
                required
                className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all text-lg"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 shadow-lg shadow-orange-600/20 disabled:opacity-50"
            >
              {loading ? 'Opening the Kitchen...' : 'Start Building Your Pizza'}
              <ArrowRight className="w-6 h-6" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-stone-100">
            <p className="text-center text-stone-500 text-sm">
              By continuing, you agree to our terms and will be signed in automatically.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Featured Pizzas Section */}
      <div className="mt-24">
        <h3 className="text-2xl font-bold text-stone-900 mb-8 text-center">Popular Combinations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: 'The Classic', desc: 'Thin Crust, Marinara, Mozzarella, Basil', img: 'https://picsum.photos/seed/pizza1/400/300' },
            { name: 'Veggie Paradise', desc: 'Wheat Base, Pesto, Mushrooms, Peppers', img: 'https://picsum.photos/seed/pizza2/400/300' },
            { name: 'Meat Lovers', desc: 'Thick Crust, BBQ, Pepperoni, Bacon', img: 'https://picsum.photos/seed/pizza3/400/300' },
          ].map((pizza, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              className="bg-white rounded-3xl overflow-hidden border border-stone-100 shadow-sm"
            >
              <img src={pizza.img} alt={pizza.name} className="w-full h-48 object-cover" referrerPolicy="no-referrer" />
              <div className="p-6">
                <h4 className="font-bold text-stone-900 mb-1">{pizza.name}</h4>
                <p className="text-sm text-stone-500">{pizza.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
