import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { OurResultsSection } from './components/OurResultsSection';
import { AboutSection } from './components/AboutSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { BookingModal } from './components/BookingModal';
import { LightboxModal, LightboxItem } from './components/LightboxModal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { authStorage, AdminUserSession } from './services/api';
import { GALLERY_ITEMS, REAL_RESULTS_ITEMS } from './data/salonData';

export default function App() {
  // Navigation State
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return window.location.pathname.startsWith('/admin') || window.location.hash.startsWith('#admin');
  });

  // Admin Auth State
  const [currentUser, setCurrentUser] = useState<AdminUserSession | null>(() => authStorage.getUser());

  // Public Website State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(undefined);
  
  // Lightbox State
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>(REAL_RESULTS_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Sync routing on popstate / hashchange
  useEffect(() => {
    const handleLocationChange = () => {
      const isAdm = window.location.pathname.startsWith('/admin') || window.location.hash.startsWith('#admin');
      setIsAdminRoute(isAdm);
      if (isAdm) {
        setCurrentUser(authStorage.getUser());
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateTo = (path: string) => {
    if (path.startsWith('/admin')) {
      window.history.pushState({}, '', '/admin');
      setIsAdminRoute(true);
    } else {
      window.history.pushState({}, '', '/');
      setIsAdminRoute(false);
    }
  };

  const handleAdminLoginSuccess = (user: AdminUserSession) => {
    setCurrentUser(user);
  };

  const handleAdminLogout = () => {
    authStorage.clearSession();
    setCurrentUser(null);
  };

  const handleOpenBooking = (serviceId?: string) => {
    setSelectedServiceId(serviceId);
    setIsBookingModalOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingModalOpen(false);
  };

  const handleExploreServices = () => {
    const servicesEl = document.getElementById('services');
    if (servicesEl) {
      servicesEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenResultsLightbox = (index: number) => {
    setLightboxItems(REAL_RESULTS_ITEMS);
    setLightboxIndex(index);
  };

  const handleOpenGalleryLightbox = (index: number) => {
    setLightboxItems(GALLERY_ITEMS);
    setLightboxIndex(index);
  };

  const handleCloseLightbox = () => {
    setLightboxIndex(null);
  };

  const handlePrevLightbox = () => {
    setLightboxIndex((prev) =>
      prev !== null ? (prev - 1 + lightboxItems.length) % lightboxItems.length : 0
    );
  };

  const handleNextLightbox = () => {
    setLightboxIndex((prev) =>
      prev !== null ? (prev + 1) % lightboxItems.length : 0
    );
  };

  // If on `/admin` route:
  if (isAdminRoute) {
    if (!currentUser) {
      return (
        <AdminLogin
          onLoginSuccess={handleAdminLoginSuccess}
          onBackToHome={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminDashboard
        currentUser={currentUser}
        onLogout={handleAdminLogout}
        onViewWebsite={() => navigateTo('/')}
      />
    );
  }

  // Otherwise, render the Customer-Facing Website:
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1E] flex flex-col selection:bg-[#D4AF37]/30 selection:text-[#121214]">
      {/* Top Header Navigation */}
      <Header
        onOpenBookingModal={handleOpenBooking}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero
          onOpenBookingModal={() => handleOpenBooking()}
          onExploreServices={handleExploreServices}
        />

        {/* 2. Services Section */}
        <ServicesSection onSelectServiceForBooking={(serviceId) => handleOpenBooking(serviceId)} />

        {/* 3. See Our Work - Real Transformations Gallery */}
        <OurResultsSection
          onOpenBookingModal={() => handleOpenBooking()}
          onOpenLightbox={handleOpenResultsLightbox}
        />

        {/* 4. About Section */}
        <AboutSection onOpenBookingModal={() => handleOpenBooking()} />

        {/* 5. Why Choose Us */}
        <WhyChooseUs />

        {/* 6. Salon Experience Gallery */}
        <GallerySection onOpenLightbox={handleOpenGalleryLightbox} />

        {/* 7. Customer Reviews */}
        <ReviewsSection />

        {/* 8. Appointment Booking Form */}
        <AppointmentSection preselectedServiceId={selectedServiceId} />

        {/* 9. Contact & Map Location */}
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer
        onOpenBookingModal={() => handleOpenBooking()}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      {/* Sticky Bottom Action Bar for Mobile Devices */}
      <MobileStickyBar onOpenBookingModal={() => handleOpenBooking()} />

      {/* Pop-up Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={handleCloseBooking}
        initialServiceId={selectedServiceId}
      />

      {/* Fullscreen Lightbox Modal for Gallery & Results */}
      <LightboxModal
        currentIndex={lightboxIndex}
        items={lightboxItems}
        onClose={handleCloseLightbox}
        onPrev={handlePrevLightbox}
        onNext={handleNextLightbox}
      />
    </div>
  );
}
