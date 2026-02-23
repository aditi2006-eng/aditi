import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset instructions sent if email exists');
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200"
      >
        <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <KeyRound className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2 text-center">Forgot Password?</h2>
        <p className="text-stone-600 mb-6 text-center">No worries, we'll send you reset instructions.</p>

        {sent ? (
          <div className="text-center">
            <p className="text-green-600 font-medium mb-4">Check your email for the reset token.</p>
            <Link to="/reset-password" state={{ email }} className="text-orange-600 font-bold hover:underline">
              Go to Reset Page
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                className="w-full px-4 py-2 border border-stone-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Reset Token'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
