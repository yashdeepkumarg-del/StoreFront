'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import PageLoader from '@/components/PageLoader';

import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Store, 
  User, 
  ShoppingBag, 
  X, 
  CheckCircle2, 
  Minus, 
  Plus, 
  ShieldAlert, 
  Phone,
  LogOut,
  LogIn,
  MapPin,
  Mail,
  Globe,
  Menu,
  ChevronRight,
  Sparkles,
  BookOpen,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import { useRestaurant, Coupon, MenuItem, OrderType } from '@/context/RestaurantContext';
import { apiClient, FooterApi, ContactUsApi } from '@/lib/apiClient';


export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    currentUser,
    logoutUser,
    gstRate,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    loginUser,
    activeRole,
    setActiveRole,
    tables,
    addReservation,
    coupons,
    addOrder,
    isCartOpen,
    setIsCartOpen,
    isReserveModalOpen,
    setIsReserveModalOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    selectedMenuItem,
    setSelectedMenuItem,
    setTrackingOrderId,
    wishlist,
    setWishlist
  } = useRestaurant();

  // Selected item customizer states
  const [selectedVariant, setSelectedVariant] = useState<MenuItem['variants'][0] | undefined>(undefined);
  const [selectedAddons, setSelectedAddons] = useState<MenuItem['addons']>([]);
  const [itemQuantity, setItemQuantity] = useState(1);

  React.useEffect(() => {
    if (selectedMenuItem) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setSelectedVariant(selectedMenuItem.variants.length > 0 ? selectedMenuItem.variants[0] : undefined);
      setSelectedAddons([]);
      setItemQuantity(1);
    }
  }, [selectedMenuItem]);

  // Table reservation form state
  const [resName, setResName] = useState(currentUser?.name || '');
  const [resPhone, setResPhone] = useState(currentUser?.phone || '');
  const [resEmail, setResEmail] = useState(currentUser?.email || '');
  const [resTable, setResTable] = useState('101');
  const [resDate, setResDate] = useState('2026-06-28');
  const [resTime, setResTime] = useState('19:00');
  const [resGuests, setResGuests] = useState(2);
  const [reservationSuccess, setReservationSuccess] = useState(false);

  // Checkout form state
  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [checkoutTable, setCheckoutTable] = useState('101');
  const [checkoutAddress, setCheckoutAddress] = useState(currentUser?.address || '');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [paymentMode, setPaymentMode] = useState<'Razorpay' | 'Cash on Delivery'>('Razorpay');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<any>(null);

  // Auth form state
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authName, setAuthName] = useState('');

    // Notifications
  const [notification, setNotification] = useState<string | null>(null);

  // Dynamic CMS Footer & Contact states
  const [footerData, setFooterData] = useState<FooterApi | null>(null);
  const [contactData, setContactData] = useState<ContactUsApi | null>(null);
   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setIsMobileMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    let isMounted = true;
    const fetchCmsFooter = async () => {
      try {
        const [footers, contacts] = await Promise.all([
          apiClient.fetchFooter(1),
          apiClient.fetchContactUs(1)
        ]);
        if (isMounted) {
          if (footers && footers.length > 0) {
            setFooterData(footers[0]);
          }
          if (contacts && contacts.length > 0) {
            setContactData(contacts[0]);
          }
        }
      } catch (err) {
        console.warn('Failed to load dynamic footer settings from CMS API:', err);
      }
    };
    fetchCmsFooter();
    return () => {
      isMounted = false;
    };
  }, []);
 

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddonToggle = (addon: { name: string; price: number }) => {
    setSelectedAddons(prev => 
      prev.some(a => a.name === addon.name)
        ? prev.filter(a => a.name !== addon.name)
        : [...prev, addon]
    );
  };

  const handleConfirmAddToCart = () => {
    if (!selectedMenuItem) return;
    addToCart(selectedMenuItem, itemQuantity, selectedVariant, selectedAddons);
    showNotification(`${selectedMenuItem.name} added to cart!`);
    setSelectedMenuItem(null);
  };

  // Calculations
  const cartSubtotal = cart.reduce((acc, item) => {
    const itemPrice = item.menuItem.price + (item.selectedVariant ? item.selectedVariant.price : 0);
    const addonsPrice = item.selectedAddons.reduce((sum, a) => sum + a.price, 0);
    return acc + (itemPrice + addonsPrice) * item.quantity;
  }, 0);

  const couponDiscount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? Math.min(cartSubtotal * (appliedCoupon.value / 100), appliedCoupon.code === 'FREEWELCOME' ? 100 : Infinity)
      : appliedCoupon.value
    : 0;

  const finalSubtotal = Math.max(0, cartSubtotal - couponDiscount);
  const gstAmount = Math.round(finalSubtotal * (gstRate / 100) * 100) / 100;
  const deliveryCharge = orderType === 'Delivery' ? 40 : 0;
  const cartTotal = Math.round((finalSubtotal + gstAmount + deliveryCharge) * 100) / 100;

  const handleApplyCoupon = (coupon: Coupon) => {
    if (cartSubtotal < coupon.minOrderValue) {
      showNotification(`Minimum order of ₹${coupon.minOrderValue} required!`);
      return;
    }
    setAppliedCoupon(coupon);
    showNotification(`Coupon ${coupon.code} applied successfully!`);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showNotification('Please log in to complete your checkout');
      return;
    }
    if (cart.length === 0) return;

    if (paymentMode === 'Razorpay') {
      setIsProcessingPayment(true);
      setTimeout(() => {
        setIsProcessingPayment(false);
        processOrderPlacement();
      }, 2500);
    } else {
      processOrderPlacement();
    }
  };

  const processOrderPlacement = () => {
    const orderDetails = {
      items: cart,
      customerName: currentUser?.name || 'Guest User',
      customerPhone: currentUser?.phone || '',
      customerEmail: currentUser?.email,
      customerAddress: orderType === 'Delivery' ? checkoutAddress : undefined,
      tableNumber: orderType === 'Dine In' ? checkoutTable : undefined,
      orderType,
      status: 'Received' as const,
      paymentStatus: (paymentMode === 'Razorpay' ? 'Paid' : 'Pending') as 'Paid' | 'Pending',
      paymentMode,
      couponCode: appliedCoupon?.code,
      couponDiscount,
      gst: gstAmount,
      subtotal: cartSubtotal,
      total: cartTotal
    };

    const placed = addOrder(orderDetails);
    setLastPlacedOrder(placed);
    setTrackingOrderId(placed.id);
    setPaymentSuccess(true);
    clearCart();
    setAppliedCoupon(null);
  };

  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addReservation({
      customerName: resName,
      customerPhone: resPhone,
      customerEmail: resEmail,
      tableNumber: resTable,
      date: resDate,
      time: resTime,
      guests: resGuests
    });
    setReservationSuccess(true);
    setTimeout(() => {
      setReservationSuccess(false);
      setIsReserveModalOpen(false);
    }, 3000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName || !authEmail || !authPhone) return;
    loginUser(authEmail, authPhone, authName);
    setIsAuthModalOpen(false);
    showNotification(`Welcome back, ${authName}!`);
  };

  return (
    <div id="customer-website-root" className="min-h-screen flex flex-col bg-stone-50 text-stone-900 selection:bg-orange-600 selection:text-white relative">
      
      {/* Dynamic Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-stone-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 border border-stone-800"
          >
            <CheckCircle2 className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-medium">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

       {/* Main Glass Navbar */}
      <header id="main-nav" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-sm w-full m-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <div className="bg-orange-600 p-2 sm:p-2.5 rounded-2xl shadow-lg shadow-orange-600/20 text-white">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-stone-900 block leading-none">STOREFRONT</span>
              <span className="text-[9px] sm:text-[10px] font-mono tracking-widest uppercase text-orange-600 font-bold block mt-0.5">Retail Store</span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link href="/" className={`font-medium transition-all text-sm ${pathname === '/' ? 'text-orange-600 font-semibold' : 'text-stone-600 hover:text-orange-600'}`}>Home</Link>
            <Link href="/menu" className={`font-medium transition-all text-sm ${pathname.startsWith('/menu') || pathname.startsWith('/shop') ? 'text-orange-600 font-semibold' : 'text-stone-600 hover:text-orange-600'}`}>Shop</Link>
            <Link href="/orders" className={`font-medium transition-all text-sm ${pathname.startsWith('/orders') ? 'text-orange-600 font-semibold' : 'text-stone-600 hover:text-orange-600'}`}>Track Order</Link>
            <Link href="/#gallery" className="font-medium transition-all text-sm text-stone-600 hover:text-orange-600">Gallery</Link>
            <Link href="/#reviews" className="font-medium transition-all text-sm text-stone-600 hover:text-orange-600">Reviews</Link>
            <Link href="/#about" className="font-medium transition-all text-sm text-stone-600 hover:text-orange-600">About Us</Link>
            <Link href="/#faq" className="font-medium transition-all text-sm text-stone-600 hover:text-orange-600">FAQ</Link>
            <Link href="/#contact" className="font-medium transition-all text-sm text-stone-600 hover:text-orange-600">Contact Us</Link>
          </nav>

          {/* Auth Controls & Call Action */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser?.isLoggedIn ? (
              <>
                {/* Desktop view: Profile & Logout buttons */}
                <div className="hidden md:flex items-center gap-2">
                  <Link 
                    href="/profile" 
                    className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-xl text-xs font-bold transition-all border border-orange-200 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-orange-600" />
                    <span>{currentUser.name}</span>
                  </Link>
                  <button
                    onClick={() => {
                      logoutUser();
                      showNotification('Logged out successfully');
                      router.push('/login');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition-all border border-red-200 cursor-pointer"
                    title="Log Out Session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>

                {/* Mobile view: Replaced with Menu Bar icon button */}
                <button
                  id="mobile-menu-btn"
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="flex lg:hidden items-center justify-center p-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 shadow-sm transition-all cursor-pointer"
                  aria-label="Open mobile navigation menu"
                  title="Menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
                >
                  <LogIn className="w-3.5 h-3.5 text-orange-500" />
                  <span>Sign In / Login</span>
                </Link>
                {/* Mobile Menu Icon for Guest */}
                <button
                  id="mobile-menu-guest-btn"
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="flex lg:hidden items-center justify-center p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-all cursor-pointer"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            )}

            <a 
              href="tel:+919548211042"
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
          </div>
        </div>
      </header>

      {/* NESTED CUSTOMER PAGES */}
      <main className="flex-grow">
           <Suspense fallback={<PageLoader theme="light" message="Loading StoreFront page..." />}>
          {children}
        </Suspense>
      </main>

       {/* DYNAMIC CMS FOOTER */}
      <footer className="bg-stone-950 text-stone-400 border-t border-stone-900 py-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Column 1: Brand overview and dynamic social links */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="bg-orange-600 p-2 rounded-xl text-white shadow-md shadow-orange-600/30">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-white block">STOREFRONT</span>
                <span className="text-[10px] font-mono tracking-widest text-orange-400 uppercase">Flagship Retail Store</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed max-w-md text-stone-300">
              {footerData?.description || 'Modern multi-category retail store and integrated POS platform. Shop everyday essentials, electronics, apparel, and lifestyle products with fast store pickup or doorstep delivery.'}
            </p>

            {/* Dynamic Social Links from CMS */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {footerData?.facebookUrl && (
                <a
                  href={footerData.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  <span>Facebook</span>
                </a>
              )}
              {footerData?.instagramUrl && (
                <a
                  href={footerData.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-pink-400" />
                  <span>Instagram</span>
                </a>
              )}
              {footerData?.twitterUrl && (
                <a
                  href={footerData.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-sky-400" />
                  <span>Twitter / X</span>
                </a>
              )}
              {footerData?.youtubeUrl && (
                <a
                  href={footerData.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-red-400" />
                  <span>YouTube</span>
                </a>
              )}
              {footerData?.linkedInUrl && (
                <a
                  href={footerData.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-500" />
                  <span>LinkedIn</span>
                </a>
              )}
              {!footerData?.facebookUrl && !footerData?.instagramUrl && !footerData?.twitterUrl && !footerData?.youtubeUrl && (
                <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>100% Genuine Products • Verified Retail</span>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Highlights & Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-orange-600 rounded-full inline-block" />
              Store Highlights
            </h4>
            <ul className="text-xs space-y-2.5 font-mono text-stone-300">
              <li><Link href="/menu" className="hover:text-orange-400 transition-colors">• Featured New Arrivals</Link></li>
              <li><Link href="/menu" className="hover:text-orange-400 transition-colors">• Everyday Essentials</Link></li>
              <li><Link href="/menu" className="hover:text-orange-400 transition-colors">• Electronics & Accessories</Link></li>
              <li><Link href="/orders" className="hover:text-orange-400 transition-colors">• Track Your Order</Link></li>
              <li><Link href="/cart" className="hover:text-orange-400 transition-colors">• View Shopping Bag</Link></li>
            </ul>
          </div>

          {/* Column 3: Dynamic Contact Details from CMS */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-orange-600 rounded-full inline-block" />
              Contact Details
            </h4>
            <ul className="text-xs space-y-3 font-mono">
              <li className="flex items-start gap-2 text-stone-300">
                <Phone className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span>{contactData?.phoneNumber || '+91 95482 11042'}</span>
              </li>
              <li className="flex items-start gap-2 text-stone-300">
                <Mail className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span className="break-all">{contactData?.email || 'support@storefront.local'}</span>
              </li>
              <li className="flex items-start gap-2 text-stone-300">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{contactData?.address || 'D-45, Green Park Main, New Delhi'}</span>
              </li>
              {contactData?.workingHours && (
                <li className="text-[11px] text-orange-400/90 pt-1 border-t border-stone-900">
                  Hours: {contactData.workingHours}
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Dynamic Copyright & Compliance */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-stone-400">
          <p>{footerData?.copyrightText || '© 2026 StoreFront Retail Enterprises. All rights reserved.'}</p>
          <div className="flex items-center gap-4 text-[10px] text-stone-400">
            <span>Verified Storefront</span>
            <span>•</span>
            <span>GST Registered</span>
            <span>•</span>
            <span className="text-orange-400 font-semibold">Easy Returns & Exchanges</span>
          </div>
        </div>
      </footer>

      {/* STAFF PORTAL FLOATING ROUTE */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => {
            setActiveRole('admin');
            router.push('/admin/dashboard');
          }}
          className="flex items-center gap-2 px-4 py-3 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-full shadow-2xl transition-all font-sans font-semibold text-xs border border-stone-800 tracking-wide cursor-pointer"
        >
          <ShieldAlert className="w-4 h-4 text-orange-500 animate-pulse" />
          Staff Portal
        </button>
      </div>

      {/* ITEM DETAILS & CUSTOMIZATION MODAL */}
      <AnimatePresence>
        {selectedMenuItem && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-stone-200 rounded-[32px] overflow-hidden max-w-lg w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedMenuItem(null)}
                className="absolute top-4 right-4 p-2 bg-stone-900/60 text-white rounded-full hover:bg-orange-600 transition-all z-10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="h-48 bg-stone-100 relative">
                <img 
                  src={selectedMenuItem.image} 
                  alt={selectedMenuItem.name} 
                  className="w-full h-full object-cover"
                />
                {selectedMenuItem.itemCode && (
                  <div className="absolute top-4 left-4">
                    <span className="px-2.5 py-1 rounded bg-stone-900/80 text-[10px] font-mono font-bold uppercase tracking-wider text-white shadow-md">
                      SKU: {selectedMenuItem.itemCode}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-6 max-h-[400px] overflow-y-auto">
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-2xl text-stone-900">{selectedMenuItem.name}</h3>
                  <p className="text-stone-500 text-xs leading-relaxed">{selectedMenuItem.description}</p>
                </div>

                {/* Variants Selector */}
                {selectedMenuItem.variants.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase text-stone-400">Select Variant</p>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedMenuItem.variants.map((v) => (
                        <div 
                          key={v.name}
                          onClick={() => setSelectedVariant(v)}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedVariant?.name === v.name ? 'border-orange-500 bg-orange-50/20' : 'border-stone-100 hover:border-stone-200'}`}
                        >
                          <p className="font-bold text-xs text-stone-800">{v.name}</p>
                          <p className="text-orange-600 font-mono text-xs font-semibold mt-0.5">+₹{v.price}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add-ons Selector */}
                {selectedMenuItem.addons.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase text-stone-400">Choose Add-ons</p>
                    <div className="space-y-2">
                      {selectedMenuItem.addons.map((addon) => {
                        const isChecked = selectedAddons.some(a => a.name === addon.name);
                        return (
                          <div 
                            key={addon.name}
                            onClick={() => handleAddonToggle(addon)}
                            className={`p-3 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${isChecked ? 'bg-stone-50 border-stone-800' : 'border-stone-100 hover:border-stone-200'}`}
                          >
                            <span className="font-medium text-xs text-stone-800">{addon.name}</span>
                            <span className="font-mono text-xs text-stone-600">+₹{addon.price}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity adjustments */}
                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                  <p className="text-[10px] font-mono font-bold uppercase text-stone-400">Total Price</p>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xl font-bold text-stone-900">
                      ₹{(selectedMenuItem.price + (selectedVariant?.price || 0) + selectedAddons.reduce((sum, a) => sum + a.price, 0)) * itemQuantity}
                    </span>
                    <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden bg-stone-50">
                      <button onClick={() => setItemQuantity(q => Math.max(1, q - 1))} className="p-2 hover:bg-stone-100 text-stone-600"><Minus className="w-3 h-3" /></button>
                      <span className="font-mono font-bold px-3 text-sm text-stone-800">{itemQuantity}</span>
                      <button onClick={() => setItemQuantity(q => q + 1)} className="p-2 hover:bg-stone-100 text-stone-600"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-stone-50 border-t border-stone-100 flex gap-3">
                <button 
                  onClick={() => setSelectedMenuItem(null)}
                  className="w-1/3 py-3 border border-stone-300 rounded-2xl text-xs font-bold text-stone-600 hover:bg-white transition-all cursor-pointer"
                >
                  Close
                </button>
                <button 
                  onClick={handleConfirmAddToCart}
                  className="w-2/3 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Order Cart
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ONLINE TABLE RESERVATION MODAL (Hidden in Retail Mode) */}
      {false && isReserveModalOpen && (
        <div />
      )}
           {/* Mobile Navigation Sidebar Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div id="mobile-sidebar-drawer" className="fixed inset-0 z-50 lg:hidden flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm"
            />

            {/* Sliding Drawer Container */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-[300px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto z-10 border-l border-stone-200"
            >
              <div>
                {/* Header */}
                <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/80">
                  <div className="flex items-center gap-2">
                    <div className="bg-orange-600 p-2 rounded-xl text-white shadow-md shadow-orange-600/30">
                      <Store className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-display text-base font-black tracking-tight text-stone-900 block leading-none">STOREFRONT</span>
                      <span className="text-[9px] font-mono tracking-widest uppercase text-orange-600 font-bold block mt-0.5">Retail Store</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-200/60 transition-all cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* User Profile Card inside Mobile Drawer */}
                {currentUser?.isLoggedIn ? (
                  <div className="p-3.5 mx-3 my-3 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200/60 shadow-xs space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-orange-600/20 shrink-0">
                        {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-stone-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-stone-500 truncate font-mono">{currentUser.phone || currentUser.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-orange-200/50">
                      <Link
                        href="/profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 bg-white text-orange-800 rounded-xl text-xs font-bold hover:bg-orange-100 transition-all border border-orange-200 shadow-xs cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-orange-600" />
                        <span>Profile</span>
                      </Link>
                      <button
                        onClick={() => {
                          logoutUser();
                          setIsMobileMenuOpen(false);
                          showNotification('Logged out successfully');
                          router.push('/login');
                        }}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 bg-white text-red-700 rounded-xl text-xs font-bold hover:bg-red-50 transition-all border border-red-200 shadow-xs cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 m-3 bg-stone-900 text-white rounded-2xl space-y-2.5 shadow-md">
                    <p className="text-xs text-stone-300">Sign in to shop products, track orders & manage your wishlist.</p>
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 py-2 px-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      Sign In / Login
                    </Link>
                  </div>
                )}

                {/* Header Navigation Options from Landing Page */}
                <div className="px-3 py-2 space-y-1">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 px-3 block mb-1">
                    Navigation
                  </span>

                  <Link
                    href="/"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${pathname === '/' ? 'bg-orange-600 text-white shadow-md' : 'text-stone-700 hover:bg-stone-100'}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4" /> Home
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${pathname.startsWith('/menu') || pathname.startsWith('/shop') ? 'bg-orange-600 text-white shadow-md' : 'text-stone-700 hover:bg-stone-100'}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <ShoppingBag className="w-4 h-4" /> Shop Catalog
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/orders"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${pathname.startsWith('/orders') ? 'bg-orange-600 text-white shadow-md' : 'text-stone-700 hover:bg-stone-100'}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <ShoppingBag className="w-4 h-4" /> Track Order
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/#gallery"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-orange-600" /> Gallery
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/#reviews"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4 text-amber-500" /> Reviews
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/#about"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-blue-600" /> About Us
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/#faq"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle className="w-4 h-4 text-emerald-600" /> FAQ
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>

                  <Link
                    href="/#contact"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-red-500" /> Contact Us
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </div>
              </div>

              {/* Quick Call & Footer note inside drawer */}
              <div className="p-4 border-t border-stone-100 bg-stone-50 space-y-2">
                <a
                  href="tel:+919548211042"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" /> Call: +91 95482 11042
                </a>
                <p className="text-[10px] text-center text-stone-400 font-mono">Open Daily 11:00 AM - 11:00 PM</p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
  
