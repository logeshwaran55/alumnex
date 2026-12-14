import { AlumniProfile, StaffTributePost, FooterData, FooterLinkItem, HeroData, HeroImageSlide, HeroMetricCard, HeroCtaButton, InstitutionCategory, FeaturedAlumniHero, FacultySpotlightCard, FacultySpotlightSectionData, ArticlesHeroData } from "@/types/alumnex";
import defaultArticlesHeroData from "@/data/articles-hero.json";
import defaultFacultySpotlightData from "@/data/faculty-spotlight.json";
import { STAFF_TRIBUTES, INSTITUTIONS_LIST, InstitutionItem } from "@/data/mockData";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import {
  getCustomAlumni,
  deleteCustomAlumni,
  updateCustomAlumni,
  updateAlumniApprovalStatus,
} from "./alumniStorage";

export const DEFAULT_PPGIT_FOOTER: FooterData = {
  id: "default",
  heritageNote: "Dedicated exclusively to PPG Institute of Technology (PPGIT)'s legacy of engineering innovation, AI, robotics, and research excellence in Saravanampatti, Coimbatore.",
  verificationBadge: "Verified PPG Academic Network",
  corridorNote: "Saravanampatti IT Corridor",
  brandTitle: "Alumnex — PPG Edition",
  brandDescription: "Alumnex — PPG Edition bridges generations of graduates from PPG Institute of Technology, PPG College of Arts & Science, and Allied Institutions. Built to foster mentorship, honor beloved faculty, and empower global alumni fellowship.",
  logoText: "PPGIT ALUMNEX",
  logoSubtext: "Decennial Heritage • Est. 2008",
  logoImageUrl: "",
  campusAddress: "Campus: NH-209, Sathy Road, Saravanampatti, Coimbatore 641035",
  email: "alumni@ppg.edu.in",
  phone: "+91 422 236 9900",
  departments: [
    { id: "dept-1", label: "Computer Science & Engineering (CSE)", href: "#showcase" },
    { id: "dept-2", label: "Artificial Intelligence & Data Science (AI&DS)", href: "#showcase" },
    { id: "dept-3", label: "Electronics & Communication (ECE)", href: "#showcase" },
    { id: "dept-4", label: "Mechanical & Mechatronics Engineering", href: "#showcase" },
    { id: "dept-5", label: "Biomedical Engineering (BME)", href: "#showcase" },
    { id: "dept-6", label: "Information Technology (IT)", href: "#showcase" },
  ],
  chapters: [
    { id: "chap-1", label: "PPG Saravanampatti Campus", href: "#city-chapters", badge: "HQ" },
    { id: "chap-2", label: "Chennai & OMR Chapter", href: "#city-chapters" },
    { id: "chap-3", label: "Bengaluru Tech Circle", href: "#city-chapters" },
    { id: "chap-4", label: "Singapore & ASEAN Circle", href: "#city-chapters" },
    { id: "chap-5", label: "San Jose & Bay Area, CA", href: "#city-chapters" },
    { id: "chap-6", label: "London & Europe Network", href: "#city-chapters" },
  ],
  initiatives: [
    { id: "init-1", label: "Staff Tributes Blog", href: "#tributes", iconName: "Heart" },
    { id: "init-2", label: "Top Ranked PPG Alumni", href: "#showcase", iconName: "Award" },
    { id: "init-3", label: "PPG Referral Board", href: "#careers", iconName: "Building2" },
    { id: "init-4", label: "PPG Annual Homecoming", href: "#events", iconName: "Calendar" },
    { id: "init-5", label: "Alumni Privacy Protection", href: "#privacy", iconName: "ShieldCheck" },
  ],
  legalLinks: [
    { id: "leg-3", label: "Terms of Service", href: "#terms" },
    { id: "leg-1", label: "Privacy Charter", href: "#privacy" },
  ],
  copyrightText: "© {year} Alumnex — PPG Institute of Technology (PPGIT). All rights reserved.",
};

export const DEFAULT_FEATURED_ALUMNI_HERO: FeaturedAlumniHero = {
  isVisible: true,
  featuredAlumniIds: [],
  badgeText: "PPG INSTITUTE OF TECHNOLOGY",
  badgeHighlight: "INSTITUTE",
  headlinePrefix: "Get ready for",
  headlineHighlight: "next Stage",
  alumniName: "Jegankumar Perumal",
  alumniRole: "founder",
  alumniCompany: "Tech Key Monk",
  alumniBatch: "2023",
  description: "Jegankumar Perumal graduated from PPGIT (Engineering) in 2023 and currently works as owner at Tech Key Monk. Open to alumni networking and student mentorship.",
  degree: "B.E. Computer Science & Engineering",
  location: "Coimbatore, Tamil Nadu",
  rating: "7.0/10.0 Rating",
  profileImage: "https://fqgfc6snwj4fe1fw.public.blob.vercel-storage.com/avatars/custom-alumni-1789730253356-ik2fb-1792759738876.jpeg",
  verificationTitle: "100% VERIFIED",
  verificationSubtitle: "PPG Alumni Directorate",
  primaryCtaLabel: "Explore Profile",
  primaryCtaHref: "/directory",
  secondaryCtaLabel: "Add Your Profile",
  secondaryCtaHref: "/directory/create",
};

export const DEFAULT_HERO_DATA: HeroData = {
  id: "default",
  topBadgeText: "Executive Collegiate Alumni Ledger • 256-Bit Authenticated",
  topBadgeIcon: "ShieldCheck",
  headingLine1: "Where Campus Legacy",
  headingLine2: "Sparks Lifelong",
  headingHighlight: "Institutional Networks",
  description: "Bridge the gap between worldwide graduates and current students. Request 1-on-1 mentorship, explore senior research papers, verify employment referrals, and celebrate 10-star reunions.",
  primaryCta: {
    label: "Explore 6x4 Alumni Directory",
    href: "#showcase",
    icon: "Compass",
  },
  secondaryCta: {
    label: "Top Rated Mentors",
    href: "/directory",
    icon: "Zap",
  },
  tertiaryCta: {
    label: "Rate Events (10.0 ★) →",
    href: "#events",
    icon: "Star",
  },
  slides: [
    {
      id: "hero-campus-1",
      url: "/images/hero-bg/campus-1.png",
      title: "PPG Institute of Technology",
      subtitle: "PPG Group of Institutions, Coimbatore",
      collegeTag: "PPGIT",
      accentBadge: "PPGIT Verified",
      alt: "PPG Institute of Technology campus hall and quad",
    },
    {
      id: "hero-campus-4",
      url: "/images/hero-bg/campus-4.png",
      title: "PPG Campus, Coimbatore",
      subtitle: "PPG Group of Institutions, Coimbatore",
      collegeTag: "Campus",
      accentBadge: "PPG Campus",
      alt: "PPG Campus Saravanampatti Coimbatore",
    },
    {
      id: "hero-campus-2",
      url: "/images/hero-bg/campus-2.png",
      title: "PPG Institute of Technology",
      subtitle: "PPG Group of Institutions, Coimbatore",
      collegeTag: "PPGIT",
      accentBadge: "PPGIT Verified",
      alt: "PPG Institute of Technology engineering campus",
    },
  ],
  metricCards: [
    {
      id: "metric-1",
      icon: "Users",
      badge: "Live",
      badgeColor: "emerald",
      value: "12,501+",
      label: "Verified PPG Alumni",
      supportingText: "Top 5",
      supportingIcon: "TrendingUp",
      showAvatars: true,
    },
    {
      id: "metric-2",
      icon: "Building2",
      badge: "Anna Univ.",
      badgeColor: "amber",
      value: "8 Departments",
      label: "PPG Institute of Technology (PPGIT)",
      supportingText: "CSE • AI&DS • ECE • Mech • BME • IT",
      supportingIcon: "Building2",
      showAvatars: false,
    },
    {
      id: "metric-3",
      icon: "Briefcase",
      badge: "Verified",
      badgeColor: "emerald",
      value: "4+",
      label: "PPG Referrals Generated",
      supportingText: "NVIDIA • Google • Siemens",
      supportingIcon: "Briefcase",
      showAvatars: false,
    },
    {
      id: "metric-4",
      icon: "Sparkles",
      badge: "Endowed",
      badgeColor: "amber",
      value: "₹85 Lakh+",
      label: "Student Grants & Mentorship",
      supportingText: "PPG Innovation Fund",
      supportingIcon: "Award",
      showAvatars: false,
    },
  ],
  leadershipTitle: "Verified PPG Alumni Leadership",
  leadershipSubtitle: "Click any avatar to inspect verified credentials, institutional scorecards & research grants",
  leadershipCtaText: "Explore All PPG Alumni",
  institutionName: "PPG Institute of Technology (PPGIT)",
  institutionBadge: "Official Alumni Portal",
  institutionSubtext: "Approved by AICTE New Delhi • Affiliated to Anna University, Chennai • Saravanampatti, Coimbatore",
  institutionTag1: "12,500+ Verified Engineers",
  institutionTag2: "Est. 2008",
  timeline: [
    { id: "tl-1", year: "2008", title: "PPGIT Founded", description: "PPG Institute of Technology opens its doors in Coimbatore." },
    { id: "tl-2", year: "2012", title: "First Graduating Batch", description: "The first cohort of engineers joins industry and research." },
    { id: "tl-3", year: "2018", title: "Alumni Mentorship Begins", description: "Graduates start mentoring students and referring talent." },
    { id: "tl-4", year: "2026", title: "Alumnex Launches", description: "One verified home for alumni networking, careers and events." },
  ],
  featuredAlumniHero: DEFAULT_FEATURED_ALUMNI_HERO,
};


export interface EventItem {
  id: string;
  title: string;
  type: "Reunion" | "Tech Talk / Webinar" | "City Meet";
  date: string;
  time: string;
  location: string;
  organizer: string;
  attendeesCount: number;
  featuredGuest: string;
  description: string;

  imageUrl?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: "Placement" | "Endowment" | "Accreditation" | "Innovation" | "Campus Life" | (string & {});
  date: string;
  summary: string;
  imageUrl: string;
  featured?: boolean;
  author?: string;
  readTime?: string;
  viewsCount?: number;
  content?: string;
  /** "draft" hides the story from the public site; default "published". */
  status?: "published" | "draft";
  /** Where the story is pinned: "auto" = automatic, "none" = only on the full news list. */
  placement?: "auto" | "main" | "editor" | "trending" | "none";
  /** Display order (lowest first) set from the Admin Portal. */
  sortOrder?: number;
  /** Show in the Top Stories ticker (default true) and optional custom ticker text. */
  showInTicker?: boolean;
  tickerText?: string;
}

export interface AlumniArticle {
  id: string;
  title: string;
  abstract: string;
  content?: string;
  authorName: string;
  authorRole: string;
  authorBatch: string;
  authorAvatar: string;
  domain: string;
  publishedDate: string;
  readTime: string;
  downloadsCount: number;
  tags: string[];
  approvalStatus?: "approved" | "pending" | "rejected";
  submittedAt?: string;
  isFeaturedMonograph?: boolean;
  carouselOrder?: number;
}

// Default Seed Data for PPGIT
export const DEFAULT_PPGIT_EVENTS: EventItem[] = [
  {
    id: "evt-1",
    title: "PPG Institute of Technology Annual Alumni Grand Homecoming",
    type: "Reunion",
    date: "October 24, 2026",
    time: "5:30 PM IST",
    location: "PPGIT Main Auditorium, NH-209 Sathy Road, Saravanampatti",
    organizer: "PPG Alumni Association Council",
    attendeesCount: 580,
    featuredGuest: "Dr. K. Anandakrishnan (VP NVIDIA) & Dr. V. Bindhu (Principal)",
    description: "Annual grand homecoming bringing together alumni batches for campus retrospectives, laboratory showcases, and AI Innovation Center inaugurations.",
    imageUrl: "/images/ppg-tech-entrance.jpg"
  },
  {
    id: "evt-2",
    title: "Silicon to SaaS: Building Global Tech Giants from PPGIT",
    type: "Tech Talk / Webinar",
    date: "November 12, 2026",
    time: "7:00 PM IST (Virtual)",
    location: "Alumnex Live Broadcast Studio",
    organizer: "PPGIT Technology & Innovation Circles",
    attendeesCount: 1120,
    featuredGuest: "Vignesh Velmurugan (DeskStream CPO) & Sowmya Soundararajan (CTO FinScale)",
    description: "Keynote fireside chat examining how PPGIT engineering culture produces world-class software founders and tech leaders.",
    imageUrl: "/images/ppg-tech-campus.jpg"
  },
  {
    id: "evt-3",
    title: "PPGIT Bay Area & Silicon Valley Chapter Dinner",
    type: "City Meet",
    date: "December 5, 2026",
    time: "6:00 PM PST",
    location: "San Jose Marriott, California",
    organizer: "PPGIT North America Alumni Circle",
    attendeesCount: 145,
    featuredGuest: "Bay Area Senior Engineering Leaders & Venture Founders",
    description: "Annual executive diaspora gathering connecting PPGIT engineers stationed across Apple, Google, NVIDIA, Tesla, and Meta in Silicon Valley.",
    imageUrl: "/images/hero-grad-hall.jpg"
  }
];

export const DEFAULT_PPGIT_NEWS: NewsItem[] = [
  {
    id: "news-1",
    title: "PPG Alumni Council Endows ₹85 Lakh for Next-Gen Autonomous Systems & AI Hub",
    category: "Endowment",
    date: "March 5, 2026",
    summary: "Led by alumni leaders from NVIDIA and Google, the corpus will sponsor state-of-the-art GPU clusters, edge-compute testbeds, and direct stipends for final-year engineering scholars at PPGIT.",
  
  imageUrl: "/images/ppg-tech-entrance.jpg",
    featured: true,
  },
  {
    id: "news-2",
    title: "PPG Institute of Technology Records 100% Placement Milestone in Tier-1 Tech",
    category: "Placement",
    date: "February 28, 2026",
    summary: "Over 480 offers were accepted across leading multinational corporations including NVIDIA, Zoho, Cognizant, and Bosch with highest CTC touching 28 LPA.",
  
  imageUrl: "/images/ppg-tech-campus.jpg",
    featured: false,
  },
  {
    id: "news-3",
    title: "Annual Grand Alumni Conclave 2026 Announced: Expecting 1,200+ Returning Graduates",
    category: "Campus Life",
    date: "February 20, 2026",
    summary: "Scheduled at the Saravanampatti Main Auditorium, the event will feature nostalgic campus walks, departmental reunions, and industry mentorship booths.",
  
  imageUrl: "/images/hero-grad-sunset.jpg",
    featured: false,
  },
  {
    id: "news-4",
    title: "PPGIT Inaugurates Advanced Robotics, IoT & Autonomous Vehicle Laboratory",
    category: "Innovation",
    date: "January 18, 2026",
    summary: "Equipped with advanced industrial robotic arms and autonomous sensor testbenches to train students in smart manufacturing and embedded robotics.",
    imageUrl: "/images/ppg-arts-group.jpg",
    featured: false,
    author: "Dr. K. Saravanan",
    readTime: "4 min read",
    viewsCount: 1650,
  },
  {
    id: "news-5",
    title: "PPGIT Secures Autonomous AI & Robotics Research Grant from National Tech Consortium",
    category: "Accreditation",
    date: "January 10, 2026",
    summary: "The faculty and research fellows of the AI&DS department have been awarded an apex development mandate for edge-AI agricultural robotics.",
    imageUrl: "/images/ppg-tech-entrance.jpg",
    featured: false,
    author: "PPG Press Office",
    readTime: "3 min read",
    viewsCount: 1420,
  },
  {
    id: "news-6",
    title: "Saravanampatti Tech Corridor Conclave: PPGIT Graduates Spearhead Global SaaS Startups",
    category: "Innovation",
    date: "January 04, 2026",
    summary: "Over 45 venture founders graduated from PPGIT convene to share playbooks on scaling enterprise software from Coimbatore to North America.",
    imageUrl: "/images/ppg-tech-campus.jpg",
    featured: false,
    author: "Alumni Relations Bureau",
    readTime: "5 min read",
    viewsCount: 2310,
  }
];

export const DEFAULT_PPGIT_ARTICLES: AlumniArticle[] = [
  {
    id: "art-1",
    title: "Real-Time Neural Acceleration on Edge Architectures: From PPGIT Labs to Production",
    abstract: "A comprehensive investigation into reducing quantization latency in edge transformer models without degrading float-precision inference. Insights derived from research conducted in Saravanampatti and scaled at NVIDIA.",
    content: `### Executive Summary & Motivation
Modern generative AI and vision transformer architectures demand massive tensor compute throughput that has historically confined deployments to centralized hyperscale cloud datacenters. However, mission-critical edge applications—such as robotics control loops, autonomous spatial vision, and high-frequency tactile telemetry—require deterministic sub-10ms response latencies and zero reliance on high-jitter network backhauls.

This paper outlines an end-to-end hardware-software co-design paradigm initiated during foundational research at the PPGIT Embedded Intelligence Laboratories and later hardened in enterprise production at NVIDIA.

### 1. Mixed-Precision Quantization Matrix (FP8 to INT4)
Standard post-training quantization (PTQ) frequently induces divergence in self-attention matrices where outlier activation spikes degrade overall perceptual accuracy. To address this bottleneck:
* **Asymmetric Weight Channel Clipping:** Weights are calibrated per-channel using an iterative Hessian-weighted mean squared error (MSE) minimization technique.
* **Dynamic Range Activation Folding:** Softmax exponential denominators are normalized using fused tensor core instructions, allowing sustained 4-bit integer compute pipelines without perceptually measurable perplexity degradation.
* **Kernel Fusion & SRAM Residency:** By fusing normalization, matrix multiply, and GELU activation within contiguous on-chip SRAM partitions, memory bandwidth thrashing across high-bandwidth memory (HBM) is suppressed by 64.8%.

### 2. Experimental Benchmarks
Across evaluations executed on heterogeneous edge compute nodes (including Jetson Orin clusters and prototype automotive ASICs):
* **Inference Throughput:** Increased from 42 tokens/sec (unquantized FP16 baseline) to 186 tokens/sec (optimized INT4 engine).
* **Thermal Dissipation:** Steady-state junction package temperatures dropped from 78°C to 54°C under sustained 100% compute load.
* **Deterministic Jitter:** Tail latency (P99.9) held below 4.2ms across 500,000 consecutive test cycles.

### 3. Key Takeaways & Industry Blueprint
1. Quantization must be treated as a first-class architectural discipline during model pre-training, not merely an afterthought in post-compilation pipelines.
2. Direct integration of hardware profiling traces into loss backpropagation yields edge models with intrinsically resilient weight geometries.
3. The collaborative talent pipeline between academic technical hubs like PPGIT and global research institutions remains vital for tackling next-generation compute constraints.`,
    authorName: "Dr. K. Anandakrishnan",
    authorRole: "VP of Cloud & AI Infrastructure at NVIDIA",
    authorBatch: "PPGIT '12",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    domain: "DeepTech & AI",
    publishedDate: "Feb 2026",
    readTime: "8 min read",
    downloadsCount: 1420,
    tags: ["Neural Networks", "Edge Computing", "Hardware Accel"],
    approvalStatus: "approved",
  },
  {
    id: "art-2",
    title: "High-Frequency Automated Trading Microservices: Latency Optimizations in Go & Rust",
    abstract: "Architecture design patterns for sub-millisecond execution engines in Tier-1 algorithmic funds, detailing memory layout, lock-free queues, and kernel bypass networking.",
    content: `### Abstract & Operational Paradigm
In modern electronic financial exchanges, algorithmic alpha decays within microsecond intervals. Traditional web microservice conventions—reliance on garbage-collected runtimes, preemptive operating system thread schedulers, and standard socket TCP/IP stacks—introduce uncontrollable latency tail spikes that result in severe order execution slippage.

This architecture chronicle details how we engineered and scaled sub-microsecond matching and order generation pipelines by transitioning from traditional distributed architectures to zero-allocation, lock-free Rust microservices interfacing with kernel bypass network interface cards (NICs).

### 1. Memory Topography & Zero-Allocation Pipelines
* **Cache Line Alignment (64-byte padding):** Cache contention and false sharing across parallel hardware cores are eliminated by padding critical atomic ring buffers to explicit 64-byte hardware boundaries.
* **Pre-Allocated Slab Arenas:** Dynamic heap allocations during runtime order processing loops are strictly eliminated (0 bytes/op). All book updates, quotes, and cancel requests utilize contiguous pre-allocated arena memory buffers.
* **Thread Pinning & NUMA Affinity:** Critical matching threads are pinned to dedicated physical CPU cores with isolated L3 cache segments, disabling dynamic core frequency scaling to eliminate P-state throttling.

### 2. Networking Architecture: Kernel Bypass via Solarflare EF_VI
Instead of delegating packet handling to the Linux kernel socket layer:
* Inbound market data multicast UDP streams are ingested directly into user-space ring buffers using Solarflare OpenOnload and EF_VI native drivers.
* Interrupt request (IRQ) overhead is replaced with deterministic busy-polling threads running on dedicated execution cores.
* Tick-to-trade wire latency was compressed from 24.3 microseconds down to 820 nanoseconds (P99).

### 3. Production Synthesis: Go for Orchestration, Rust for the Wire
While the ultra-low-latency execution hotpath runs purely on Rust bare-metal engines, peripheral operations—such as daily risk orchestration, accounting telemetry, and compliance reporting—are seamlessly coordinated via idiomatic concurrent Go microservices communicating through shared memory ring channels.

This hybrid model delivers both ruthless execution performance and rapid developer velocity across engineering teams.`,
    authorName: "Sowmya Soundararajan",
    authorRole: "CTO & Co-Founder at FinScale Technologies",
    authorBatch: "PPGIT '14",
    authorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    domain: "FinTech & Scale",
    publishedDate: "Jan 2026",
    readTime: "12 min read",
    downloadsCount: 980,
    tags: ["Rust", "FinTech", "High Frequency"],
    approvalStatus: "approved",
  },
  {
    id: "art-3",
    title: "BMS Telemetry & Solid-State Thermal Management in Heavy Electric Vehicle Fleets",
    abstract: "Electrochemical thermal degradation modeling for high-current pouch cells in high-temperature environments. Testing data gathered at automotive manufacturing clusters.",
    content: `### Introduction & Fleet Challenge
Heavy commercial electric mobility—spanning Class 8 haulers, transit coaches, and mining logistics equipment—subjects battery packs to continuous multi-C charge and discharge cycles under severe external ambient temperature swings (40°C+ during Indian and Western US summers).

Uncontrolled local thermal hotspots within large 800V/1000V multi-module battery packs accelerate dendrite formation and induce irreversible lithium plating. This technical paper documents our empirical validation of solid-state phase-change thermal cooling coupled with predictive machine learning state-of-health (SoH) telemetry.

### 1. Mathematical Modeling of Thermal Gradient Dissipation
The non-linear thermal diffusion equation across dense prismatic cell matrices was modeled using multi-physics finite element analysis (FEA):
* **Phase-Change Material (PCM) Integration:** Hydrocarbon waxes with integrated expanded graphite matrices were sandwiched between cell pouch interfaces, providing a 230 J/g latent heat absorption buffer during rapid megawatt-level regenerative braking events.
* **Direct Immersion Dielectric Circulation:** Glycol-based cold plates were upgraded to fluorinated synthetic dielectric fluid circulating directly across electrode busbars, reducing thermal gradient variance across individual cells to less than 1.4°C.

### 2. Edge BMS Telemetry & Neural Degradation Forecasting
Using embedded microcontrollers installed on each battery module:
* High-frequency electrochemical impedance spectroscopy (EIS) measurements are calculated at 10-second intervals during operational pauses.
* An onboard kalman-filter neural network predicts remaining cell capacity and internal resistance growth with 99.2% accuracy.
* Early thermal runaway anomalies are detected 14 minutes prior to conventional temperature sensor threshold triggers, giving automated safety protocols sufficient time to isolate affected sub-strings.

### 3. Long-Term Fleet Durability Results
Over a 30-month test regimen across 240 heavy fleet vehicles operating in extreme climactic zones:
* Cell life cycle longevity extended by 34.6% compared to conventional air and serpentine liquid cooling baselines.
* Fleet fast-charge acceptance times dropped by 22% without breaching thermal safety envelopes.`,
    authorName: "Karthik Subramanian",
    authorRole: "VP Autonomous Propulsion at Rivian",
    authorBatch: "PPGIT '13",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    domain: "Core Engineering & Automotive",
    publishedDate: "Dec 2025",
    readTime: "10 min read",
    downloadsCount: 1250,
    tags: ["EV Power Train", "Battery Tech", "Thermal Modeling"],
    approvalStatus: "approved",
  }
];

// Storage Keys

export const DEFAULT_FACULTY_SPOTLIGHT: FacultySpotlightSectionData = (defaultFacultySpotlightData as FacultySpotlightSectionData) || {
  isVisible: true,
  badgeText: "The Living Archive of Mentorship, Gratitude & Classroom Wisdom",
  headlinePrefix: "Honoring the Professors Who",
  headlineHighlight: "Believed in Us First.",
  description: "Behind every successful PPG engineer, tech founder, and research scholar stands a professor who stayed late in the laboratory, personally polished presentation slides, and instilled an unyielding standard of engineering integrity.",
  primaryCtaText: "Write a Faculty Tribute Story",
  primaryCtaHref: "/tributes",
  secondaryCtaText: "Browse All Chronicles",
  secondaryCtaHref: "/tributes#chronicles",
  stat1Number: "120+",
  stat1Label: "Professors Honored",
  stat2Number: "4,200+",
  stat2Label: "Gratitude Letters",
  stat3Number: "Est. 2008",
  stat3Label: "Saravanampatti Heritage",
  cards: []
};

export const FACULTY_SPOTLIGHT_SYNC_EVENT = "alumnex_faculty_spotlight_sync";


export const DEFAULT_ARTICLES_HERO_DATA: ArticlesHeroData = (defaultArticlesHeroData as ArticlesHeroData) || {
  isVisible: true,
  eyebrowBadge: "PPG Alumni Research Transactions • Peer-Reviewed Technical Papers",
  headingPrefix: "Pioneering Research From",
  headingHighlight: "PPG Engineers Shaping",
  headingSuffix: "Global Frontiers.",
  description: "From edge-compute quantization at NVIDIA to sub-microsecond algorithmic engines in Rust, explore foundational research, engineering patents, and production architectures published by PPG alumni.",
  searchPlaceholder: "Search technical papers, topics, or alumni authors...",
  primaryCtaText: "Submit Technical Article / White Paper",
  primaryCtaHref: "/articles#submit",
  secondaryCtaText: "Browse All",
  secondaryCtaHref: "#publications",
  stat1Value: "3+ Papers",
  stat1Label: "Published Monographs",
  stat2Value: "14,800+",
  stat2Label: "Citations & Downloads",
  stat3Value: "100%",
  stat3Label: "Peer-Reviewed",
  directorateBadgeText: "PPGIT Research Directorate Verified",
  issnArchiveText: "ISSN 2008-2026 Archive",
  featuredArticleIds: ["art-2", "art-1", "art-3"]
};

export const ARTICLES_HERO_SYNC_EVENT = "alumnex_articles_hero_sync";

const KEYS = {
  ALUMNI: "alumnex_ppgit_alumni_data",
  EVENTS: "alumnex_ppgit_events_data",
  NEWS: "alumnex_ppgit_news_data",
  ARTICLES: "alumnex_ppgit_articles_data",
  ARTICLES_HERO: "alumnex_articles_hero_data",
  TRIBUTES: "alumnex_ppgit_tributes_data",
  FOOTER: "alumnex_ppgit_footer_data",
  HERO: "alumnex_ppgit_hero_data",
  FACULTY_SPOTLIGHT: "alumnex_faculty_spotlight_data",
  DELETED_ALUMNI: "alumnex_deleted_alumni_ids",
  METRICS: "alumnex_cached_metrics",
  INSTITUTION_CATEGORIES: "alumnex_institution_categories",
  INSTITUTIONS: "alumnex_institutions_data",
  DIRECTORY_DOMAINS: "alumnex_directory_domains",
};

export const DATA_SYNC_EVENT = "alumnex_data_sync";

let notifySyncTimer: any = null;
function notifySync() {
  if (typeof window !== "undefined") {
    if (notifySyncTimer) clearTimeout(notifySyncTimer);
    notifySyncTimer = setTimeout(() => {
      notifySyncTimer = null;
      window.dispatchEvent(new Event(DATA_SYNC_EVENT));
      window.dispatchEvent(new Event("alumnex_directory_updated"));
      window.dispatchEvent(new Event("alumnex_footer_sync"));
      window.dispatchEvent(new Event("alumnex_hero_sync"));
    }, 0);
  }
}

export function getDeletedAlumniIds(): Set<string> {
  const list = getItem<string[]>(KEYS.DELETED_ALUMNI, []);
  return new Set(list);
}

export function recordDeletedAlumniId(id: string): void {
  const set = getDeletedAlumniIds();
  set.add(id);
  setItem(KEYS.DELETED_ALUMNI, Array.from(set));
}

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifySync();
  } catch (e) {
    console.error(`Failed to store item for key ${key}:`, e);
  }
}

// ----------------- Alumni Management -----------------
export function getStoredAlumni(): AlumniProfile[] {
  const rawBase = getItem<AlumniProfile[]>(KEYS.ALUMNI, INSTITUTION_ALUMNI_PROFILES);
  const effectiveBase = rawBase && rawBase.length > 0 ? rawBase : INSTITUTION_ALUMNI_PROFILES;
  const liveBaseIds = new Set(effectiveBase.map((b) => b.id));

  // Purge any active database IDs from deletedIds
  const deletedIds = getDeletedAlumniIds();
  for (const liveId of liveBaseIds) {
    deletedIds.delete(liveId);
  }

  // Never allow known legacy corrupted duplicates
  deletedIds.add("custom-alumni-1789632663650-sc0ew");
  deletedIds.add("custom-alumni-1789993971233-swmng");

  const custom = getCustomAlumni().filter((c) => !deletedIds.has(c.id));
  const validBase = effectiveBase.filter((b) => !deletedIds.has(b.id));

  const seenIds = new Set<string>();
  const seenPersons = new Set<string>();
  const combined: AlumniProfile[] = [];

  for (const p of [...validBase, ...custom]) {
    if (!p || seenIds.has(p.id) || deletedIds.has(p.id)) continue;
    const normName = (p.name || "").trim().toLowerCase();
    const normBatch = (p.batchYear || "").trim().toLowerCase();
    const key = normName && normBatch ? `${normName}:${normBatch}` : "";
    if (key && seenPersons.has(key)) continue;

    seenIds.add(p.id);
    if (key) seenPersons.add(key);
    combined.push(p);
  }

  return combined;
}

export function hydrateCollectionsFromSupabase(data: {
  alumni?: AlumniProfile[];
  articles?: AlumniArticle[];
  events?: EventItem[];
  news?: NewsItem[];
  tributes?: StaffTributePost[];
}): void {
  if (typeof window === "undefined") return;

  // Only broadcast when stored data really changed: an identical refetch must not re-render every listener.
  let changed = false;
  const put = (key: string, value: unknown) => {
    const next = JSON.stringify(value);
    if (localStorage.getItem(key) !== next) {
      localStorage.setItem(key, next);
      changed = true;
    }
  };

  if (Array.isArray(data.alumni) && data.alumni.length > 0) {
    // Active alumni from the database must NEVER be blocked by legacy deleted IDs
    const liveAlumniIds = new Set(data.alumni.map((a) => a.id));
    const deletedRaw = localStorage.getItem(KEYS.DELETED_ALUMNI);
    if (deletedRaw) {
      try {
        const deletedArr: string[] = JSON.parse(deletedRaw);
        const cleaned = deletedArr.filter((id) => !liveAlumniIds.has(id));
        localStorage.setItem(KEYS.DELETED_ALUMNI, JSON.stringify(cleaned));
      } catch {}
    }

    const custom = data.alumni.filter((a) => a.id.startsWith("custom-"));
    if (custom.length > 0) {
      put("alumnex_custom_alumni_profiles", custom);
    }
    const incomingIds = new Set(data.alumni.map((a) => a.id));
    const merged = [...data.alumni];
    for (const p of INSTITUTION_ALUMNI_PROFILES) {
      if (!incomingIds.has(p.id)) {
        merged.push(p);
      }
    }
    put(KEYS.ALUMNI, merged);
  }
  if (Array.isArray(data.events) && data.events.length > 0) {
    put(KEYS.EVENTS, data.events);
  }
  if (Array.isArray(data.news) && data.news.length > 0) {
    put(KEYS.NEWS, data.news);
  }
  if (Array.isArray(data.articles) && data.articles.length > 0) {
    put(KEYS.ARTICLES, data.articles);
  }
  if (Array.isArray(data.tributes) && data.tributes.length > 0) {
    put(KEYS.TRIBUTES, data.tributes);
  }
  if (changed) notifySync();
}

export function saveStoredAlumni(alumniList: AlumniProfile[]): void {
  const deletedIds = getDeletedAlumniIds();
  setItem(KEYS.ALUMNI, alumniList.filter((a) => !deletedIds.has(a.id)));
}

export function addStoredAlumnus(newAlum: AlumniProfile): void {
  const current = getStoredAlumni();
  const alumWithStatus: AlumniProfile = {
    ...newAlum,
    approvalStatus: newAlum.approvalStatus || "approved",
  };
  const exists = current.some((a) => a.id === newAlum.id);
  const updated = exists
    ? current.map((a) => (a.id === newAlum.id ? alumWithStatus : a))
    : [alumWithStatus, ...current];
  saveStoredAlumni(updated);
}

export function updateStoredAlumnus(updatedAlum: AlumniProfile): void {
  updateCustomAlumni(updatedAlum.id, updatedAlum);
  const current = getStoredAlumni();
  const updated = current.map((a) => (a.id === updatedAlum.id ? updatedAlum : a));
  saveStoredAlumni(updated);
}

export function approveStoredAlumnus(id: string): void {
  updateAlumniApprovalStatus(id, "approved");
  const current = getStoredAlumni();
  const updated = current.map((a) =>
    a.id === id ? { ...a, approvalStatus: "approved" as const } : a
  );
  saveStoredAlumni(updated);
}

export function rejectStoredAlumnus(id: string): void {
  updateAlumniApprovalStatus(id, "rejected");
  const current = getStoredAlumni();
  const updated = current.map((a) =>
    a.id === id ? { ...a, approvalStatus: "rejected" as const } : a
  );
  saveStoredAlumni(updated);
}

export function deleteStoredAlumnus(id: string): void {
  recordDeletedAlumniId(id);
  deleteCustomAlumni(id);
  const current = getStoredAlumni();
  const updated = current.filter((a) => a.id !== id);
  saveStoredAlumni(updated);
}

// ----------------- Events Management -----------------
export function getStoredEvents(): EventItem[] {
  return getItem<EventItem[]>(KEYS.EVENTS, DEFAULT_PPGIT_EVENTS);
}

export function saveStoredEvents(events: EventItem[]): void {
  setItem(KEYS.EVENTS, events);
}

export function addStoredEvent(event: EventItem): void {
  const current = getStoredEvents();
  const exists = current.some((e) => e.id === event.id);
  const updated = exists
    ? current.map((e) => (e.id === event.id ? event : e))
    : [event, ...current];
  saveStoredEvents(updated);
}

export function updateStoredEvent(updatedEvent: EventItem): void {
  const current = getStoredEvents();
  saveStoredEvents(current.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)));
}

export function deleteStoredEvent(id: string): void {
  const current = getStoredEvents();
  saveStoredEvents(current.filter((e) => e.id !== id));
}

// ----------------- News Management -----------------
export function getStoredNews(): NewsItem[] {
  return getItem<NewsItem[]>(KEYS.NEWS, DEFAULT_PPGIT_NEWS);
}

export function saveStoredNews(news: NewsItem[]): void {
  setItem(KEYS.NEWS, news);
}

export function addStoredNews(item: NewsItem): void {
  const current = getStoredNews();
  const exists = current.some((n) => n.id === item.id);
  const updated = exists
    ? current.map((n) => (n.id === item.id ? item : n))
    : [item, ...current];
  saveStoredNews(updated);
}

export function updateStoredNews(updatedItem: NewsItem): void {
  const current = getStoredNews();
  saveStoredNews(current.map((n) => (n.id === updatedItem.id ? updatedItem : n)));
}

export function deleteStoredNews(id: string): void {
  const current = getStoredNews();
  saveStoredNews(current.filter((n) => n.id !== id));
}

// ----------------- Articles Management -----------------
export function getStoredArticles(): AlumniArticle[] {
  return getItem<AlumniArticle[]>(KEYS.ARTICLES, DEFAULT_PPGIT_ARTICLES);
}

export function saveStoredArticles(articles: AlumniArticle[]): void {
  setItem(KEYS.ARTICLES, articles);
}

export function addStoredArticle(article: AlumniArticle): void {
  const current = getStoredArticles();
  const exists = current.some((a) => a.id === article.id);
  const updated = exists
    ? current.map((a) => (a.id === article.id ? article : a))
    : [article, ...current];
  saveStoredArticles(updated);
}

export function updateStoredArticle(updatedArticle: AlumniArticle): void {
  const current = getStoredArticles();
  saveStoredArticles(current.map((a) => (a.id === updatedArticle.id ? updatedArticle : a)));
}

export function deleteStoredArticle(id: string): void {
  const current = getStoredArticles();
  saveStoredArticles(current.filter((a) => a.id !== id));
}

export function approveStoredArticle(id: string): void {
  const current = getStoredArticles();
  saveStoredArticles(
    current.map((a) => (a.id === id ? { ...a, approvalStatus: "approved" as const } : a))
  );
}

export function rejectStoredArticle(id: string): void {
  const current = getStoredArticles();
  saveStoredArticles(
    current.map((a) => (a.id === id ? { ...a, approvalStatus: "rejected" as const } : a))
  );
}

// ----------------- Tributes Management -----------------
export function getStoredTributes(): StaffTributePost[] {
  return getItem<StaffTributePost[]>(KEYS.TRIBUTES, STAFF_TRIBUTES);
}

export function saveStoredTributes(tributes: StaffTributePost[]): void {
  setItem(KEYS.TRIBUTES, tributes);
}

export function addStoredTribute(tribute: StaffTributePost): void {
  const current = getStoredTributes();
  const exists = current.some((t) => t.id === tribute.id);
  const updated = exists
    ? current.map((t) => (t.id === tribute.id ? tribute : t))
    : [tribute, ...current];
  saveStoredTributes(updated);
}

export function updateStoredTribute(updatedTribute: StaffTributePost): void {
  const current = getStoredTributes();
  saveStoredTributes(current.map((t) => (t.id === updatedTribute.id ? updatedTribute : t)));
}

export function deleteStoredTribute(id: string): void {
  const current = getStoredTributes();
  saveStoredTributes(current.filter((t) => t.id !== id));
}

export function approveStoredTribute(id: string): void {
  const current = getStoredTributes();
  saveStoredTributes(
    current.map((t) => (t.id === id ? { ...t, approvalStatus: "approved" as const } : t))
  );
}

export function rejectStoredTribute(id: string): void {
  const current = getStoredTributes();
  saveStoredTributes(
    current.map((t) => (t.id === id ? { ...t, approvalStatus: "rejected" as const } : t))
  );
}

// ----------------- Footer Management -----------------
export function getStoredFooter(): FooterData {
  return getItem<FooterData>(KEYS.FOOTER, DEFAULT_PPGIT_FOOTER);
}

export function saveStoredFooter(footer: FooterData): void {
  setItem(KEYS.FOOTER, footer);
  notifySync();
}

// ----------------- Hero Management -----------------
export function getStoredHero(): HeroData {
  const hero = getItem<HeroData>(KEYS.HERO, DEFAULT_HERO_DATA);
  if (hero && hero.secondaryCta && (hero.secondaryCta.href === "#careers" || hero.secondaryCta.href === "#mentorship" || hero.secondaryCta.href === "#mentors")) {
    hero.secondaryCta.href = "/directory";
  }
  // Auto-migrate legacy graduation-cap background slides to the collegiate campus photographs
  if (hero && hero.slides && hero.slides.some((s) => s.url && s.url.includes("home-grad-") || s.url.includes("hero-campus.jpg") || s.url.includes("hero-campus-2.jpg"))) {
    hero.slides = DEFAULT_HERO_DATA.slides;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(KEYS.HERO, JSON.stringify(hero));
      } catch {}
    }
  }
  if (!hero.featuredAlumniHero) {
    hero.featuredAlumniHero = DEFAULT_FEATURED_ALUMNI_HERO;
  }
  return hero;
}

export function saveStoredHero(hero: HeroData): void {
  setItem(KEYS.HERO, hero);
  notifySync();
}


// ----------------- Institutional Metrics Management -----------------
export interface InstitutionalMetrics {
  alumniCount: number;
  referralsCount: number;
  eventsCount: number;
  articlesCount: number;
  departmentsCount: number;
  endowmentAmount: string;
}

export const DEFAULT_INSTITUTIONAL_METRICS: InstitutionalMetrics = {
  alumniCount: 21,
  referralsCount: 4,
  eventsCount: 3,
  articlesCount: 3,
  departmentsCount: 8,
  endowmentAmount: "₹85 Lakh+",
};

export function getStoredMetrics(): InstitutionalMetrics {
  return getItem<InstitutionalMetrics>(KEYS.METRICS, DEFAULT_INSTITUTIONAL_METRICS);
}

export function saveStoredMetrics(metrics: Partial<InstitutionalMetrics>): void {
  const current = getStoredMetrics();
  const updated: InstitutionalMetrics = { ...current, ...metrics };
  setItem(KEYS.METRICS, updated);
}

// ----------------- Cache Hygiene -----------------
export function cleanUnwantedCache(): void {
  if (typeof window === "undefined") return;
  try {
    const deadKeys = [
      "alumnex_test_article",
      "alumnex_test_profile",
      "alumnex_temp_crop",
      "alumnex_stale_slides",
    ];
    deadKeys.forEach((k) => localStorage.removeItem(k));

    const deletedRaw = localStorage.getItem(KEYS.DELETED_ALUMNI);
    if (deletedRaw) {
      try {
        const deletedList: string[] = JSON.parse(deletedRaw);
        if (Array.isArray(deletedList)) {
          const cleaned = deletedList.filter(
            (id) => typeof id === "string" && !id.startsWith("alum-") && id !== "custom-alumni-1789730253356-ik2fb"
          );
          if (cleaned.length !== deletedList.length) {
            localStorage.setItem(KEYS.DELETED_ALUMNI, JSON.stringify(cleaned));
          }
        }
      } catch {}
    }

    const heroRaw = localStorage.getItem(KEYS.HERO);
    if (heroRaw) {
      try {
        const hero = JSON.parse(heroRaw);
        if (
          hero &&
          hero.slides &&
          hero.slides.some(
            (s: any) =>
              s.url &&
              (s.url.includes("home-grad-") ||
                s.url.includes("hero-campus.jpg") ||
                s.url.includes("hero-campus-2.jpg"))
          )
        ) {
          hero.slides = DEFAULT_HERO_DATA.slides;
          localStorage.setItem(KEYS.HERO, JSON.stringify(hero));
        }
      } catch {}
    }
  } catch (err) {
    console.warn("Cache hygiene notice:", err);
  }
}


// ----------------- Institution Categories & Campuses Management -----------------
export const DEFAULT_INSTITUTION_CATEGORIES: InstitutionCategory[] = [
  {
    id: "institute",
    name: "Institute",
    description: "Technical institutes, engineering colleges, and advanced specialized schools",
    badgeColor: "#892C30",
    enabled: true,
  },
  {
    id: "college",
    name: "College",
    description: "Undergraduate & postgraduate degree colleges and professional schools",
    badgeColor: "#F15E2F",
    enabled: true,
  },
];

export function getStoredInstitutionCategories(): InstitutionCategory[] {
  return getItem<InstitutionCategory[]>(KEYS.INSTITUTION_CATEGORIES, DEFAULT_INSTITUTION_CATEGORIES);
}

export function saveStoredInstitutionCategories(categories: InstitutionCategory[]): void {
  setItem(KEYS.INSTITUTION_CATEGORIES, categories);
  notifySync();
}

export function addStoredInstitutionCategory(cat: InstitutionCategory): void {
  const current = getStoredInstitutionCategories();
  const exists = current.some((c) => c.id.toLowerCase() === cat.id.toLowerCase());
  if (exists) {
    saveStoredInstitutionCategories(current.map((c) => (c.id === cat.id ? cat : c)));
  } else {
    saveStoredInstitutionCategories([...current, cat]);
  }
}

export function updateStoredInstitutionCategory(id: string, updates: Partial<InstitutionCategory>): void {
  const current = getStoredInstitutionCategories();
  saveStoredInstitutionCategories(current.map((c) => (c.id === id ? { ...c, ...updates } : c)));
}

export function deleteStoredInstitutionCategory(id: string): void {
  const current = getStoredInstitutionCategories();
  saveStoredInstitutionCategories(current.filter((c) => c.id !== id));
}

export function getStoredInstitutions(): InstitutionItem[] {
  return getItem<InstitutionItem[]>(KEYS.INSTITUTIONS, INSTITUTIONS_LIST);
}

export function saveStoredInstitutions(institutions: InstitutionItem[]): void {
  setItem(KEYS.INSTITUTIONS, institutions);
  notifySync();
}

export function updateStoredInstitution(id: string, updates: Partial<InstitutionItem>): void {
  const current = getStoredInstitutions();
  saveStoredInstitutions(current.map((inst) => (inst.id === id ? { ...inst, ...updates } : inst)));
}

export function addStoredInstitution(inst: InstitutionItem): void {
  const current = getStoredInstitutions();
  const exists = current.some((c) => c.id === inst.id);
  if (exists) {
    saveStoredInstitutions(current.map((c) => (c.id === inst.id ? inst : c)));
  } else {
    saveStoredInstitutions([...current, inst]);
  }
}

export function deleteStoredInstitution(id: string): void {
  const current = getStoredInstitutions();
  saveStoredInstitutions(current.filter((c) => c.id !== id));
}

// ----------------- Reset To Defaults -----------------

// ----------------- Faculty Spotlight Management -----------------
export function getStoredFacultySpotlight(): FacultySpotlightSectionData {
  if (typeof window === "undefined") return DEFAULT_FACULTY_SPOTLIGHT;
  try {
    const raw = localStorage.getItem(KEYS.FACULTY_SPOTLIGHT);
    if (!raw) return DEFAULT_FACULTY_SPOTLIGHT;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_FACULTY_SPOTLIGHT,
      ...parsed,
      cards: Array.isArray(parsed.cards) ? parsed.cards : DEFAULT_FACULTY_SPOTLIGHT.cards,
    };
  } catch {
    return DEFAULT_FACULTY_SPOTLIGHT;
  }
}

export function saveStoredFacultySpotlight(data: FacultySpotlightSectionData): void {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(KEYS.FACULTY_SPOTLIGHT, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(FACULTY_SPOTLIGHT_SYNC_EVENT, { detail: payload }));
    notifySync();
  } catch (err) {
    console.error("Failed to save faculty spotlight data to localStorage:", err);
  }
}


// ----------------- Articles Hero & Research Management -----------------


export const DEFAULT_DIRECTORY_DOMAINS: string[] = [
  "All Domains",
  "DeepTech / AI",
  "Enterprise SaaS",
  "Core Engineering & Automotive",
  "FinTech",
  "Semiconductors",
  "Aerospace",
];

export function getStoredDirectoryDomains(): string[] {
  return getItem<string[]>(KEYS.DIRECTORY_DOMAINS, DEFAULT_DIRECTORY_DOMAINS);
}

export function saveStoredDirectoryDomains(domains: string[]): void {
  setItem(KEYS.DIRECTORY_DOMAINS, domains);
}
export function getStoredArticlesHero(): ArticlesHeroData {
  if (typeof window === "undefined") return DEFAULT_ARTICLES_HERO_DATA;
  try {
    const raw = localStorage.getItem(KEYS.ARTICLES_HERO);
    if (!raw) return DEFAULT_ARTICLES_HERO_DATA;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_ARTICLES_HERO_DATA,
      ...parsed,
      featuredArticleIds: Array.isArray(parsed.featuredArticleIds)
        ? parsed.featuredArticleIds
        : DEFAULT_ARTICLES_HERO_DATA.featuredArticleIds,
    };
  } catch {
    return DEFAULT_ARTICLES_HERO_DATA;
  }
}

export function saveStoredArticlesHero(data: ArticlesHeroData): void {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(KEYS.ARTICLES_HERO, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(ARTICLES_HERO_SYNC_EVENT, { detail: payload }));
    notifySync();
  } catch (err) {
    console.error("Failed to save articles hero data to localStorage:", err);
  }
}



export function reorderFeaturedMonographs(articleIds: string[]): void {
  const hero = getStoredArticlesHero();
  saveStoredArticlesHero({
    ...hero,
    featuredArticleIds: articleIds,
  });
}

export function resetAllDataToDefault(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS.ALUMNI);
  localStorage.removeItem(KEYS.EVENTS);
  localStorage.removeItem(KEYS.NEWS);
  localStorage.removeItem(KEYS.ARTICLES);
  localStorage.removeItem(KEYS.ARTICLES_HERO);
  localStorage.removeItem(KEYS.TRIBUTES);
  localStorage.removeItem("alumnex_ppgit_jobs_data");
  localStorage.removeItem(KEYS.FOOTER);
  localStorage.removeItem(KEYS.HERO);
  localStorage.removeItem(KEYS.FACULTY_SPOTLIGHT);
  localStorage.removeItem(KEYS.DELETED_ALUMNI);
  localStorage.removeItem("alumnex_custom_alumni_profiles");
  localStorage.removeItem(KEYS.INSTITUTION_CATEGORIES);
  localStorage.removeItem(KEYS.INSTITUTIONS);
  notifySync();
}

