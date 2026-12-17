'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Globe, Sparkles, Image as ImageIcon, Info, PhoneCall, HelpCircle, 
  FileText, LayoutGrid, Plus, Trash2, Edit3, CheckCircle2, RefreshCw, 
  Eye, MapPin, Mail, Phone, Clock, Layers, Link as LinkIcon, 
  X, AlertCircle, Share2, Star, Truck, Gift, Zap, ArrowRight, Store
} from 'lucide-react';
import { 
  HeroSectionApi, AboutUsApi, ContactUsApi, TermsAndConditionApi, 
  FAQApi, GalleryApi, FooterApi, apiClient 
} from '@/lib/apiClient';

const RESTAURANT_ID = 1;

export default function CMSFeature() {
  const pathname = usePathname() || '';
  const router = useRouter();

  // Active Tab derived from route path
  const isAbout = pathname.includes('/admin/cms/about');
  const isContact = pathname.includes('/admin/cms/contact');
  const isTerms = pathname.includes('/admin/cms/terms');
  const isFaqs = pathname.includes('/admin/cms/faqs');
  const isGallery = pathname.includes('/admin/cms/gallery');
  const isFooter = pathname.includes('/admin/cms/footer');

  const activeTab = isAbout ? 'about' 
    : isContact ? 'contact' 
    : isTerms ? 'terms' 
    : isFaqs ? 'faqs' 
    : isGallery ? 'gallery' 
    : isFooter ? 'footer' 
    : 'hero';

  const [localTab, setLocalTab] = useState<string | null>(null);
  const currentTab = localTab || activeTab;

  // API State Arrays
  const [heroList, setHeroList] = useState<HeroSectionApi[]>([]);
  const [aboutList, setAboutList] = useState<AboutUsApi[]>([]);
  const [contactList, setContactList] = useState<ContactUsApi[]>([]);
  const [termsList, setTermsList] = useState<TermsAndConditionApi[]>([]);
  const [faqsList, setFaqsList] = useState<FAQApi[]>([]);
  const [galleriesList, setGalleriesList] = useState<GalleryApi[]>([]);
  const [footerList, setFooterList] = useState<FooterApi[]>([]);

  // UI state
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Modal Form States
  const [heroForm, setHeroForm] = useState<Omit<HeroSectionApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    title: '',
    subtitle: '',
    description: '',
    imageUrl: '',
    buttonText: '',
    buttonUrl: ''
  });

  const [aboutForm, setAboutForm] = useState<Omit<AboutUsApi, 'id'>>({
  restaurantId: RESTAURANT_ID,
  title: '',
  shortDescription: '',
  description: '',
  imageUrl: ''
});

  const [contactForm, setContactForm] = useState<Omit<ContactUsApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    address: '',
    phoneNumber: '',
    email: '',
    website: '',
    workingHours: ''
  });

  const [termsForm, setTermsForm] = useState<Omit<TermsAndConditionApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    title: '',
    content: ''
  });

  const [faqForm, setFaqForm] = useState<Omit<FAQApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    question: '',
    answer: '',
    displayOrder: 1
  });

  const [galleryForm, setGalleryForm] = useState<Omit<GalleryApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    title: '',
    imageUrl: '',
    description: '',
    displayOrder: 1
  });

  const [footerForm, setFooterForm] = useState<Omit<FooterApi, 'id'>>({
    restaurantId: RESTAURANT_ID,
    description: '',
    logoUrl: '',
    facebookUrl: '',
    instagramUrl: '',
    twitterUrl: '',
    youtubeUrl: '',
    linkedInUrl: '',
    copyrightText: ''
  });

  const showNotification = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Sync / Refresh data for all tabs from live apiClient
  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [heroes, abouts, contacts, terms, faqs, galleries, footers] = await Promise.all([
        apiClient.fetchHeroSection(RESTAURANT_ID),
        apiClient.fetchAboutUs(RESTAURANT_ID),
        apiClient.fetchContactUs(RESTAURANT_ID),
        apiClient.fetchTermsAndConditions(RESTAURANT_ID),
        apiClient.fetchFaqs(RESTAURANT_ID),
        apiClient.fetchGalleries(RESTAURANT_ID),
        apiClient.fetchFooter(RESTAURANT_ID),
      ]);

      setHeroList(heroes || []);
      setAboutList(abouts || []);
      setContactList(contacts || []);
      setTermsList(terms || []);
      setFaqsList(faqs || []);
      setGalleriesList(galleries || []);
      setFooterList(footers || []);
    } catch (err) {
      console.error('Error fetching CMS data from API:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isSubscribed = true;
    
    async function loadInitialData() {
      try {
        const [heroes, abouts, contacts, terms, faqs, galleries, footers] = await Promise.all([
          apiClient.fetchHeroSection(RESTAURANT_ID),
          apiClient.fetchAboutUs(RESTAURANT_ID),
          apiClient.fetchContactUs(RESTAURANT_ID),
          apiClient.fetchTermsAndConditions(RESTAURANT_ID),
          apiClient.fetchFaqs(RESTAURANT_ID),
          apiClient.fetchGalleries(RESTAURANT_ID),
          apiClient.fetchFooter(RESTAURANT_ID),
        ]);

        if (isSubscribed) {
          setHeroList(heroes || []);
          setAboutList(abouts || []);
          setContactList(contacts || []);
          setTermsList(terms || []);
          setFaqsList(faqs || []);
          setGalleriesList(galleries || []);
          setFooterList(footers || []);
          setLoading(false);
        }
      } catch (err) {
        console.error('Initial CMS load error:', err);
        if (isSubscribed) setLoading(false);
      }
    }

    loadInitialData();

    return () => {
      isSubscribed = false;
    };
  }, []);

  // Open Modal for Create
  const handleOpenCreateModal = () => {
    setEditingId(null);
    if (currentTab === 'hero') {
      setHeroForm({
        restaurantId: RESTAURANT_ID,
        title: '',
        subtitle: '',
        description: '',
        imageUrl: '',
        buttonText: '',
        buttonUrl: ''
      });
    } else if (currentTab === 'about') {
      // setAboutForm({ restaurantId: RESTAURANT_ID, title: '', content: '', imageUrl: '' });
      setAboutForm({
  restaurantId: RESTAURANT_ID,title: '',shortDescription: '',description: '',imageUrl: ''});
    } else if (currentTab === 'contact') {
      setContactForm({ restaurantId: RESTAURANT_ID, address: '', phoneNumber: '', email: '', website: '', workingHours: '' });
    } else if (currentTab === 'terms') {
      setTermsForm({ restaurantId: RESTAURANT_ID, title: '', content: '' });
    } else if (currentTab === 'faqs') {
      setFaqForm({ restaurantId: RESTAURANT_ID, question: '', answer: '', displayOrder: faqsList.length + 1 });
    } else if (currentTab === 'gallery') {
      setGalleryForm({ restaurantId: RESTAURANT_ID, title: '', imageUrl: '', description: '', displayOrder: galleriesList.length + 1 });
    } else if (currentTab === 'footer') {
      setFooterForm({ restaurantId: RESTAURANT_ID, description: '', logoUrl: '', facebookUrl: '', instagramUrl: '', twitterUrl: '', youtubeUrl: '', linkedInUrl: '', copyrightText: '' });
    }
    setShowModal(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (item: any) => {
    setEditingId(item.id);
    if (currentTab === 'hero') {
      setHeroForm({
        restaurantId: item.restaurantId,
        title: item.title || '',
        subtitle: item.subtitle || '',
        description: item.description || '',
        imageUrl: item.imageUrl || '',
        buttonText: item.buttonText || '',
        buttonUrl: item.buttonUrl || ''
      });
    } else if (currentTab === 'about') {
      // setAboutForm({ restaurantId: item.restaurantId, title: item.title || '', content: item.content || '', imageUrl: item.imageUrl || '' });
      setAboutForm({
  restaurantId: item.restaurantId,
  title: item.title || '',
  shortDescription: item.shortDescription || '',
  description: item.description || '',
  imageUrl: item.imageUrl || ''
});
    } else if (currentTab === 'contact') {
      setContactForm({
        restaurantId: item.restaurantId,
        address: item.address || '',
        phoneNumber: item.phoneNumber || '',
        email: item.email || '',
        website: item.website || '',
        workingHours: item.workingHours || ''
      });
    } else if (currentTab === 'terms') {
      setTermsForm({ restaurantId: item.restaurantId, title: item.title || '', content: item.content || '' });
    } else if (currentTab === 'faqs') {
      setFaqForm({ restaurantId: item.restaurantId, question: item.question || '', answer: item.answer || '', displayOrder: item.displayOrder || 1 });
    } else if (currentTab === 'gallery') {
      setGalleryForm({ restaurantId: item.restaurantId, title: item.title || '', imageUrl: item.imageUrl || '', description: item.description || '', displayOrder: item.displayOrder || 1 });
    } else if (currentTab === 'footer') {
      setFooterForm({
        restaurantId: item.restaurantId,
        description: item.description || '',
        logoUrl: item.logoUrl || '',
        facebookUrl: item.facebookUrl || '',
        instagramUrl: item.instagramUrl || '',
        twitterUrl: item.twitterUrl || '',
        youtubeUrl: item.youtubeUrl || '',
        linkedInUrl: item.linkedInUrl || '',
        copyrightText: item.copyrightText || ''
      });
    }
    setShowModal(true);
  };

  // Save (Create or Update) via live API
  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (currentTab === 'hero') {
        if (editingId) {
          await apiClient.updateHeroSection(editingId, heroForm);
        } else {
          await apiClient.createHeroSection(heroForm as HeroSectionApi);
        }
      } else if (currentTab === 'about') {
        if (editingId) {
          await apiClient.updateAboutUs(editingId, aboutForm);
        } else {
          await apiClient.createAboutUs(aboutForm as AboutUsApi);
        }
      } else if (currentTab === 'contact') {
        if (editingId) {
          await apiClient.updateContactUs(editingId, contactForm);
        } else {
          await apiClient.createContactUs(contactForm as ContactUsApi);
        }
      } else if (currentTab === 'terms') {
        if (editingId) {
          await apiClient.updateTermsAndConditions(editingId, termsForm);
        } else {
          await apiClient.createTermsAndConditions(termsForm as TermsAndConditionApi);
        }
      } else if (currentTab === 'faqs') {
        if (editingId) {
          await apiClient.updateFaq(editingId, faqForm);
        } else {
          await apiClient.createFaq(faqForm as FAQApi);
        }
      } else if (currentTab === 'gallery') {
        if (editingId) {
          await apiClient.updateGallery(editingId, galleryForm);
        } else {
          await apiClient.createGallery(galleryForm as GalleryApi);
        }
      } else if (currentTab === 'footer') {
        if (editingId) {
          await apiClient.updateFooter(editingId, footerForm);
        } else {
          await apiClient.createFooter(footerForm as FooterApi);
        }
      }

      showNotification(editingId ? 'API record updated successfully!' : 'API record created successfully!');
      setShowModal(false);
      await refreshData();
    } catch (err) {
      console.error('Error saving item via API:', err);
      showNotification('Error saving record to API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  
  // Seed / Reset 3 Default Bento Hero Cards to API
  const handleSeedDefaultHeroSections = async () => {
    if (!confirm('This will create the 3 standard Retail Bento Hero Cards in the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
      const starterHeroes: Omit<HeroSectionApi, 'id'>[] = [
        {
          restaurantId: RESTAURANT_ID,
          title: 'Everyday Essentials & Modern Retail, All In One Store.',
          subtitle: 'Flagship Multi-Category Retail Store',
          description: 'Shop curated electronics, home essentials, groceries, and lifestyle accessories with real-time stock, instant checkout, and fast local delivery.',
          buttonText: 'Shop Product Catalog',
          buttonUrl: '/menu',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'
        },
        {
          restaurantId: RESTAURANT_ID,
          title: 'Express Dispatch & Store Pickup',
          subtitle: 'Same-Day Fulfillment',
          description: 'Order online for quick doorstep delivery or pick up packed items directly from our store counter.',
          buttonText: 'Same-Day • Free > ₹499',
          buttonUrl: '/menu',
          imageUrl: ''
        },
        {
          restaurantId: RESTAURANT_ID,
          title: '10% First Order Discount',
          subtitle: 'First-Time Shopper Perk',
          description: 'Enjoy an automatic 10% welcome discount on your first retail order. Applied automatically at checkout!',
          buttonText: 'Shop with 10% Off',
          buttonUrl: '/menu',
          imageUrl: ''
        }
      ];

      for (const hero of starterHeroes) {
        await apiClient.createHeroSection(hero as HeroSectionApi);
      }

      showNotification('Successfully initialized the 3 Hero Section Cards in API!');
      await refreshData();
    } catch (err) {
      console.error('Seed error:', err);
      showNotification('Failed to initialize hero cards in API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Seed / Reset Default About Us Story to API
  const handleSeedDefaultAboutUs = async () => {
    if (!confirm('This will seed the standard StoreFront About Us story into the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
  const starterAbout: Omit<AboutUsApi, 'id'> = {
    restaurantId: RESTAURANT_ID,
    title: 'Delivering trusted retail quality & fair pricing since 1998.',
    shortDescription:
      'Committed to genuine everyday products and fast store service.',
    description:
      'Committed to reliable everyday shopping, StoreFront brings together verified brands, transparent pricing, real-time inventory tracking, and effortless customer support across both online and in-store counters.',
    imageUrl:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'
  };

      await apiClient.createAboutUs(starterAbout as AboutUsApi);
      showNotification('Successfully saved StoreFront About Us in API!');
      await refreshData();
    } catch (err) {
      console.error('Seed about error:', err);
      showNotification('Failed to save About Us to API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Seed / Reset Default Contact Us Info to API
  const handleSeedDefaultContactUs = async () => {
    if (!confirm('This will seed the standard Contact Us location, phone, email & hours into the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
      const starterContact: Omit<ContactUsApi, 'id'> = {
        restaurantId: RESTAURANT_ID,
        address: 'D-45, Green Park Main, New Delhi (2 mins walk from Metro)',
        phoneNumber: '+91 95482 11042',
        email: 'contact@storefront.local',
        website: 'https://maps.google.com',
        workingHours: 'Monday - Sunday: 9:30 AM - 10:00 PM'
      };

      await apiClient.createContactUs(starterContact as ContactUsApi);
      showNotification('Successfully saved Contact Us details to API!');
      await refreshData();
    } catch (err) {
      console.error('Seed contact error:', err);
      showNotification('Failed to save Contact Us to API.');
    } finally {
      setIsSubmitting(false);
    }
  };
    // Seed / Reset Default FAQs to API
  const handleSeedDefaultFaqs = async () => {
    if (!confirm('This will seed 5 standard retail store FAQs into the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
      const starterFaqs: Omit<FAQApi, 'id'>[] = [
        {
          restaurantId: RESTAURANT_ID,
          question: 'Do you offer both home delivery and in-store pickup?',
          answer: 'Yes! During checkout you can choose Home Delivery for doorstep dispatch or Store Pickup to collect your packed order directly from our billing counter.',
          displayOrder: 1
        },
        {
          restaurantId: RESTAURANT_ID,
          question: 'What is your return and exchange policy?',
          answer: 'Unused products in original packaging with the invoice or order ID can be returned or exchanged within 7 days of purchase at our store counter or via customer support.',
          displayOrder: 2
        },
        {
          restaurantId: RESTAURANT_ID,
          question: 'Can I place bulk or corporate supply orders?',
          answer: 'Yes, we support wholesale and corporate bulk orders with GST invoices. Contact our store desk or initiate a WhatsApp Support chat for volume pricing.',
          displayOrder: 3
        },
        {
          restaurantId: RESTAURANT_ID,
          question: 'Is customer parking available at the store?',
          answer: 'Yes! Dedicated customer parking is available right outside our flagship store in Green Park Main, New Delhi.',
          displayOrder: 4
        },
        {
          restaurantId: RESTAURANT_ID,
          question: 'What payment methods are accepted?',
          answer: 'We accept UPI, Credit/Debit Cards, Razorpay online checkout, and Cash on Delivery or at the POS counter.',
          displayOrder: 5
        }
      ];

      for (const faq of starterFaqs) {
        await apiClient.createFaq(faq as FAQApi);
      }

      showNotification('Successfully seeded 5 FAQs in API!');
      await refreshData();
    } catch (err) {
      console.error('Seed FAQ error:', err);
      showNotification('Failed to seed FAQs in API.');
    } finally {
      setIsSubmitting(false);
    }
  };
 // Seed / Reset Default Footer Settings to API
  const handleSeedDefaultFooter = async () => {
    if (!confirm('This will seed the official StoreFront Footer branding and social links into the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
      const starterFooter: Omit<FooterApi, 'id'> = {
        restaurantId: RESTAURANT_ID,
        description: 'StoreFront Retail & Integrated POS Platform. Everyday essentials, electronics, home goods, and lifestyle products with transparent GST billing and fast fulfillment.',
        logoUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80',
        facebookUrl: 'https://facebook.com/storefrontretail',
        instagramUrl: 'https://instagram.com/storefrontretail',
        twitterUrl: 'https://x.com/storefrontretail',
        youtubeUrl: 'https://youtube.com/@storefrontretail',
        linkedInUrl: 'https://linkedin.com/company/storefrontretail',
        copyrightText: '© 2026 StoreFront Retail Enterprises. All rights reserved.'
      };

      await apiClient.createFooter(starterFooter as FooterApi);
      showNotification('Successfully saved Footer configuration to API!');
      await refreshData();
    } catch (err) {
      console.error('Seed footer error:', err);
      showNotification('Failed to save Footer to API.');
    } finally {
      setIsSubmitting(false);
    }
  };
  // Seed / Reset Default Gallery Showcase to API
  const handleSeedDefaultGalleries = async () => {
    if (!confirm('This will seed curated retail store showcase photos into the API. Proceed?')) return;
    setIsSubmitting(true);
    try {
      const starterGalleries: Omit<GalleryApi, 'id'>[] = [
        {
          restaurantId: RESTAURANT_ID,
          title: 'Flagship Retail Aisles',
          description: 'Organized multi-category shelves stocked with everyday essentials and top brands.',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800',
          displayOrder: 1
        },
        {
          restaurantId: RESTAURANT_ID,
          title: 'Curated Electronics & Gear',
          description: 'Latest accessories, audio gear, and smart devices tested for genuine quality.',
          imageUrl: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&q=80&w=800',
          displayOrder: 2
        },
        {
          restaurantId: RESTAURANT_ID,
          title: 'Fast POS Billing Counter',
          description: 'Barcode-enabled checkout lanes for instant billing, UPI, and card payments.',
          imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800',
          displayOrder: 3
        },
        {
          restaurantId: RESTAURANT_ID,
          title: 'Carefully Packed Deliveries',
          description: 'Tamper-evident packaging and quick dispatch for online and phone orders.',
          imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800',
          displayOrder: 4
        }
      ];

      for (const item of starterGalleries) {
        await apiClient.createGallery(item as GalleryApi);
      }

      showNotification('Successfully seeded 8 Gallery images in API!');
      await refreshData();
    } catch (err) {
      console.error('Seed gallery error:', err);
      showNotification('Failed to seed Gallery in API.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Delete Handler via live API
  const handleDeleteItem = async (id?: number) => {
    if (typeof id !== 'number') return;
    if (!confirm('Are you sure you want to delete this CMS entry from API?')) return;

    try {
      if (currentTab === 'hero') await apiClient.deleteHeroSection(id);
      else if (currentTab === 'about') await apiClient.deleteAboutUs(id);
      else if (currentTab === 'contact') await apiClient.deleteContactUs(id);
      else if (currentTab === 'terms') await apiClient.deleteTermsAndConditions(id);
      else if (currentTab === 'faqs') await apiClient.deleteFaq(id);
      else if (currentTab === 'gallery') await apiClient.deleteGallery(id);
      else if (currentTab === 'footer') await apiClient.deleteFooter(id);

      showNotification('Record deleted via API successfully!');
      await refreshData();
    } catch (err) {
      console.error('Delete error via API:', err);
      showNotification('Error deleting record from API.');
    }
  };

  const tabs = [
    { id: 'hero', name: 'Hero Section', icon: Sparkles },
    { id: 'about', name: 'About Us', icon: Info },
    { id: 'contact', name: 'Contact Us', icon: PhoneCall },
    { id: 'terms', name: 'Terms & Conditions', icon: FileText },
    { id: 'faqs', name: 'FAQs', icon: HelpCircle },
    { id: 'gallery', name: 'Gallery', icon: ImageIcon },
    { id: 'footer', name: 'Footer', icon: LayoutGrid }
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-100">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400/30 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="font-semibold text-sm">{toast}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-orange-500/10 text-orange-400 rounded-lg border border-orange-500/20">
              <Globe className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold font-display tracking-tight text-white">
              Dynamic CMS Management Engine
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Real-time management for Hero, About Us, Contact, Terms &amp; Conditions, FAQs, Gallery, and Footer.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={refreshData}
            className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Entry
          </button>
        </div>
      </div>

      {/* 7 TABS NAVIGATION */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-thin scrollbar-thumb-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            // <button
            //   key={tab.id}
            //   onClick={() => {
            //     setLocalTab(tab.id);
            //     router.push(`/admin/cms/${tab.id}`);
            //   }}
            <button
  key={tab.id}
  onClick={() => {
    setLocalTab(tab.id);
  }}

              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer border ${
                isActive
                  ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-600/20'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT & LISTS */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-900 border border-slate-800 rounded-2xl gap-3">
          <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
          <p className="text-sm font-semibold text-slate-400">Loading CMS records for restaurant ID {RESTAURANT_ID}...</p>
        </div>
      ) : (
        <div className="space-y-6">

          {/* 1. HERO SECTION TAB */}
          {currentTab === 'hero' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-orange-400" />
                    <h2 className="text-lg font-bold text-white">
                      Customer Bento Hero Management ({heroList.length} Cards)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    The customer home landing page displays 3 dynamic Bento cards: <strong className="text-orange-300">Slot 1</strong> (Flagship Store Hero statement), <strong className="text-amber-300">Slot 2</strong> (Express Dispatch &amp; Pickup card), and <strong className="text-emerald-300">Slot 3</strong> (First-Time Discount card). Any additional cards are displayed as extra promotional banners.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleSeedDefaultHeroSections}
                    disabled={isSubmitting}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Seed 3 Bento Cards
                  </button>
                  <button 
                    type="button"
                    onClick={handleOpenCreateModal} 
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Hero Card
                  </button>
                </div>
              </div>

              {heroList.length === 0 ? (
                <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <Sparkles className="w-12 h-12 text-orange-500 mx-auto animate-pulse" />
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white">No Hero Section Cards Found in API</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Initialize the 3 standard Bento cards (Top Rated Statement, Express Order, and Limited Coupon) with 1 click to manage them dynamically.
                    </p>
                  </div>
                  <div className="flex justify-center gap-3 pt-2">
                    <button 
                      type="button"
                      onClick={handleSeedDefaultHeroSections} 
                      disabled={isSubmitting}
                      className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-2 cursor-pointer"
                    >
                      <Zap className="w-4 h-4" />
                      Initialize 3 Starter Bento Cards
                    </button>
                    <button 
                      type="button"
                      onClick={handleOpenCreateModal} 
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 cursor-pointer"
                    >
                      + Create Custom Hero Card
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {heroList.map((item, idx) => {
                    const isSlot1 = idx === 0;
                    const isSlot2 = idx === 1;
                    const isSlot3 = idx === 2;
                    const slotLabel = isSlot1 
                      ? 'Slot 1: Top Rated Main Statement'
                      : isSlot2 
                      ? 'Slot 2: Express Order Card'
                      : isSlot3 
                      ? 'Slot 3: Limited Coupon Card'
                      : `Slot ${idx + 1}: Extra Promo Banner`;

                    const slotBadgeColor = isSlot1
                      ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                      : isSlot2
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : isSlot3
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-purple-500/20 text-purple-300 border-purple-500/40';

                    return (
                      <div 
                        key={item.id || idx} 
                        className={`bg-slate-900 border rounded-2xl p-5 space-y-4 relative group transition-all flex flex-col justify-between ${
                          isSlot1 ? 'border-orange-500/40 bg-gradient-to-b from-orange-950/20 to-slate-900' : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${slotBadgeColor}`}>
                              {slotLabel}
                            </span>
                            <div className="flex items-center gap-1">
                              <button 
                                onClick={() => handleOpenEditModal(item)} 
                                title="Edit Hero Card"
                                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(item.id)} 
                                title="Delete Hero Card"
                                className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-950/40 rounded-lg transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <span className="text-[11px] font-semibold text-orange-400 block truncate">
                              Tag/Subtitle: {item.subtitle || 'N/A'}
                            </span>
                            <h3 className="font-bold text-base text-white mt-0.5 leading-snug line-clamp-2">
                              {item.title}
                            </h3>
                          </div>

                          <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                            {item.description}
                          </p>

                          {item.imageUrl && (
                            <div className="h-28 rounded-xl overflow-hidden border border-slate-800 relative group-hover:border-slate-700 transition-all">
                              <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <span className="text-[10px] font-mono uppercase text-slate-500">CTA:</span>
                            <span className="font-semibold px-2 py-0.5 bg-slate-800 text-orange-300 rounded border border-slate-700 truncate max-w-[130px]">
                              {item.buttonText || 'No Button'}
                            </span>
                          </div>
                          <span className="text-slate-400 font-mono text-[10px] truncate max-w-[110px]" title={item.buttonUrl}>
                            {item.buttonUrl || '#'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}


          {/* 2. ABOUT US TAB
         {currentTab === 'about' && (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <h2 className="text-lg font-bold text-white flex items-center gap-2">
        <Info className="w-5 h-5 text-orange-400" />
        About Us Story Cards ({aboutList.length})
      </h2>

      <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">
        Tab: About Us
      </span>
    </div>

    {aboutList.length === 0 ? (
      <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
        <p className="text-sm text-slate-400">
          No About Us entries found.
        </p>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          + Add About Us Entry
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {aboutList.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                  ID: {item.id}
                </span>

                <h3 className="font-bold text-base text-white mt-1">
                  {item.title}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEditModal(item)}
                  className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDeleteItem(item.id!)}
                  className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {item.shortDescription && (
              <p className="text-sm text-slate-300 font-medium">
                {item.shortDescription}
              </p>
            )}

            {item.description && (
              <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">
                {item.description}
              </p>
            )}

            {item.imageUrl && (
              <div className="h-32 rounded-xl overflow-hidden border border-slate-800">
                <img
                  src={
                    item.imageUrl.startsWith('http')
                      ? item.imageUrl
                      : `https://localhost:7161${item.imageUrl}`
                  }
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
)} */}
{/* 2. ABOUT US TAB */}
{currentTab === 'about' && (
  <div className="space-y-6">

    {/* Header */}
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
      <div>
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-orange-400" />

          <h2 className="text-lg font-bold text-white">
            About Us &amp; "The Heritage of Taste"
            Story ({aboutList.length} Entries)
          </h2>
        </div>

        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Manage the content displayed on the customer dashboard.
          The first active story can be used as the primary
          restaurant story.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">

        <button
          type="button"
          onClick={handleSeedDefaultAboutUs}
          disabled={isSubmitting}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Seed Heritage Story
        </button>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Story Card
        </button>

      </div>
    </div>


    {/* Empty State */}
    {aboutList.length === 0 ? (

      <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">

        <Info className="w-12 h-12 text-orange-500 mx-auto animate-pulse" />

        <div className="space-y-1">

          <h3 className="text-base font-bold text-white">
            No About Us Entries Found
          </h3>

          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Create an About Us story to display on the customer
            dashboard.
          </p>

        </div>

        <div className="flex justify-center gap-3 pt-2">

          <button
            type="button"
            onClick={handleSeedDefaultAboutUs}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Seed Heritage Story
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 cursor-pointer"
          >
            + Create Custom Story
          </button>

        </div>

      </div>

    ) : (

      /* Story Cards */
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {aboutList.map((item, idx) => {

          const isPrimary = idx === 0;

          return (
            <div
              key={item.id || idx}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-4 relative group transition-all flex flex-col justify-between ${
                isPrimary
                  ? 'border-orange-500/40 bg-gradient-to-b from-orange-950/20 to-slate-900'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >

              <div className="space-y-3">

                {/* Top */}
                <div className="flex justify-between items-start gap-2">

                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                      isPrimary
                        ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {isPrimary
                      ? 'Primary Active Story'
                      : `Story #${idx + 1}`}
                  </span>

                  <div className="flex items-center gap-1">

                    <button
                      onClick={() => handleOpenEditModal(item)}
                      title="Edit About Us Entry"
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDeleteItem(item.id!)}
                      title="Delete About Us Entry"
                      className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-950/40 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                  </div>

                </div>


                {/* Title */}
                <div>

                  <span className="text-[11px] font-semibold text-orange-400 block">
                    The Heritage of Taste
                  </span>

                  <h3 className="font-bold text-base text-white mt-0.5 leading-snug">
                    {item.title}
                  </h3>

                </div>


                {/* Short Description */}
                {item.shortDescription && (
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">
                    {item.shortDescription}
                  </p>
                )}


                {/* Full Description */}
                {item.description && (
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-4">
                    {item.description}
                  </p>
                )}


                {/* Image */}
                {item.imageUrl && (
                  <div className="h-32 rounded-xl overflow-hidden border border-slate-800 relative group-hover:border-slate-700 transition-all">

                    <img
                      src={
                        item.imageUrl.startsWith('http')
                          ? item.imageUrl
                          : `https://localhost:7161${item.imageUrl}`
                      }
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />

                  </div>
                )}

              </div>


              {/* Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">

                <span className="text-[10px] font-mono">
                  ID: {item.id}
                </span>

                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">

                  <CheckCircle2 className="w-3 h-3" />

                  {item.isActive
                    ? 'Live on Customer Home'
                    : 'Inactive'}

                </span>

              </div>

            </div>
          );
        })}

      </div>
    )}

  </div>
)}

          {/* 3. CONTACT US TAB
          {currentTab === 'contact' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <PhoneCall className="w-5 h-5 text-orange-400" />
                  Contact Us Details ({contactList.length})
                </h2>
                <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">Tab: Contact Us</span>
              </div>

              {contactList.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <p className="text-sm text-slate-400">No Contact details found.</p>
                  <button onClick={handleOpenCreateModal} className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    + Add Contact Info
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contactList.map((item) => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                          ID: {item.id} | Restaurant: {item.restaurantId}
                        </span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleOpenEditModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex items-start gap-2 text-slate-200">
                          <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                          <span>{item.address}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-200">
                          <Phone className="w-4 h-4 text-orange-400 shrink-0" />
                          <span>{item.phoneNumber}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-200">
                          <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                          <span>{item.email}</span>
                        </div>
                        {item.website && (
                          <div className="flex items-center gap-2 text-slate-200">
                            <LinkIcon className="w-4 h-4 text-orange-400 shrink-0" />
                            <a href={item.website} target="_blank" className="text-orange-400 hover:underline">{item.website}</a>
                          </div>
                        )}
                        <div className="flex items-start gap-2 text-slate-300 pt-2 border-t border-slate-800">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <span>{item.workingHours}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )} */}
{/* 3. CONTACT US TAB */}
{currentTab === 'contact' && (
  <div className="space-y-6">

    {/* Header */}
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">

      <div>
        <div className="flex items-center gap-2">
          <PhoneCall className="w-5 h-5 text-orange-400" />

          <h2 className="text-lg font-bold text-white">
            Contact Us &amp; Location Details ({contactList.length} Outlets)
          </h2>
        </div>

        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Manage the address, phone, email, website, working hours and
          contact details displayed on the customer dashboard.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">

        <button
          type="button"
          onClick={handleSeedDefaultContactUs}
          disabled={isSubmitting}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Seed Contact Info
        </button>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Contact Info
        </button>

      </div>
    </div>


    {/* Empty State */}
    {contactList.length === 0 ? (

      <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">

        <PhoneCall className="w-12 h-12 text-orange-500 mx-auto animate-pulse" />

        <div className="space-y-1">

          <h3 className="text-base font-bold text-white">
            No Contact Us Details Found
          </h3>

          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Initialize standard restaurant contact details or
            create your own contact information.
          </p>

        </div>

        <div className="flex justify-center gap-3 pt-2">

          <button
            type="button"
            onClick={handleSeedDefaultContactUs}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Seed Contact Info
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 cursor-pointer"
          >
            + Create Contact Info
          </button>

        </div>

      </div>

    ) : (

      /* Contact Cards */
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {contactList.map((item, idx) => {

          const isPrimary = idx === 0;

          return (
            <div
              key={item.id || idx}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-4 relative group transition-all flex flex-col justify-between ${
                isPrimary
                  ? 'border-orange-500/40 bg-gradient-to-b from-orange-950/20 to-slate-900'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >

              <div className="space-y-3">

                {/* Header */}
                <div className="flex justify-between items-start gap-2">

                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                      isPrimary
                        ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {isPrimary
                      ? 'Main Outlet Contact'
                      : `Branch Outlet #${idx + 1}`}
                  </span>

                  <div className="flex items-center gap-1">

                    <button
                      onClick={() => handleOpenEditModal(item)}
                      title="Edit Contact Info"
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDeleteItem(item.id!)}
                      title="Delete Contact Info"
                      className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-950/40 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                  </div>

                </div>


                {/* Contact Details */}
                <div className="space-y-2.5 text-xs">

                  {/* Address */}
                  {item.address && (
                    <div className="flex items-start gap-2.5 text-slate-200">

                      <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />

                      <span className="font-medium leading-snug">
                        {item.address}
                      </span>

                    </div>
                  )}


                  {/* Phone */}
                  {item.phoneNumber && (
                    <div className="flex items-center gap-2.5 text-slate-200">

                      <Phone className="w-4 h-4 text-orange-400 shrink-0" />

                      <span className="font-semibold">
                        {item.phoneNumber}
                      </span>

                    </div>
                  )}


                  {/* Email */}
                  {item.email && (
                    <div className="flex items-center gap-2.5 text-slate-200">

                      <Mail className="w-4 h-4 text-orange-400 shrink-0" />

                      <span className="text-slate-300">
                        {item.email}
                      </span>

                    </div>
                  )}


                  {/* Website */}
                  {item.website && (
                    <div className="flex items-center gap-2.5 text-slate-200">

                      <LinkIcon className="w-4 h-4 text-orange-400 shrink-0" />

                      <a
                        href={item.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-orange-400 hover:underline truncate"
                      >
                        {item.website}
                      </a>

                    </div>
                  )}


                  {/* Working Hours */}
                  <div className="flex items-start gap-2.5 text-slate-300 pt-2 border-t border-slate-800">

                    <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />

                    <span>
                      {item.workingHours || '11:00 AM - 11:30 PM'}
                    </span>

                  </div>

                </div>

              </div>


             {/* Footer */}
<div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">

  <span className="text-[10px] font-mono">
    ID: {item.id}
  </span>

  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
    <CheckCircle2 className="w-3 h-3" />
    Linked to Home &amp; Contact
  </span>

</div>

</div>
);
})}

</div>
)}

</div>
)}


          {/* 4. TERMS AND CONDITIONS TAB */}
          {currentTab === 'terms' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-400" />
                  Terms &amp; Conditions Clauses ({termsList.length})
                </h2>
                <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">Tab: Terms &amp; Conditions</span>
              </div>

              {termsList.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <p className="text-sm text-slate-400">No Terms &amp; Conditions found.</p>
                  <button onClick={handleOpenCreateModal} className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    + Add Terms Clause
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {termsList.map((item) => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                            ID: {item.id}
                          </span>
                          <h3 className="font-bold text-base text-white mt-1">{item.title}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleOpenEditModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{item.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. FAQS TAB
          {currentTab === 'faqs' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-orange-400" />
                  Frequently Asked Questions ({faqsList.length})
                </h2>
                <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">Tab: FAQs</span>
              </div>

              {faqsList.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <p className="text-sm text-slate-400">No FAQs found.</p>
                  <button onClick={handleOpenCreateModal} className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    + Add New FAQ
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {faqsList.map((item) => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                            Order: #{item.displayOrder} | ID: {item.id}
                          </span>
                          <h3 className="font-semibold text-sm text-white mt-1">{item.question}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleOpenEditModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )} */}
          {/* 5. FAQS TAB */}
{currentTab === 'faqs' && (
  <div className="space-y-4">

    {/* Header */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">

      <div>
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-orange-400" />

          <h2 className="text-lg font-bold text-white">
            Frequently Asked Questions ({faqsList.length} Entries)
          </h2>
        </div>

        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Manage the questions and answers displayed in the
          &quot;Answers &amp; Clarifications&quot; section on the
          customer home page.
        </p>
      </div>

      <div className="flex items-center gap-2.5">

        <button
          type="button"
          onClick={handleSeedDefaultFaqs}
          disabled={isSubmitting}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-orange-300 hover:text-orange-200 border border-orange-500/30 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-orange-400" />
          Seed Standard FAQs (5)
        </button>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add FAQ
        </button>

      </div>
    </div>


    {/* Empty State */}
    {faqsList.length === 0 ? (

      <div className="p-10 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-w-2xl mx-auto my-6">

        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto text-orange-400">
          <HelpCircle className="w-6 h-6" />
        </div>

        <div className="space-y-1">

          <h3 className="text-base font-bold text-white">
            No FAQs Found
          </h3>

          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Initialize the standard restaurant FAQs or create
            your own custom questions and answers.
          </p>

        </div>

        <div className="flex justify-center gap-3 pt-2">

          <button
            type="button"
            onClick={handleSeedDefaultFaqs}
            disabled={isSubmitting}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-orange-950/50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            1-Click Seed FAQs
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            + Create Custom FAQ
          </button>

        </div>

      </div>

    ) : (

      /* FAQ List */
      <div className="space-y-3">

        {[...faqsList]
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) -
              (b.displayOrder ?? 0)
          )
          .map((item, idx) => (

            <div
              key={item.id || idx}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-3 transition-all group"
            >

              {/* Question Header */}
              <div className="flex justify-between items-start gap-3">

                <div className="space-y-1">

                  <div className="flex items-center gap-2">

                    <span className="text-[10px] font-mono font-bold text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                      Order #{item.displayOrder ?? idx + 1}
                    </span>

                    <span className="text-[10px] font-mono text-slate-500">
                      ID: {item.id}
                    </span>

                  </div>

                  <h3 className="font-bold text-sm text-white flex items-start gap-2 pt-1">

                    <span className="text-orange-400 font-serif font-black text-base leading-none">
                      Q.
                    </span>

                    <span>
                      {item.question || 'Question not available'}
                    </span>

                  </h3>

                </div>


                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">

                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(item)}
                    title="Edit FAQ"
                    className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id!)}
                    title="Delete FAQ"
                    className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-950/40 rounded-lg transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                </div>

              </div>


              {/* Answer */}
              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 flex items-start gap-2">

                <span className="text-amber-400 font-serif font-bold text-xs leading-none shrink-0 mt-0.5">
                  A.
                </span>

                <p className="whitespace-pre-wrap">
                  {item.answer || 'Answer not available'}
                </p>

              </div>


              {/* Footer */}
              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/60">

                <span className="text-[10px] text-slate-500">
                  Sequence position: {idx + 1} of {faqsList.length}
                </span>

                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Live on Customer Home Accordion
                </span>

              </div>

            </div>

          ))}

      </div>
    )}

  </div>
)}

          {/* 6. GALLERY TAB
          {currentTab === 'gallery' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-orange-400" />
                  Photo &amp; Video Galleries ({galleriesList.length})
                </h2>
                <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/20">Tab: Gallery</span>
              </div>

              {galleriesList.length === 0 ? (
                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <p className="text-sm text-slate-400">No Gallery items found.</p>
                  <button onClick={handleOpenCreateModal} className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    + Add Gallery Image
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {galleriesList.map((item) => (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="h-40 rounded-xl overflow-hidden border border-slate-800 relative bg-slate-950">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">No Image</div>
                          )}
                        </div>

                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                              Order: #{item.displayOrder}
                            </span>
                            <h3 className="font-bold text-sm text-white mt-1">{item.title}</h3>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleOpenEditModal(item)} className="p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteItem(item.id)} className="p-1 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )} */}
          {/* 6. GALLERY TAB */}
{currentTab === 'gallery' && (
  <div className="space-y-6">

    {/* Header Action Bar */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">

      <div>
        <div className="flex items-center gap-2">

          <ImageIcon className="w-5 h-5 text-orange-400" />

          <h2 className="text-lg font-bold text-white">
            Gallery ({galleriesList.length} Items)
          </h2>

          <span className="text-xs text-orange-400 font-medium bg-orange-500/10 px-2.5 py-0.5 rounded-full border border-orange-500/20 font-mono">
            Live Grid
          </span>

        </div>

        <p className="text-xs text-slate-400 mt-1 max-w-xl">
          Manage restaurant photos, food images, dining space,
          chefs and ambience images displayed on the customer website.
        </p>
      </div>


      <div className="flex flex-wrap items-center gap-2.5">

        <button
          type="button"
          onClick={handleSeedDefaultGalleries}
          disabled={isSubmitting}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-300 rounded-xl text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Seed Gallery
        </button>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Photo
        </button>

      </div>

    </div>


    {/* Empty State */}
    {galleriesList.length === 0 ? (

      <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">

        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center mx-auto">
          <ImageIcon className="w-6 h-6" />
        </div>

        <div className="space-y-1 max-w-md mx-auto">

          <h3 className="text-sm font-bold text-white">
            No Gallery Items Found
          </h3>

          <p className="text-xs text-slate-400">
            Add restaurant images to display them on the customer
            website gallery.
          </p>

        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">

          <button
            type="button"
            onClick={handleSeedDefaultGalleries}
            disabled={isSubmitting}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-300 rounded-xl text-xs font-bold border border-amber-500/30 flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Seed Gallery
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            + Add Custom Image
          </button>

        </div>

      </div>

    ) : (

      /* Gallery List */
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

        {[...galleriesList]
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) -
              (b.displayOrder ?? 0)
          )
          .map((item, idx) => (

            <div
              key={item.id ?? idx}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-3.5 space-y-3 flex flex-col justify-between transition-all group"
            >

              {/* Image */}
              <div className="space-y-2.5">

                <div className="h-44 rounded-xl overflow-hidden border border-slate-800 relative bg-slate-950">

                  {item.imageUrl ? (

                    <img
                      src={item.imageUrl}
                      alt={item.title || 'Gallery image'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                    />

                  ) : (

                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 text-xs">

                      <ImageIcon className="w-6 h-6 mb-1 opacity-40" />

                      No Image URL

                    </div>

                  )}


                  {/* Display Order */}
                  <div className="absolute top-2 left-2">

                    <span className="text-[10px] font-mono font-bold text-orange-300 bg-slate-950/80 backdrop-blur-sm px-2 py-0.5 rounded border border-orange-500/30">
                      Order #{item.displayOrder ?? idx + 1}
                    </span>

                  </div>

                </div>


                {/* Title + Description */}
                <div>

                  <h3 className="font-bold text-sm text-white group-hover:text-orange-400 transition-colors line-clamp-1">
                    {item.title || 'Untitled Gallery Image'}
                  </h3>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {item.description || 'No description provided.'}
                  </p>

                </div>

              </div>


              {/* Footer Actions */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">

                <span className="text-[10px] font-mono text-slate-500">
                  ID: #{item.id}
                </span>

                <div className="flex items-center gap-1.5">

                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(item)}
                    className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                    title="Edit Gallery Image"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                    title="Delete Gallery Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                </div>

              </div>

            </div>

          ))}

      </div>

    )}

  </div>
)}

          {/* 7. FOOTER TAB */}
          {currentTab === 'footer' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                <div>
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-5 h-5 text-orange-400" />
                    <h2 className="text-lg font-bold text-white">
                      Footer Branding &amp; Social Links ({footerList.length} Configurations)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    Controls the global customer-facing <strong className="text-orange-300">footer banner</strong> on every page, including brand summary, social media profiles, and copyright credentials.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleSeedDefaultFooter}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-orange-300 hover:text-orange-200 border border-orange-500/30 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                    Seed Standard Footer
                  </button>
                  <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Footer Config
                  </button>
                </div>
              </div>

              {footerList.length === 0 ? (
                <div className="p-10 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-w-2xl mx-auto my-6">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto text-orange-400">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white">No Footer Configuration Found</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Save official StoreFront footer branding and social media profiles to live API with 1-click or create a custom configuration.
                    </p>
                  </div>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      onClick={handleSeedDefaultFooter}
                      disabled={isSubmitting}
                      className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-orange-950/50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      1-Click Seed Footer
                    </button>
                    <button
                      onClick={handleOpenCreateModal}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      + Create Custom Footer
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {footerList.map((item) => (
                    <div 
                      key={item.id} 
                      className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                            ID: #{item.id}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" /> Live Customer Footer
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleOpenEditModal(item)} 
                            title="Edit Footer"
                            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteItem(item.id)} 
                            title="Delete Footer"
                            className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-950/40 rounded-lg transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Brand Summary</span>
                        <p className="text-xs text-slate-200 leading-relaxed">{item.description}</p>
                      </div>

                      {/* Social Channels List */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Configured Social Profiles</span>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className={`p-2 rounded-lg border flex items-center justify-between gap-1.5 ${item.facebookUrl ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-950/30 border-slate-800/40 text-slate-500'}`}>
                            <span className="font-semibold text-[11px]">Facebook</span>
                            <span className="text-[10px] font-mono truncate max-w-[100px]">{item.facebookUrl ? 'Connected' : 'Not set'}</span>
                          </div>
                          <div className={`p-2 rounded-lg border flex items-center justify-between gap-1.5 ${item.instagramUrl ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-950/30 border-slate-800/40 text-slate-500'}`}>
                            <span className="font-semibold text-[11px]">Instagram</span>
                            <span className="text-[10px] font-mono truncate max-w-[100px]">{item.instagramUrl ? 'Connected' : 'Not set'}</span>
                          </div>
                          <div className={`p-2 rounded-lg border flex items-center justify-between gap-1.5 ${item.twitterUrl ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-950/30 border-slate-800/40 text-slate-500'}`}>
                            <span className="font-semibold text-[11px]">Twitter / X</span>
                            <span className="text-[10px] font-mono truncate max-w-[100px]">{item.twitterUrl ? 'Connected' : 'Not set'}</span>
                          </div>
                          <div className={`p-2 rounded-lg border flex items-center justify-between gap-1.5 ${item.youtubeUrl ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-950/30 border-slate-800/40 text-slate-500'}`}>
                            <span className="font-semibold text-[11px]">YouTube</span>
                            <span className="text-[10px] font-mono truncate max-w-[100px]">{item.youtubeUrl ? 'Connected' : 'Not set'}</span>
                          </div>
                          {item.linkedInUrl && (
                            <div className="col-span-2 p-2 rounded-lg border bg-slate-950 border-slate-800 text-slate-200 flex items-center justify-between gap-1.5">
                              <span className="font-semibold text-[11px]">LinkedIn</span>
                              <span className="text-[10px] font-mono truncate max-w-[180px]">{item.linkedInUrl}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-xs text-orange-400 font-mono pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">Copyright:</span>
                        <span className="font-semibold">{item.copyrightText || '© 2026 StoreFront Retail'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* CREATE / EDIT MODAL FOR ALL 7 TABS */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-orange-400" />
                {editingId ? `Edit ${currentTab.toUpperCase()} Entry (ID: ${editingId})` : `Add New ${currentTab.toUpperCase()} Entry`}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              
             {/* 1. HERO FORM */}
              {currentTab === 'hero' && (
                <div className="space-y-4">
                  {/* Preset quick loaders */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[11px] font-semibold text-slate-400 block">
                      ⚡ Quick Template Presets:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setHeroForm({
                          restaurantId: RESTAURANT_ID,
                          title: 'Everyday Essentials & Modern Retail, All In One Store.',
                          subtitle: 'Flagship Multi-Category Retail Store',
                          description: 'Shop curated electronics, home essentials, groceries, and lifestyle accessories with real-time stock, instant checkout, and fast local delivery.',
                          buttonText: 'Shop Product Catalog',
                          buttonUrl: '/menu',
                          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'
                        })}
                        className="px-2.5 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Slot 1: Flagship Retail Store
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroForm({
                          restaurantId: RESTAURANT_ID,
                          title: 'Express Dispatch & Store Pickup',
                          subtitle: 'Same-Day Fulfillment',
                          description: 'Order online for quick doorstep delivery or pick up packed items directly from our store counter.',
                          buttonText: 'Same-Day • Free > ₹499',
                          buttonUrl: '/menu',
                          imageUrl: ''
                        })}
                        className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Slot 2: Express Dispatch Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroForm({
                          restaurantId: RESTAURANT_ID,
                          title: '10% First Order Discount',
                          subtitle: 'First-Time Shopper Perk',
                          description: 'Enjoy an automatic 10% welcome discount on your first retail order. Applied automatically at checkout!',
                          buttonText: 'Shop with 10% Off',
                          buttonUrl: '/menu',
                          imageUrl: ''
                        })}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Slot 3: 10% First Order Perk
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Title <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={heroForm.title}
                      onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                      placeholder="e.g. Everyday Essentials & Modern Retail, All In One Store."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Badge / Tag / Subtitle
                    </label>
                    <input
                      type="text"
                      value={heroForm.subtitle}
                      onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                      placeholder="e.g. Flagship Retail Store, Same-Day Fulfillment, or Special Offer"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={heroForm.description}
                      onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
                      placeholder="Detailed hero or promo description..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Image / Banner URL (Optional)</label>
                    <input
                      type="text"
                      value={heroForm.imageUrl}
                      onChange={(e) => setHeroForm({ ...heroForm, imageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Button Text / Promo Code</label>
                      <input
                        type="text"
                        value={heroForm.buttonText}
                        onChange={(e) => setHeroForm({ ...heroForm, buttonText: e.target.value })}
                        placeholder="e.g. Explore Food Menu or Code: FREEWELCOME"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Button Action / URL</label>
                      <input
                        type="text"
                        value={heroForm.buttonUrl}
                        onChange={(e) => setHeroForm({ ...heroForm, buttonUrl: e.target.value })}
                        placeholder="/menu or #reservation"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* Live Preview Card */}
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block font-bold">
                      Live Customer Preview
                    </span>
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-500/20 text-orange-300 rounded border border-orange-500/40 uppercase">
                          {heroForm.subtitle || 'TAG / BADGE'}
                        </span>
                      </div>
                      <h4 className="font-bold text-white text-sm">
                        {heroForm.title || 'Your Hero Title Here'}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {heroForm.description || 'Description text will appear here...'}
                      </p>
                      {heroForm.buttonText && (
                        <div className="pt-2">
                          <span className="inline-block px-3 py-1 bg-orange-600 text-white rounded-lg text-xs font-bold">
                            {heroForm.buttonText} →
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
    {/*
  2. ABOUT FORM
  {currentTab === 'about' && (
    <div className="space-y-3">

      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Title
        </label>

        <input
          type="text"
          required
          value={aboutForm.title || ''}
          onChange={(e) =>
            setAboutForm({
              ...aboutForm,
              title: e.target.value
            })
          }
          placeholder="Our Story & Philosophy"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Short Description
        </label>

        <textarea
          rows={3}
          value={aboutForm.shortDescription || ''}
          onChange={(e) =>
            setAboutForm({
              ...aboutForm,
              shortDescription: e.target.value
            })
          }
          placeholder="Authentic and delicious food served with love."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Description
        </label>

        <textarea
          rows={6}
          value={aboutForm.description || ''}
          onChange={(e) =>
            setAboutForm({
              ...aboutForm,
              description: e.target.value
            })
          }
          placeholder="Tell the complete story about your restaurant..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Image URL
        </label>

        <input
          type="text"
          value={aboutForm.imageUrl || ''}
          onChange={(e) =>
            setAboutForm({
              ...aboutForm,
              imageUrl: e.target.value
            })
          }
          placeholder="https://..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
        />
      </div>

    </
    {/* 2. ABOUT FORM */}
{currentTab === 'about' && (
  <div className="space-y-4">

    {/* Quick Content Presets */}
    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2">
      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
        Quick Content Presets
      </span>

      <div className="flex flex-wrap gap-2">

        {/* Preset 1 */}
        <button
          type="button"
          onClick={() =>
            setAboutForm({
              restaurantId: RESTAURANT_ID,
              title: 'Delivering trusted retail quality & fair pricing since 1998.',
              shortDescription:
                'Committed to genuine everyday products and fast store service.',
              description:
                'Committed to reliable everyday shopping, StoreFront brings together verified brands, transparent pricing, real-time inventory tracking, and effortless customer support across both online and in-store counters.',
              imageUrl:
                'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'
            })
          }
          className="px-2.5 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
        >
          Preset 1: Trusted Retail Story
        </button>

        {/* Preset 2 */}
        <button
          type="button"
          onClick={() =>
            setAboutForm({
              restaurantId: RESTAURANT_ID,
              title: 'Our Retail Promise & Quality Assurance',
              shortDescription:
                'Genuine brands, transparent pricing, and hassle-free returns.',
              description:
                'Every item in our inventory goes through strict supplier verification and quality checks, ensuring fair everyday prices and fast counter or doorstep fulfillment.',
              imageUrl:
                'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200'
            })
          }
          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
        >
          Preset 2: Quality Assurance
        </button>

      </div>
    </div>


    {/* Headline Title */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Headline Title <span className="text-red-400">*</span>
      </label>

      <input
        type="text"
        required
        value={aboutForm.title || ''}
        onChange={(e) =>
          setAboutForm({
            ...aboutForm,
            title: e.target.value
          })
        }
        placeholder="e.g. Crafting pure, organic culinary magic since 1998."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
      />
    </div>


    {/* Short Description */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Short Description
      </label>

      <textarea
        rows={3}
        value={aboutForm.shortDescription || ''}
        onChange={(e) =>
          setAboutForm({
            ...aboutForm,
            shortDescription: e.target.value
          })
        }
        placeholder="Short summary of your restaurant story..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none leading-relaxed"
      />
    </div>


    {/* Full Description */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Content / Story Description <span className="text-red-400">*</span>
      </label>

      <textarea
        rows={5}
        required
        value={aboutForm.description || ''}
        onChange={(e) =>
          setAboutForm({
            ...aboutForm,
            description: e.target.value
          })
        }
        placeholder="Detailed background story, culinary tradition, and quality standards..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none leading-relaxed"
      />
    </div>


    {/* Background Image */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Background Image URL (Optional)
      </label>

      <input
        type="text"
        value={aboutForm.imageUrl || ''}
        onChange={(e) =>
          setAboutForm({
            ...aboutForm,
            imageUrl: e.target.value
          })
        }
        placeholder="https://images.unsplash.com/..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
      />
    </div>


    {/* Live Preview */}
    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">

      <span className="text-[10px] font-mono uppercase text-slate-500 block font-bold">
        Live Customer Preview (The Heritage of Taste)
      </span>

      <div className="p-4 bg-stone-900 border border-stone-800 rounded-xl space-y-2 text-white">

        <span className="text-[10px] font-mono font-bold text-orange-400 uppercase tracking-wider block">
          The Heritage of Taste
        </span>

        <h4 className="font-bold text-sm text-white">
          {aboutForm.title || 'Your Headline Here'}
        </h4>

        {aboutForm.shortDescription && (
          <p className="text-xs text-orange-200 leading-relaxed">
            {aboutForm.shortDescription}
          </p>
        )}

        <p className="text-xs text-stone-300 leading-relaxed line-clamp-3">
          {aboutForm.description ||
            'Story description will render here...'}
        </p>

        {aboutForm.imageUrl && (
          <div className="h-32 rounded-lg overflow-hidden border border-stone-800">
            <img
              src={
                aboutForm.imageUrl.startsWith('http')
                  ? aboutForm.imageUrl
                  : `https://localhost:7161${aboutForm.imageUrl}`
              }
              alt="About Us Preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-800 text-xs">

          <div>
            <p className="text-orange-500 font-bold">
              100%
            </p>
            <p className="text-[10px] text-stone-400">
              Hygienic Kitchen
            </p>
          </div>

          <div>
            <p className="text-orange-500 font-bold">
              50K+
            </p>
            <p className="text-[10px] text-stone-400">
              Satisfied Foodies
            </p>
          </div>

        </div>

      </div>
    </div>

  </div>
)}

              {/* 3. CONTACT FORM
              {currentTab === 'contact' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Address</label>
                    <textarea
                      rows={2}
                      required
                      value={contactForm.address}
                      onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                      placeholder="Full physical location address..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={contactForm.phoneNumber}
                        onChange={(e) => setContactForm({ ...contactForm, phoneNumber: e.target.value })}
                        placeholder="+91 95482 11042"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="support@restaurant.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Website URL</label>
                      <input
                        type="text"
                        value={contactForm.website}
                        onChange={(e) => setContactForm({ ...contactForm, website: e.target.value })}
                        placeholder="https://restaurant.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Working Hours</label>
                      <input
                        type="text"
                        value={contactForm.workingHours}
                        onChange={(e) => setContactForm({ ...contactForm, workingHours: e.target.value })}
                        placeholder="Mon-Sun: 11:00 AM - 11:00 PM"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )} */}

              {/* 3. CONTACT FORM */}
{currentTab === 'contact' && (
  <div className="space-y-4">

    {/* Quick Preset Buttons */}
    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2">

      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
        Quick Outlet Presets
      </span>

      <div className="flex flex-wrap gap-2">

        {/* Preset 1 */}
        <button
          type="button"
          onClick={() =>
            setContactForm({
              restaurantId: RESTAURANT_ID,
              address:
                'D-45, Green Park Main, New Delhi (2 mins walk from Metro)',
              phoneNumber: '+91 95482 11042',
              email: 'contact@storefront.local',
              website: 'https://maps.google.com',
              workingHours:
                'Monday - Sunday: 9:30 AM - 10:00 PM'
            })
          }
          className="px-2.5 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
        >
          Preset 1: Green Park Delhi Main Store
        </button>

        {/* Preset 2 */}
        <button
          type="button"
          onClick={() =>
            setContactForm({
              restaurantId: RESTAURANT_ID,
              address:
                'Ground Floor, Cyber Hub, DLF Phase 2, Gurugram',
              phoneNumber: '+91 98111 22334',
              email: 'cyberhub@storefront.local',
              website: 'https://maps.google.com',
              workingHours:
                'Monday - Sunday: 10:00 AM - 10:00 PM'
            })
          }
          className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
        >
          Preset 2: Gurugram Cyber Hub Branch
        </button>

      </div>
    </div>


    {/* Physical Address */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Physical Address <span className="text-red-400">*</span>
      </label>

      <textarea
        rows={2}
        required
        value={contactForm.address || ''}
        onChange={(e) =>
          setContactForm({
            ...contactForm,
            address: e.target.value
          })
        }
        placeholder="e.g. D-45, Green Park Main, New Delhi"
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
      />
    </div>


    {/* Phone + Email */}
    <div className="grid grid-cols-2 gap-3">

      {/* Phone */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Phone Number <span className="text-red-400">*</span>
        </label>

        <input
          type="text"
          required
          value={contactForm.phoneNumber || ''}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              phoneNumber: e.target.value
            })
          }
          placeholder="+91 95482 11042"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
        />
      </div>


      {/* Email */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Email Address <span className="text-red-400">*</span>
        </label>

        <input
          type="email"
          required
          value={contactForm.email || ''}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              email: e.target.value
            })
          }
          placeholder="contact@storefront.local"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
        />
      </div>

    </div>


    {/* Website + Working Hours */}
    <div className="grid grid-cols-2 gap-3">

      {/* Website */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Website / Google Maps URL
        </label>

        <input
          type="text"
          value={contactForm.website || ''}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              website: e.target.value
            })
          }
          placeholder="https://maps.google.com"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
        />
      </div>


      {/* Working Hours */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1">
          Working Hours
        </label>

        <input
          type="text"
          value={contactForm.workingHours || ''}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              workingHours: e.target.value
            })
          }
          placeholder="Monday - Sunday: 11:00 AM - 11:30 PM"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
        />
      </div>

    </div>


    {/* Live Preview Card */}
    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">

      <span className="text-[10px] font-mono uppercase text-slate-500 block font-bold">
        Live Customer Preview (Contact &amp; Location Box)
      </span>

      <div className="p-4 bg-stone-900 border border-stone-800 rounded-xl space-y-3 text-white text-xs">

        {/* Address */}
        <div className="flex items-start gap-2">

          <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />

          <span className="font-semibold">
            {contactForm.address || 'Address goes here...'}
          </span>

        </div>


        {/* Phone */}
        <div className="flex items-center gap-2 text-stone-300">

          <Phone className="w-4 h-4 text-orange-400 shrink-0" />

          <span>
            {contactForm.phoneNumber || '+91 ...'}
          </span>

        </div>


        {/* Email */}
        <div className="flex items-center gap-2 text-stone-300">

          <Mail className="w-4 h-4 text-orange-400 shrink-0" />

          <span>
            {contactForm.email || 'email@...'}
          </span>

        </div>


        {/* Website */}
        {contactForm.website && (
          <div className="flex items-center gap-2 text-stone-300">

            <LinkIcon className="w-4 h-4 text-orange-400 shrink-0" />

            <span className="truncate">
              {contactForm.website}
            </span>

          </div>
        )}


        {/* Working Hours */}
        <div className="flex items-center gap-2 text-stone-300">

          <Clock className="w-4 h-4 text-orange-400 shrink-0" />

          <span>
            {contactForm.workingHours ||
              '11:00 AM - 11:30 PM'}
          </span>

        </div>

      </div>
    </div>

  </div>
)}

              {/* 4. TERMS FORM */}
              {currentTab === 'terms' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Section Title</label>
                    <input
                      type="text"
                      required
                      value={termsForm.title}
                      onChange={(e) => setTermsForm({ ...termsForm, title: e.target.value })}
                      placeholder="e.g. 1. Reservation Policy"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Section Content</label>
                    <textarea
                      rows={5}
                      required
                      value={termsForm.content}
                      onChange={(e) => setTermsForm({ ...termsForm, content: e.target.value })}
                      placeholder="Full clause text..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {/* 5. FAQS FORM
              {currentTab === 'faqs' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Question</label>
                    <input
                      type="text"
                      required
                      value={faqForm.question}
                      onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                      placeholder="e.g. Do you offer pure vegetarian options?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Answer</label>
                    <textarea
                      rows={4}
                      required
                      value={faqForm.answer}
                      onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                      placeholder="Detailed answer..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Display Order</label>
                    <input
                      type="number"
                      value={faqForm.displayOrder}
                      onChange={(e) => setFaqForm({ ...faqForm, displayOrder: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )} */}
                    
                      {/* 5. FAQS FORM */}
              {currentTab === 'faqs' && (
                <div className="space-y-4">
                  {/* Quick Preset Buttons */}
                  <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                      Quick FAQ Presets
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setFaqForm({
                          restaurantId: RESTAURANT_ID,
                          question: 'Do you offer both home delivery and in-store pickup?',
                          answer: 'Yes! During checkout you can choose Home Delivery for doorstep dispatch or Store Pickup to collect your packed order directly from our billing counter.',
                          displayOrder: 1
                        })}
                        className="px-2.5 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 1: Delivery &amp; Pickup
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqForm({
                          restaurantId: RESTAURANT_ID,
                          question: 'What is your return and exchange policy?',
                          answer: 'Unused products in original packaging with the invoice or order ID can be returned or exchanged within 7 days of purchase at our store counter or via customer support.',
                          displayOrder: 2
                        })}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 2: Returns &amp; Exchanges
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqForm({
                          restaurantId: RESTAURANT_ID,
                          question: 'Can I place bulk or corporate supply orders?',
                          answer: 'Yes, we support wholesale and corporate bulk orders with GST invoices. Contact our store desk or initiate a WhatsApp Support chat for volume pricing.',
                          displayOrder: 3
                        })}
                        className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 3: Bulk &amp; Wholesale
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqForm({
                          restaurantId: RESTAURANT_ID,
                          question: 'Is parking available at the restaurant?',
                          answer: 'Yes! Complimentary professional valet parking is provided to all dining patrons at our main portico in Green Park Main, New Delhi.',
                          displayOrder: 4
                        })}
                        className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 4: Valet &amp; Parking
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqForm({
                          restaurantId: RESTAURANT_ID,
                          question: 'Do you cater to Jain, vegan, or allergen-sensitive dietary needs?',
                          answer: 'Absolutely. We prepare custom Jain meals (no onion, no garlic, no root vegetables) and vegan options on request. Simply add your dietary instructions in the order notes during checkout or notify your server.',
                          displayOrder: 5
                        })}
                        className="px-2.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 5: Jain &amp; Dietary Needs
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Question <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={faqForm.question}
                      onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                      placeholder="e.g. Do you offer pure vegetarian options?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Detailed Answer <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={faqForm.answer}
                      onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                      placeholder="Explain policy, timings, ingredients, or booking procedures in detail..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Display Order (Sort Sequence)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={faqForm.displayOrder}
                      onChange={(e) => setFaqForm({ ...faqForm, displayOrder: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                    />
                  </div>

                  {/* Live Customer Preview Accordion Box */}
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block font-bold">
                      Live Customer Preview (Accordion Style)
                    </span>
                    <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 space-y-2">
                      <div className="flex justify-between items-center font-bold text-xs text-stone-800 border-b border-stone-200 pb-2">
                        <span>{faqForm.question || 'Question title will appear here...'}</span>
                        <span className="text-[10px] text-orange-600 bg-orange-100 font-mono px-2 py-0.5 rounded-full font-bold">
                          Expanded
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 leading-relaxed whitespace-pre-wrap pt-1">
                        {faqForm.answer || 'Answer description will appear here inside the customer dropdown...'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
     
              {/* 6. GALLERY FORM
              {currentTab === 'gallery' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={galleryForm.title}
                      onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                      placeholder="e.g. Clay Tandoor Mastercraft"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Image URL</label>
                    <input
                      type="text"
                      required
                      value={galleryForm.imageUrl}
                      onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={galleryForm.description}
                      onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                      placeholder="Short image caption..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Display Order</label>
                    <input
                      type="number"
                      value={galleryForm.displayOrder}
                      onChange={(e) => setGalleryForm({ ...galleryForm, displayOrder: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )} */}
              {/* 6. GALLERY FORM */}
{currentTab === 'gallery' && (
  <div className="space-y-4">

    {/* Quick Photo Presets */}
    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">

      <span className="text-[11px] font-semibold text-orange-400 block">
        ⚡ Quick Photo Presets
      </span>

      <div className="flex flex-wrap gap-1.5">

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Authentic Slow-Cooked Gravies',
              description:
                'Slow simmered rich copper handi gravies prepared with cold-pressed mustard oil and hand-ground spices.',
              imageUrl:
                'https://images.unsplash.com/photo-1585938338392-50a59970d2ee?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          🍛 Slow Gravies
        </button>

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Aromatic Indian Spices',
              description:
                'Finest whole spices, saffron, star anise, and cardamom sourced directly from organic farmers.',
              imageUrl:
                'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          🌿 Organic Spices
        </button>

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Premium Dining Ambiance',
              description:
                'Warm lighting, handcrafted wooden furniture, and an intimate dining atmosphere.',
              imageUrl:
                'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          ✨ Luxury Ambiance
        </button>

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Impeccable Kitchen Hygiene',
              description:
                'Professional chefs working in a clean kitchen with strict food quality and hygiene standards.',
              imageUrl:
                'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          👨‍🍳 Chef Craft
        </button>

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Crafted Indian Sweets',
              description:
                'Traditional Indian sweets prepared with quality ingredients and authentic techniques.',
              imageUrl:
                'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          🍨 Desi Sweets
        </button>

        <button
          type="button"
          onClick={() =>
            setGalleryForm({
              ...galleryForm,
              restaurantId: RESTAURANT_ID,
              title: 'Crispy Tandoori Breads',
              description:
                'Traditional tandoori breads prepared fresh and served with authentic Indian meals.',
              imageUrl:
                'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=800'
            })
          }
          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-[11px] border border-slate-700 cursor-pointer"
        >
          🫓 Tandoor Breads
        </button>

      </div>
    </div>


    {/* Title */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Image Title / Headline <span className="text-red-400">*</span>
      </label>

      <input
        type="text"
        required
        value={galleryForm.title}
        onChange={(e) =>
          setGalleryForm({
            ...galleryForm,
            title: e.target.value
          })
        }
        placeholder="e.g. Authentic Slow-Cooked Gravies"
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
      />
    </div>


    {/* Image URL */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Image URL <span className="text-red-400">*</span>
      </label>

      <input
        type="url"
        required
        value={galleryForm.imageUrl}
        onChange={(e) =>
          setGalleryForm({
            ...galleryForm,
            imageUrl: e.target.value
          })
        }
        placeholder="https://images.unsplash.com/..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none font-mono"
      />
    </div>


    {/* Description */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Description
      </label>

      <textarea
        rows={3}
        value={galleryForm.description}
        onChange={(e) =>
          setGalleryForm({
            ...galleryForm,
            description: e.target.value
          })
        }
        placeholder="Short description for this gallery image..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none leading-relaxed"
      />
    </div>


    {/* Display Order */}
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1">
        Display Order
      </label>

      <input
        type="number"
        min={1}
        value={galleryForm.displayOrder}
        onChange={(e) =>
          setGalleryForm({
            ...galleryForm,
            displayOrder: Number(e.target.value) || 1
          })
        }
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none font-mono"
      />
    </div>


    {/* Live Preview */}
    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">

      <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 font-bold block">
        Live Customer Gallery Preview
      </span>

      <div className="max-w-xs mx-auto overflow-hidden rounded-2xl border border-stone-800 shadow-md relative bg-stone-900 aspect-square">

        {galleryForm.imageUrl ? (
          <img
            src={galleryForm.imageUrl}
            alt={galleryForm.title || 'Gallery Preview'}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-stone-500 text-xs p-4 text-center">
            <ImageIcon className="w-8 h-8 mb-2 opacity-30" />
            <span>Enter an image URL to preview</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent flex flex-col justify-end p-3 text-white">

          <span className="text-[9px] font-mono text-orange-400 font-bold uppercase">
            Order #{galleryForm.displayOrder || 1}
          </span>

          <p className="font-bold text-xs line-clamp-1">
            {galleryForm.title || 'Image Title'}
          </p>

          <p className="text-[10px] text-stone-300 line-clamp-2 mt-0.5 leading-snug">
            {galleryForm.description || 'Image description will appear here.'}
          </p>

        </div>

      </div>
    </div>

  </div>
)}

               {/* 7. FOOTER FORM */}
              {currentTab === 'footer' && (
                <div className="space-y-4">
                  {/* Preset quick loaders */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[11px] font-semibold text-orange-400 block">
                      ⚡ Quick Footer Presets (Click to autofill):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setFooterForm({
                          restaurantId: RESTAURANT_ID,
                          description: 'StoreFront Retail & Integrated POS Platform. Everyday essentials, electronics, home goods, and lifestyle products with transparent GST billing and fast fulfillment.',
                          logoUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80',
                          facebookUrl: 'https://facebook.com/storefrontretail',
                          instagramUrl: 'https://instagram.com/storefrontretail',
                          twitterUrl: 'https://x.com/storefrontretail',
                          youtubeUrl: 'https://youtube.com/@storefrontretail',
                          linkedInUrl: 'https://linkedin.com/company/storefrontretail',
                          copyrightText: '© 2026 StoreFront Retail Enterprises. All rights reserved.'
                        })}
                        className="px-2.5 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 1: Official StoreFront Retail
                      </button>
                      <button
                        type="button"
                        onClick={() => setFooterForm({
                          restaurantId: RESTAURANT_ID,
                          description: 'Same-day dispatch and in-store pickup across electronics, household essentials, and daily goods with genuine warranty.',
                          logoUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80',
                          facebookUrl: 'https://facebook.com/storefrontexpress',
                          instagramUrl: 'https://instagram.com/storefrontexpress',
                          twitterUrl: 'https://x.com/storefrontexpress',
                          youtubeUrl: 'https://youtube.com/@storefrontexpress',
                          linkedInUrl: 'https://linkedin.com/company/storefrontexpress',
                          copyrightText: '© 2026 StoreFront Express Delivery Ltd. All rights reserved.'
                        })}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 2: Express Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setFooterForm({
                          restaurantId: RESTAURANT_ID,
                          description: 'Multi-branch retail operations and wholesale supply partner serving neighborhoods and corporate buyers with GST billing.',
                          logoUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80',
                          facebookUrl: 'https://facebook.com/storefrontgroup',
                          instagramUrl: 'https://instagram.com/storefrontgroup',
                          twitterUrl: 'https://x.com/storefrontgroup',
                          youtubeUrl: 'https://youtube.com/@storefrontgroup',
                          linkedInUrl: 'https://linkedin.com/company/storefrontgroup',
                          copyrightText: '© 2026 StoreFront Enterprise Group. All rights reserved.'
                        })}
                        className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-semibold cursor-pointer transition-all"
                      >
                        Preset 3: Wholesale &amp; Branches
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Brand Description <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={footerForm.description}
                      onChange={(e) => setFooterForm({ ...footerForm, description: e.target.value })}
                      placeholder="e.g. Modern multi-category retail store and integrated POS platform..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Logo URL (Optional)</label>
                      <input
                        type="text"
                        value={footerForm.logoUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, logoUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">
                        Copyright Text <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={footerForm.copyrightText}
                        onChange={(e) => setFooterForm({ ...footerForm, copyrightText: e.target.value })}
                        placeholder="© 2026 StoreFront Retail Enterprises. All rights reserved."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Facebook URL</label>
                      <input
                        type="text"
                        value={footerForm.facebookUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, facebookUrl: e.target.value })}
                        placeholder="https://facebook.com/..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Instagram URL</label>
                      <input
                        type="text"
                        value={footerForm.instagramUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, instagramUrl: e.target.value })}
                        placeholder="https://instagram.com/..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Twitter / X URL</label>
                      <input
                        type="text"
                        value={footerForm.twitterUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, twitterUrl: e.target.value })}
                        placeholder="https://x.com/..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">YouTube URL</label>
                      <input
                        type="text"
                        value={footerForm.youtubeUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, youtubeUrl: e.target.value })}
                        placeholder="https://youtube.com/@..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">LinkedIn URL</label>
                      <input
                        type="text"
                        value={footerForm.linkedInUrl}
                        onChange={(e) => setFooterForm({ ...footerForm, linkedInUrl: e.target.value })}
                        placeholder="https://linkedin.com/company/..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-orange-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* Live Customer Preview */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-400 block">
                      Live Customer Footer Preview:
                    </span>
                    <div className="p-4 bg-stone-950 border border-stone-900 rounded-xl text-stone-300 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="bg-orange-600 p-1.5 rounded-lg text-white">
                          <Store className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-white tracking-wider text-sm">STOREFRONT</span>
                      </div>
                      <p className="text-xs text-stone-400 leading-relaxed">
                        {footerForm.description || 'Brand description will appear here on customer pages...'}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[11px] font-mono text-orange-400">
                        {footerForm.facebookUrl && <span>• Facebook</span>}
                        {footerForm.instagramUrl && <span>• Instagram</span>}
                        {footerForm.twitterUrl && <span>• Twitter</span>}
                        {footerForm.youtubeUrl && <span>• YouTube</span>}
                        {footerForm.linkedInUrl && <span>• LinkedIn</span>}
                        {!footerForm.facebookUrl && !footerForm.instagramUrl && !footerForm.twitterUrl && !footerForm.youtubeUrl && (
                          <span className="text-stone-600">No social media links entered</span>
                        )}
                      </div>
                      <div className="pt-2 border-t border-stone-900 text-[10px] font-mono text-stone-500 text-center">
                        {footerForm.copyrightText || '© 2026 StoreFront Retail Enterprises.'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 cursor-pointer flex items-center gap-2"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {isSubmitting ? 'Saving...' : editingId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}