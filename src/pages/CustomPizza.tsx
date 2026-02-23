import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Check, ShoppingCart, Pizza, Droplets, CircleDashed, Leaf, Flame } from 'lucide-react';

const steps = [
  { id: 'base', name: 'Base', icon: Pizza },
  { id: 'sauce', name: 'Sauce', icon: Droplets },
  { id: 'cheese', name: 'Cheese', icon: CircleDashed },
  { id: 'veggies', name: 'Veggies', icon: Leaf },
  { id: 'meat', name: 'Meat', icon: Flame },
];

export default function CustomPizza() {
  const [currentStep, setCurrentStep] = useState(0);
  const [inventory, setInventory] = useState<any[]>([]);
  const [selection, setSelection] = useState<any>({
    base: '',
    sauce: '',
    cheese: '',
    veggies: [],
    meat: [],
  });
  const [address, setAddress] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const { data } = await api.get('/inventory');
        setInventory(data);
      } catch (error) {
        toast.error('Failed to load ingredients');
      }
    };
    fetchInventory();
  }, []);

  const currentCategory = steps[currentStep].id;
  const options = inventory.filter(item => item.category === (currentCategory === 'veggies' ? 'veggie' : currentCategory));

  const handleSelect = (name: string) => {
    const isMultiple = currentCategory === 'veggies' || currentCategory === 'meat';
    
    if (isMultiple) {
      setSelection((prev: any) => {
        const currentList = prev[currentCategory] || [];
        const isAlreadySelected = currentList.includes(name);
        
        const newList = isAlreadySelected
          ? currentList.filter((item: string) => item !== name)
          : [...currentList, name];
          
        return {
          ...prev,
          [currentCategory]: newList
        };
      });
    } else {
      setSelection((prev: any) => ({
        ...prev,
        [currentCategory]: name
      }));
    }
  };

  const isStepValid = () => {
    if (currentCategory === 'veggies' || currentCategory === 'meat') return true;
    return !!selection[currentCategory];
  };

  const calculateTotal = () => {
    const basePrice = 399;
    const veggiePrice = (selection.veggies?.length || 0) * 20;
    const meatPrice = (selection.meat?.length || 0) * 40;
    return basePrice + veggiePrice + meatPrice;
  };

  const handlePayment = async () => {
    if (!address.trim()) {
      toast.error('Please enter a delivery address');
      return;
    }
    const total = calculateTotal();
    try {
      const { data: orderData } = await api.post('/orders/create-payment', { amount: total });
      
      // If backend returned a mock order (due to missing/invalid keys), simulate success
      if (orderData.isMock) {
        toast.success('Test Mode: Simulating successful payment...');
        try {
          await api.post('/orders', {
            userId: user?.id,
            items: selection,
            total,
            paymentId: 'pay_mock_' + Date.now(),
            address
          });
          toast.success('Order placed successfully!');
          setAddress('');
          navigate('/dashboard');
        } catch (error) {
          toast.error('Failed to save order');
        }
        return;
      }

      const options = {
        key: (process.env as any).RAZORPAY_KEY_ID || 'rzp_test_dummy',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'SliceMaster',
        description: 'Custom Pizza Order',
        order_id: orderData.id,
        handler: async (response: any) => {
          try {
            await api.post('/orders', {
              userId: user?.id,
              items: selection,
              total,
              paymentId: response.razorpay_payment_id,
              address
            });
            toast.success('Order placed successfully!');
            setAddress('');
            navigate('/dashboard');
          } catch (error) {
            toast.error('Failed to save order');
          }
        },
        prefill: {
          email: user?.email,
        },
        theme: {
          color: '#ea580c',
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error('Payment initialization failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-stone-200 -translate-y-1/2 -z-10" />
        <div 
          className="absolute top-1/2 left-0 h-1 bg-orange-600 -translate-y-1/2 -z-10 transition-all duration-500" 
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx <= currentStep;
          const isCurrent = idx === currentStep;
          
          return (
            <div key={step.id} className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 border-4 ${
                isCurrent ? 'bg-orange-600 border-orange-200 text-white scale-110' : 
                isActive ? 'bg-orange-600 border-orange-200 text-white' : 'bg-white border-stone-200 text-stone-400'
              }`}>
                {isActive && idx < currentStep ? <Check className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-orange-600' : 'text-stone-400'}`}>
                {step.name}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200"
            >
              <h2 className="text-2xl font-bold text-stone-900 mb-6 flex items-center gap-2">
                Choose your {steps[currentStep].name}
                <span className="text-stone-400 text-sm font-normal">(Select {currentCategory === 'veggies' || currentCategory === 'meat' ? 'multiple' : 'one'})</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {options.map((option) => {
                  const isSelected = Array.isArray(selection[currentCategory]) 
                    ? selection[currentCategory].includes(option.name)
                    : selection[currentCategory] === option.name;
                  
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelect(option.name)}
                      disabled={option.stock <= 0}
                      className={`p-4 rounded-2xl border-2 text-left transition-all relative ${
                        isSelected ? 'border-orange-600 bg-orange-50' : 'border-stone-100 hover:border-stone-200 bg-stone-50'
                      } ${option.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <span className="block font-bold text-stone-900">{option.name}</span>
                      <span className="text-xs text-stone-500">{option.stock > 0 ? `${option.stock} in stock` : 'Out of stock'}</span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between mt-12">
                <button
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  disabled={currentStep === 0}
                  className="flex items-center gap-2 text-stone-600 font-bold disabled:opacity-30"
                >
                  <ChevronLeft className="w-5 h-5" /> Back
                </button>
                {currentStep < steps.length - 1 ? (
                  <button
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    disabled={!isStepValid()}
                    className="bg-stone-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-stone-800 transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    Next Step <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={handlePayment}
                    disabled={!isStepValid()}
                    className="bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    Checkout <ShoppingCart className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-stone-900 text-white p-8 rounded-3xl sticky top-24">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" /> Your Pizza
            </h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-stone-400">Base</span>
                <span className="font-medium">{selection.base || 'Not selected'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-400">Sauce</span>
                <span className="font-medium">{selection.sauce || 'Not selected'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-400">Cheese</span>
                <span className="font-medium">{selection.cheese || 'Not selected'}</span>
              </div>
              <div className="text-sm">
                <span className="text-stone-400 block mb-1">Veggies</span>
                <div className="flex flex-wrap gap-1">
                  {selection.veggies.length > 0 ? selection.veggies.map((v: string) => (
                    <span key={v} className="bg-stone-800 px-2 py-0.5 rounded text-[10px]">{v}</span>
                  )) : <span className="text-stone-500 italic">None</span>}
                </div>
              </div>
              <div className="text-sm">
                <span className="text-stone-400 block mb-1">Meat</span>
                <div className="flex flex-wrap gap-1">
                  {selection.meat.length > 0 ? selection.meat.map((m: string) => (
                    <span key={m} className="bg-stone-800 px-2 py-0.5 rounded text-[10px]">{m}</span>
                  )) : <span className="text-stone-500 italic">None</span>}
                </div>
              </div>
            </div>

            <div className="border-t border-stone-800 pt-6">
              <div className="mb-6">
                <label className="block text-stone-400 text-xs font-bold uppercase tracking-wider mb-2">Delivery Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your full address..."
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl p-3 text-sm text-white placeholder:text-stone-500 focus:ring-2 focus:ring-orange-500 outline-none resize-none h-24"
                />
              </div>
              <div className="flex justify-between items-end">
                <span className="text-stone-400 text-sm">Total Amount</span>
                <span className="text-3xl font-bold text-orange-500">₹{calculateTotal()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
