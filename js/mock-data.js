/**
 * FoyedProperty Marketplace - Mock Database
 * High-quality seed data covering Buy, Rent, and Commercial Lease categories.
 */

const INITIAL_PROPERTIES = [
  {
    id: "fp-101",
    title: "The Sky Penthouse at Marina Heights",
    slug: "sky-penthouse-marina-heights",
    category: "buy", // 'buy' | 'rent' | 'lease'
    propertyType: "penthouse",
    price: 3850000,
    pricePeriod: null, // null for sale, 'month' for rent, 'year' for lease
    currency: "USD",
    location: {
      address: "88 Marina Promenade, Tower A, Penthouse 52",
      city: "Dubai",
      state: "Dubai",
      country: "UAE",
      neighborhood: "Dubai Marina",
      coordinates: { lat: 25.0782, lng: 55.1388 }
    },
    specs: {
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 4850,
      lotSizeSqFt: 5200,
      parkingSpaces: 3,
      yearBuilt: 2023,
      furnishing: "Fully Furnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 1250,
      propertyTaxAnnual: 9800,
      mlsNumber: "FP-DXB-9821"
    },
    features: [
      "Infinity Edge Rooftop Pool",
      "Panoramic Sea & Marina Skyline View",
      "Private High-Speed Elevator",
      "Smart Home Automation System",
      "24/7 Concierge & Valet",
      "Custom Italian Marble Kitchen",
      "Private Wine Cellar",
      "Floor-to-Ceiling Soundproof Glass",
      "Steam Room & Sauna",
      "EV Charging Stations"
    ],
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "https://my.matterport.com/show/?m=sample",
    floorPlans: [
      {
        title: "Lower Level (Living & Entertaining)",
        sqft: 2800,
        image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80"
      },
      {
        title: "Upper Level (Master Suites & Sky Lounge)",
        sqft: 2050,
        image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80"
      }
    ],
    description: "Welcome to one of Dubai Marina's most coveted private sky estates. Perched on the 52nd floor, this architectural masterpiece delivers unobstructed 360-degree views of the Arabian Gulf and the glittering marina skyline. Featuring bespoke Italian finishes, Poliform cabinetry, integrated Gaggenau appliances, and a private infinity splash pool on the wrap-around terrace.",
    agent: {
      name: "Alexander Vance",
      title: "Senior Luxury Real Estate Partner",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
      phone: "+971 4 829 4000",
      whatsapp: "+971501234567",
      email: "alexander.vance@foyedproperty.com",
      rating: 4.9,
      reviewCount: 38,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved", // 'pending' | 'approved' | 'rejected'
    dateListed: "2026-11-01"
  },
  {
    id: "fp-102",
    title: "Bel-Air Contemporary Architectural Villa",
    slug: "bel-air-contemporary-villa",
    category: "buy",
    propertyType: "villa",
    price: 8450000,
    pricePeriod: null,
    currency: "USD",
    location: {
      address: "1040 Stradella Road, Bel-Air",
      city: "Los Angeles",
      state: "CA",
      country: "USA",
      neighborhood: "Bel-Air",
      coordinates: { lat: 34.0837, lng: -118.4487 }
    },
    specs: {
      bedrooms: 6,
      bathrooms: 8,
      areaSqFt: 8200,
      lotSizeSqFt: 18500,
      parkingSpaces: 4,
      yearBuilt: 2022,
      furnishing: "Partially Furnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 650,
      propertyTaxAnnual: 42000,
      mlsNumber: "FP-LA-7714"
    },
    features: [
      "Zero Edge Infinity Pool & Jacuzzi",
      "Private 12-Seat Dolby Atmos Cinema",
      "Zen Garden & Outdoor Fire Pits",
      "Chef's Kitchen with Dual Islands",
      "Temperature Controlled Glass Cellar",
      "Gated Motor Court with Security Booth",
      "Smart Multi-Zone Climate & Audio",
      "Home Gym & Wellness Spa"
    ],
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "https://my.matterport.com/show/?m=sample",
    floorPlans: [
      {
        title: "Main Level & Pool Pavilion",
        sqft: 4500,
        image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80"
      }
    ],
    description: "An ultra-private contemporary retreat positioned in prestigious Bel-Air. Designed by world-renowned architects, this home frames panoramic city lights and canyon vistas. Massive motorized Fleetwood glass pocket doors create effortless indoor-outdoor flow to expansive travertine terraces.",
    agent: {
      name: "Marcus Sterling",
      title: "Vice President of Global Luxury",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+1 (310) 555-0199",
      whatsapp: "+13105550199",
      email: "marcus.sterling@foyedproperty.com",
      rating: 5.0,
      reviewCount: 52,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-25"
  },
  {
    id: "fp-103",
    title: "Tribeca Cast-Iron Loft & Terrace",
    slug: "tribeca-cast-iron-loft",
    category: "rent",
    propertyType: "apartment",
    price: 18500,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "65 Franklin Street, 4th Floor",
      city: "New York",
      state: "NY",
      country: "USA",
      neighborhood: "Tribeca",
      coordinates: { lat: 40.7183, lng: -74.0048 }
    },
    specs: {
      bedrooms: 3,
      bathrooms: 3.5,
      areaSqFt: 3400,
      lotSizeSqFt: 3400,
      parkingSpaces: 1,
      yearBuilt: 1910,
      furnishing: "Designer Furnished",
      propertyStatus: "Available Now",
      hoaMonthly: 0,
      propertyTaxAnnual: 0,
      mlsNumber: "FP-NYC-4082"
    },
    features: [
      "14ft Ceilings with Original Timber Beams",
      "Private Keyed Elevator Directly into Loft",
      "Exposed Historic Brickwork",
      "Gas Fireplace in Great Room",
      "Boffi Kitchen with Sub-Zero & Miele",
      "Private Landscaped Terrace",
      "Heated Primary Bathroom Floors",
      "Central HVAC with HEPA Filtration"
    ],
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "",
    floorPlans: [],
    description: "Embrace authentic downtown Manhattan living in this expansive Tribeca cast-iron residence. Key-locked elevator opens directly into a sun-flooded 50-foot great room with 14-foot beamed ceilings and oversized historic sash windows.",
    agent: {
      name: "Elena Rostova",
      title: "Downtown Manhattan Specialist",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
      phone: "+1 (212) 555-8321",
      whatsapp: "+12125558321",
      email: "elena.rostova@foyedproperty.com",
      rating: 4.8,
      reviewCount: 29,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-11-04"
  },
  {
    id: "fp-104",
    title: "One Hyde Park Luxury Duplex",
    slug: "one-hyde-park-luxury-duplex",
    category: "rent",
    propertyType: "duplex",
    price: 32000,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "100 Knightsbridge, Park View Residence",
      city: "London",
      state: "Greater London",
      country: "United Kingdom",
      neighborhood: "Mayfair / Knightsbridge",
      coordinates: { lat: 51.5024, lng: -0.1605 }
    },
    specs: {
      bedrooms: 4,
      bathrooms: 4.5,
      areaSqFt: 4200,
      lotSizeSqFt: 4200,
      parkingSpaces: 2,
      yearBuilt: 2020,
      furnishing: "Furnished by Candy & Candy",
      propertyStatus: "Available Now",
      hoaMonthly: 2100,
      propertyTaxAnnual: 18500,
      mlsNumber: "FP-LON-3199"
    },
    features: [
      "Direct Hyde Park Frontage Views",
      "Mandarin Oriental Hotel 24/7 Room Service",
      "Bullet-Resistant Glass & High Security",
      "Private Cinema & Squash Court Access",
      "21m Ozone Swimming Pool",
      "Underground Valet Parking",
      "Bespoke Bulthaup Kitchen",
      "Private Wine Room"
    ],
    images: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "",
    floorPlans: [],
    description: "One of London's most prestigious addresses, offering world-class services managed by Mandarin Oriental. This duplex apartment overlooks Hyde Park with immaculate entertaining spaces, private balconies, and unrivaled round-the-clock concierge.",
    agent: {
      name: "Arthur Pendelton",
      title: "London Prime Residential Director",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      phone: "+44 20 7946 0912",
      whatsapp: "+442079460912",
      email: "arthur.pendelton@foyedproperty.com",
      rating: 4.9,
      reviewCount: 44,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-11-06"
  },
  {
    id: "fp-105",
    title: "The Financial Tower - Prime Grade A Office Floor",
    slug: "financial-tower-prime-office",
    category: "lease",
    propertyType: "commercial",
    price: 45000,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "12 Marina Boulevard, Level 38",
      city: "Singapore",
      state: "Central Region",
      country: "Singapore",
      neighborhood: "Marina Bay Financial Centre",
      coordinates: { lat: 1.2801, lng: 103.8541 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 8,
      areaSqFt: 11500,
      lotSizeSqFt: 11500,
      parkingSpaces: 10,
      yearBuilt: 2021,
      furnishing: "Fitted / Open Plan",
      propertyStatus: "Ready for Occupancy",
      hoaMonthly: 3400,
      propertyTaxAnnual: 22000,
      mlsNumber: "FP-SG-8820"
    },
    features: [
      "BCA Green Mark Platinum Certified",
      "Full Height Double-Glazed Low-E Glass",
      "Column-Free Efficient Floor Plate",
      "High Capacity Raised Flooring (150mm)",
      "Dual Dedicated Server Rooms with Redundant Power",
      "24/7 Turnstile Security & Facial Recognition",
      "Direct Underground Link to MRT Stations",
      "Executive Boardroom with Video Wall"
    ],
    images: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "Exceptional commercial corporate headquarters space in the epicenter of Singapore's financial district. Boasting column-free floor layouts, breathtaking sea and bay views, sustainable green energy systems, and high-density fiber connectivity.",
    agent: {
      name: "Wei Ling Tan",
      title: "Commercial Leasing Senior VP",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
      phone: "+65 6789 0123",
      whatsapp: "+6567890123",
      email: "weiling.tan@foyedproperty.com",
      rating: 4.9,
      reviewCount: 31,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-18"
  },
  {
    id: "fp-106",
    title: "Miami South Beach Waterfront Mansion",
    slug: "south-beach-waterfront-mansion",
    category: "buy",
    propertyType: "villa",
    price: 14200000,
    pricePeriod: null,
    currency: "USD",
    location: {
      address: "240 Palm Avenue, Palm Island",
      city: "Miami",
      state: "FL",
      country: "USA",
      neighborhood: "Palm Island",
      coordinates: { lat: 25.7781, lng: -80.1601 }
    },
    specs: {
      bedrooms: 7,
      bathrooms: 9,
      areaSqFt: 10400,
      lotSizeSqFt: 24000,
      parkingSpaces: 6,
      yearBuilt: 2024,
      furnishing: "Fully Furnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 900,
      propertyTaxAnnual: 65000,
      mlsNumber: "FP-MIA-0911"
    },
    features: [
      "100ft Private Deepwater Dock (Yacht Ready)",
      "Resort Lagoon Pool with Swim-up Bar",
      "Rooftop Sunset Lounge & Kitchen",
      "Staff Quarters with Private Entrance",
      "Impact-Resistant Glass & Full Generator Backup",
      "Home Wellness Spa & Cold Plunge",
      "Gated 24/7 Island Police Guard",
      "Direct Open Bay Access"
    ],
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "",
    floorPlans: [],
    description: "A showcase of ultra-modern tropical architecture on exclusive Palm Island. Boasting 100 feet of prime deepwater frontage accommodating mega-yachts with swift ocean access. Designed for the ultimate luxury entertainer.",
    agent: {
      name: "Marcus Sterling",
      title: "Vice President of Global Luxury",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+1 (310) 555-0199",
      whatsapp: "+13105550199",
      email: "marcus.sterling@foyedproperty.com",
      rating: 5.0,
      reviewCount: 52,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-11-09"
  },
  {
    id: "fp-107",
    title: "Sydney Harbour Waterfront Modernist Residence",
    slug: "sydney-harbour-waterfront-residence",
    category: "buy",
    propertyType: "villa",
    price: 11900000,
    pricePeriod: null,
    currency: "USD",
    location: {
      address: "18 Wolseley Road, Point Piper",
      city: "Sydney",
      state: "NSW",
      country: "Australia",
      neighborhood: "Point Piper",
      coordinates: { lat: -33.8688, lng: 151.2467 }
    },
    specs: {
      bedrooms: 5,
      bathrooms: 6,
      areaSqFt: 6900,
      lotSizeSqFt: 12000,
      parkingSpaces: 3,
      yearBuilt: 2021,
      furnishing: "Unfurnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 450,
      propertyTaxAnnual: 28000,
      mlsNumber: "FP-SYD-1102"
    },
    features: [
      "Front-Row Sydney Opera House & Bridge Views",
      "Private Boat Slip & Boat Shed",
      "Heated Harbour-Edge Wet-Edge Pool",
      "Internal Commercial Grade Glass Lift",
      "Wine Tasting Room with 1,200 Bottle Capacity",
      "Underfloor Hydronic Heating",
      "C-Bus Smart Automation System"
    ],
    images: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "Positioned along Australia's most prestigious strip, this modernist Point Piper masterpiece commands an uninterrupted amphitheater view across Sydney Harbour. Sculpted concrete, warm timbers, and soaring glass walls.",
    agent: {
      name: "Chloe Abernathy",
      title: "Asia-Pacific Premier Properties",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
      phone: "+61 2 9234 5678",
      whatsapp: "+61292345678",
      email: "chloe.abernathy@foyedproperty.com",
      rating: 4.9,
      reviewCount: 22,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-12"
  },
  {
    id: "fp-108",
    title: "Midtown Luxury Retail & Showroom Flagship",
    slug: "midtown-luxury-retail-flagship",
    category: "lease",
    propertyType: "commercial",
    price: 68000,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "640 Fifth Avenue, Ground & Mezzanine",
      city: "New York",
      state: "NY",
      country: "USA",
      neighborhood: "Midtown Manhattan",
      coordinates: { lat: 40.7589, lng: -73.9772 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 4,
      areaSqFt: 6200,
      lotSizeSqFt: 6200,
      parkingSpaces: 0,
      yearBuilt: 2019,
      furnishing: "White Box / High Spec",
      propertyStatus: "Available Immediate",
      hoaMonthly: 4100,
      propertyTaxAnnual: 55000,
      mlsNumber: "FP-NYC-COMM-99"
    },
    features: [
      "55 Feet of Glass Frontage on Fifth Avenue",
      "Dramatic 20ft Ceiling Heights",
      "Mezzanine VIP Client Lounge & Fitting Suites",
      "Heavy Pedestrian Footfall (Over 35,000 Daily)",
      "Dedicated Loading Dock & Service Lift",
      "High-Efficiency VRF Climate Systems"
    ],
    images: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "A flagship retail opportunity on premier Fifth Avenue corridor. Boasting unprecedented visibility, colossal ceiling heights, and turnkey luxury retail infrastructure suitable for couture fashion, fine jewelry, or automotive gallery.",
    agent: {
      name: "Elena Rostova",
      title: "Downtown Manhattan Specialist",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
      phone: "+1 (212) 555-8321",
      whatsapp: "+12125558321",
      email: "elena.rostova@foyedproperty.com",
      rating: 4.8,
      reviewCount: 29,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-29"
  },
  {
    id: "fp-109",
    title: "Downtown Toronto Sky Loft with Lake Views",
    slug: "downtown-toronto-sky-loft",
    category: "rent",
    propertyType: "apartment",
    price: 4900,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "180 University Avenue, Suite 3402",
      city: "Toronto",
      state: "ON",
      country: "Canada",
      neighborhood: "Downtown Financial District",
      coordinates: { lat: 43.6496, lng: -79.3871 }
    },
    specs: {
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1450,
      lotSizeSqFt: 1450,
      parkingSpaces: 1,
      yearBuilt: 2022,
      furnishing: "Fully Furnished",
      propertyStatus: "Available Now",
      hoaMonthly: 550,
      propertyTaxAnnual: 5200,
      mlsNumber: "FP-TOR-6623"
    },
    features: [
      "Lake Ontario & CN Tower Views",
      "Subway Station Direct Access",
      "Building Indoor Heated Lap Pool",
      "24/7 Security Concierge",
      "Integrated Miele Appliances",
      "Private Balcony"
    ],
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "Luxury living above the 5-star hotel residences on University Avenue. Enjoy direct PATH access, premium hotel amenities, housekeeping services on demand, and sunset views over Lake Ontario.",
    agent: {
      name: "Arthur Pendelton",
      title: "London & International Director",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      phone: "+44 20 7946 0912",
      whatsapp: "+442079460912",
      email: "arthur.pendelton@foyedproperty.com",
      rating: 4.9,
      reviewCount: 44,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-11-08"
  },
  {
    id: "fp-110",
    title: "Modern Desert Oasis Villa with Mountain Views",
    slug: "modern-desert-oasis-villa",
    category: "buy",
    propertyType: "villa",
    price: 3200000,
    pricePeriod: null,
    currency: "USD",
    location: {
      address: "712 Desert Vista Way",
      city: "Scottsdale",
      state: "AZ",
      country: "USA",
      neighborhood: "Silverleaf",
      coordinates: { lat: 33.5092, lng: -111.899 }
    },
    specs: {
      bedrooms: 4,
      bathrooms: 4.5,
      areaSqFt: 5100,
      lotSizeSqFt: 32000,
      parkingSpaces: 3,
      yearBuilt: 2023,
      furnishing: "Unfurnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 380,
      propertyTaxAnnual: 14200,
      mlsNumber: "FP-AZ-5100"
    },
    features: [
      "Heated Pool with Baja Shelf",
      "Outdoor Kitchen with Woodfire Pizza Oven",
      "Solar Panel Array with Tesla Powerwalls",
      "Private Putting Green",
      "Mountain & Sonoran Desert Views",
      "Oversized 3-Car Garage with Workshop"
    ],
    images: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "An architectural marvel blending seamlessly into the McDowell Mountain backdrop. Floor-to-ceiling glass reveals warm desert sunsets, while shaded deep overhangs keep the residence cool and energy-efficient.",
    agent: {
      name: "Marcus Sterling",
      title: "Vice President of Global Luxury",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+1 (310) 555-0199",
      whatsapp: "+13105550199",
      email: "marcus.sterling@foyedproperty.com",
      rating: 5.0,
      reviewCount: 52,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-15"
  },
  {
    id: "fp-111",
    title: "Silicon Valley Tech Campus Flex Lease",
    slug: "silicon-valley-tech-campus",
    category: "lease",
    propertyType: "commercial",
    price: 38000,
    pricePeriod: "month",
    currency: "USD",
    location: {
      address: "3200 Innovation Way, Building 4",
      city: "San Jose",
      state: "CA",
      country: "USA",
      neighborhood: "North San Jose Tech Corridor",
      coordinates: { lat: 37.3382, lng: -121.8863 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 6,
      areaSqFt: 14000,
      lotSizeSqFt: 14000,
      parkingSpaces: 45,
      yearBuilt: 2020,
      furnishing: "Plug & Play Tech Fit-Out",
      propertyStatus: "Available Immediate",
      hoaMonthly: 2800,
      propertyTaxAnnual: 31000,
      mlsNumber: "FP-SV-4401"
    },
    features: [
      "Gigabit Redundant Fiber Infrastructure",
      "Hardware Lab / R&D Cleanroom Space",
      "All-Hands Presentation Auditorium",
      "Electric Vehicle Charging Fleet",
      "Outdoor Collaborative Courtyard",
      "On-Site Cafe & Commercial Kitchen"
    ],
    images: [
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "",
    virtualTourUrl: "",
    floorPlans: [],
    description: "Turnkey headquarters for fast-scaling engineering and AI teams. Pre-configured with modular workbenches, soundproof phone booths, ergonomic standing desks, and dedicated power grids for computing clusters.",
    agent: {
      name: "Wei Ling Tan",
      title: "Commercial Leasing Senior VP",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
      phone: "+65 6789 0123",
      whatsapp: "+6567890123",
      email: "weiling.tan@foyedproperty.com",
      rating: 4.9,
      reviewCount: 31,
      verified: true
    },
    isFeatured: false,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-10-31"
  },
  {
    id: "fp-112",
    title: "French Riviera Seafront Estate",
    slug: "french-riviera-seafront-estate",
    category: "buy",
    propertyType: "villa",
    price: 19500000,
    pricePeriod: null,
    currency: "USD",
    location: {
      address: "Avenue Leopold II, Saint-Jean-Cap-Ferrat",
      city: "Nice",
      state: "Cote d'Azur",
      country: "France",
      neighborhood: "Cap-Ferrat",
      coordinates: { lat: 43.6896, lng: 7.3323 }
    },
    specs: {
      bedrooms: 8,
      bathrooms: 9,
      areaSqFt: 9800,
      lotSizeSqFt: 45000,
      parkingSpaces: 6,
      yearBuilt: 2018,
      furnishing: "Fully Furnished",
      propertyStatus: "Ready to Move",
      hoaMonthly: 1200,
      propertyTaxAnnual: 52000,
      mlsNumber: "FP-FR-8891"
    },
    features: [
      "Direct Mediterranean Sea Access & Pier",
      "Heated Sea-Water Overflow Pool",
      "Helipad Landing Zone",
      "Private Olive Groves & Terraced Gardens",
      "Staff Accommodation House",
      "Security Camera Network & Guard House"
    ],
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
    ],
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
    virtualTourUrl: "",
    floorPlans: [],
    description: "An extraordinary trophy property on the coveted peninsula of Saint-Jean-Cap-Ferrat. Breathtaking sea views towards Villefranche Bay, direct coastal path access, manicured Mediterranean gardens, and palatial interior proportions.",
    agent: {
      name: "Arthur Pendelton",
      title: "London & International Director",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      phone: "+44 20 7946 0912",
      whatsapp: "+442079460912",
      email: "arthur.pendelton@foyedproperty.com",
      rating: 4.9,
      reviewCount: 44,
      verified: true
    },
    isFeatured: true,
    isVerified: true,
    moderationStatus: "approved",
    dateListed: "2026-11-10"
  }
];

// Sample Pending Submissions for the Moderation Queue
const INITIAL_MODERATION_QUEUE = [
  {
    id: "sub-901",
    submissionDate: "2026-11-12T10:30:00Z",
    submitterName: "David Sterling",
    submitterEmail: "david.s@luxuryliving.com",
    submitterRole: "Licensed Broker",
    licenseNumber: "RE-984412-CA",
    status: "pending", // 'pending' | 'approved' | 'rejected' | 'revision'
    moderationNotes: "",
    property: {
      id: "fp-mod-901",
      title: "Mid-Century Modern Hilltop Villa with Ocean Views",
      category: "buy",
      propertyType: "villa",
      price: 4950000,
      pricePeriod: null,
      currency: "USD",
      location: {
        address: "410 Pacific View Drive",
        city: "Malibu",
        state: "CA",
        country: "USA",
        neighborhood: "Malibu Hills",
        coordinates: { lat: 34.0259, lng: -118.7798 }
      },
      specs: {
        bedrooms: 4,
        bathrooms: 4.5,
        areaSqFt: 4600,
        lotSizeSqFt: 22000,
        parkingSpaces: 3,
        yearBuilt: 2021,
        furnishing: "Designer Furnished",
        propertyStatus: "Ready to Move",
        hoaMonthly: 400,
        propertyTaxAnnual: 24000,
        mlsNumber: "FP-MAL-7721"
      },
      features: [
        "Panoramic Pacific Ocean Sunset Views",
        "Saltwater Heated Swimming Pool",
        "Chef's Kitchen with Sub-Zero",
        "Solar Energy with Backup Storage",
        "Smart Multi-Zone Thermostats",
        "Private Gated Driveway"
      ],
      images: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0",
      description: "Restored architectural masterpiece in the Malibu hills with unobstructed vistas of the Pacific. Featuring exposed architectural beams, terrazzo flooring, floor-to-ceiling glass sliders, and an organic infinity pool.",
      agent: {
        name: "David Sterling",
        title: "Malibu Coastal Specialist",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
        phone: "+1 (310) 555-9921",
        email: "david.s@luxuryliving.com",
        verified: false
      }
    }
  },
  {
    id: "sub-902",
    submissionDate: "2026-11-13T08:15:00Z",
    submitterName: "Nadia Al-Mansoor",
    submitterEmail: "nadia@emiratesprime.ae",
    submitterRole: "Private Property Owner",
    licenseNumber: "OWNER-VERIFIED-991",
    status: "pending",
    moderationNotes: "",
    property: {
      id: "fp-mod-902",
      title: "Palm Jumeirah Signature Beachfront Villa",
      category: "rent",
      propertyType: "villa",
      price: 28000,
      pricePeriod: "month",
      currency: "USD",
      location: {
        address: "Frond G, Villa 14, Palm Jumeirah",
        city: "Dubai",
        state: "Dubai",
        country: "UAE",
        neighborhood: "Palm Jumeirah",
        coordinates: { lat: 25.1124, lng: 55.139 }
      },
      specs: {
        bedrooms: 5,
        bathrooms: 6,
        areaSqFt: 6700,
        lotSizeSqFt: 13000,
        parkingSpaces: 2,
        yearBuilt: 2022,
        furnishing: "Fully Furnished",
        propertyStatus: "Available Now",
        hoaMonthly: 850,
        propertyTaxAnnual: 0,
        mlsNumber: "FP-PLM-449"
      },
      features: [
        "Private Direct White Sand Beach Access",
        "Private Swimming Pool & Sun Deck",
        "Atlantis & Royal Atlantis Sunset Views",
        "Private Maid & Driver Quarters",
        "24/7 Gated Security Checkpoint"
      ],
      images: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80"
      ],
      videoUrl: "",
      description: "Direct beachfront living on prestigious Palm Jumeirah Frond G. Walk directly from your living room into the turquoise waters of the Arabian Gulf.",
      agent: {
        name: "Nadia Al-Mansoor",
        title: "Owner / Host",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
        phone: "+971 55 981 7720",
        email: "nadia@emiratesprime.ae",
        verified: true
      }
    }
  }
  ,
  {
    id: "fp-201",
    title: "Prime Highway Facing Commercial Land",
    slug: "prime-highway-facing-commercial-land",
    category: "buy",
    propertyType: "commercial_land",
    price: 185000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Dhaka-Mymensingh Highway, Sector 18",
      city: "Uttara, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Uttara",
      coordinates: { lat: 23.8759, lng: 90.3795 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 43560,
      lotSizeSqFt: 43560,
      parkingSpaces: 20,
      yearBuilt: 2024,
      propertyTypeDisplay: "Commercial Land",
      furnishing: "Unfurnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 120000
    },
    features: ["Highway Frontage", "RAJUK Approved", "30-Year Deed Chain", "Deep Tubewell"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-12",
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Exclusive 1-acre commercial land parcel with direct highway frontage, RAJUK approved commercial zoning, and 30-year clear CS/SA/RS deed chain.",
    agent: {
      name: "Tariqul Islam",
      title: "Senior Commercial Partner",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "commercial@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-202",
    title: "Diplomatic Zone Residential Land Plot",
    slug: "diplomatic-zone-residential-land-plot",
    category: "buy",
    propertyType: "residential_land",
    price: 240000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Road 84, Gulshan-2 Diplomatic Enclave",
      city: "Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Gulshan-2",
      coordinates: { lat: 23.7925, lng: 90.4162 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 10890,
      lotSizeSqFt: 10890,
      parkingSpaces: 8,
      yearBuilt: 2024,
      propertyTypeDisplay: "Residential Land",
      furnishing: "Unfurnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 95000
    },
    features: ["Diplomatic Security", "Mutation Certified", "Corner Plot", "Wide Frontage"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-14",
    images: ["https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "High-security residential land parcel in Gulshan-2 diplomatic zone, mutation certified, ready for private villa or ambassadorial estate construction.",
    agent: {
      name: "Advocate A. K. Rahman",
      title: "Senior Land Counsel",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 223 344",
      email: "rahman@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-203",
    title: "High-Yield Agro Farmstead & Organic Land",
    slug: "high-yield-agro-farmstead-organic-land",
    category: "buy",
    propertyType: "agricultural_land",
    price: 48000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Bhawal National Forest Ridge",
      city: "Gazipur",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Bhawal Ridge",
      coordinates: { lat: 24.0958, lng: 90.4125 }
    },
    specs: {
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 130680,
      lotSizeSqFt: 130680,
      parkingSpaces: 6,
      yearBuilt: 2023,
      propertyTypeDisplay: "Agricultural Land",
      furnishing: "Semi-Furnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 35000
    },
    features: ["Irrigation Lake", "Solar Submersible", "Perimeter Wall", "Organic Soil Certification"],
    isFeatured: false,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-10",
    images: ["https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "3-Acre fertile agricultural acreage with natural irrigation lake, solar pump infrastructure, boundary fencing, and pristine title verification.",
    agent: {
      name: "Engr. Sarah Jenkins",
      title: "Rural Property Auditor",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1822 334 455",
      email: "sarah@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-204",
    title: "Heavy Industry Plot with Substation Clearance",
    slug: "heavy-industry-plot-substation-clearance",
    category: "buy",
    propertyType: "industrial_land",
    price: 135000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Bangabandhu Hi-Tech Economic Zone",
      city: "Kaliakair, Gazipur",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Hi-Tech Park",
      coordinates: { lat: 24.0667, lng: 90.2167 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 87120,
      lotSizeSqFt: 87120,
      parkingSpaces: 25,
      yearBuilt: 2024,
      propertyTypeDisplay: "Industrial Land",
      furnishing: "Unfurnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 80000
    },
    features: ["Gas Connection Sanction", "Substation Access", "Heavy Vehicle Access", "DOE Clearance"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-13",
    images: ["https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "2-Acre designated heavy industrial land parcel with gas connection sanction, dedicated electricity substation access, and environmental impact clearance.",
    agent: {
      name: "Nabil Chowdhury",
      title: "Industrial & Logistics Specialist",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1755 889 900",
      email: "industrial@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-205",
    title: "Demarcated Lakefront Residential Plot",
    slug: "demarcated-lakefront-residential-plot",
    category: "buy",
    propertyType: "plot",
    price: 38000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Sector 11, Block G, Lake Promenade",
      city: "Purbachal New Town, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Purbachal",
      coordinates: { lat: 23.8433, lng: 90.5152 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 5445,
      lotSizeSqFt: 5445,
      parkingSpaces: 4,
      yearBuilt: 2024,
      propertyTypeDisplay: "Plots",
      furnishing: "Unfurnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 25000
    },
    features: ["Lakefront Avenue", "60ft Wide Road", "RAJUK Allotted", "Immediate Construction"],
    isFeatured: false,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-11",
    images: ["https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "7.5 Katha fully demarcated corner plot on 60ft wide avenue facing the grand lake. All installments cleared with RAJUK allocation letter.",
    agent: {
      name: "Imtiaz Ahmed",
      title: "Purbachal Specialist",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1712 998 877",
      email: "imtiaz@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-206",
    title: "Modern Ready Flat with Panoramic Balcony",
    slug: "modern-ready-flat-panoramic-balcony",
    category: "buy",
    propertyType: "flat",
    price: 28500000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Block D, Bashundhara R/A",
      city: "Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Bashundhara",
      coordinates: { lat: 23.8184, lng: 90.4312 }
    },
    specs: {
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 2450,
      lotSizeSqFt: 2450,
      parkingSpaces: 2,
      yearBuilt: 2024,
      propertyTypeDisplay: "Flats",
      furnishing: "Semi-Furnished",
      hoaMonthly: 4500,
      propertyTaxAnnual: 32000
    },
    features: ["Italian Marble", "Soundproof Glazing", "2 Parking Bays", "100% Power Backup"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "hot",
    dateListed: "2026-11-14",
    images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Brand new 2,450 sqft luxury flat featuring Italian marble flooring, double-glazed soundproof glass, smart kitchen fittings, and 2 designated basement car bays.",
    agent: {
      name: "Tariqul Islam",
      title: "Senior Property Partner",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "tariqul@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-207",
    title: "The Grand Manor Private Detached House",
    slug: "grand-manor-private-detached-house",
    category: "buy",
    propertyType: "house",
    price: 165000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Road 11, Dhanmondi R/A",
      city: "Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Dhanmondi",
      coordinates: { lat: 23.7461, lng: 90.3742 }
    },
    specs: {
      bedrooms: 5,
      bathrooms: 6,
      areaSqFt: 6500,
      lotSizeSqFt: 7200,
      parkingSpaces: 4,
      yearBuilt: 2023,
      propertyTypeDisplay: "Houses",
      furnishing: "Fully Furnished",
      hoaMonthly: 0,
      propertyTaxAnnual: 85000
    },
    features: ["Private Garden", "Rooftop Plunge Pool", "Triplex Layout", "Servant Quarters"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-13",
    images: ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Triplex private architectural house situated on 6 Katha freehold land. Features manicured Japanese garden, rooftop infinity plunge pool, and servant quarters.",
    agent: {
      name: "Advocate A. K. Rahman",
      title: "Senior Land Counsel",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 223 344",
      email: "rahman@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-208",
    title: "Skyline Duplex House with Double-Height Atrium",
    slug: "skyline-duplex-house-double-height-atrium",
    category: "buy",
    propertyType: "duplex",
    price: 88000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Park Road, Baridhara Diplomatic Zone",
      city: "Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Baridhara",
      coordinates: { lat: 23.7997, lng: 90.4227 }
    },
    specs: {
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 4800,
      lotSizeSqFt: 4800,
      parkingSpaces: 3,
      yearBuilt: 2024,
      propertyTypeDisplay: "Duplex Houses",
      furnishing: "Fully Furnished",
      hoaMonthly: 8000,
      propertyTaxAnnual: 68000
    },
    features: ["Double-Height Ceiling", "Private Gym", "Spiral Teak Staircase", "Smart Automation"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "hot",
    dateListed: "2026-11-14",
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Ultra-luxury 4,800 sqft duplex residence with 22-foot double-height living lounge, spiral teakwood staircase, private gym room, and smart lighting controls.",
    agent: {
      name: "Tariqul Islam",
      title: "Senior Property Partner",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "tariqul@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-209",
    title: "Grade-A Commercial Tower Building",
    slug: "grade-a-commercial-tower-building",
    category: "buy",
    propertyType: "commercial_building",
    price: 520000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Kamal Ataturk Avenue",
      city: "Banani, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Banani",
      coordinates: { lat: 23.7937, lng: 90.4049 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 14,
      areaSqFt: 48000,
      lotSizeSqFt: 12000,
      parkingSpaces: 40,
      yearBuilt: 2022,
      propertyTypeDisplay: "Commercial Buildings",
      furnishing: "Bare Shell",
      hoaMonthly: 35000,
      propertyTaxAnnual: 350000
    },
    features: ["12-Story Standalone", "3 Passenger Elevators", "Fire Suppression Matrix", "Full Generator"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-09",
    images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "12-Story standalone commercial headquarters building with 3 passenger elevators, dedicated fire suppression matrix, 100% full generator backup, and high institutional tenant occupancy.",
    agent: {
      name: "Tariqul Islam",
      title: "Senior Commercial Partner",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "commercial@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-210",
    title: "Prime High-Footfall Retail Brand Shop",
    slug: "prime-high-footfall-retail-brand-shop",
    category: "buy",
    propertyType: "shop",
    price: 45000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Ground Floor, Crystal Plaza, Gulshan Avenue",
      city: "Gulshan-1, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Gulshan-1",
      coordinates: { lat: 23.7788, lng: 90.4184 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 1,
      areaSqFt: 1850,
      lotSizeSqFt: 1850,
      parkingSpaces: 2,
      yearBuilt: 2023,
      propertyTypeDisplay: "Shops",
      furnishing: "Fitted",
      hoaMonthly: 5000,
      propertyTaxAnnual: 42000
    },
    features: ["Avenue Frontage", "Glass Facade", "High Ceiling", "Central Mall HVAC"],
    isFeatured: false,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-12",
    images: ["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Ground floor avenue-facing retail shop unit with full glass frontage, 14-foot ceiling height, high daily consumer traffic, and premier brand visibility.",
    agent: {
      name: "Imtiaz Ahmed",
      title: "Commercial Retail Specialist",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1712 998 877",
      email: "retail@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-211",
    title: "Executive Corporate Office Suite",
    slug: "executive-corporate-office-suite",
    category: "buy",
    propertyType: "office",
    price: 62000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Level 8, Concord Tower, Pragati Sarani",
      city: "Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Baridhara",
      coordinates: { lat: 23.8012, lng: 90.4241 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 4,
      areaSqFt: 3600,
      lotSizeSqFt: 3600,
      parkingSpaces: 3,
      yearBuilt: 2023,
      propertyTypeDisplay: "Offices",
      furnishing: "Fully Furnished",
      hoaMonthly: 12000,
      propertyTaxAnnual: 55000
    },
    features: ["Boardroom Fitted", "Director Chambers", "Server Room", "Central HVAC"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-14",
    images: ["https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Fully furnished multinational standard office suite with reception foyer, 16-seat boardroom, 4 director chambers, server room, and central HVAC.",
    agent: {
      name: "Tariqul Islam",
      title: "Corporate Lease & Sales",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "office@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-212",
    title: "Modern Logistics Cold-Chain Warehouse",
    slug: "modern-logistics-cold-chain-warehouse",
    category: "buy",
    propertyType: "warehouse",
    price: 115000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Tongi Industrial Belt, Near Rail Head",
      city: "Gazipur, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Tongi Industrial",
      coordinates: { lat: 23.8967, lng: 90.4022 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 6,
      areaSqFt: 32000,
      lotSizeSqFt: 43560,
      parkingSpaces: 15,
      yearBuilt: 2023,
      propertyTypeDisplay: "Warehouses",
      furnishing: "Fitted",
      hoaMonthly: 0,
      propertyTaxAnnual: 75000
    },
    features: ["36ft Clear Height", "6 Loading Docks", "Reinforced Floor", "Trailer Turning Radius"],
    isFeatured: false,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "verified",
    dateListed: "2026-11-08",
    images: ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "32,000 sqft pre-engineered steel warehouse featuring 36ft clear ceiling height, 6 motorized loading docks, heavy duty reinforced floor slab, and 24/7 trailer access.",
    agent: {
      name: "Nabil Chowdhury",
      title: "Industrial & Logistics Specialist",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1755 889 900",
      email: "industrial@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-213",
    title: "Export-Ready Textile & Apparel Industrial Park",
    slug: "export-ready-textile-apparel-industrial-park",
    category: "buy",
    propertyType: "industrial",
    price: 290000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "DEPZ Access Corridor",
      city: "Savar, Dhaka",
      state: "Dhaka",
      country: "Bangladesh",
      neighborhood: "Savar EPZ",
      coordinates: { lat: 23.8583, lng: 90.2667 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 12,
      areaSqFt: 64000,
      lotSizeSqFt: 87120,
      parkingSpaces: 25,
      yearBuilt: 2022,
      propertyTypeDisplay: "Industrial Properties",
      furnishing: "Fitted",
      hoaMonthly: 0,
      propertyTaxAnnual: 180000
    },
    features: ["LEED Gold Certified", "Biological ETP", "Industrial Power Substation", "Compliance Audited"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-13",
    images: ["https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "LEED-Gold certified compliant manufacturing facility with biological effluent treatment plant (ETP), heavy industrial power connections, and full worker safety auditing.",
    agent: {
      name: "Nabil Chowdhury",
      title: "Industrial & Logistics Specialist",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1755 889 900",
      email: "industrial@foyedproperty.com",
      verified: true
    }
  },
  {
    id: "fp-214",
    title: "The Pinnacle Bay Master-Planned Mixed Project",
    slug: "pinnacle-bay-master-planned-mixed-project",
    category: "buy",
    propertyType: "development_project",
    price: 750000000,
    pricePeriod: null,
    currency: "BDT",
    location: {
      address: "Cox's Bazar Marine Drive Waterfront",
      city: "Cox's Bazar",
      state: "Chittagong",
      country: "Bangladesh",
      neighborhood: "Inani Marine Drive",
      coordinates: { lat: 21.3283, lng: 92.0511 }
    },
    specs: {
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 180000,
      lotSizeSqFt: 217800,
      parkingSpaces: 100,
      yearBuilt: 2026,
      propertyTypeDisplay: "Development Projects",
      furnishing: "Off-Plan",
      hoaMonthly: 0,
      propertyTaxAnnual: 420000
    },
    features: ["Marine Drive Frontage", "Blueprinted Hotel Masterplan", "DOE Concession", "Shoreline Rights"],
    isFeatured: true,
    isVerified: true,
    status: "active",
    moderationStatus: "approved",
    badgeType: "trophy",
    dateListed: "2026-11-14",
    images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"],
    videoUrl: "",
    description: "Approved mega hotel and branded residence development project with master architectural blueprints, environmental clearance, and shoreline frontage concession.",
    agent: {
      name: "Tariqul Islam",
      title: "Senior Partner - Capital Markets",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      phone: "+880 1711 000 111",
      email: "capital@foyedproperty.com",
      verified: true
    }
  }
];

// Initial Saved Searches sample
const INITIAL_SAVED_SEARCHES = [
  {
    id: "saved-search-1",
    name: "Luxury Penthouses & Villas in Dubai",
    category: "buy",
    location: "Dubai",
    propertyType: "penthouse,villa",
    minPrice: 2000000,
    maxPrice: 15000000,
    minBedrooms: "3",
    alertFrequency: "instant", // 'instant', 'daily', 'weekly', 'none'
    createdAt: "2026-11-05T14:20:00Z",
    matchCount: 3
  },
  {
    id: "saved-search-2",
    name: "Prime Commercial Leases (Offices & Retail)",
    category: "lease",
    location: "",
    propertyType: "commercial",
    minPrice: 20000,
    maxPrice: 80000,
    minBedrooms: "any",
    alertFrequency: "daily",
    createdAt: "2026-11-08T09:12:00Z",
    matchCount: 3
  }
];

// Initial FoyedProperty Consultancy Services
const INITIAL_CONSULTANCY_SERVICES = [
  {
    id: "serv-land-plot",
    title: "Land & Plot Advisory",
    category: "land",
    icon: `<svg class="ti ti-map-2" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="18" y2="6.01"></line><path d="M18 13l-3.5 -5a4 4 0 1 1 7 0l-3.5 5"></path><polyline points="10.5 4.75 9 4 3 7 3 20 9 17 15 20 21 17 21 15"></polyline><line x1="9" y1="4" x2="9" y2="17"></line><line x1="15" y1="15" x2="15" y2="20"></line></svg>`,
    badge: "Land Development",
    shortDesc: "Master-planning, zoning regulations, soil testing, and topography assessment for residential and commercial land parcels.",
    fullDesc: "Our senior civil planners and surveyors analyze municipal zoning by-laws, environmental setbacks, soil load-bearing capacities, access road connectivity, and utility infrastructure feasibility before you commit capital to raw land or subdivided plots.",
    deliverables: [
      "Official Municipal Zoning & Land-Use Certificate",
      "Topographical & Boundary Demarcation Report",
      "Subdivision & Parceling Feasibility Study",
      "Utility Grid Connection Assessment (Water, Power, Sewage)"
    ],
    pricing: "From $1,500 / Project",
    turnaround: "3 - 5 Business Days"
  },
  {
    id: "serv-flat-apt",
    title: "Flat & Apartment Advisory",
    category: "flat",
    icon: `<svg class="ti ti-building-skyscraper" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="21" x2="21" y2="21"></line><path d="M5 21v-14l8 -4v18"></path><path d="M19 21v-10l-6 -4"></path><line x1="9" y1="9" x2="9" y2="9.01"></line><line x1="9" y1="12" x2="9" y2="12.01"></line><line x1="9" y1="15" x2="9" y2="15.01"></line><line x1="9" y1="18" x2="9" y2="18.01"></line></svg>`,
    badge: "Strata & Yield",
    shortDesc: "Floor-plan efficiency audits, construction defect analysis, rental yield modeling, and HOA reserve fund scrutiny.",
    fullDesc: "Whether buying off-plan or secondary market units, our team examines strata governance, sinking fund health, soundproofing metrics, common area maintenance charges, and historical appreciation curves to guarantee an asset's long-term liquidity.",
    deliverables: [
      "Comprehensive Strata / HOA Financial Health Audit",
      "Gross & Net Rental Yield Projections (5-Year Horizon)",
      "Floor-Plan Optimization & Spatial Layout Review",
      "Acoustic & Thermal Insulation Compliance Check"
    ],
    pricing: "From $750 / Unit",
    turnaround: "2 - 3 Business Days"
  },
  {
    id: "serv-house-villa",
    title: "House & Villa Advisory",
    category: "house",
    icon: `<svg class="ti ti-home" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 3 12 12 3 21 12 19 12"></polyline><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7"></path><path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"></path></svg>`,
    badge: "Architectural & MEP",
    shortDesc: "Complete structural diagnostics, MEP systems review, expansion potential, and luxury estate refurbishment planning.",
    fullDesc: "Independent technical assessment covering foundation integrity, roof watertightness, HVAC ducting, plumbing pressure, electrical load capacity, swimming pool filtration, and smart home automation stability for detached homes and trophy villas.",
    deliverables: [
      "50-Point Structural & MEP Diagnostic Audit",
      "Architectural Alteration & Expansion Feasibility",
      "Estimated 5-Year Capital Expenditure (CapEx) Forecast",
      "Energy Efficiency & Thermal Performance Scorecard"
    ],
    pricing: "From $1,200 / Residence",
    turnaround: "3 - 4 Business Days"
  },
  {
    id: "serv-valuation",
    title: "Certified Property Valuation",
    category: "valuation",
    icon: `<svg class="ti ti-chart-arrows" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="18" x2="6" y2="15"></line><line x1="6" y1="15" x2="10" y2="19"></line><line x1="10" y1="19" x2="14" y2="15"></line><line x1="14" y1="15" x2="17" y2="18"></line><line x1="17" y1="18" x2="21" y2="14"></line><line x1="3" y1="6" x2="21" y2="6"></line><path d="M3 21v-18"></path></svg>`,
    badge: "RICS Certified",
    shortDesc: "Institutional valuation reports adhering to RICS & IVS standards for acquisitions, refinancing, taxation, and legal proceedings.",
    fullDesc: "Accredited valuation specialists synthesize recent comparable market sales, discounted cash flow (DCF) yield capitalization, replacement cost algorithms, and macro-economic demographic growth to establish indisputable fair market valuation.",
    deliverables: [
      "Official RICS / IVS Accredited Valuation Certificate",
      "Sales Comparison Approach (SCA) Matrix with Verified Deeds",
      "Income Capitalization & Net Operating Income (NOI) Model",
      "Liquidation Value vs. Fair Market Value Scenarios"
    ],
    pricing: "From $950 / Valuation",
    turnaround: "2 - 4 Business Days"
  },
  {
    id: "serv-verification",
    title: "Title Deed & Property Verification",
    category: "verification",
    icon: `<svg class="ti ti-shield-check" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2l4 -4"></path><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"></path></svg>`,
    badge: "Title & Due Diligence",
    shortDesc: "Rigorous ownership registry audits, lien checks, court mortgage disclosures, and boundary dispute clearance.",
    fullDesc: "Protect yourself against fraudulent transactions and contested titles. Our due diligence team interfaces directly with land departments, courts, and municipal databases to trace chain of title and verify that sellers possess unencumbered legal authority to convey.",
    deliverables: [
      "Official Chain of Title Verification & Authenticity Report",
      "Lien, Mortgage & Encumbrance Clearance Certificate",
      "Judicial Court Dispute & Caveat Search Results",
      "Seller Identification & Power of Attorney Validity Check"
    ],
    pricing: "From $850 / Verification",
    turnaround: "1 - 2 Business Days"
  },
  {
    id: "serv-legal-doc",
    title: "Legal Documentation Support",
    category: "legal",
    icon: `<svg class="ti ti-file-certificate" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4"></path><path d="M5 8v-3a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-5"></path><circle cx="6" cy="14" r="3"></circle><path d="M4.5 17l-1.5 5l3 -1.5l3 1.5l-1.5 -5"></path></svg>`,
    badge: "Legal Contracts",
    shortDesc: "Custom Sales & Purchase Agreements (SPA), commercial lease drafting, escrow agreements, and notarization coordination.",
    fullDesc: "Bespoke legal contract drafting tailored to high-value real estate. We protect our clients with customized default remedy clauses, deposit forfeiture safeguards, penalty covenants, escrow disbursement milestones, and full international jurisdiction compliance.",
    deliverables: [
      "Bespoke Sale & Purchase Agreement (SPA) Drafting",
      "High-Value Long-Term Commercial / Residential Lease Contracts",
      "Escrow Account Setup & Milestone Release Agreement",
      "Remote Online Notarization & Legal Attestation Facilitation"
    ],
    pricing: "From $1,100 / Contract",
    turnaround: "2 - 3 Business Days"
  }
];

// Senior Consultancy Experts
const INITIAL_CONSULTANTS = [
  {
    id: "cons-1",
    name: "Adv. Jonathan Sterling",
    title: "Partner & Head of Real Estate Legal Affairs",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    credentials: "LL.M. Harvard Law, 18+ Years Conveyancing",
    specialties: ["Title Verification", "Commercial Leases", "Escrow & Dispute Resolution"]
  },
  {
    id: "cons-2",
    name: "Eng. Soraya Al-Khatib",
    title: "Lead Chartered Structural Surveyor & Planner",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    credentials: "M.Eng. Imperial College London, RICS Fellow",
    specialties: ["Plot Zoning", "Villa Structural Audits", "Land Masterplanning"]
  },
  {
    id: "cons-3",
    name: "David Thorne",
    title: "Director of Institutional Valuation",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    credentials: "RICS Certified Senior Appraiser, 15+ Yrs Banking Audits",
    specialties: ["RICS Valuations", "DCF Capitalization", "Tax Appraisals"]
  },
  {
    id: "cons-4",
    name: "Amara Vance",
    title: "Principal Urban Land Planning Strategist",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
    credentials: "M.U.P. Columbia University, Urban Land Institute",
    specialties: ["Subdivision Feasibility", "Soil Analysis", "Municipal Entitlements"]
  }
];

// Sample Initial Consultation Requests (Admin Queue)
const INITIAL_CONSULTATION_REQUESTS = [
  {
    id: "req-701",
    createdAt: "2026-11-12T14:15:00Z",
    fullName: "Marcus Vance",
    email: "m.vance@vancegroup.com",
    phone: "+1 (212) 555-8910",
    preferredContact: "Video Conference",
    serviceCategory: "valuation",
    serviceName: "Certified Property Valuation",
    propertyAddress: "88 Marina Promenade, Penthouse 52, Dubai",
    estimatedValue: 3850000,
    preferredDate: "2026-11-18",
    preferredTimeSlot: "14:00 - 15:30",
    specificNeeds: "Need an accredited RICS valuation report for international tax planning and estate structuring before end of quarter.",
    status: "appointment_scheduled", // 'pending' | 'appointment_scheduled' | 'in_progress' | 'completed' | 'cancelled'
    assignedConsultant: {
      name: "David Thorne",
      title: "Director of Institutional Valuation"
    },
    appointmentDetails: {
      date: "2026-11-18",
      time: "14:00 - 15:30 UTC",
      mode: "Virtual Video Conference",
      meetingLink: "https://meet.google.com/foy-prop-701",
      notes: "Appraiser David Thorne assigned. Client instructed to provide title deed scan prior to call."
    }
  },
  {
    id: "req-702",
    createdAt: "2026-11-13T09:30:00Z",
    fullName: "Lady Beatrice Montgomery",
    email: "beatrice.m@montgomeryestates.co.uk",
    phone: "+44 20 7946 0883",
    preferredContact: "Phone Call",
    serviceCategory: "land",
    serviceName: "Land & Plot Advisory",
    propertyAddress: "Cap-Ferrat Parcel 14B, Cote d'Azur, France",
    estimatedValue: 7500000,
    preferredDate: "2026-11-20",
    preferredTimeSlot: "10:00 - 11:30",
    specificNeeds: "Evaluating raw land acquisition for a 3-villa coastal residential subdivision. Need environmental setback analysis and municipal boundary clearance.",
    status: "pending",
    assignedConsultant: null,
    appointmentDetails: null
  },
  {
    id: "req-703",
    createdAt: "2026-11-13T12:00:00Z",
    fullName: "Kareem Al-Hassan",
    email: "kareem.h@alhasanholdings.ae",
    phone: "+971 50 849 1102",
    preferredContact: "In-Person Office",
    serviceCategory: "verification",
    serviceName: "Title Deed & Property Verification",
    propertyAddress: "Downtown Commercial Tower 12, Floor 18, Dubai",
    estimatedValue: 12400000,
    preferredDate: "2026-11-17",
    preferredTimeSlot: "11:00 - 12:30",
    specificNeeds: "Conducting urgent due diligence on a commercial acquisition. Require immediate verification of mortgage encumbrances and registry status.",
    status: "pending",
    assignedConsultant: null,
    appointmentDetails: null
  }
];

// Initial FoyedProperty Knowledge Center Articles, Market Reports & Guides
const INITIAL_ARTICLES = [
  {
    id: "art-101",
    slug: "guide-title-deeds-cadastral-maps-encumbrance",
    category: "land-docs",
    categoryLabel: "Land Documents",
    type: "educational",
    title: "The Definitive Guide to Title Deeds, Cadastral Maps, and Encumbrance Certificates",
    summary: "Understand the foundational documents required to verify clear land ownership, identify registered liens, and ensure municipal cadastral alignment before entering any transaction.",
    coverImage: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1400&q=80",
    readTime: "8 min read",
    publishedDate: "2026-11-10",
    author: {
      name: "Adv. Jonathan Sterling",
      title: "Senior Real Estate Legal Counsel",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      credentials: "LL.M. Harvard Law, 18+ Years International Conveyancing"
    },
    tags: ["Title Deeds", "Due Diligence", "Encumbrances", "Cadastral Survey"],
    isFeatured: true,
    keyTakeaways: [
      "Always inspect the unbroken 30-year chain of title to ensure no defective conveyances exist.",
      "An Encumbrance Certificate (EC) confirms whether the parcel is pledged against active bank mortgages or court attachments.",
      "Cadastral maps provide legally binding GPS boundary coordinates preventing encroachment disputes.",
      "Municipal mutation records reflect tax payment liabilities but do NOT substitute for a formal registered Title Deed."
    ],
    tableOfContents: [
      { id: "sec-title-deed", title: "1. The Anatomy of an Authentic Title Deed" },
      { id: "sec-chain-of-title", title: "2. Tracing the 30-Year Chain of Title" },
      { id: "sec-encumbrance", title: "3. Decoding the Encumbrance Certificate (EC)" },
      { id: "sec-cadastral", title: "4. Cadastral Survey Maps & Physical Demarcation" },
      { id: "sec-red-flags", title: "5. Critical Red Flags to Watch For" }
    ],
    contentHtml: `
      <section id="sec-title-deed">
        <h3>1. The Anatomy of an Authentic Title Deed</h3>
        <p>A Title Deed is the supreme legal instrument establishing absolute ownership and conveyance rights over real property. Across global jurisdictions—from the Dubai Land Department (DLD) to HM Land Registry in the United Kingdom and County Recorder Offices in the United States—an authentic deed must state the exact legal identity of the grantor and grantee, municipal parcel identification number, clear consideration value, and legal seal of registration.</p>
        <div class="knowledge-alert-box info">
          <strong>Key Distinction:</strong> Possessing physical possession or utility bills does NOT confer legal ownership. Only a registered deed in the official land records grants defensible property title.
        </div>
      </section>

      <section id="sec-chain-of-title">
        <h3>2. Tracing the 30-Year Chain of Title</h3>
        <p>Before purchasing residential land, villas, or commercial units, buyers must audit the historical chain of title going back a minimum of 30 years. This process verifies that every past sale, inheritance transfer, gift deed, or partition was executed lawfully without omitted heirs, disputed wills, or unresolved powers of attorney.</p>
        <ul>
          <li><strong>Probate & Succession Checks:</strong> Confirm all heirs signed release deeds in inherited properties.</li>
          <li><strong>Power of Attorney (POA) Authenticity:</strong> Ensure the POA was notarized, registered, and not revoked prior to conveyance.</li>
          <li><strong>Corporate Resolutions:</strong> For commercial sellers, verify that board authorizations comply with statutory articles of association.</li>
        </ul>
      </section>

      <section id="sec-encumbrance">
        <h3>3. Decoding the Encumbrance Certificate (EC)</h3>
        <p>An Encumbrance Certificate (EC) serves as official governmental proof that a property is free from registered monetary liabilities, court attachments, or third-party claims. If a developer or previous owner took a construction loan or mortgage, the lender registers a charge against the title.</p>
        <p>A "Nil Encumbrance Certificate" demonstrates that no active mortgages or caveats burden the asset over the specified audit period. However, buyers must also conduct physical local court checks, as unrecorded tax arrears or pending tenancy suits may not immediately appear on registry certificates.</p>
      </section>

      <section id="sec-cadastral">
        <h3>4. Cadastral Survey Maps & Physical Demarcation</h3>
        <p>Cadastral surveys define the geographic boundaries, total square meterage, road access setbacks, and adjoining land parcel numbers. Always match the site plan attached to the deed with an independent physical GPS survey.</p>
        <div class="knowledge-checklist-card">
          <h4>Essential Document Checklist for Land & Plot Verification:</h4>
          <label class="knowledge-check-item"><input type="checkbox" checked disabled /> Original Registered Title Deed (Mother Deed)</label>
          <label class="knowledge-check-item"><input type="checkbox" checked disabled /> Up-to-date Encumbrance Certificate (Minimum 30 years)</label>
          <label class="knowledge-check-item"><input type="checkbox" checked disabled /> Official Cadastral Survey Plan with municipal stamps</label>
          <label class="knowledge-check-item"><input type="checkbox" checked disabled /> Municipal Property Tax Clearance receipts</label>
          <label class="knowledge-check-item"><input type="checkbox" checked disabled /> Zoning & Land-Use Certificate (Residential / Mixed / Commercial)</label>
        </div>
      </section>

      <section id="sec-red-flags">
        <h3>5. Critical Red Flags to Watch For</h3>
        <p>Discrepancies in owner spelling, missing intermediate sale deeds in the title chain, unregistered powers of attorney, or boundary measurements differing from actual physical fences represent severe legal risks that can delay closing or freeze assets under litigation.</p>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: This publication provides general educational guidelines on real estate documentation and due diligence protocols. It does not constitute formal legal counsel, title insurance underwriting, or individualized legal representation. Property laws and registry requirements vary across municipalities. Consult FoyedProperty Consultancy or an accredited attorney to review specific title deeds."
  },
  {
    id: "art-102",
    slug: "property-law-spa-clauses-default-remedies",
    category: "property-law",
    categoryLabel: "Property Law",
    type: "educational",
    title: "Understanding Sales & Purchase Agreements (SPA): Key Clauses and Default Remedies",
    summary: "An in-depth legal analysis of Sale and Purchase Agreements, deposit forfeiture provisions, condition precedent covenants, and dispute resolution mechanisms.",
    coverImage: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80",
    readTime: "10 min read",
    publishedDate: "2026-11-08",
    author: {
      name: "Adv. Jonathan Sterling",
      title: "Senior Real Estate Legal Counsel",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
      credentials: "LL.M. Harvard Law, 18+ Years International Conveyancing"
    },
    tags: ["SPA", "Contract Law", "Escrow", "Default Remedies"],
    isFeatured: false,
    keyTakeaways: [
      "Conditions Precedent (CPs) protect buyers by tying completion to clear title, financing approvals, or structural inspections.",
      "Deposit forfeiture clauses must distinguish between buyer non-performance and seller title failure.",
      "Escrow milestones safeguard earnest funds against unauthorized developer commingling.",
      "Arbitration vs. judicial litigation clauses dictate how multi-million dollar cross-border disputes are settled."
    ],
    tableOfContents: [
      { id: "sec-spa-overview", title: "1. The Anatomy of an Institutional SPA" },
      { id: "sec-conditions-precedent", title: "2. Conditions Precedent (CP) Clauses" },
      { id: "sec-deposit-escrow", title: "3. Earnest Deposit Safeguards & Escrow Accounts" },
      { id: "sec-default-remedies", title: "4. Seller & Buyer Default Remedies" },
      { id: "sec-dispute-resolution", title: "5. Jurisdiction & Dispute Resolution" }
    ],
    contentHtml: `
      <section id="sec-spa-overview">
        <h3>1. The Anatomy of an Institutional SPA</h3>
        <p>The Sale and Purchase Agreement (SPA) is the legally binding cornerstone of any high-value property transaction. Unlike preliminary reservation agreements or offer letters, the SPA defines the precise rights, liabilities, representations, warranties, and completion obligations of both vendor and purchaser.</p>
      </section>

      <section id="sec-conditions-precedent">
        <h3>2. Conditions Precedent (CP) Clauses</h3>
        <p>Conditions Precedent protect the purchaser from being forced into closing if critical legal or physical prerequisites fail to materialize before the agreed long-stop date.</p>
        <ul>
          <li><strong>Clear Title Free of Liens:</strong> Seller must deliver proof of mortgage payoff letters prior to closing.</li>
          <li><strong>Satisfactory Structural Snagging:</strong> Verification that mechanical, electrical, and structural systems meet specified tolerances.</li>
          <li><strong>Government NOC:</strong> Obtaining Developer No Objection Certificates (NOC) and municipal tax discharge receipts.</li>
        </ul>
      </section>

      <section id="sec-deposit-escrow">
        <h3>3. Earnest Deposit Safeguards & Escrow Accounts</h3>
        <p>Never transfer earnest money (typically 10% to 20%) directly into an individual seller's personal bank account. Funds must be held in a regulated third-party escrow account managed by a licensed conveyancing escrow agent or title company, with strict disbursement conditional upon transfer registration.</p>
      </section>

      <section id="sec-default-remedies">
        <h3>4. Seller & Buyer Default Remedies</h3>
        <p>Well-drafted SPAs establish symmetrical remedies in the event of default:</p>
        <div class="knowledge-alert-box warning">
          <strong>Seller Default:</strong> If the seller fails or refuses to convey clean title, the purchaser is entitled to full deposit restitution plus pre-agreed liquidated damages or specific performance enforced through the courts.
        </div>
      </section>

      <section id="sec-dispute-resolution">
        <h3>5. Jurisdiction & Dispute Resolution</h3>
        <p>For cross-border luxury purchases, international arbitration forums (e.g., DIFC-LCIA, LCIA London, or AAA New York) offer expedited resolution and global asset enforcement under the New York Convention.</p>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: This publication provides general educational information regarding standard contract terms and is not individualized legal advice. Contract enforceability varies under specific municipal and common law / civil law jurisdictions. Retain qualified counsel before executing any binding property agreement."
  },
  {
    id: "art-103",
    slug: "property-registration-protocol-mutation-stamp-duty",
    category: "registration",
    categoryLabel: "Registration",
    type: "educational",
    title: "Property Registration Masterclass: Official Conveyancing, Stamp Duty & Mutation Protocol",
    summary: "A practical step-by-step roadmap detailing the official registration workflow, stamp duty calculations, registry appointments, and post-closing municipal mutation.",
    coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
    readTime: "7 min read",
    publishedDate: "2026-11-05",
    author: {
      name: "Eng. Soraya Al-Khatib",
      title: "Lead Chartered Structural Surveyor",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
      credentials: "M.Eng. Imperial College London, RICS Fellow"
    },
    tags: ["Registration", "Stamp Duty", "Mutation", "Conveyancing"],
    isFeatured: false,
    keyTakeaways: [
      "Property transfer registration is the sole legal event that changes ownership from vendor to purchaser.",
      "Stamp duty rates vary from 2% to 7% globally based on jurisdiction and buyer status.",
      "Digital biometrics and physical registry appointments ensure verified identity conveyance.",
      "Municipal mutation transfers tax liability and utility meters following deed registration."
    ],
    tableOfContents: [
      { id: "sec-registration-prep", title: "1. Pre-Registration Document Preparation" },
      { id: "sec-stamp-duty", title: "2. Calculating Stamp Duty & Registration Fees" },
      { id: "sec-registry-day", title: "3. What Happens on Registration Day" },
      { id: "sec-post-closing", title: "4. Post-Registration Mutation & Utilities Transfer" }
    ],
    contentHtml: `
      <section id="sec-registration-prep">
        <h3>1. Pre-Registration Document Preparation</h3>
        <p>Before an appointment is booked with the registrar, both parties must compile original title deeds, Developer No Objection Certificates (NOC), government identification with biometrics, certified manager's checks or bank escrow drafts, and municipal site clearances.</p>
      </section>

      <section id="sec-stamp-duty">
        <h3>2. Calculating Stamp Duty & Registration Fees</h3>
        <p>Government transfer fees (commonly termed Stamp Duty or Registration Charges) are calculated as a percentage of either the purchase price or the municipal guidance value, whichever is higher:</p>
        <div class="knowledge-stat-card">
          <div class="knowledge-stat-row">
            <span>Dubai Land Department Transfer Fee:</span>
            <strong>4% of Purchase Price</strong>
          </div>
          <div class="knowledge-stat-row">
            <span>UK Stamp Duty Land Tax (SDLT):</span>
            <strong>2% - 15% (Tiered + Surcharge)</strong>
          </div>
          <div class="knowledge-stat-row">
            <span>New York City Transfer Tax:</span>
            <strong>1.4% - 2.075% + Mansion Tax</strong>
          </div>
        </div>
      </section>

      <section id="sec-registry-day">
        <h3>3. What Happens on Registration Day</h3>
        <p>The buyer, seller, and authorized conveyancer appear before the land registrar or trustee office. Identity documents and biometric scans are verified, final cashier's checks are handed over simultaneously with signature execution, and the state registrar enters the transaction into the permanent registry index.</p>
      </section>

      <section id="sec-post-closing">
        <h3>4. Post-Registration Mutation & Utilities Transfer</h3>
        <p>Registration creates legal ownership, but post-closing mutation records the buyer's name in municipal revenue books for property taxation and municipal service provision. Notify water, electricity, district cooling, and broadband providers with your certified registration certificate.</p>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: This educational summary outlines general registration procedures. Local statutory stamp duty brackets, exemptions, and trustee fees change periodically. Verify active tax thresholds with municipal authorities or FoyedProperty Consultancy before closing."
  },
  {
    id: "art-104",
    slug: "high-net-worth-buyer-playbook-off-plan-vs-secondary",
    category: "buying",
    categoryLabel: "Buying Guides",
    type: "educational",
    title: "The High-Net-Worth Buyer's Playbook: Off-Plan vs. Secondary Trophy Real Estate",
    summary: "A strategic evaluation of acquiring off-plan architectural masterworks versus seasoned secondary estates. Analyze capital deployment, snagging inspections, and escrow laws.",
    coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
    readTime: "9 min read",
    publishedDate: "2026-11-02",
    author: {
      name: "David Thorne",
      title: "Director of Institutional Valuation",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      credentials: "RICS Certified Senior Appraiser, 15+ Yrs Banking Audits"
    },
    tags: ["Luxury Buying", "Off-Plan", "Secondary Market", "Asset Protection"],
    isFeatured: true,
    keyTakeaways: [
      "Off-plan purchases offer lower capital outlay and custom specification opportunities but carry construction completion timeline risks.",
      "Secondary properties offer immediate cash flow and verifiable physical finishes but require structural CapEx audits.",
      "Statutory developer escrow protections (such as RERA Escrow in Dubai) prevent developer insolvency risks.",
      "Third-party snagging inspections are mandatory prior to accepting developer handover keys."
    ],
    tableOfContents: [
      { id: "sec-risk-return", title: "1. Risk-Return Comparison: Off-Plan vs. Completed" },
      { id: "sec-escrow-protections", title: "2. Regulatory Escrow Accounts for Off-Plan" },
      { id: "sec-snagging", title: "3. The Snagging & Inspection Protocol" },
      { id: "sec-closing-costs", title: "4. True All-In Acquisition Cost Modeling" }
    ],
    contentHtml: `
      <section id="sec-risk-return">
        <h3>1. Risk-Return Comparison: Off-Plan vs. Completed</h3>
        <p>Acquiring prime residential real estate requires weighing time-to-occupancy against capital appreciation potential. Off-plan acquisitions allow investors to capture value creation between initial groundbreaking and project completion, with milestone payment schedules tied to verified construction progress.</p>
        <p>Conversely, secondary turnkey properties provide immediate rental income and instant possession, making them ideal for high-net-worth relocations where waiting 2 to 3 years for construction is untenable.</p>
      </section>

      <section id="sec-escrow-protections">
        <h3>2. Regulatory Escrow Accounts for Off-Plan</h3>
        <p>Modern luxury hubs mandate that every dollar deposited by buyers into an off-plan project sits in a government-supervised escrow account. Contractors can only draw capital as independent engineering audits certify completed milestones (foundation, superstructure, facade, MEP, finishes).</p>
      </section>

      <section id="sec-snagging">
        <h3>3. The Snagging & Inspection Protocol</h3>
        <p>Never sign handover acceptance forms without a professional snagging inspection. Thermal imaging cameras, moisture meters, and laser leveling tools detect hidden roof leaks, hollow tiles, duct condensation, and uneven electrical phases that developers must repair under statutory 1-year defect liability periods.</p>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: This guide is prepared for informational and educational purposes only. Market liquidity, interest rates, and construction schedules are subject to macroeconomic volatility. Consult licensed financial advisors before deploying investment capital."
  },
  {
    id: "art-105",
    slug: "real-estate-financial-modeling-cap-rates-net-yields",
    category: "investment",
    categoryLabel: "Investment Strategies",
    type: "educational",
    title: "Real Estate Financial Modeling: Cap Rates, Net Yields, and Tax Optimization",
    summary: "Move beyond gross rental yields. Learn institutional mathematical formulas for Net Operating Income (NOI), Capitalization Rates, Internal Rate of Return (IRR), and tax write-offs.",
    coverImage: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1400&q=80",
    readTime: "11 min read",
    publishedDate: "2026-10-28",
    author: {
      name: "David Thorne",
      title: "Director of Institutional Valuation",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      credentials: "RICS Certified Senior Appraiser, 15+ Yrs Banking Audits"
    },
    tags: ["Cap Rates", "Financial Modeling", "Net Yield", "Tax Strategy"],
    isFeatured: false,
    keyTakeaways: [
      "Gross yield ignores vacancies, HOA maintenance, and insurance; always calculate Net Operating Income (NOI).",
      "Capitalization Rate (Cap Rate) determines asset pricing relative to regional risk-free rates.",
      "Depreciation schedules and holding structures (SPVs, trusts) substantially preserve net returns.",
      "Model 5-year and 10-year holding periods with conservative terminal exit multiple assumptions."
    ],
    tableOfContents: [
      { id: "sec-formulas", title: "1. Core Real Estate Financial Metrics" },
      { id: "sec-noi-breakdown", title: "2. Deconstructing Net Operating Income (NOI)" },
      { id: "sec-cap-rate", title: "3. Applying the Capitalization Rate" },
      { id: "sec-tax-structuring", title: "4. Holding Vehicles & Tax Structuring" }
    ],
    contentHtml: `
      <section id="sec-formulas">
        <h3>1. Core Real Estate Financial Metrics</h3>
        <p>Institutional property investors evaluate acquisitions through mathematical rigor rather than cosmetic appeal. The primary benchmark is the Capitalization Rate:</p>
        <div class="knowledge-alert-box info" style="font-family: monospace; font-size: 1.05rem;">
          <strong>Cap Rate Formula:</strong><br />
          Cap Rate = (Net Operating Income / Current Market Asset Value) × 100
        </div>
      </section>

      <section id="sec-noi-breakdown">
        <h3>2. Deconstructing Net Operating Income (NOI)</h3>
        <p>Gross annual rental income must be reduced by realistic operational deductions:</p>
        <ul>
          <li><strong>Vacancy & Credit Loss:</strong> Typically modeled at 5% to 8% per annum.</li>
          <li><strong>Property Management Fees:</strong> 6% to 10% of collected revenue.</li>
          <li><strong>HOA / Strata Service Charges:</strong> Non-recoverable building maintenance costs.</li>
          <li><strong>Annual Property Taxes & Hazard Insurance:</strong> Statutory municipal levies.</li>
          <li><strong>Capital Expenditure (CapEx) Reserves:</strong> 2% to 4% set aside for appliances and fixtures.</li>
        </ul>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: Financial models, yields, and formulas presented herein are illustrative educational tools. Tax implications differ across domestic and foreign holding structures. Obtain customized advice from certified public accountants and tax counsel."
  },
  {
    id: "art-106",
    slug: "q4-global-luxury-real-estate-outlook",
    category: "market-reports",
    categoryLabel: "Market Reports",
    type: "market-report",
    title: "Q4 Global Luxury Real Estate Outlook: Capital Flows, Prime Yields & Metro Index",
    summary: "Quarterly institutional market report comparing transaction volumes, price per square foot appreciation, and institutional capital inflows across Dubai, Manhattan, Mayfair, and Sydney.",
    coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
    readTime: "12 min read",
    publishedDate: "2026-11-01",
    author: {
      name: "David Thorne",
      title: "Director of Institutional Valuation",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      credentials: "RICS Certified Senior Appraiser, 15+ Yrs Banking Audits"
    },
    tags: ["Market Report", "Luxury Index", "Q4 2026", "Global Capital"],
    isFeatured: true,
    keyTakeaways: [
      "Dubai Prime continues to lead global capital inflows with double-digit annual price growth.",
      "Manhattan luxury resale stabilizes with strong demand for turnkey, keyed-elevator cast-iron lofts.",
      "Prime central London yields remain supported by ultra-prime international currency hedging.",
      "Waterfront scarcity in Sydney Point Piper and Miami Palm Island drives record price-per-square-foot benchmarks."
    ],
    tableOfContents: [
      { id: "sec-executive-summary", title: "1. Executive Summary & Macroeconomic Overview" },
      { id: "sec-city-comparison", title: "2. Global Metro Price Index Table" },
      { id: "sec-inflows", title: "3. Cross-Border Institutional Inflow Vectors" },
      { id: "sec-forecast", title: "4. 2027 Strategic Horizon & Allocation Trends" }
    ],
    contentHtml: `
      <section id="sec-executive-summary">
        <h3>1. Executive Summary & Macroeconomic Overview</h3>
        <p>The fourth quarter demonstrates remarkable resilience in prime luxury real estate. As global high-net-worth individuals seek tangible safe-haven stores of wealth against currency debasement and geopolitical uncertainty, capital has converged onto sovereign trophy markets featuring low debt, regulatory transparency, and world-class lifestyle infrastructure.</p>
      </section>

      <section id="sec-city-comparison">
        <h3>2. Global Metro Price Index Table</h3>
        <p>Comparative quarterly benchmarks compiled by the FoyedProperty Valuation & Research division:</p>
        <div class="knowledge-table-wrapper">
          <table class="knowledge-table">
            <thead>
              <tr>
                <th>Global Metro Zone</th>
                <th>Avg. Price / Sq Ft</th>
                <th>YoY Price Change</th>
                <th>Gross Prime Yield</th>
                <th>Supply Scarcity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Dubai (Marina & Palm Jumeirah)</strong></td>
                <td>$850 - $1,650</td>
                <td><span style="color: #059669; font-weight: 700;">+14.2%</span></td>
                <td>6.8%</td>
                <td>Very High</td>
              </tr>
              <tr>
                <td><strong>New York (Tribeca & Midtown)</strong></td>
                <td>$1,950 - $3,200</td>
                <td><span style="color: #059669; font-weight: 700;">+4.8%</span></td>
                <td>4.2%</td>
                <td>Moderate</td>
              </tr>
              <tr>
                <td><strong>London (Mayfair & Knightsbridge)</strong></td>
                <td>$2,200 - $3,800</td>
                <td><span style="color: #059669; font-weight: 700;">+3.1%</span></td>
                <td>3.9%</td>
                <td>High</td>
              </tr>
              <tr>
                <td><strong>Sydney (Point Piper & Harbour)</strong></td>
                <td>$1,800 - $3,400</td>
                <td><span style="color: #059669; font-weight: 700;">+7.4%</span></td>
                <td>4.5%</td>
                <td>Extreme</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: Market reports represent macroeconomic research and historical statistical indicators. Past performance is no guarantee of future capital appreciation. Information presented does not constitute an offer to buy or sell securities or real estate investments."
  },
  {
    id: "art-107",
    slug: "dubai-marina-palm-jumeirah-area-guide",
    category: "area-guides",
    categoryLabel: "Area Guides",
    type: "area-guide",
    title: "Dubai Marina & Palm Jumeirah Area Guide: Livability, Waterfront Amenities & Yield Forecast",
    summary: "An exhaustive architectural, lifestyle, and investment spotlight on two of the world's most sought-after waterfront districts. Inspect infrastructure, transport, schools, and capital performance.",
    coverImage: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
    readTime: "10 min read",
    publishedDate: "2026-10-22",
    author: {
      name: "Amara Vance",
      title: "Principal Urban Land Planning Strategist",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
      credentials: "M.U.P. Columbia University, Urban Land Institute"
    },
    tags: ["Area Guide", "Dubai Marina", "Palm Jumeirah", "Waterfront Living"],
    isFeatured: false,
    keyTakeaways: [
      "Dubai Marina offers 7 kilometers of continuous promenade, 200+ restaurants, and high-density luxury high-rises.",
      "Palm Jumeirah represents the apex of private beachfront living with private sands and yacht access.",
      "Rental yields across luxury Marina towers consistently average between 6.5% and 7.5% net.",
      "Direct transit connectivity includes the Dubai Tram, Dubai Metro, and Sheik Zayed Road artery."
    ],
    tableOfContents: [
      { id: "sec-overview", title: "1. District Overview & Architectural Character" },
      { id: "sec-lifestyle", title: "2. Lifestyle, Dining & Yachting Infrastructure" },
      { id: "sec-connectivity", title: "3. Transport Connectivity & Top Schools" },
      { id: "sec-investment-thesis", title: "4. Long-Term Investment Thesis" }
    ],
    contentHtml: `
      <section id="sec-overview">
        <h3>1. District Overview & Architectural Character</h3>
        <p>Dubai Marina stands as one of the world's most meticulously master-planned waterfront communities. Conceived around an engineered three-kilometer water canal carved from desert terrain, it houses over 200 high-rise residential towers including world-famous architectural landmarks like the Cayan Tower and Marina Heights.</p>
        <p>Adjacent to the marina, Palm Jumeirah stretches into the Arabian Gulf as a legendary man-made archipelago offering private beachfront villas along 16 exclusive fronds, anchored by 5-star hospitality icons including Atlantis The Royal and One&Only.</p>
      </section>

      <section id="sec-lifestyle">
        <h3>2. Lifestyle, Dining & Yachting Infrastructure</h3>
        <p>Boasting over 7 kilometers of pedestrianized Marina Walk, residents enjoy direct access to four premier yacht clubs, deepwater berthing for vessels up to 120 meters, Michelin-starred waterfront dining, and private beach clubs along JBR.</p>
      </section>
    `,
    legalDisclaimer: "Notice & Legal Disclaimer: Area guides provide lifestyle, demographic, and educational perspectives on specific neighborhoods. Amenities, municipal zoning regulations, and school admission policies are subject to third-party updates."
  }
];

// Initial FoyedProperty Professional Network Directory
const INITIAL_PROFESSIONALS = [
  {
    id: "pro-1",
    name: "Adv. Jonathan Sterling",
    profession: "lawyer",
    professionLabel: "Real Estate Lawyer",
    firm: "Sterling & Vance International Legal LLP",
    title: "Senior Partner & Head of Conveyancing",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    location: "Dubai & New York",
    jurisdictions: ["Dubai / DIFC", "New York State Bar", "England & Wales"],
    experienceYears: 19,
    rating: 4.95,
    reviewCount: 48,
    isVerified: true,
    verificationBadge: "Verified Master Practitioner",
    licensing: {
      boardName: "New York State Bar & Dubai Legal Affairs Dept",
      licenseNumber: "BAR-NY-492019 / DLAD-ADV-88",
      yearAdmitted: 2007,
      status: "Active & Good Standing"
    },
    bio: "Adv. Jonathan Sterling is a preeminent cross-border real estate attorney with nearly two decades of conveyancing and title litigation experience. Having advised on over $1.8 billion in luxury acquisitions, he oversees escrow structuring, default remedies, and governmental due diligence across the United States, United Kingdom, and the Middle East.",
    specialties: [
      "Title Deed Verification",
      "Sale & Purchase Agreements (SPA)",
      "Cross-Border Escrow Structuring",
      "Property Dispute Litigation",
      "Commercial Lease Negotiation"
    ],
    notableProjects: [
      "Advised on $140M commercial acquisition of financial tower in Singapore",
      "Structured title transfer for $35M Palm Jumeirah private compound",
      "Represented institutional family office in $80M Manhattan multi-family portfolio"
    ],
    hourlyRate: "$650 / hr",
    phone: "+971 4 829 4100",
    email: "j.sterling@sterlingvance-law.com",
    website: "https://sterlingvance-law.com",
    address: "Level 28, Al Fattan Currency House, DIFC, Dubai"
  },
  {
    id: "pro-2",
    name: "Ar. Mateo Silva",
    profession: "architect",
    professionLabel: "Architect",
    firm: "Silva Modernist Atelier",
    title: "Principal Design Director & Founder",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    location: "Los Angeles & Dubai",
    jurisdictions: ["California (CAB)", "UAE Society of Engineers"],
    experienceYears: 16,
    rating: 4.92,
    reviewCount: 36,
    isVerified: true,
    verificationBadge: "AIA Fellow & Licensed Master Architect",
    licensing: {
      boardName: "California Architects Board (CAB) & AIA",
      licenseNumber: "CAB-LIC-38910 / AIA-FELLOW-992",
      yearAdmitted: 2010,
      status: "Active & Good Standing"
    },
    bio: "Architect Mateo Silva is renowned for iconic modern coastal mansions and private tropical estates. Integrating zero-carbon concrete, parametric glass overhangs, and seamless indoor-outdoor water features, his designs have been featured in Architectural Digest and Robb Report.",
    specialties: [
      "Luxury Villa Architecture",
      "Biophilic Coastal Design",
      "Master Site Planning",
      "Zero-Carbon Sustainable Homes",
      "Municipal Entitlements & Zoning"
    ],
    notableProjects: [
      "Designed the award-winning 'Bel-Air Stradella Pavilion' ($38M)",
      "Lead architect for 5 beachfront signature estates on Palm Jumeirah",
      "Bespoke hillside modern cantilever retreat in Scottsdale Silverleaf"
    ],
    hourlyRate: "$450 / hr",
    phone: "+1 (310) 555-0812",
    email: "mateo@silva-atelier.com",
    website: "https://silva-atelier.com",
    address: "9450 Wilshire Blvd, Suite 800, Beverly Hills, CA"
  },
  {
    id: "pro-3",
    name: "Eng. Soraya Al-Khatib",
    profession: "civil-engineer",
    professionLabel: "Civil Engineer & Surveyor",
    firm: "Khatib Structural & Diagnostic Surveyors",
    title: "Lead Chartered Structural Surveyor",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    location: "Dubai & London",
    jurisdictions: ["Institution of Civil Engineers (ICE)", "RICS Fellow"],
    experienceYears: 15,
    rating: 4.98,
    reviewCount: 54,
    isVerified: true,
    verificationBadge: "RICS Fellow & Chartered Engineer",
    licensing: {
      boardName: "UK Engineering Council & RICS",
      licenseNumber: "ICE-CE-60912 / RICS-FELLOW-810",
      yearAdmitted: 2011,
      status: "Active & Good Standing"
    },
    bio: "Eng. Soraya Al-Khatib specializes in comprehensive building diagnostics, foundation load capacity audits, and post-construction snagging inspections. Utilizing LiDAR scanning, ultrasound concrete testers, and thermographic moisture sensors, her firm identifies structural vulnerabilities before purchase closing.",
    specialties: [
      "50-Point Structural Diagnostics",
      "Building Defect & Snagging Audits",
      "MEP Infrastructure Assessment",
      "Topographical Boundary Surveys",
      "Seismic & Foundation Stability"
    ],
    notableProjects: [
      "Pre-acquisition structural survey of 42-story luxury high-rise in Dubai Marina",
      "Foundation load-bearing audit for Cap-Ferrat coastal cliffside estate",
      "Comprehensive MEP and acoustic audit for Mayfair historical conversion"
    ],
    hourlyRate: "$380 / hr",
    phone: "+971 4 829 4220",
    email: "soraya@khatib-surveyors.ae",
    website: "https://khatib-surveyors.ae",
    address: "Marina Plaza, Suite 1902, Dubai Marina, UAE"
  },
  {
    id: "pro-4",
    name: "David Thorne",
    profession: "consultant",
    professionLabel: "Real Estate Consultant",
    firm: "FoyedProperty Strategic Valuation & Advisory",
    title: "Director of Institutional Valuation",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    location: "London & New York",
    jurisdictions: ["Royal Institution of Chartered Surveyors", "IVSC Global"],
    experienceYears: 18,
    rating: 4.96,
    reviewCount: 42,
    isVerified: true,
    verificationBadge: "RICS Certified Senior Appraiser",
    licensing: {
      boardName: "RICS Valuation Board (Red Book Certified)",
      licenseNumber: "RICS-VAL-882194",
      yearAdmitted: 2008,
      status: "Active & Good Standing"
    },
    bio: "David Thorne delivers accredited institutional valuations for high-net-worth acquisitions, debt underwriting, estate taxation, and litigation. Former director at a tier-1 banking appraisal syndicate, he integrates discounted cash flow (DCF) models with real-time deed transaction data.",
    specialties: [
      "RICS Red Book Valuations",
      "Portfolio Yield Optimization",
      "Cap Rate Financial Modeling",
      "Highest and Best Use (HBU) Studies",
      "Lender Mortgage Underwriting"
    ],
    notableProjects: [
      "Portfolio valuation of 18 prime central London residences valued at £220M",
      "Appraisal lead on $95M Beverly Hills trophy estate for private banking syndication",
      "Independent DCF analysis for 12,000 sq ft Singapore commercial headquarters"
    ],
    hourlyRate: "$480 / hr",
    phone: "+44 20 7946 0991",
    email: "david.thorne@foyedproperty.com",
    website: "https://foyedproperty.com",
    address: "14 Berkeley Square, Mayfair, London, UK"
  },
  {
    id: "pro-5",
    name: "Alexander Vance",
    profession: "agent",
    professionLabel: "Real Estate Broker",
    firm: "FoyedProperty Private Client Office",
    title: "Senior Luxury Real Estate Partner",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    location: "Dubai",
    jurisdictions: ["Real Estate Regulatory Agency (RERA Dubai)"],
    experienceYears: 14,
    rating: 4.94,
    reviewCount: 65,
    isVerified: true,
    verificationBadge: "RERA Certified Master Broker",
    licensing: {
      boardName: "Dubai Land Department / RERA",
      licenseNumber: "RERA-BRN-38291 / DLD-CARD-88",
      yearAdmitted: 2012,
      status: "Active & Good Standing"
    },
    bio: "Alexander Vance represents international family offices, sovereign investors, and celebrities in off-market luxury acquisitions. Known for utmost discretion and market intelligence, he has negotiated over $650 million in landmark penthouses and private islands.",
    specialties: [
      "Off-Market Trophy Acquisitions",
      "Penthouse & Beachfront Sales",
      "HNW Relocation Concierge",
      "Private Island Mandates",
      "Confidential Advisory"
    ],
    notableProjects: [
      "Closed record sale of $38.5M Marina Heights Sky Penthouse",
      "Brokered direct acquisition of 2 beachfront Palm Jumeirah mansions",
      "Off-market representation for sovereign tech founder estate ($45M)"
    ],
    hourlyRate: "Commission / Retainer",
    phone: "+971 4 829 4000",
    email: "alexander.vance@foyedproperty.com",
    website: "https://foyedproperty.com",
    address: "Dubai Marina Promenade, Tower A Suite 52, Dubai"
  },
  {
    id: "pro-6",
    name: "Adv. Claire Dupont",
    profession: "lawyer",
    professionLabel: "Real Estate Lawyer",
    firm: "Dupont & Associes Avocats",
    title: "Managing Partner & International Notary Counsel",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80",
    location: "Paris & Nice (French Riviera)",
    jurisdictions: ["Barreau de Paris", "Cote d'Azur Bar"],
    experienceYears: 17,
    rating: 4.91,
    reviewCount: 31,
    isVerified: true,
    verificationBadge: "Barreau de Paris Certified Counsel",
    licensing: {
      boardName: "Ordre des Avocats de Paris",
      licenseNumber: "AVOCAT-PARIS-29182",
      yearAdmitted: 2009,
      status: "Active & Good Standing"
    },
    bio: "Adv. Claire Dupont counsels foreign buyers on French Riviera and Parisian real estate acquisitions. She is an expert in French SCI holding structures, wealth tax mitigation, coastal littoral setbacks, and heritage building compliance.",
    specialties: [
      "French Real Estate Law (SCI)",
      "French Riviera Coastal Conveyancing",
      "Cross-Border Inheritance & Wealth Tax",
      "Historical Monument Protections"
    ],
    notableProjects: [
      "Conveyancing counsel for €28M Saint-Jean-Cap-Ferrat waterfront estate",
      "Tax restructuring of €45M Parisian Haussmann residential building",
      "Due diligence lead for Provence vineyard and chateau acquisition"
    ],
    hourlyRate: "€550 / hr",
    phone: "+33 1 42 68 55 00",
    email: "c.dupont@dupont-avocats.fr",
    website: "https://dupont-avocats.fr",
    address: "48 Avenue Montaigne, 75008 Paris, France"
  },
  {
    id: "pro-7",
    name: "Amara Vance",
    profession: "consultant",
    professionLabel: "Urban Land Planner & Consultant",
    firm: "Vance Urban Strategic Planning",
    title: "Principal Urban Planner & Municipal Consultant",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    location: "Dubai & Singapore",
    jurisdictions: ["Urban Land Institute (ULI)", "American Planning Association"],
    experienceYears: 13,
    rating: 4.89,
    reviewCount: 28,
    isVerified: true,
    verificationBadge: "ULI Certified Urban Planner",
    licensing: {
      boardName: "American Institute of Certified Planners (AICP)",
      licenseNumber: "AICP-PLAN-99201",
      yearAdmitted: 2013,
      status: "Active & Good Standing"
    },
    bio: "Amara Vance advises property developers and sovereign wealth funds on large-scale master planned developments, municipal zoning changes, subdivision approvals, and infrastructure carrying capacities.",
    specialties: [
      "Master-Planned Communities",
      "Zoning & Entitlement Strategy",
      "Transit-Oriented Development (TOD)",
      "Environmental Impact Clearance"
    ],
    notableProjects: [
      "Land-use master plan for 450-acre coastal mixed-use sanctuary",
      "Subdivision entitlement lead for 120-villa gated community in Dubai",
      "Urban density impact study for Singapore riverfront commercial hub"
    ],
    hourlyRate: "$420 / hr",
    phone: "+65 6789 0450",
    email: "amara@vanceplanning.com",
    website: "https://vanceplanning.com",
    address: "Marina Bay Financial Centre Tower 1, Singapore"
  },
  {
    id: "pro-8",
    name: "Eng. Marcus Thorne",
    profession: "civil-engineer",
    professionLabel: "Geotechnical & Civil Engineer",
    firm: "Thorne Geotechnical Foundations Inc.",
    title: "Chief Geotechnical Engineer & Soil Analyst",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    location: "Sydney & Los Angeles",
    jurisdictions: ["Engineers Australia (CPEng)", "California Board for Professional Engineers"],
    experienceYears: 17,
    rating: 4.93,
    reviewCount: 39,
    isVerified: true,
    verificationBadge: "Chartered Professional Engineer (CPEng)",
    licensing: {
      boardName: "Engineers Australia & California PE Board",
      licenseNumber: "CPENG-AUS-84920 / PE-CIVIL-CA-771",
      yearAdmitted: 2009,
      status: "Active & Good Standing"
    },
    bio: "Eng. Marcus Thorne specializes in complex hillside foundations, coastal seawall integrity, geotechnical bore-hole core soil testing, and seismic retrofits for ultra-luxury residential properties built on steep topography.",
    specialties: [
      "Geotechnical Core Boring & Soil Analysis",
      "Hillside Retaining Walls & Caisson Piling",
      "Seismic Retrofit Engineering",
      "Coastal Seawall & Water Table Diagnostics"
    ],
    notableProjects: [
      "Geotechnical deep caisson foundation for Point Piper clifftop estate",
      "Hillside landslide remediation and retaining wall design in Hollywood Hills",
      "Soil bearing capacity certification for 8-story waterfront commercial campus"
    ],
    hourlyRate: "$390 / hr",
    phone: "+61 2 9234 5900",
    email: "marcus@thorne-geotech.com.au",
    website: "https://thorne-geotech.com.au",
    address: "Level 34, 100 Barangaroo Avenue, Sydney, Australia"
  }
];

// Sample Pending Professional Registration Applications (Verification Queue)
const INITIAL_PROFESSIONAL_APPLICATIONS = [
  {
    id: "app-pro-301",
    submittedAt: "2026-11-12T16:20:00Z",
    fullName: "Ar. Julian Montgomery",
    profession: "architect",
    professionLabel: "Architect",
    firm: "Montgomery & Croft Architects",
    title: "Principal Partner",
    email: "julian@montgomerycroft.co.uk",
    phone: "+44 20 7946 0771",
    location: "London, UK",
    licensingBoard: "Architects Registration Board (ARB) & RIBA",
    licenseNumber: "ARB-UK-084921 / RIBA-CHARTERED-772",
    yearAdmitted: 2014,
    status: "pending_verification", // 'pending_verification' | 'verified' | 'revision_requested' | 'rejected'
    experienceYears: 12,
    documentAttachments: ["ARB_Practicing_Certificate_2026.pdf", "Professional_Indemnity_Insurance.pdf"],
    bio: "Specializing in high-end heritage renovations and modern basement excavations across Kensington, Chelsea, and Mayfair.",
    specialties: ["Historical Renovations", "Basement Excavation", "Prime London Mansions"],
    verificationNotes: ""
  },
  {
    id: "app-pro-302",
    submittedAt: "2026-11-13T10:05:00Z",
    fullName: "Adv. Tariq Al-Nuaimi",
    profession: "lawyer",
    professionLabel: "Real Estate Lawyer",
    firm: "Al-Nuaimi Legal Advisors",
    title: "Senior Conveyancing Counsel",
    email: "tariq@nuaimi-legal.ae",
    phone: "+971 4 829 4910",
    location: "Dubai, UAE",
    licensingBoard: "Dubai Legal Affairs Department (DLAD)",
    licenseNumber: "DLAD-ADV-2018-9921",
    yearAdmitted: 2018,
    status: "pending_verification",
    experienceYears: 8,
    documentAttachments: ["DLAD_Practicing_License.pdf", "Degree_LLM_Commercial_Law.pdf"],
    bio: "Advising residential and commercial investors on off-plan contract dispute resolutions and landlord-tenant tribunal claims.",
    specialties: ["Off-Plan Disputes", "RERA Legal Compliance", "Tribunal Litigation"],
    verificationNotes: ""
  }
];

// Attach to window, globalThis, and CommonJS module for universal scope access
(function() {
  const root = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : global);
  root.INITIAL_PROPERTIES = INITIAL_PROPERTIES;
  root.INITIAL_SAVED_SEARCHES = INITIAL_SAVED_SEARCHES;
  root.INITIAL_MODERATION_QUEUE = INITIAL_MODERATION_QUEUE;
  root.INITIAL_CONSULTANCY_SERVICES = INITIAL_CONSULTANCY_SERVICES;
  root.INITIAL_CONSULTANTS = INITIAL_CONSULTANTS;
  root.INITIAL_CONSULTATION_REQUESTS = INITIAL_CONSULTATION_REQUESTS;
  root.INITIAL_ARTICLES = INITIAL_ARTICLES;
  root.INITIAL_PROFESSIONALS = INITIAL_PROFESSIONALS;
  root.INITIAL_PROFESSIONAL_APPLICATIONS = INITIAL_PROFESSIONAL_APPLICATIONS;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      INITIAL_PROPERTIES,
      INITIAL_SAVED_SEARCHES,
      INITIAL_MODERATION_QUEUE,
      INITIAL_CONSULTANCY_SERVICES,
      INITIAL_CONSULTANTS,
      INITIAL_CONSULTATION_REQUESTS,
      INITIAL_ARTICLES,
      INITIAL_PROFESSIONALS,
      INITIAL_PROFESSIONAL_APPLICATIONS
    };
  }
})();

