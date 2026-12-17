export interface SubMenuItem {
  title: string;
  href: string;
  description: string;
  iconName?: string;
  badge?: string;
  isCta?: boolean;
}

export interface MenuItem {
  title: string;
  href: string;
  dropdownItems?: SubMenuItem[];
}

export interface InstitutionCategory {
  id: string;
  name: string;
  description: string;
  badgeColor?: string;
  enabled: boolean;
}

export interface College {
  id: string;
  name: string;
  shortName: string;
  category?: string;
  founded: number;
  campus: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  stats: {
    alumniCount: string;
    verifiedRankings: number;
  };
}

export interface ScorecardBreakdown {
  leadershipInnovation: number; // Max 30
  mentorshipContribution: number; // Max 25
  industryImpact: number; // Max 25
  almaMaterSupport: number; // Max 20
}

export interface CollegeEndorsement {
  quote: string;
  endorsedBy: string;
  designation: string;
  date: string;
}

export interface CareerMilestone {
  year: string;
  title: string;
  company: string;
  description?: string;
}

export interface AlumniEventParticipation {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventType: string;
  role: string;
  starBonus: number; // +0.5 per verified event
  verifiedAt?: string;
  notes?: string;
}

export interface AlumniProfile {
  id: string;
  rank: number;
  name: string;
  avatarUrl: string;
  image?: string;
  fallbackInitials: string;
  collegeId: string;
  collegeName: string;
  collegeShort: string;
  collegeCategory?: string;
  collegeRollNumber?: string;
  degree: string;
  batchYear: string;
  currentRole: string;
  company: string;
  location: string;
  domain: "DeepTech / AI" | "Enterprise SaaS" | "Core Engineering & Automotive" | "FinTech" | "Semiconductors" | "Aerospace" | "Healthcare" | "Pharma & Life Sciences" | "Business & Finance" | "Education & Pedagogy" | string;
  overallScore: number; // e.g. 98/100
  starRating: number; // 0.0-10.0, in 0.5 increments
  originalRating?: number; // Optional base rating before verified-event bonuses
  email?: string;
  participatedEvents?: AlumniEventParticipation[];
  tributeCommentsCount?: number;
  scorecard: ScorecardBreakdown;
  endorsement: CollegeEndorsement;
  bio: string;
  careerMilestones: CareerMilestone[];
  mentorshipAvailable: boolean;
  mentorshipAreas: string[];
  featured: boolean;
  linkedinUrl?: string;
  approvalStatus?: "approved" | "pending" | "rejected";
  submittedAt?: string;
}

export interface StaffTributePost {
  id: string;
  professorName: string;
  professorTitle: string;
  department: string;
  collegeId: string;
  collegeName: string;
  authorName: string;
  authorBatch: string;
  authorDegree: string;
  authorCompany: string;
  authorAvatar?: string;
  image?: string;
  authorInitials: string;
  tributeStory: string;
  throwbackPhotoUrl?: string;
  celebrationCount: number;
  userCelebrated?: boolean;
  date: string;
  tags: string[];
  approvalStatus?: "approved" | "pending" | "rejected";
  submittedAt?: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: "tribute" | "referral" | "event" | "ranking";
}

export interface FooterLinkItem {
  id: string;
  label: string;
  href: string;
  badge?: string;
  iconName?: string;
  sortOrder?: number;
}

export interface FooterData {
  id: string;
  heritageNote: string;
  verificationBadge: string;
  corridorNote: string;
  brandTitle: string;
  brandDescription: string;
  logoText: string;
  logoSubtext: string;
  logoImageUrl?: string;
  campusAddress: string;
  email: string;
  phone?: string;
  departments: FooterLinkItem[];
  chapters: FooterLinkItem[];
  initiatives: FooterLinkItem[];
  legalLinks: FooterLinkItem[];
  copyrightText: string;
  updatedAt?: string;
}

export interface HeroImageSlide {
  id: string;
  url: string;
  title: string;
  subtitle: string;
  collegeTag: string;
  accentBadge: string;
  alt: string;
}

export interface HeroMetricCard {
  id: string;
  icon: string;
  badge: string;
  badgeColor?: "emerald" | "amber" | "blue";
  value: string;
  label: string;
  supportingText: string;
  supportingIcon?: string;
  showAvatars?: boolean;
}

export interface HeroCtaButton {
  label: string;
  href: string;
  icon?: string;
}

export interface LegacyMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface FeaturedAlumniHero {
  isVisible?: boolean;
  featuredAlumniIds?: string[];
  badgeText: string;
  badgeHighlight?: string;
  headlinePrefix: string;
  headlineHighlight: string;
  alumniName: string;
  alumniRole: string;
  alumniCompany: string;
  alumniBatch: string;
  description: string;
  degree: string;
  location: string;
  rating: string;
  profileImage: string;
  verificationTitle: string;
  verificationSubtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface HeroData {
  id: string;
  timeline?: LegacyMilestone[];
  topBadgeText: string;
  topBadgeIcon?: string;
  headingLine1: string;
  headingLine2: string;
  headingHighlight: string;
  description: string;
  primaryCta: HeroCtaButton;
  secondaryCta: HeroCtaButton;
  tertiaryCta: HeroCtaButton;
  slides: HeroImageSlide[];
  metricCards: HeroMetricCard[];
  leadershipTitle: string;
  leadershipSubtitle: string;
  leadershipCtaText: string;
  institutionName: string;
  institutionBadge: string;
  institutionSubtext: string;
  institutionTag1: string;
  institutionTag2: string;
  featuredAlumniHero?: FeaturedAlumniHero;
  updatedAt?: string;
}

export type AttendanceRequestStatus = "Pending" | "Approved" | "Rejected";
export type AttendanceMatchStatus = "matched" | "unmatched" | "manually_linked";

/** Live result of checking a submission's name AND email against the Alumni Directory (computed by the server). */
export interface AttendanceVerification {
  status: "verified" | "name_mismatch" | "email_not_found";
  profileId?: string;
  profileName?: string;
  profileRating?: number;
  message: string;
}

export interface EventAttendanceRequest {
  id: string;
  fullName: string;
  email: string;
  collegeName: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  status: AttendanceRequestStatus;
  alumniId?: string | null;
  matchStatus?: AttendanceMatchStatus;
  verification?: AttendanceVerification;
  adminNotes?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  // Augmented data for display
  matchedAlumniName?: string;
  matchedAlumniRole?: string;
}

export interface EventAttendanceReward {
  id: string;
  alumniId: string;
  requestId?: string;
  eventName: string;
  eventNameNormalized: string;
  starBonus: number;
  approvedBy: string;
  approvedAt: string;
}

export interface FacultySpotlightCard {
  id: string;
  professorName: string;
  professorTitle: string;
  department: string;
  collegeName?: string;
  dossierNumber?: string;
  photoUrl: string;
  quoteText: string;
  authorName: string;
  authorBatch: string;
  authorInitials?: string;
  celebrationCount: number;
  userCelebrated?: boolean;
  order: number;
  isActive?: boolean;
}

export interface FacultySpotlightSectionData {
  isVisible: boolean;
  badgeText: string;
  headlinePrefix: string;
  headlineHighlight: string;
  description: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  stat1Number: string;
  stat1Label: string;
  stat2Number: string;
  stat2Label: string;
  stat3Number: string;
  stat3Label: string;
  cards: FacultySpotlightCard[];
  updatedAt?: string;
}

export interface ArticlesHeroData {
  isVisible: boolean;
  eyebrowBadge: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  searchPlaceholder: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  directorateBadgeText: string;
  issnArchiveText: string;
  featuredArticleIds?: string[];
  updatedAt?: string;
}
