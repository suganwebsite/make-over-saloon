import { BusinessDetails, GalleryItem, ResultGalleryItem, ReviewItem, ServiceCategory, ServiceItem } from '../types';

export const BUSINESS_DATA: BusinessDetails = {
  name: 'Make Over Family Salon',
  category: 'Hairdresser / Family Salon',
  buildingAddress: 'Building No. 55, Shop No. 3',
  landmark: 'Opposite Saraswat Bank',
  area: 'Tilak Nagar, Chembur',
  city: 'Mumbai, Maharashtra',
  pinCode: '400089',
  fullAddress: 'Building No. 55, Shop No. 3, Tilak Nagar, Opposite Saraswat Bank, Chembur, Mumbai, Maharashtra 400089',
  phone: '096198 53494',
  phoneRaw: '09619853494',
  whatsappNumber: '919619853494',
  rating: 3.9,
  totalReviews: 37,
  plusCode: '3V9V+3X Mumbai, Maharashtra',
  openingHours: 'Open Daily · 9:30 AM – 10:00 PM',
  mapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3770.835154388147!2d72.8961726!3d19.0688327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c8942b03cf65%3A0x6b801a2ca5cb6064!2sTilak%20Nagar%2C%20Chembur%2C%20Mumbai%2C%20Maharashtra%20400089!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
  googleReviewsUrl: 'https://www.google.com/search?q=Make+Over+Family+Salon+Tilak+Nagar+Chembur+Mumbai#lrd=0x3be7c8942b03cf65:0x6b801a2ca5cb6064,1,,,',
  googleDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Building+No.+55,+Shop+No.+3,+Tilak+Nagar,+Opposite+Saraswat+Bank,+Chembur,+Mumbai,+Maharashtra+400089'
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'hair',
    title: 'Hair Services',
    description: 'Precision haircuts, custom hair styling, nourishing treatments, and rich hair coloring customized for your hair texture.',
    iconName: 'Scissors',
    services: [
      {
        id: 'haircut-men',
        name: 'Classic & Modern Haircut',
        category: 'hair',
        description: 'Tailored consultation, precision cut, neck trim, and refined dry styling suited for everyday elegance.',
        popular: true,
        tag: 'Most Popular',
        duration: '25-35 mins',
        idealFor: 'Men & Boys'
      },
      {
        id: 'hair-styling',
        name: 'Hair Styling & Blow Dry',
        category: 'hair',
        description: 'Volumizing blow-outs, iron setting, curls, and signature occasion-ready hair finishes.',
        duration: '30-45 mins',
        idealFor: 'All'
      },
      {
        id: 'hair-wash',
        name: 'Refreshing Hair Wash & Deep Conditioning',
        category: 'hair',
        description: 'Scalp cleansing with professional salon shampoo and intensive moisture lock treatment.',
        duration: '20 mins',
        idealFor: 'All'
      },
      {
        id: 'hair-treatment',
        name: 'Nourishing Hair Spa & Repair Treatments',
        category: 'hair',
        description: 'Deep root conditioning, anti-frizz mask application, and soothing hot steam towel therapy.',
        popular: true,
        tag: 'Recommended',
        duration: '45-60 mins',
        idealFor: 'Damaged / Dry Hair'
      },
      {
        id: 'hair-colour',
        name: 'Hair Colouring & Highlights',
        category: 'hair',
        description: 'Global hair color, grey coverage, root touch-up, and streak highlights using gentle, quality formulas.',
        duration: '60-90 mins',
        idealFor: 'Men & Women'
      },
      {
        id: 'hair-smoothening',
        name: 'Smoothening & Keratin Consultation',
        category: 'hair',
        description: 'Frizz-free, silky hair texture restructuring tailored to your exact hair strength and length.',
        duration: 'Consultation & Treatment',
        idealFor: 'Frizzy / Wavy Hair'
      }
    ]
  },
  {
    id: 'beauty',
    title: 'Beauty & Grooming',
    description: 'Expert facial therapies, cleanups, beard design, and skin care designed for healthy, glowing radiance.',
    iconName: 'Sparkles',
    services: [
      {
        id: 'beard-grooming',
        name: 'Beard Trimming & Styling',
        category: 'beauty',
        description: 'Sharp razor edges, beard shaping, mustache trim, and nourishing beard oil finish.',
        popular: true,
        tag: 'Client Favorite',
        duration: '20 mins',
        idealFor: 'Men'
      },
      {
        id: 'facial-skincare',
        name: 'Facial & Glow Skin Care',
        category: 'beauty',
        description: 'Exfoliation, pore detox, revitalizing massage, and herbal glow mask for instant freshness.',
        popular: true,
        tag: 'Radiance',
        duration: '45-60 mins',
        idealFor: 'All Skin Types'
      },
      {
        id: 'dtan-cleanup',
        name: 'D-Tan & Instant Face Cleanup',
        category: 'beauty',
        description: 'Removes deep tan, pollution residue, and blackheads, restoring an even, bright complexion.',
        duration: '30 mins',
        idealFor: 'Sun Exposed Skin'
      },
      {
        id: 'head-massage',
        name: 'Revitalizing Head & Scalp Massage',
        category: 'beauty',
        description: 'Acupressure oil massage focusing on temples and neck to relieve stress and stimulate blood flow.',
        popular: true,
        duration: '25-30 mins',
        idealFor: 'Relaxation'
      },
      {
        id: 'face-care',
        name: 'Threading, Waxing & Face Grooming',
        category: 'beauty',
        description: 'Hygienic facial hair grooming, neat brow shaping, and gentle upper lip threading.',
        duration: '15-25 mins',
        idealFor: 'Women & Men'
      }
    ]
  },
  {
    id: 'family',
    title: 'Family & Kids Care',
    description: 'A welcoming, hygienic, and friendly atmosphere for parents, children, and seniors alike.',
    iconName: 'Users',
    services: [
      {
        id: 'kids-haircut',
        name: 'Kids Gentle Haircut',
        category: 'family',
        description: 'Patience-first, playful, and careful haircut experience for toddlers, boys, and young girls.',
        popular: true,
        tag: 'Friendly Staff',
        duration: '20 mins',
        idealFor: 'Children of all ages'
      },
      {
        id: 'family-combo',
        name: 'Complete Family Grooming Session',
        category: 'family',
        description: 'Concurrent or back-to-back hair and grooming services for family members visiting together.',
        duration: 'Custom Duration',
        idealFor: 'Families'
      },
      {
        id: 'senior-care',
        name: 'Senior Citizen Hair & Care',
        category: 'family',
        description: 'Gentle, accommodating hair styling and massage with courteous, patient staff.',
        duration: '30 mins',
        idealFor: 'Seniors'
      }
    ]
  }
];

export const ALL_SERVICES: ServiceItem[] = SERVICE_CATEGORIES.flatMap((c) => c.services);

export const WHY_CHOOSE_US = [
  {
    id: 'staff',
    title: 'Professional Staff',
    description: 'Experienced professionals focused on giving you the right look tailored to your personality.',
    icon: 'Award',
    accentColor: 'from-amber-500/20 to-yellow-600/10'
  },
  {
    id: 'quality',
    title: 'Quality Service',
    description: 'Attention to detail, tested grooming products, and dedicated customer satisfaction every single visit.',
    icon: 'Sparkles',
    accentColor: 'from-amber-600/20 to-yellow-700/10'
  },
  {
    id: 'affordable',
    title: 'Affordable Pricing',
    description: 'High-standard salon care and grooming at reasonable, transparent, and pocket-friendly rates.',
    icon: 'BadgePercent',
    accentColor: 'from-yellow-500/20 to-amber-700/10'
  },
  {
    id: 'clean',
    title: 'Clean & Comfortable',
    description: 'A comfortable, air-conditioned family salon experience with strict adherence to daily hygiene standards.',
    icon: 'ShieldCheck',
    accentColor: 'from-emerald-500/20 to-teal-700/10'
  }
];

export const REAL_RESULTS_ITEMS: ResultGalleryItem[] = [
  {
    id: 'res-1',
    title: 'Hair Transformation & Styling',
    label: 'Hair Transformation',
    imageUrl: 'https://i.postimg.cc/K8QxWR5C/unnamed.jpg',
    caption: 'Silky smooth texture, polished blowout and modern haircut transformation.'
  },
  {
    id: 'res-2',
    title: 'Fresh Cut & Precision Styling',
    label: 'Fresh Cut',
    imageUrl: 'https://i.postimg.cc/QMysXwwf/unnamed-(1).jpg',
    caption: 'Sharp detailing, clean edges, and tailored texture finish.'
  },
  {
    id: 'res-3',
    title: 'New Look Makeover',
    label: 'New Look',
    imageUrl: 'https://i.postimg.cc/cHtW6TNG/unnamed-(2).jpg',
    caption: 'Flattering facial framing haircut and hair color styling.'
  },
  {
    id: 'res-4',
    title: 'Signature Styling Result',
    label: 'Styling Result',
    imageUrl: 'https://i.postimg.cc/BbW0FDqB/unnamed-(3).jpg',
    caption: 'Voluminous layers with smooth, healthy salon finish and shine.'
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Modern Salon Workstations',
    category: 'interior',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    caption: 'Comfortable, well-lit styling stations with clean salon chairs'
  },
  {
    id: 'g-2',
    title: 'Sharp Fade & Precision Haircut',
    category: 'haircuts',
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
    caption: 'Clean, defined fades and custom textured cuts'
  },
  {
    id: 'g-3',
    title: 'Women Hair Styling & Layers',
    category: 'hairstyles',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    caption: 'Voluminous layers and silky blowout finish'
  },
  {
    id: 'g-4',
    title: 'Professional Beard Shaping',
    category: 'styling',
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
    caption: 'Crisp outline, hot towel prep, and smooth beard alignment'
  },
  {
    id: 'g-5',
    title: 'Invigorating Hair Spa Therapy',
    category: 'experience',
    imageUrl: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=800&q=80',
    caption: 'Deep nourishment treatment and soothing head steam'
  },
  {
    id: 'g-6',
    title: 'Sanitized Tools & Hygiene Station',
    category: 'interior',
    imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80',
    caption: 'Cleaned and sterilized professional tools for every guest'
  },
  {
    id: 'g-7',
    title: 'Kids Friendly Haircuts',
    category: 'haircuts',
    imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80',
    caption: 'Gentle, patient, and smiling haircut sessions for kids'
  },
  {
    id: 'g-8',
    title: 'Radiant Skin Care & Facials',
    category: 'experience',
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    caption: 'Rejuvenating skin massage and glow-inducing facial masks'
  }
];

export const REVIEWS_DATA: ReviewItem[] = [
  {
    id: 'rev-1',
    quote: 'Awesome haircut and fantastic service.',
    highlight: 'Awesome haircut & fantastic service',
    reviewerType: 'Verified Customer',
    rating: 5,
    source: 'Google Reviews',
    timeContext: 'Regular Client'
  },
  {
    id: 'rev-2',
    quote: 'Everything was good. The hygiene level and staff behaviour were awesome.',
    highlight: 'Hygiene level & staff behaviour were awesome',
    reviewerType: 'Verified Customer',
    rating: 5,
    source: 'Google Reviews',
    timeContext: 'Tilak Nagar Resident'
  },
  {
    id: 'rev-3',
    quote: 'Best salon in terms of quality and prices.',
    highlight: 'Best salon for quality & prices',
    reviewerType: 'Verified Customer',
    rating: 5,
    source: 'Google Reviews',
    timeContext: 'Chembur Resident'
  },
  {
    id: 'rev-4',
    quote: 'Satisfied with the service quality and the polite, humble behaviour of the staff over many years.',
    highlight: 'Polite & humble staff over many years',
    reviewerType: 'Long-Term Customer Experience',
    rating: 5,
    source: 'Google Reviews',
    timeContext: 'Loyal Family Client'
  }
];

export function buildWhatsAppBookingUrl(booking: {
  fullName?: string;
  phone?: string;
  serviceName?: string;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
}): string {
  let text = 'Hello Make Over Family Salon,\nI would like to book an appointment.';
  if (booking.fullName) text += `\n- Name: ${booking.fullName}`;
  if (booking.phone) text += `\n- Phone: ${booking.phone}`;
  if (booking.serviceName) text += `\n- Service: ${booking.serviceName}`;
  if (booking.preferredDate) text += `\n- Preferred Date: ${booking.preferredDate}`;
  if (booking.preferredTime) text += `\n- Preferred Time: ${booking.preferredTime}`;
  if (booking.message) text += `\n- Note: ${booking.message}`;

  const encoded = encodeURIComponent(text);
  return `https://wa.me/${BUSINESS_DATA.whatsappNumber}?text=${encoded}`;
}

export function buildWhatsAppDirectUrl(customText?: string): string {
  const defaultText = 'Hello Make Over Family Salon, I would like to inquire about your salon services.';
  const text = customText || defaultText;
  return `https://wa.me/${BUSINESS_DATA.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
