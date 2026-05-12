'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useCartStore } from '@/store/useCartStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { ShieldCheck, Truck, CreditCard, CheckCircle2, ChevronLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CheckoutPage() {
  const router = useRouter();
  const locale = useLocale();
  const { items, clearCart } = useCartStore();
  const { convert } = useCurrencyStore();
  const { user, token } = useAuthStore();
  
  const [loading, setLoading] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    zip: '',
    paymentMethod: 'cod', // cash on delivery
  });

  const total = items.reduce((acc, item) => acc + item.priceMk * item.quantity, 0);

  useEffect(() => {
    if (!token) {
      toast.error('Ве молиме најавете се за да го завршите купувањето');
      router.push(`/${locale}/login?redirect=checkout`);
    }
    if (items.length === 0 && !orderCompleted) {
      router.push(`/${locale}/cart`);
    }
  }, [token, items.length, orderCompleted, locale, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      setLoading(true);
      const orderData = {
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          priceMk: item.priceMk,
          variant: item.variant
        })),
        totalMk: total,
        address: `${formData.address}, ${formData.city}, ${formData.zip}`,
        phone: formData.phone,
      };

      await api.post('/orders', orderData);
      setOrderCompleted(true);
      clearCart();
      toast.success('Нарачката е успешно направена!');
    } catch (error) {
      console.error('Order creation error:', error);
      toast.error('Грешка при креирање на нарачката. Обидете се повторно.');
    } finally {
      setLoading(false);
    }
  };

  if (orderCompleted) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={48} />
        </div>
        <h1 className="text-4xl font-black uppercase italic mb-4 tracking-tight">Нарачката е примена!</h1>
        <p className="text-gray-600 max-w-md mb-10 font-medium">
          Ви благодариме за довербата. Вашата нарачка се процесира и ќе биде доставена во најбрз можен рок. Ќе добиете потврда на вашата е-пошта.
        </p>
        <Link
          href={`/${locale}`}
          className="bg-black text-white px-10 py-4 rounded-xl font-black uppercase italic tracking-widest hover:bg-red-600 transition shadow-xl"
        >
          Назад на почетна
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-20 text-black">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href={`/${locale}/cart`} className="p-2 hover:bg-white rounded-full transition text-gray-500 hover:text-red-600">
            <ChevronLeft size={24} />
          </Link>
          <h1 className="text-3xl font-black uppercase italic tracking-tight text-black">Наплата</h1>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-x-12">
          {/* Checkout Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Contact Info */}
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-black">
                <h2 className="text-xl font-black uppercase italic mb-6 flex items-center gap-3 text-black">
                  <span className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center text-sm not-italic">1</span>
                  Контакт информации
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Е-пошта</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                      placeholder="vasha@email.com"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Телефонски број</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                      placeholder="07X XXX XXX"
                    />
                  </div>
                </div>
              </section>

              {/* Shipping Address */}
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-black">
                <h2 className="text-xl font-black uppercase italic mb-6 flex items-center gap-3 text-black">
                  <span className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center text-sm not-italic">2</span>
                  Адреса за достава
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Име</label>
                    <input
                      type="text"
                      name="firstName"
                      required
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Презиме</label>
                    <input
                      type="text"
                      name="lastName"
                      required
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Адреса</label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                      placeholder="Улица и број"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Град</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Поштенски код</label>
                    <input
                      type="text"
                      name="zip"
                      required
                      value={formData.zip}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition text-black"
                    />
                  </div>
                </div>
              </section>

              {/* Payment Method */}
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-black">
                <h2 className="text-xl font-black uppercase italic mb-6 flex items-center gap-3 text-black">
                  <span className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center text-sm not-italic">3</span>
                  Начин на плаќање
                </h2>
                <div className="space-y-4">
                  <label className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition ${formData.paymentMethod === 'cod' ? 'border-red-600 bg-red-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleInputChange}
                      className="w-5 h-5 text-red-600 border-gray-300 focus:ring-red-500"
                    />
                    <div className="ml-4 flex items-center gap-3">
                      <Truck className={formData.paymentMethod === 'cod' ? 'text-red-600' : 'text-gray-400'} />
                      <div>
                        <p className="font-black uppercase text-sm italic text-black">Плаќање при достава</p>
                        <p className="text-xs text-gray-500 uppercase">Платете во готово кога ќе ја примите пратката</p>
                      </div>
                    </div>
                  </label>
                  <label className="flex items-center p-4 rounded-xl border-2 border-gray-100 opacity-50 cursor-not-allowed">
                    <input
                      type="radio"
                      disabled
                      className="w-5 h-5 text-gray-300 border-gray-200"
                    />
                    <div className="ml-4 flex items-center gap-3">
                      <CreditCard className="text-gray-400" />
                      <div>
                        <p className="font-black uppercase text-sm italic text-black">Картичка (Наскоро)</p>
                        <p className="text-xs text-gray-500 uppercase">Безбедно плаќање со кредитна/дебитна картичка</p>
                      </div>
                    </div>
                  </label>
                </div>
              </section>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 text-white py-6 rounded-2xl font-black uppercase italic tracking-widest hover:bg-red-700 transition shadow-xl shadow-red-100 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <>
                    Заврши нарачка
                    <ArrowRight size={24} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5 mt-12 lg:mt-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-8 text-black">
              <div className="p-8 bg-gray-900 text-white">
                <h2 className="text-xl font-black uppercase italic">Преглед на нарачка</h2>
              </div>
              <div className="p-8">
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 mb-8">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.variant}`} className="flex gap-4">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 shrink-0">
                        <Image src={item.image} alt={item.nameMk} fill className="object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm line-clamp-1 text-black uppercase">{locale === 'mk' ? item.nameMk : item.nameSq}</h4>
                        <p className="text-[10px] text-gray-500 mb-2 uppercase font-black">{item.variant}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase text-black">Кол: {item.quantity}</span>
                          <span className="font-black text-red-600">{convert(item.priceMk * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-100">
                  <div className="flex justify-between text-gray-500">
                    <span className="text-[10px] font-black uppercase">Вкупно производи</span>
                    <span className="font-black text-black">{convert(total)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span className="text-[10px] font-black uppercase">Достава</span>
                    <span className="text-green-600 font-black uppercase">Бесплатна</span>
                  </div>
                  <div className="flex justify-between items-end pt-4 border-t border-gray-100">
                    <span className="text-sm font-black uppercase italic text-black">За плаќање</span>
                    <span className="text-3xl font-black text-red-600 italic">{convert(total)}</span>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-3 text-gray-500">
                    <ShieldCheck size={18} className="text-green-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black">Безбедна наплата</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-500">
                    <Truck size={18} className="text-blue-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black">Брза достава низ цела Македонија</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
