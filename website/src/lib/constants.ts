export const SITE_CONFIG = {
  name: "PrintDispatch Philippines",
  tagline: "Your Part. Printed Today.",
  description:
    "The Philippines' first automated precision 3D print farm — Maritime, Industrial, Auto",
  url: "https://printdispatch.ph",
  whatsapp: "https://wa.me/639XXXXXXXXX",
  email: "hello@printdispatch.ph",
  phone: "+63 9XX XXX XXXX",
  address: "Mandaue City, Cebu, Philippines",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125584.63839872382!2d123.8!3d10.33!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33a999476ab59e23%3A0x4caa1d19d4a4c95a!2sCebu%20City%2C%20Cebu!5e0!3m2!1sen!2sph!4v1",
  hours: "Mon-Sat 8:00 AM - 6:00 PM PHT",
  languages: ["English", "French", "Tagalog (basic)"],
} as const;

export const COLORS = {
  navy: "#0A1628",
  amber: "#F59E0B",
  teal: "#0DCAF0",
  steel: "#374151",
  ghost: "#F8FAFF",
  coral: "#FF6B6B",
} as const;

export interface ServiceTier {
  tier: number;
  name: string;
  delay: string;
  priceRange: string;
  segment: string;
  margin: string;
  description: string;
  features: string[];
  popular?: boolean;
}

export const SERVICES: ServiceTier[] = [
  {
    tier: 0,
    name: "Digital Files Only",
    delay: "Instant",
    priceRange: "\u20AC5-20",
    segment: "Makers & DIY",
    margin: "95%",
    description:
      "Ready-to-print STL files from our proprietary library of maritime, auto, and industrial parts.",
    features: [
      "Instant download",
      "Pre-validated designs",
      "Print settings included",
      "Commercial license",
    ],
  },
  {
    tier: 1,
    name: "Standard Parts",
    delay: "24h",
    priceRange: "\u20AC8-25",
    segment: "Expats & Hobby",
    margin: "70%",
    description:
      "Quick-turn prints in PLA+ and PETG for everyday replacement parts and prototypes.",
    features: [
      "24-hour turnaround",
      "PLA+ / PETG materials",
      "Basic QC check",
      "Local delivery",
    ],
  },
  {
    tier: 2,
    name: "Validated Mechanical",
    delay: "72h",
    priceRange: "\u20AC20-120",
    segment: "Marine & Auto",
    margin: "60%",
    description:
      "Engineering-grade parts in ASA, Nylon, or PETG-CF with validated mechanical properties for demanding environments.",
    features: [
      "Engineering materials",
      "Mechanical validation",
      "UV/salt resistance (ASA)",
      "Detailed QC report",
    ],
    popular: true,
  },
  {
    tier: 3,
    name: "Reverse Engineering",
    delay: "5-10 days",
    priceRange: "\u20AC50-400",
    segment: "Industries",
    margin: "65%",
    description:
      "3D scanning, CAD reconstruction, and precision reproduction of legacy or obsolete parts.",
    features: [
      "3D scanning (Revopoint)",
      "CAD reconstruction",
      "Material matching",
      "Fit guarantee",
    ],
  },
  {
    tier: 4,
    name: "B2B SLA Contract",
    delay: "Recurring",
    priceRange: "\u20AC300-3,000/mo",
    segment: "Enterprises",
    margin: "55%",
    description:
      "Dedicated capacity with guaranteed SLA, priority queue, and monthly reporting for shipyards, garages, and factories.",
    features: [
      "Priority queue",
      "Dedicated capacity",
      "Monthly reporting",
      "Volume discounts",
    ],
  },
  {
    tier: 5,
    name: "Training & Certification",
    delay: "Event",
    priceRange: "\u20AC150-500/person",
    segment: "Technicians",
    margin: "85%",
    description:
      "Hands-on workshops for technicians, garages, and schools on 3D printing for industrial applications.",
    features: [
      "Hands-on workshop",
      "TESDA-aligned curriculum",
      "Certificate of completion",
      "Post-training support",
    ],
  },
  {
    tier: 6,
    name: "White-Label Dispatch",
    delay: "License",
    priceRange: "\u20AC500-2,000/mo",
    segment: "Print Farms",
    margin: "90%",
    description:
      "License our automated dispatch system: order intake, machine assignment, QC, and delivery — turnkey for your print farm.",
    features: [
      "Full automation stack",
      "Custom branding",
      "API access",
      "Onboarding support",
    ],
  },
];

export interface Material {
  name: string;
  code: string;
  temperature: string;
  strength: string;
  applications: string[];
  color: string;
  uvResistant: boolean;
  waterResistant: boolean;
}

export const MATERIALS: Material[] = [
  {
    name: "PLA+",
    code: "PLA+",
    temperature: "Up to 60\u00B0C",
    strength: "Medium",
    applications: ["Prototypes", "Display models", "Indoor parts"],
    color: "#4ADE80",
    uvResistant: false,
    waterResistant: false,
  },
  {
    name: "PETG",
    code: "PETG",
    temperature: "Up to 80\u00B0C",
    strength: "High",
    applications: ["Mechanical parts", "Enclosures", "Outdoor fixtures"],
    color: "#60A5FA",
    uvResistant: true,
    waterResistant: true,
  },
  {
    name: "ASA",
    code: "ASA",
    temperature: "Up to 95\u00B0C",
    strength: "High",
    applications: ["Marine parts", "Automotive", "UV-exposed components"],
    color: "#FBBF24",
    uvResistant: true,
    waterResistant: true,
  },
  {
    name: "Nylon PA12",
    code: "PA12",
    temperature: "Up to 110\u00B0C",
    strength: "Very High",
    applications: [
      "Gears",
      "Bearings",
      "High-stress mechanical parts",
    ],
    color: "#E5E7EB",
    uvResistant: false,
    waterResistant: true,
  },
  {
    name: "TPU 95A",
    code: "TPU",
    temperature: "Up to 80\u00B0C",
    strength: "Flexible",
    applications: ["Gaskets", "Seals", "Vibration dampeners", "Grips"],
    color: "#F87171",
    uvResistant: false,
    waterResistant: true,
  },
  {
    name: "PETG-CF",
    code: "PETG-CF",
    temperature: "Up to 90\u00B0C",
    strength: "Very High",
    applications: [
      "Structural parts",
      "Lightweight brackets",
      "Tool jigs",
    ],
    color: "#1F2937",
    uvResistant: true,
    waterResistant: true,
  },
];

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  sector: "maritime" | "auto" | "industrial" | "expat" | "maker";
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Captain Jose Reyes",
    role: "Fleet Operations Manager",
    company: "Visayas Ferry Lines",
    quote:
      "We used to wait 6 weeks for pump housing replacements from Japan. PrintDispatch delivered validated ASA parts in 48 hours. Our fleet downtime dropped by 40%.",
    rating: 5,
    sector: "maritime",
  },
  {
    name: "Mark de Vries",
    role: "Workshop Owner",
    company: "AutoFix Cebu",
    quote:
      "Finding jeepney parts was a nightmare. Now I send a photo on WhatsApp and get the printed part next day. My customers love the speed.",
    rating: 5,
    sector: "auto",
  },
  {
    name: "Engr. Maria Santos",
    role: "Maintenance Supervisor",
    company: "Pacific Shipyard Corp.",
    quote:
      "The reverse engineering service saved us \u20AC15,000 on a single obsolete valve bracket. The Nylon PA12 part has been running for 8 months with zero issues.",
    rating: 5,
    sector: "maritime",
  },
  {
    name: "Thomas Dubois",
    role: "Expat Maker",
    company: "Independent",
    quote:
      "Finally a reliable print service in the Philippines. The quality rivals anything I got in Europe, at a fraction of the cost. The automated system is brilliant.",
    rating: 4,
    sector: "expat",
  },
  {
    name: "Engr. Rafael Tan",
    role: "Plant Manager",
    company: "Cebu Industrial Manufacturing",
    quote:
      "The B2B contract gives us predictable costs and priority turnaround. The monthly reports help us track exactly how much we save versus importing spare parts.",
    rating: 5,
    sector: "industrial",
  },
];

export interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What materials can you print with?",
    answer:
      "We offer PLA+, PETG, ASA (UV-resistant), Nylon PA12 (high strength), TPU (flexible), and PETG-CF (carbon fiber reinforced). Each material is selected for specific applications — ASA for marine, Nylon for high-stress mechanical, TPU for seals and gaskets.",
  },
  {
    question: "How fast is delivery?",
    answer:
      "Standard parts (Tier 1) are delivered within 24 hours. Validated mechanical parts (Tier 2) within 72 hours. Reverse engineering projects take 5-10 days. B2B contract clients get priority queue access.",
  },
  {
    question: "Do you deliver outside Cebu?",
    answer:
      "Yes. We deliver across Metro Cebu via Lalamove same-day. For inter-island delivery, we ship via LBC or J&T Express with 2-5 day delivery to major Philippine cities including Manila, Davao, and Iloilo.",
  },
  {
    question: "How do I get a quote?",
    answer:
      "Send us a photo or STL file via WhatsApp, email, or our online quote form. For standard parts, you get an instant estimate. For complex parts, we respond within 2 hours during business hours.",
  },
  {
    question: "Are your parts strong enough for marine use?",
    answer:
      "Absolutely. We use ASA (UV and saltwater resistant) and Nylon PA12 (high mechanical strength) specifically validated for marine environments. Parts are tested for layer adhesion, dimensional accuracy, and material properties.",
  },
  {
    question: "Can you reproduce a broken part from a photo?",
    answer:
      "Yes — that's our Tier 3 Reverse Engineering service. We can work from photos, broken samples, or technical drawings. We use a Revopoint 3D scanner for precision capture and Fusion 360 for CAD reconstruction.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "GCash, Maya, bank transfer (BDO/BPI), PayPal, and cash on delivery for Metro Cebu. B2B clients can arrange NET30 payment terms.",
  },
  {
    question: "Do you offer volume discounts?",
    answer:
      "Yes. Orders above 20 units get 10% off, above 50 units get 15% off, and above 100 units get 20% off. B2B SLA contracts include built-in volume pricing.",
  },
  {
    question: "Is 3D printing environmentally friendly?",
    answer:
      "Local 3D printing produces 2-8x less CO\u2082 than air-importing parts. We use recyclable materials, solar-powered operations, and run a filament recycling program. Every order includes a carbon footprint certificate.",
  },
  {
    question: "Can you design a custom part for me?",
    answer:
      "Yes. Our design service covers everything from simple modifications to ground-up CAD design. Send us a sketch, photo, or description and we will provide a design quote within 24 hours.",
  },
  {
    question: "What quality control do you perform?",
    answer:
      "Every print is monitored in real-time by AI-powered cameras (Obico). Finished parts undergo dimensional checks, visual inspection, and for Tier 2+ orders, mechanical validation. You receive a QC report with each delivery.",
  },
  {
    question: "How does the automated dispatch system work?",
    answer:
      "Our proprietary system automatically assigns your order to the optimal printer based on material, size, and priority. AI monitors the print in real-time and reroutes to another machine if any issue is detected, ensuring on-time delivery.",
  },
];

export const WORKFLOW_STEPS = [
  {
    step: 1,
    title: "Send Your Request",
    description: "WhatsApp, email, or online form with photo/STL file",
    icon: "MessageSquare",
  },
  {
    step: 2,
    title: "AI Quote",
    description: "Instant pricing and material recommendation",
    icon: "Cpu",
  },
  {
    step: 3,
    title: "Confirm & Pay",
    description: "GCash, Maya, bank transfer, or PayPal",
    icon: "CreditCard",
  },
  {
    step: 4,
    title: "Auto-Dispatch",
    description: "AI assigns optimal printer automatically",
    icon: "Workflow",
  },
  {
    step: 5,
    title: "Print",
    description: "24/7 monitored production with fail detection",
    icon: "Printer",
  },
  {
    step: 6,
    title: "AI Quality Check",
    description: "Computer vision inspection of every part",
    icon: "ScanLine",
  },
  {
    step: 7,
    title: "Package",
    description: "Eco-friendly packaging with QC report",
    icon: "Package",
  },
  {
    step: 8,
    title: "Deliver",
    description: "Same-day Metro Cebu via Lalamove",
    icon: "Truck",
  },
  {
    step: 9,
    title: "Follow Up",
    description: "Satisfaction check and feedback collection",
    icon: "ThumbsUp",
  },
] as const;

export const STATS = [
  { value: 247, suffix: "+", label: "Parts Printed This Week" },
  { value: 98.3, suffix: "%", label: "Print Success Rate" },
  { value: 48, suffix: "h", label: "Average Delivery Time" },
  { value: 6, suffix: "", label: "Engineering Materials" },
] as const;

export const SECTORS = ["All", "Maritime", "Auto", "Industrial", "Expat"] as const;
export type Sector = (typeof SECTORS)[number];
