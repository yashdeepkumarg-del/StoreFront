'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { 
  Star, 
  ArrowRight, 
  Package, 
  Clock, 
  Truck, 
  Gift, 
  Plus, 
  ShoppingBag, 
  Heart, 
  ExternalLink, 
  Phone, 
  Mail,
  MapPin,
  MessageSquare,
  Camera,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
  Maximize2
} from 'lucide-react';
import { useRestaurant, MenuItem } from '@/context/RestaurantContext';
import { HeroSectionApi, FAQApi, AboutUsApi, ContactUsApi, GalleryApi, apiClient } from '@/lib/apiClient';


export default function HomeFeature() {
  const router = useRouter();
  const { 
    categories,
    menuItems, 
    reviews, 
    wishlist, 
    setWishlist,
    setIsReserveModalOpen,
    setSelectedMenuItem,
    addReview
  } = useRestaurant();

  // Dynamic CMS States
  const [heroList, setHeroList] = useState<HeroSectionApi[]>([]);
  const [cmsFaqs, setCmsFaqs] = useState<FAQApi[]>([]);
  const [aboutList, setAboutList] = useState<AboutUsApi[]>([]);
  const [contactList, setContactList] = useState<ContactUsApi[]>([]);
   const [galleryList, setGalleryList] = useState<GalleryApi[]>([]);
  const [activeLightboxImage, setActiveLightboxImage] = useState<GalleryApi | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Fetch dynamic CMS Hero section, FAQs, About Us, Contact Us, and Gallery on mount
  useEffect(() => {
    let isMounted = true;
    async function loadCmsData() {
      try {
          const [heroes, faqs, abouts, contacts, galleries] = await Promise.all([
          apiClient.fetchHeroSection(1),
          apiClient.fetchFaqs(1),
          apiClient.fetchAboutUs(1),
          apiClient.fetchContactUs(1),
          apiClient.fetchGalleries(1)
        ]);
        if (isMounted) {
          if (Array.isArray(heroes) && heroes.length > 0) {
            setHeroList(heroes);
          }
          if (Array.isArray(faqs) && faqs.length > 0) {
            setCmsFaqs(faqs);
          }
          if (Array.isArray(abouts) && abouts.length > 0) {
            setAboutList(abouts);
          }
          if (Array.isArray(contacts) && contacts.length > 0) {
            setContactList(contacts);
          }
            if (Array.isArray(galleries) && galleries.length > 0) {
            setGalleryList(galleries);
          }
        }
      } catch (e) {
        console.warn('Customer home CMS fetch warning:', e);
      }
    }
    loadCmsData();
    return () => { isMounted = false; };
  }, []);

  // Map 3 Bento slots from CMS heroList
  const hero1 = heroList[0] || {
    title: 'Everyday Essentials & Modern Retail, All In One Store.',
    subtitle: 'Flagship Multi-Category Retail Store',
    description: 'Shop curated electronics, home essentials, groceries, and lifestyle accessories with real-time stock, instant checkout, and fast local delivery.',
    buttonText: 'Shop Product Catalog',
    buttonUrl: '/menu',
    imageUrl: ''
  };

  const hero2 = heroList[1] || {
    title: 'Express Dispatch & Store Pickup',
    subtitle: 'Same-Day Fulfillment',
    description: 'Order online for quick doorstep delivery or pick up packed items directly from our store counter.',
    buttonText: 'Same-Day • Free > ₹499',
    buttonUrl: '/menu',
    imageUrl: ''
  };

   const hero3 = heroList[2] || {
    title: '10% First Order Discount',
    subtitle: 'First-Time Shopper Perk',
    description: 'First time shopping at StoreFront? Enjoy an automatic 10% welcome discount applied directly at checkout!',
    buttonText: 'Shop with 10% Off',
    buttonUrl: '/menu',
    imageUrl: ''
  };

  const extraHeroes = heroList.slice(3);
   // Dynamic About Us & Contact Us mapped from CMS
  const activeAbout = aboutList[0] || {
    title: 'Delivering trusted retail quality & fair pricing since 1998.',
    content: 'Committed to reliable everyday shopping, StoreFront brings together verified brands, transparent pricing, real-time inventory tracking, and effortless customer support across both online and in-store counters.',
    imageUrl: ''
  };

  const activeContact = contactList[0] || {
    address: 'D-45, Green Park Main, New Delhi',
    phoneNumber: '+91 95482 11042',
    email: 'contact@storefront.local',
    website: 'https://maps.google.com',
    workingHours: 'Monday - Sunday: 9:30 AM - 10:00 PM'
  };

  const handleHeroCta = (url?: string, defaultUrl: string = '/menu') => {
    const target = (url || defaultUrl).trim();
    if (!target) {
      router.push('/menu');
      return;
    }
    if (target.startsWith('#')) {
      if (target === '#reservation' || target === '#book-table') {
        setIsReserveModalOpen(true);
      } else {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    if (target.startsWith('tel:') || target.startsWith('mailto:') || target.startsWith('http')) {
      window.location.href = target;
      return;
    }
    router.push(target);
  };

  const handleCopyCoupon = (codeText?: string, url?: string) => {
    const raw = (codeText || 'FREEWELCOME').replace(/^Code:\s*/i, '').trim();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(raw);
      setCopiedCoupon(true);
      setTimeout(() => setCopiedCoupon(false), 2500);
    } else {
      handleHeroCta(url, '/menu');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) return;
    addReview({
      name: newReviewName,
      rating: newReviewRating,
      comment: newReviewComment
    });
    setNewReviewName('');
    setNewReviewComment('');
    setNewReviewRating(5);
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  const handleToggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleOpenItemDetails = (item: MenuItem) => {
    setSelectedMenuItem(item);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-16 pb-20"
    >
      {/* Modern Dynamic Bento Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 animate-fade-in-up">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column (Slot 1): Big Statement - Top Rated Restaurant & Pure Bhojanalay */}
          <div className="lg:col-span-7 bg-orange-600 rounded-[32px] p-8 sm:p-12 text-white flex flex-col justify-between overflow-hidden relative shadow-2xl shadow-orange-600/10 min-h-[450px]">
            {hero1.imageUrl && (
              <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25"
                style={{ backgroundImage: `url(${hero1.imageUrl})` }}
              />
            )}
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-orange-500/30 blur-3xl" />
            
            <div className="space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full border border-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                {hero1.subtitle || 'Flagship Multi-Category Retail Store'}
              </div>
              
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
                {hero1.title}
              </h1>
              
              <p className="text-orange-50/95 max-w-lg text-base sm:text-lg leading-relaxed font-normal">
                {hero1.description}
              </p>
            </div>

            <div className="pt-8 flex flex-wrap gap-4 relative z-10">
              <button 
                onClick={() => handleHeroCta(hero1.buttonUrl, '/menu')}
                className="px-6 py-3.5 bg-white text-orange-600 font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
              >
                {hero1.buttonText || 'Shop Product Catalog'}
                <ArrowRight className="w-4 h-4" />
              </button>
              
              <button 
                onClick={() => router.push('/orders')}
                className="px-6 py-3.5 bg-orange-700/50 hover:bg-orange-700/80 border border-orange-400/30 font-bold rounded-2xl backdrop-blur-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Package className="w-4 h-4" />
                Track Your Order
              </button>
            </div>
          </div>

          {/* Right Column (Slots 2 & 3): Mini Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            
            {/* Visual Card 1 (Slot 2): Express Order */}
            <div 
              onClick={() => handleHeroCta(hero2.buttonUrl, '/menu')}
              className="bg-stone-900 text-white rounded-[32px] p-8 flex flex-col justify-between relative overflow-hidden shadow-xl min-h-[210px] cursor-pointer hover:border-orange-500/40 border border-stone-800 transition-all group"
            >
              {hero2.imageUrl && (
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-10 group-hover:opacity-20 transition-all"
                  style={{ backgroundImage: `url(${hero2.imageUrl})` }}
                />
              )}
              <div className="absolute top-0 right-0 w-44 h-44 opacity-20 pointer-events-none">
                <svg className="w-full h-full text-orange-500" fill="currentColor" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" fill="none" />
                </svg>
              </div>
              <div className="space-y-2 relative z-10">
                <span className="text-[10px] font-mono tracking-widest text-orange-500 font-bold uppercase">
                  {hero2.subtitle || 'Express Order'}
                </span>
                <h3 className="font-display text-2xl font-bold tracking-tight group-hover:text-orange-400 transition-all">
                  {hero2.title}
                </h3>
                <p className="text-stone-400 text-xs leading-relaxed max-w-xs line-clamp-2">
                  {hero2.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 text-xs font-mono text-stone-300 relative z-10">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-500" />
                    {hero2.buttonText || '35 Mins'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-orange-500" /> Free &gt; ₹300
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-orange-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
            </div>

            {/* Visual Card 2 (Slot 3): Limited Coupon
            <div className="bg-white border border-stone-200 rounded-[32px] p-8 flex flex-col justify-between shadow-lg relative min-h-[210px] hover:border-orange-300 transition-all"> */}
              {/* Visual Card 2 (Slot 3): 10% First Order Discount */}
            <div 
              onClick={() => handleHeroCta(hero3.buttonUrl, '/menu')}
              className="bg-white border border-stone-200 rounded-[32px] p-8 flex flex-col justify-between shadow-lg relative min-h-[210px] hover:border-orange-400 hover:shadow-xl transition-all cursor-pointer group"
            >
             
              {hero3.imageUrl && (
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-5 rounded-[32px]"
                  style={{ backgroundImage: `url(${hero3.imageUrl})` }}
                />
              )}
              {/* <div className="space-y-2 relative z-10">
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold uppercase">
                  <Gift className="w-3 h-3 text-amber-700" /> 
                  {hero3.subtitle || 'Limited Coupon'}
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-stone-900">
                  {hero3.title}
                </h3>
                <p className="text-stone-500 text-xs line-clamp-2">
                  {hero3.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 relative z-10">
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(hero3.buttonText, hero3.buttonUrl)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-800 font-mono bg-stone-100 hover:bg-orange-100 hover:text-orange-600 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                  title="Click to copy coupon code"
                >
                  {copiedCoupon ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-stone-500" />
                      <span>{hero3.buttonText || 'Code: FREEWELCOME'}</span>
                    </>
                  )}
                </button>

                <button 
                  onClick={() => handleHeroCta(hero3.buttonUrl, '/menu')}
                  className="p-2.5 bg-stone-100 hover:bg-orange-100 hover:text-orange-600 rounded-xl transition-all cursor-pointer"
                  title="Order with coupon"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div> */}
              <div className="space-y-2 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  <Gift className="w-3 h-3 text-emerald-600" /> 
                  {hero3.subtitle || 'First-Time Customer Perk'}
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-stone-900 group-hover:text-orange-600 transition-colors">
                  {hero3.title}
                </h3>
                <p className="text-stone-500 text-xs line-clamp-2 leading-relaxed">
                  {hero3.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-100 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-xl text-xs font-bold font-mono border border-orange-200/80">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>10% Auto Applied</span>
                </div>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleHeroCta(hero3.buttonUrl, '/menu');
                  }}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                  title="Claim 10% first order discount"
                >
                  <span>{hero3.buttonText || 'Order with 10% Off'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Extra Live Hero Banners from CMS (if admin created 4+ items) */}
        {extraHeroes.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up">
            {extraHeroes.map((item, idx) => (
              <div 
                key={item.id || idx}
                onClick={() => handleHeroCta(item.buttonUrl, '/menu')}
                className="bg-stone-900 border border-stone-800 rounded-2xl p-5 text-white flex flex-col justify-between relative overflow-hidden shadow-md cursor-pointer hover:border-orange-500/50 transition-all group"
              >
                {item.imageUrl && (
                  <div 
                    className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-all"
                    style={{ backgroundImage: `url(${item.imageUrl})` }}
                  />
                )}
                <div className="space-y-2 relative z-10">
                  <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20 uppercase">
                    {item.subtitle || 'Special Feature'}
                  </span>
                  <h4 className="font-bold text-lg text-white group-hover:text-orange-300 transition-all">
                    {item.title}
                  </h4>
                  <p className="text-stone-300 text-xs line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between text-xs font-semibold text-orange-400 relative z-10 mt-3">
                  <span>{item.buttonText || 'Learn More'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Categorized Store Carousel Trigger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-orange-600 font-bold">Curated Aisles</span>
            <h2 className="font-display text-3xl font-black tracking-tight text-stone-900 mt-1">Browse Store Categories</h2>
          </div>
          <button 
            onClick={() => router.push('/menu')}
            className="group text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            View Full Catalog
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((catObj) => {
            const catName = typeof catObj === 'string' ? catObj : catObj.name;
            return (
              <div 
                key={catName}
                onClick={() => {
                  router.push(`/menu?category=${encodeURIComponent(catName)}`);
                }}
                className="bg-white border border-stone-200/80 p-6 rounded-2xl flex flex-col items-center text-center gap-3 cursor-pointer hover:border-orange-500 hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-50 group-hover:bg-orange-600 group-hover:text-white text-orange-600 flex items-center justify-center transition-all">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-sm text-stone-800">{catName}</p>
                  <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                    {menuItems.filter(i => i.category.toLowerCase() === catName.toLowerCase()).length} Products
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bestsellers Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-wider text-orange-600 font-bold">Top Trending SKUs</span>
          <h2 className="font-display text-3xl font-black tracking-tight text-stone-900 mt-1">Store Best Sellers</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-8">
          {(menuItems.filter(item => item.isBestSeller).length > 0
            ? menuItems.filter(item => item.isBestSeller)
            : menuItems
          ).slice(0, 4).map((item) => (
            <div 
              key={item.id}
              onClick={() => handleOpenItemDetails(item)}
              className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden group hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="relative h-36 sm:h-56 overflow-hidden">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex flex-wrap gap-1 sm:gap-2">
                  {item.itemCode && (
                    <span className="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md text-[8px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-stone-900/80 shadow-md">
                      {item.itemCode}
                    </span>
                  )}
                   <span className="hidden xs:inline-flex sm:inline-flex px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-900 bg-amber-400 shadow-md items-center gap-1">
                    <Star className="w-2.5 sm:w-3 h-2.5 sm:h-3 fill-stone-900 text-stone-900" /> Best Seller
                  </span>
                </div>
                <button 
                  onClick={(e) => handleToggleWishlist(item.id, e)}
                  className="absolute top-2 right-2 sm:top-4 sm:right-4 p-1 sm:p-2 bg-white/80 hover:bg-white text-stone-700 rounded-full shadow-md hover:text-orange-600 transition-all backdrop-blur-sm cursor-pointer"
                >
                  <Heart className={`w-3.5 sm:w-4 h-3.5 sm:h-4 ${wishlist.includes(item.id) ? 'fill-orange-600 text-orange-600' : ''}`} />
                </button>
              </div>

            <div className="p-3 sm:p-6 space-y-2 sm:space-y-4">
                <div className="flex justify-between items-start gap-1">
                  <h3 className="font-display font-bold text-xs sm:text-xl text-stone-900 group-hover:text-orange-600 transition-all line-clamp-1 sm:line-clamp-none">{item.name}</h3>
                  <span className="font-mono text-xs sm:text-lg font-bold text-orange-600 shrink-0">₹{item.price}</span>
                </div>
                <p className="text-stone-500 text-[10px] sm:text-sm leading-tight sm:leading-relaxed line-clamp-2">{item.description}</p>
                
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-1">
                  <span className="text-[9px] sm:text-xs font-mono text-stone-400 flex items-center gap-1 truncate max-w-[70px] sm:max-w-none">
                    <Truck className="w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0" /> Ready to Ship
                  </span>
                  <button 
                    onClick={() => handleOpenItemDetails(item)}
                    className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-orange-600 text-white font-bold rounded-xl text-[10px] sm:text-xs hover:bg-orange-700 transition-all flex items-center gap-1 sm:gap-1.5 shadow-md cursor-pointer shrink-0"
                  >
                    <Plus className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> Add to Bag
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Double Feature Section (About & Contact from CMS) */}
      <section id="about" className="bg-stone-900 text-white rounded-[40px] max-w-7xl mx-auto px-6 py-12 sm:p-16 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-orange-600/10 rounded-full blur-3xl -z-10" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Left side: Dynamic About Us Story from CMS */}

           <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-orange-500 font-bold">
                Why Shop With Us
              </span>
              {aboutList.length > 0 && (
                <span className="text-[10px] bg-orange-500/20 text-orange-300 font-mono px-2 py-0.5 rounded border border-orange-500/30">
                  CMS Synced
                </span>
              )}
            </div>
            
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {activeAbout.title || 'Delivering trusted retail quality & fair pricing since 1998.'}
            </h2>
            {/* Short Description */}
{activeAbout.shortDescription && (
  <p className="text-orange-200 text-sm sm:text-base leading-relaxed">
    {activeAbout.shortDescription}
  </p>
)}

{/* Full Description */}
<p className="text-stone-400 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
  {activeAbout.description ||
    'Committed to reliable everyday shopping, StoreFront brings together verified brands, transparent pricing, real-time inventory tracking, and effortless customer support across both online and in-store counters.'}
</p>

            {activeAbout.imageUrl && (
              <div className="rounded-2xl overflow-hidden border border-stone-800 h-44 shadow-inner">
                <img 
                  src={activeAbout.imageUrl} 
                  alt={activeAbout.title} 
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-stone-800">
              <div>
                <p className="text-2xl font-display font-bold text-orange-500">100%</p>
                <p className="text-xs text-stone-400 mt-1">Genuine Products &amp; Quality Checks</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-orange-500">50K+</p>
                <p className="text-xs text-stone-400 mt-1">Satisfied Customers Served</p>
              </div>
            </div>
          </div>
          

                 {/* Right side: Dynamic Contact & Location Details from CMS */}

          <div id="contact" className="bg-stone-800/80 border border-stone-700/80 p-6 rounded-3xl space-y-6 relative">
            <div className="h-44 bg-stone-950 rounded-2xl relative overflow-hidden border border-stone-800 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full opacity-30" fill="none" stroke="currentColor" viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="10" y1="0" x2="10" y2="100" strokeWidth="0.5" stroke="#ccc" />
                <line x1="30" y1="0" x2="30" y2="100" strokeWidth="0.5" stroke="#ccc" />
                <line x1="50" y1="0" x2="50" y2="100" strokeWidth="0.5" stroke="#ccc" />
                <line x1="70" y1="0" x2="70" y2="100" strokeWidth="0.5" stroke="#ccc" />
                <line x1="0" y1="20" x2="100" y2="20" strokeWidth="0.5" stroke="#ccc" />
                <line x1="0" y1="40" x2="100" y2="40" strokeWidth="0.5" stroke="#ccc" />
                <line x1="0" y1="70" x2="100" y2="70" strokeWidth="0.5" stroke="#ccc" />
                <circle cx="50" cy="40" r="8" fill="#ea580c" opacity="0.4" />
                <path d="M50,30 L53,35 L50,42 L47,35 Z" fill="#ea580c" />
              </svg>
              <div className="relative text-center p-4">
                <p className="text-xs font-mono text-orange-500 font-bold uppercase">Location Map</p>
                <p className="text-sm font-semibold mt-1">D-45, Green Park Main, New Delhi</p>
                <p className="text-[10px] text-stone-500 mt-1">2 mins walk from Green Park Metro Station</p>
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 hover:bg-stone-800 text-[10px] text-stone-300 border border-stone-700 font-mono rounded-lg mt-3"
                >
                  Google Maps <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-stone-300">
              <div className="space-y-1.5">
                 <p className="text-[10px] text-stone-500 font-bold uppercase flex items-center gap-1">
                  <Clock className="w-3 h-3 text-orange-400" /> Opening Hours
                </p>
                <p className="text-stone-300">Store Pickup &amp; Delivery</p>
                <p className="text-orange-500 font-bold">{activeContact.workingHours || 'Monday - Sunday: 9:30 AM - 10:00 PM'}</p>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] text-stone-500 font-bold uppercase flex items-center gap-1">
                  <Phone className="w-3 h-3 text-orange-400" /> Direct Contact
                </p>
                <a 
                  href={`tel:${activeContact.phoneNumber.replace(/\s+/g, '')}`}
                  className="flex items-center gap-1 hover:text-orange-400 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-orange-400" /> {activeContact.phoneNumber}
                </a>
                {activeContact.email && (
                  <a 
                    href={`mailto:${activeContact.email}`}
                    className="flex items-center gap-1 text-[11px] text-stone-400 hover:text-stone-200 transition-colors truncate"
                  >
                    <Mail className="w-3.5 h-3.5 text-orange-400" /> {activeContact.email}
                  </a>
                )}
                <a 
                  href={`https://wa.me/${activeContact.phoneNumber.replace(/[^0-9]/g, '') || '919548211042'}`}
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-1 text-emerald-500 font-bold hover:underline pt-0.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-emerald-500/15" /> WhatsApp Support Chat
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

       {/* Photo Gallery Section (Dynamically Managed via Admin CMS) */}
      <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-mono uppercase tracking-wider text-orange-600 font-bold flex items-center justify-center gap-1.5">
            <Camera className="w-3.5 h-3.5" /> Visual Showcase
          </span>
          <h2 className="font-display text-3xl font-black tracking-tight text-stone-900 mt-1">Our Store &amp; Product Gallery</h2>
          <p className="text-stone-500 text-xs mt-2">Explore our flagship retail aisles, curated merchandise, and checkout experience.</p>
        </div>

        {/* Dynamic Gallery Grid */}
        {(() => {
          const defaultGalleries: GalleryApi[] = [
            {
              id: 1,
              restaurantId: 1,
              title: 'Flagship Retail Aisles',
              description: 'Organized multi-category shelves stocked with everyday essentials and top brands.',
              imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800',
              displayOrder: 1
            },
            {
              id: 2,
              restaurantId: 1,
              title: 'Curated Electronics & Gear',
              description: 'Latest accessories, audio gear, and smart devices tested for genuine quality.',
              imageUrl: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&q=80&w=800',
              displayOrder: 2
            },
            {
              id: 3,
              restaurantId: 1,
              title: 'Fast POS Billing Counter',
              description: 'Barcode-enabled checkout lanes for instant billing, UPI, and card payments.',
              imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800',
              displayOrder: 3
            },
            {
              id: 4,
              restaurantId: 1,
              title: 'Carefully Packed Deliveries',
              description: 'Tamper-evident packaging and quick dispatch for online and phone orders.',
              imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800',
              displayOrder: 4
            }
          ];

          const activeGalleries = galleryList.length > 0
            ? [...galleryList].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
            : defaultGalleries;

           return (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
              {activeGalleries.map((item, idx) => {
                // Determine varied aspect ratios for dynamic visual rhythm
                const aspectClasses = idx % 2 === 0 ? 'aspect-square' : 'aspect-[3/4]';
                
                return (
                  <div
                    key={item.id || idx}
                    onClick={() => setActiveLightboxImage(item)}
                    className={`overflow-hidden rounded-xl sm:rounded-2xl border border-stone-200 shadow-sm relative group cursor-pointer ${aspectClasses} bg-stone-900 transition-all hover:shadow-xl hover:border-orange-300`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}

                     className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500"
                    />
                    
                    {/* Hover & Mobile Information Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-2.5 sm:p-4 text-white">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] sm:text-[10px] font-mono font-bold bg-orange-600/90 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 rounded text-white shadow-sm">
                          #{item.displayOrder || idx + 1}
                        </span>
                        <span className="p-1 sm:p-1.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                          <Maximize2 className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-xs sm:text-sm tracking-tight text-white line-clamp-1">{item.title}</p>
                        {item.description && (
                          <p className="text-[9px] sm:text-[11px] text-stone-300 line-clamp-1 sm:line-clamp-2 mt-0.5 sm:mt-1 leading-tight sm:leading-snug font-sans">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Interactive Fullscreen Lightbox Modal */}
        {activeLightboxImage && (
          <div 
            className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
            onClick={() => setActiveLightboxImage(null)}
          >
            <div 
              className="relative max-w-4xl w-full bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl space-y-0"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Close Bar */}
              <div className="flex justify-between items-center p-4 bg-stone-950/80 border-b border-stone-800">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-orange-500" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300">
                    Visual Showcase • #{activeLightboxImage.displayOrder || 1}
                  </span>
                </div>
                <button
                  onClick={() => setActiveLightboxImage(null)}
                  className="p-1.5 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Large Image View */}
              <div className="max-h-[65vh] overflow-hidden bg-black flex items-center justify-center">
                <img
                  src={activeLightboxImage.imageUrl}
                  alt={activeLightboxImage.title}
                  className="w-full h-full max-h-[65vh] object-contain"
                />
              </div>

              {/* Image Details Caption Bar */}
              <div className="p-5 bg-stone-950 text-white space-y-1.5 border-t border-stone-800">
                <h3 className="font-display text-lg font-bold text-orange-400">
                  {activeLightboxImage.title}
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed max-w-2xl">
                  {activeLightboxImage.description || 'Featured retail store display and product showcase at StoreFront.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

       {/* Frequently Asked Questions (Dynamically Managed via Admin CMS) */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-stone-50 border border-stone-200/80 p-8 sm:p-12 rounded-[40px] shadow-sm">
        <div className="text-center mb-10 space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-orange-600 font-bold flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Answers &amp; Clarifications
          </span>
          <h2 className="font-display text-3xl font-black tracking-tight text-stone-900">Frequently Asked Questions</h2>
          <p className="text-stone-500 text-xs max-w-lg mx-auto">
            Everything you need to know about our store inventory, pickup options, shipping, and return policies.
          </p>
        </div>

        <div className="space-y-3">
          {(cmsFaqs.length > 0 
            ? [...cmsFaqs].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)).map(f => ({ q: f.question, a: f.answer, id: f.id }))
            : [
            {
              id: 1,
              q: "Do you offer both home delivery and in-store pickup?",
              a: "Yes! During checkout you can choose Home Delivery for doorstep dispatch or Store Pickup to collect your packed order directly from our billing counter."
            },
            {
              id: 2,
              q: "What is your return and exchange policy?",
              a: "Unused products in original packaging with the invoice or order ID can be returned or exchanged within 7 days of purchase at our store counter or via customer support."
            },
            {
              id: 3,
              q: "Can I place bulk or corporate supply orders?",
              a: "Yes, we support wholesale and corporate bulk orders with GST invoices. Contact our store desk at +91 95482 11042 or message us on WhatsApp for volume pricing."
            },
            {
              id: 4,
              q: "Is customer parking available at the store?",
              a: "Yes! Dedicated customer parking is available right outside our flagship store in Green Park Main, New Delhi."
            },
            {
              id: 5,
              q: "What payment methods are accepted?",
              a: "We accept UPI, Credit/Debit Cards, Razorpay online checkout, and Cash on Delivery or at the POS counter."
            }
          ]).map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={item.id || idx} 
                className={`border rounded-2xl transition-all overflow-hidden ${
                  isOpen ? 'bg-white border-orange-200 shadow-sm' : 'bg-stone-100/60 border-stone-200/80 hover:border-stone-300'
                }`}
              >
                <button 
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex justify-between items-center text-left p-4.5 sm:p-5 font-semibold text-stone-900 hover:text-orange-600 transition-all cursor-pointer gap-4"
                >
                  <span className="text-sm font-bold flex items-start gap-2.5">
                    <span className="text-orange-600 font-serif font-black text-sm shrink-0 mt-0.5">Q.</span>
                    <span>{item.q}</span>
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isOpen ? 'bg-orange-500 text-white' : 'bg-stone-200 text-stone-600'
                  }`}>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-stone-600 text-xs leading-relaxed border-t border-stone-100 flex items-start gap-2.5 animate-fade-in-down">
                    <span className="text-amber-600 font-serif font-bold text-xs shrink-0 mt-0.5">A.</span>
                    <p className="whitespace-pre-wrap">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Help Footer */}
        <div className="mt-8 pt-6 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-stone-500 text-center sm:text-left">
            Have a question not listed here? Our support team is happy to help.
          </p>
          <div className="flex items-center gap-3">
            <a 
              href={`https://wa.me/${activeContact.phoneNumber?.replace(/[^0-9]/g, '') || '919548211042'}`}
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Support
            </a>
            <a 
              href={`tel:${activeContact.phoneNumber?.replace(/\s+/g, '') || '+919548211042'}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl text-xs transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-orange-400" /> Call Helpdesk
            </a>
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Add Review Form */}
      <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-wider text-orange-600 font-bold">Customer Love</span>
          <h2 className="font-display text-3xl font-black tracking-tight text-stone-900 mt-1">What our shoppers are saying</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-all">
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-stone-200'}`} 
                    id={`review-star-${rev.id}-${i}`}
                  />
                ))}
              </div>
              <p className="text-stone-600 text-sm leading-relaxed italic">&ldquo;{rev.comment}&rdquo;</p>
              <div className="pt-4 border-t border-stone-100 flex justify-between items-center text-xs text-stone-400 font-mono">
                <span className="font-semibold text-stone-800 font-sans">{rev.name}</span>
                <span>{rev.date}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Review Form */}
        <div className="bg-white border border-stone-200 max-w-xl mx-auto p-8 rounded-[32px] shadow-lg space-y-6">
          <div className="text-center space-y-1">
            <h3 className="font-display font-bold text-xl text-stone-900">Share Your Shopping Experience</h3>
            <p className="text-stone-500 text-xs">Your reviews are saved in real-time, helping us maintain StoreFront quality standards.</p>
          </div>

          {reviewSubmitted ? (
            <div className="text-center py-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 space-y-2 animate-scale-up">
              <Star className="w-10 h-10 fill-emerald-500 text-emerald-500 mx-auto" />
              <p className="font-bold">Thank you for your warm rating!</p>
              <p className="text-xs">Your review has been successfully processed and added above.</p>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase text-stone-400">Your Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rahul Verma"
                  value={newReviewName}
                  onChange={(e) => setNewReviewName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase text-stone-400">Overall Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button 
                      key={num}
                      type="button"
                      onClick={() => setNewReviewRating(num)}
                      className="p-1 cursor-pointer hover:scale-110 transition-all"
                    >
                      <Star className={`w-6 h-6 ${num <= newReviewRating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase text-stone-400">Review Comment</label>
                <textarea 
                  required
                  rows={3}
                  placeholder="Tell others what you enjoyed about our products, pricing, or delivery..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-stone-900 hover:bg-orange-600 text-white font-bold rounded-2xl text-xs transition-all shadow-md cursor-pointer uppercase tracking-wider font-mono text-[10px]"
              >
                Publish Live Review
              </button>
            </form>
          )}
        </div>
      </section>
    </motion.div>
  );
}
