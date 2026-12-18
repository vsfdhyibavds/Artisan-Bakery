import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Calendar, Clock, CreditCard, CheckCircle2, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import OrderForm, { type OrderDetailsData } from '../components/order/OrderForm';
import CakeBuilder from '../components/order/CakeBuilder';
import PaymentForm from '../components/order/PaymentForm';
import { formatPrice } from '../lib/utils';
import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '../stores/authStore';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export default function Order() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { items: cartItems, updateQuantity, removeItem } = useCartStore();

  const [orderType, setOrderType] = useState('pickup');
  const [currentStep, setCurrentStep] = useState(1);
  const [showCakeBuilder, setShowCakeBuilder] = useState(false);
  const [orderDetails, setOrderDetails] = useState<OrderDetailsData | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(0);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax + (orderType === 'delivery' ? deliveryFee : 0);

  useEffect(() => {
    let cancelled = false;
    if (orderType === 'delivery' && orderDetails?.address) {
      api
        .calculateDeliveryFee(
          orderDetails.address,
          orderDetails.city || '',
          orderDetails.zipCode || '',
          subtotal
        )
        .then((res) => {
          if (!cancelled) setDeliveryFee(res.canDeliver ? res.deliveryFee : 0);
        })
        .catch(() => {
          if (!cancelled) setDeliveryFee(0);
        });
    } else {
      setDeliveryFee(0);
    }
    return () => {
      cancelled = true;
    };
  }, [orderType, orderDetails?.address, orderDetails?.city, orderDetails?.zipCode, subtotal]);

  const handleDetailsSubmitted = (data: OrderDetailsData) => {
    if (!user) {
      toast.error('Please sign in to complete your order — use the account icon in the menu');
      return;
    }
    setOrderDetails(data);
    setCurrentStep(3);
  };

  const handleOrderPlaced = (orderId: string) => {
    setPlacedOrderId(orderId);
    setCurrentStep(4);
  };

  const steps = [
    { number: 1, title: 'Review Cart', description: 'Check your items' },
    { number: 2, title: 'Order Details', description: 'Pickup/delivery info' },
    { number: 3, title: 'Payment', description: 'Complete your order' },
  ];

  const cartEmpty = cartItems.length === 0 && !placedOrderId;
  const effectiveStep = cartEmpty ? 1 : currentStep;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <section className="bg-primary-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-display font-bold text-center mb-8"
          >
            Complete Your Order
          </motion.h1>

          {/* Progress Steps */}
          <div className="flex justify-center">
            <div className="flex items-center space-x-8">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                        effectiveStep > step.number || placedOrderId
                          ? 'bg-green-500 text-white'
                          : effectiveStep >= step.number
                            ? 'bg-accent-500 text-white'
                            : 'bg-primary-600 text-primary-200'
                      }`}
                    >
                      {effectiveStep > step.number || placedOrderId ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        step.number
                      )}
                    </div>
                    <div className="ml-3 hidden sm:block">
                      <div className="text-sm font-medium">{step.title}</div>
                      <div className="text-xs text-primary-200">{step.description}</div>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-8 h-px bg-primary-600 ml-4"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {placedOrderId ? (
                <motion.div
                  key="confirmation"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center"
                >
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-3xl font-semibold text-gray-900 dark:text-white mb-3">
                    Order Confirmed!
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300 mb-2">
                    Thank you for your order. We've received it and started preparing.
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                    Order number: <span className="font-mono font-semibold">{placedOrderId.slice(0, 8)}</span>
                  </p>

                  {orderDetails && (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 mb-8 text-left space-y-3">
                      <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                        <Package className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        <span className="capitalize">{orderType}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                        <Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        <span>
                          {orderType === 'pickup' ? 'Pickup' : 'Delivery'} on{' '}
                          {orderDetails.pickupDate} at {orderDetails.pickupTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                        <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        <span>Total charged: {formatPrice(total)}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={() => navigate('/orders')} className="btn-primary">
                      Track Your Order
                    </button>
                    <button onClick={() => navigate('/menu')} className="btn-outline">
                      Continue Shopping
                    </button>
                  </div>
                </motion.div>
              ) : effectiveStep === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Your Cart
                      </h2>
                      <button
                        onClick={() => setShowCakeBuilder(true)}
                        className="btn-secondary text-sm"
                      >
                        + Custom Cake
                      </button>
                    </div>

                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <div
                          key={`${item.id}-${JSON.stringify(item.customizations ?? {})}`}
                          className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {item.name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {formatPrice(item.price)} each
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {formatPrice(item.price * item.quantity)}
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-red-500 hover:text-red-700 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {cartItems.length === 0 && (
                      <div className="text-center py-12">
                        <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                          Your cart is empty
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                          Add some delicious items to get started
                        </p>
                        <button
                          onClick={() => navigate('/menu')}
                          className="btn-primary"
                        >
                          Browse Menu
                        </button>
                      </div>
                    )}
                  </div>

                  {cartItems.length > 0 && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="btn-primary"
                      >
                        Continue to Order Details
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : effectiveStep === 2 ? (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <OrderForm
                    orderType={orderType}
                    setOrderType={setOrderType}
                    onNext={handleDetailsSubmitted}
                    onBack={() => setCurrentStep(1)}
                  />
                </motion.div>
              ) : orderDetails ? (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <PaymentForm
                    orderData={{
                      orderType,
                      pickupDate: orderDetails.pickupDate,
                      pickupTime: orderDetails.pickupTime,
                      specialInstructions: orderDetails.specialInstructions,
                      deliveryAddress:
                        orderType === 'delivery'
                          ? {
                              address: orderDetails.address || '',
                              city: orderDetails.city || '',
                              zipCode: orderDetails.zipCode || '',
                            }
                          : undefined,
                      customerEmail: orderDetails.email,
                      customerName: `${orderDetails.firstName} ${orderDetails.lastName}`,
                    }}
                    total={total}
                    onSuccess={handleOrderPlaced}
                    onBack={() => setCurrentStep(2)}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          {!placedOrderId && (
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-24">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                  Order Summary
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Tax</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  {orderType === 'delivery' && (
                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                      <span>Delivery Fee</span>
                      <span>
                        {orderDetails?.address
                          ? formatPrice(deliveryFee)
                          : 'Calculated at checkout'}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                    <div className="flex justify-between text-lg font-semibold text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Ready in 30-45 minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Order by 6 PM for same-day pickup</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cake Builder Modal */}
      {showCakeBuilder && (
        <CakeBuilder onClose={() => setShowCakeBuilder(false)} />
      )}
    </div>
  );
}
