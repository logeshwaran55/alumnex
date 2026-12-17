import { College, AlumniProfile, StaffTributePost, MenuItem, PlatformNotification } from "@/types/alumnex";

export interface InstitutionItem {
  id: string;
  name: string;
  shortName: string;
  category?: string;
}

export const INSTITUTIONS_LIST: InstitutionItem[] = [
  { id: "ppgit", name: "PPG Institute of Technology", shortName: "PPGIT", category: "Institute" },
  { id: "ppgcp", name: "PPG College of Physiotherapy", shortName: "PPG Physiotherapy", category: "College" },
  { id: "ppgcn", name: "PPG College of Nursing", shortName: "PPG Nursing", category: "College" },
  { id: "ppgiahs", name: "PPG Institute of Allied Health Science", shortName: "PPG Allied Health", category: "Institute" },
  { id: "ppgce", name: "PPG College of Education", shortName: "PPG Education", category: "College" },
  { id: "ppgcpharm", name: "PPG College of Pharmacy", shortName: "PPG Pharmacy", category: "College" },
  { id: "ppgio", name: "PPG Institute of Optometry", shortName: "PPG Optometry", category: "Institute" },
  { id: "ppgcas", name: "PPG College of Arts Science", shortName: "PPG Arts & Science", category: "College" },
  { id: "ppgcot", name: "PPG College of Occupational Therapy", shortName: "PPG Occupational Therapy", category: "College" },
];

export const COLLEGES_DATA: College[] = [
  {
    id: "all",
    name: "All PPG Institutions",
    shortName: "All Institutions",
    founded: 1998,
    campus: "Saravanampatti, Coimbatore, Tamil Nadu",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "25,000+", verifiedRankings: 50 }
  },
  {
    id: "ppgit",
    name: "PPG Institute of Technology",
    shortName: "PPGIT",
    category: "Institute",
    founded: 2008,
    campus: "NH-209, Sathy Road, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "12,500+", verifiedRankings: 48 }
  },
  {
    id: "ppgcp",
    name: "PPG College of Physiotherapy",
    shortName: "PPG Physiotherapy",
    category: "College",
    founded: 1998,
    campus: "Ashok Nagar, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "3,100+", verifiedRankings: 45 }
  },
  {
    id: "ppgcn",
    name: "PPG College of Nursing",
    shortName: "PPG Nursing",
    category: "College",
    founded: 1998,
    campus: "Ashok Nagar, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "3,800+", verifiedRankings: 46 }
  },
  {
    id: "ppgiahs",
    name: "PPG Institute of Allied Health Science",
    shortName: "PPG Allied Health",
    category: "Institute",
    founded: 2017,
    campus: "Ashok Nagar, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "1,600+", verifiedRankings: 40 }
  },
  {
    id: "ppgce",
    name: "PPG College of Education",
    shortName: "PPG Education",
    category: "College",
    founded: 2005,
    campus: "Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "1,900+", verifiedRankings: 38 }
  },
  {
    id: "ppgcpharm",
    name: "PPG College of Pharmacy",
    shortName: "PPG Pharmacy",
    category: "College",
    founded: 2017,
    campus: "NH-209, Sathy Road, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "1,200+", verifiedRankings: 39 }
  },
  {
    id: "ppgio",
    name: "PPG Institute of Optometry",
    shortName: "PPG Optometry",
    category: "Institute",
    founded: 2020,
    campus: "Ashok Nagar, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "650+", verifiedRankings: 35 }
  },
  {
    id: "ppgcas",
    name: "PPG College of Arts Science",
    shortName: "PPG Arts & Science",
    category: "College",
    founded: 2014,
    campus: "NH-209, Sathy Road, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "4,200+", verifiedRankings: 44 }
  },
  {
    id: "ppgcot",
    name: "PPG College of Occupational Therapy",
    shortName: "PPG Occupational Therapy",
    category: "College",
    founded: 2020,
    campus: "Ashok Nagar, Saravanampatti, Coimbatore",
    badgeBg: "bg-[#892C30]/15",
    badgeBorder: "border-[#892C30]/30",
    badgeText: "text-[#6E1E22]",
    stats: { alumniCount: "550+", verifiedRankings: 36 }
  }
];

export const NAV_MENU_ITEMS: MenuItem[] = [
  {
    title: "Home",
    href: "#hero"
  },
  {
    title: "Alumni Network",
    href: "#showcase",
    dropdownItems: [
      {
        title: "Directory & Department Search",
        href: "#showcase",
        description: "Search 21,000+ verified PPG alumni profiles across Engineering, Arts & Allied Sciences",
        iconName: "Users"
      },
      {
        title: "PPG Global Chapters",
        href: "#city-chapters",
        description: "Connect with PPG alumni diaspora across Bay Area, Singapore, Dubai, London & Bengaluru",
        badge: "Global",
        iconName: "Globe"
      },
      {
        title: "Domain Hubs [IT, AI, Core, Healthcare]",
        href: "#domain-hubs",
        description: "Focused circles: Cloud, AI & Data Science, Embedded IoT, Healthcare, Fintech & Startups",
        iconName: "Cpu"
      }
    ]
  },
  {
    title: "Campus Chronicles / Blog",
    href: "#tributes",
    dropdownItems: [
      {
        title: "Staff Tributes & Stories",
        href: "#tributes",
        description: "Heartfelt gratitude stories and memories honoring legendary PPG professors & mentors",
        badge: "Trending",
        iconName: "Heart"
      },
      {
        title: "Campus Nostalgia",
        href: "#tributes",
        description: "Saravanampatti campus memories, tech symposiums, sports meets & annual day moments",
        iconName: "Camera"
      },
      {
        title: "Write a Tribute Story [CTA]",
        href: "#write-tribute",
        description: "Pen your tribute to the educators who shaped your intellect and career journey at PPG",
        isCta: true,
        iconName: "PenTool"
      }
    ]
  },
  {
    title: "Career & Mentorship",
    href: "#careers",
    dropdownItems: [
      {
        title: "Find a Mentor",
        href: "#careers",
        description: "1-on-1 career guidance, mock interviews, and research advice from senior PPG alumni",
        iconName: "UserCheck"
      },
      {
        title: "Become a Mentor",
        href: "#careers",
        description: "Give back to your alma mater by guiding the next generation of PPG talent",
        isCta: true,
        iconName: "GraduationCap"
      }
    ]
  },
  {
    title: "Events & Meets",
    href: "#events",
    dropdownItems: [
      {
        title: "PPG Reunions & Milestones",
        href: "#events",
        description: "Annual alumni homecoming & batch reunions at Saravanampatti NH-209 campus grounds",
        iconName: "Calendar"
      },
      {
        title: "Webinars & Tech Talks",
        href: "#events",
        description: "Live keynote sessions by globally renowned PPG alumni architects and tech executives",
        badge: "Live Weekly",
        iconName: "Video"
      }
    ]
  }
];

export const TOP_ALUMNI_PROFILES: AlumniProfile[] = [
  {
    id: "alum-1",
    rank: 1,
    name: "Dr. K. Anandakrishnan",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "KA",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Computer Science & Engineering",
    batchYear: "Batch of 2012",
    currentRole: "VP of Cloud & AI Infrastructure",
    company: "NVIDIA Corp",
    location: "Santa Clara, CA (PPG Alumnus)",
    domain: "DeepTech / AI",
    overallScore: 98,
    starRating: 9.5,
    participatedEvents: [
      {
        id: "evt-p1-1",
        eventId: "conclave-2026",
        eventTitle: "PPG Global Alumni Leadership Conclave 2026",
        eventDate: "March 15, 2026",
        eventType: "Conclave",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Delivered presidential address on AI Systems to 600+ students & faculty"
      },
      {
        id: "evt-p1-2",
        eventId: "symp-ai-2025",
        eventTitle: "Advanced Neural Acceleration Symposium 2025",
        eventDate: "November 12, 2025",
        eventType: "Symposium",
        role: "Session Mentor",
        starBonus: 1.0,
        notes: "Mentored final year CSE students on hardware accelerator pipelines"
      },
      {
        id: "evt-p1-3",
        eventId: "reunion-2024",
        eventTitle: "Annual Saravanampatti Campus Homecoming 2024",
        eventDate: "December 20, 2024",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      },
      {
        id: "evt-p1-4",
        eventId: "hackathon-judge-2024",
        eventTitle: "PPGIT National Smart Tech Hackathon",
        eventDate: "August 18, 2024",
        eventType: "Mentorship",
        role: "Event Judge",
        starBonus: 1.0,
        notes: "Evaluated 45 hardware and software prototype submissions"
      },
      {
        id: "evt-p1-5",
        eventId: "guest-lec-distrib",
        eventTitle: "Microservices & Distributed GPU Clusters Clinic",
        eventDate: "February 10, 2024",
        eventType: "Guest Lecture",
        role: "Keynote Speaker",
        starBonus: 1.0
      }
    ],
    scorecard: {
      leadershipInnovation: 29.5,
      mentorshipContribution: 24.5,
      industryImpact: 25.0,
      almaMaterSupport: 19.0
    },
    endorsement: {
      quote: "Anandakrishnan has represented PPGIT with exemplary distinction on the global stage. His ₹50 Lakh endowment for the Advanced AI Innovation Center at PPGIT has empowered over 600 students.",
      endorsedBy: "Dr. V. Bindhu",
      designation: "Principal, PPG Institute of Technology",
      date: "August 2025"
    },
    bio: "Pioneered accelerated compute systems powering enterprise LLM pipelines. Strong advocate of empowering tier-2 engineering students with open-source systems programming and microservices mastery.",
    careerMilestones: [
      { year: "2012", title: "Graduate B.E. CSE", company: "PPG Institute of Technology" },
      { year: "2015", title: "Lead Systems Engineer", company: "Red Hat Cloud" },
      { year: "2019", title: "Senior Director AI Systems", company: "NVIDIA Corp" },
      { year: "2024", title: "VP Cloud & AI Infrastructure", company: "NVIDIA Corp" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Distributed Systems", "AI Infrastructure", "Open Source Architecture", "Silicon Valley Careers"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-2",
    rank: 2,
    name: "Sowmya Soundararajan",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "SS",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.Tech Information Technology",
    batchYear: "Batch of 2014",
    currentRole: "Chief Technology Officer & Co-Founder",
    company: "FinScale Technologies",
    location: "Bengaluru & Singapore (PPG Alumna)",
    domain: "FinTech",
    overallScore: 96,
    starRating: 8.5,
    participatedEvents: [
      {
        id: "evt-p2-1",
        eventId: "fintech-workshop-2025",
        eventTitle: "PPGIT FinTech Systems & High-Frequency Trading Workshop",
        eventDate: "October 14, 2025",
        eventType: "Workshop",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Led 3-hour intensive session on transaction routing algorithms"
      },
      {
        id: "evt-p2-2",
        eventId: "hackathon-women-2025",
        eventTitle: "PPG Women in Technology Hackathon",
        eventDate: "March 8, 2025",
        eventType: "Mentorship",
        role: "Session Mentor",
        starBonus: 1.0,
        notes: "Sponsored prize pool and mentored 8 female founder student teams"
      },
      {
        id: "evt-p2-3",
        eventId: "alumni-meet-bengaluru-2024",
        eventTitle: "PPGIT Bengaluru Chapter Annual Meet 2024",
        eventDate: "August 24, 2024",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      },
      {
        id: "evt-p2-4",
        eventId: "startups-conclave-2023",
        eventTitle: "Tamil Nadu Collegiate Startup Showcase",
        eventDate: "December 16, 2023",
        eventType: "Conclave",
        role: "Event Judge",
        starBonus: 1.0
      }
    ],
    scorecard: {
      leadershipInnovation: 29.0,
      mentorshipContribution: 24.0,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Sowmya's relentless drive during her years at PPGIT Saravanampatti has evolved into a powerhouse enterprise. She has personally mentored 50+ PPG women engineers and sponsored annual campus hackathons.",
      endorsedBy: "Dr. K. Saravanan",
      designation: "Dean of Academic Affairs, PPGIT",
      date: "September 2025"
    },
    bio: "FinTech entrepreneur whose high-throughput transaction routing engines process over $12 Billion annually across Southeast Asia and India. Passionate supporter of PPG students entering fintech.",
    careerMilestones: [
      { year: "2014", title: "B.Tech IT First Class Distinction", company: "PPG Institute of Technology" },
      { year: "2017", title: "Lead Systems Architect", company: "PayPal Singapore" },
      { year: "2020", title: "Co-Founder & CTO", company: "FinScale Technologies" },
      { year: "2024", title: "Forbes Asia 30 Under 30", company: "FinScale" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["FinTech Architecture", "Startup Fundraising", "Women in Tech", "Distributed Systems"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-3",
    rank: 3,
    name: "Karthik Subramanian",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "KS",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Mechanical Engineering",
    batchYear: "Batch of 2013",
    currentRole: "Vice President - Autonomous Propulsion",
    company: "Rivian Automotive",
    location: "Irvine, California",
    domain: "Core Engineering & Automotive",
    overallScore: 95,
    starRating: 7.5,
    participatedEvents: [
      {
        id: "evt-p3-1",
        eventId: "ev-symp-2025",
        eventTitle: "National EV & Autonomous Mobility Symposium 2025",
        eventDate: "July 20, 2025",
        eventType: "Symposium",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Delivered keynote on battery pack thermal architectures"
      },
      {
        id: "evt-p3-2",
        eventId: "formula-mentor-2024",
        eventTitle: "Formula Student PPGIT Design Review Clinic",
        eventDate: "January 18, 2024",
        eventType: "Mentorship",
        role: "Session Mentor",
        starBonus: 1.0
      },
      {
        id: "evt-p3-3",
        eventId: "reunion-mechanical-2023",
        eventTitle: "Decennial Mechanical Engineering Batch Reunion",
        eventDate: "September 30, 2023",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      }
    ],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 23.5,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Karthik's roots in PPGIT's robotics and mechanical workshop laid the foundation for his leadership in next-gen EV power trains. He returns to Saravanampatti campus annually to review student automotive prototypes.",
      endorsedBy: "Dr. R. Manikandan",
      designation: "Head of Mechanical Engineering, PPGIT",
      date: "July 2025"
    },
    bio: "Key architect behind electric powertrain efficiency breakthroughs. Former lead powertrain engineer at Tesla and Ford Innovation Labs. Fostered PPGIT's Formula Student electric vehicle initiative.",
    careerMilestones: [
      { year: "2013", title: "B.E. Mechanical", company: "PPG Institute of Technology" },
      { year: "2016", title: "M.S. Automotive Systems", company: "University of Michigan" },
      { year: "2019", title: "Senior Powertrain Lead", company: "Tesla Motors" },
      { year: "2023", title: "VP Autonomous Propulsion", company: "Rivian" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["EV Battery Architecture", "Mechanical Simulation", "Automotive Careers"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-4",
    rank: 4,
    name: "Dr. Malathi Ranganathan",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "MR",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Biomedical Engineering",
    batchYear: "Batch of 2012",
    currentRole: "Director of Medical Robotics & Healthcare Systems",
    company: "Siemens Healthineers",
    location: "Bengaluru & Erlangen, Germany",
    domain: "DeepTech / AI",
    overallScore: 95,
    starRating: 6.5,
    participatedEvents: [
      {
        id: "evt-p4-1",
        eventId: "biomed-conclave-2025",
        eventTitle: "PPG International Healthcare & Robotics Conclave",
        eventDate: "June 25, 2025",
        eventType: "Conclave",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Chaired surgical robotics session and reviewed biomedical student labs"
      },
      {
        id: "evt-p4-2",
        eventId: "healthcare-ai-webinar",
        eventTitle: "Next-Gen AI Diagnostics & Telemedicine Masterclass",
        eventDate: "February 12, 2025",
        eventType: "Guest Lecture",
        role: "Session Mentor",
        starBonus: 1.0
      },
      {
        id: "evt-p4-3",
        eventId: "reunion-2023",
        eventTitle: "PPGIT Silver Jubilation & Alumni Gala",
        eventDate: "August 15, 2023",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      }
    ],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 24.5,
      industryImpact: 24.0,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "From PPGIT's state-of-the-art Biomedical labs to heading robotic surgical systems globally, Dr. Malathi symbolizes the highest standard of PPG engineering excellence.",
      endorsedBy: "Dr. S. Kavitha",
      designation: "Head of Biomedical Engineering, PPGIT",
      date: "June 2025"
    },
    bio: "Pioneered minimally invasive robotic surgical guidance modules and AI diagnostic systems. Active contributor to PPG's hospital and healthcare research initiatives.",
    careerMilestones: [
      { year: "2012", title: "B.E. Biomedical First Rank", company: "PPG Institute of Technology" },
      { year: "2016", title: "PhD Biomedical Robotics", company: "TU Munich" },
      { year: "2020", title: "Principal Medical Systems Architect", company: "Siemens Healthineers" },
      { year: "2024", title: "Director Medical Robotics", company: "Siemens Healthineers" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Biomedical Engineering", "Healthcare AI", "German Higher Education"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-5",
    rank: 5,
    name: "Vignesh Velmurugan",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "VV",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Computer Science & Engineering",
    batchYear: "Batch of 2020",
    currentRole: "Co-Founder & Chief Product Officer",
    company: "DeskStream (SaaS Unicorn)",
    location: "San Francisco, CA & Bengaluru",
    domain: "Enterprise SaaS",
    overallScore: 94,
    starRating: 5.5,
    participatedEvents: [
      {
        id: "evt-p5-1",
        eventId: "saas-bootcamp-2025",
        eventTitle: "PPGIT SaaS Founders Bootcamp & Demo Day",
        eventDate: "August 22, 2025",
        eventType: "Workshop",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Shared venture-scaling lessons with 40 student startup teams"
      },
      {
        id: "evt-p5-2",
        eventId: "hackathon-mentor-2024",
        eventTitle: "Saravanampatti 24-Hour Code Sprint",
        eventDate: "October 05, 2024",
        eventType: "Mentorship",
        role: "Session Mentor",
        starBonus: 1.0
      }
    ],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 23.0,
      industryImpact: 24.0,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Vignesh's rise from PPGIT hackathon leader to building an enterprise SaaS platform with over 10,000 customers worldwide inspires every PPG engineer.",
      endorsedBy: "Dr. V. Bindhu",
      designation: "Principal, PPG Institute of Technology",
      date: "October 2025"
    },
    bio: "Built DeskStream into a market-leading customer workflow suite. Passionate about empowering PPGIT engineering graduates to build venture-backed global SaaS startups.",
    careerMilestones: [
      { year: "2020", title: "B.E. CSE First Class", company: "PPG Institute of Technology" },
      { year: "2021", title: "Senior Product Analyst", company: "Freshworks" },
      { year: "2023", title: "Co-Founder & CPO", company: "DeskStream" },
      { year: "2025", title: "Series A Tech Award", company: "DeskStream" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Product Management", "SaaS Growth", "Y Combinator Prep", "Seed Pitching"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-6",
    rank: 6,
    name: "Dr. Haripriya Natarajan",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "HN",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Electronics & Communication",
    batchYear: "Batch of 2013",
    currentRole: "Lead Flight Avionics & Satellite Systems Architect",
    company: "ISRO Space Applications Centre",
    location: "Bengaluru & Thiruvananthapuram",
    domain: "Aerospace",
    overallScore: 94,
    starRating: 4.5,
    participatedEvents: [
      {
        id: "evt-p6-1",
        eventId: "space-symp-2025",
        eventTitle: "PPG National Space Technology & Avionics Symposium",
        eventDate: "April 11, 2025",
        eventType: "Symposium",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Delivered lecture on ISRO interplanetary observation systems"
      },
      {
        id: "evt-p6-2",
        eventId: "reunion-ece-2024",
        eventTitle: "ECE Department Saravanampatti Homecoming",
        eventDate: "November 28, 2024",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      }
    ],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.5,
      industryImpact: 24.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Dr. Haripriya's deep dedication to signal processing during her PPGIT days paved the way for her crucial contributions to national aerospace telecommand systems.",
      endorsedBy: "Prof. T. Arunkumar",
      designation: "Head of ECE Department, PPGIT",
      date: "May 2025"
    },
    bio: "Key contributor to flight software telemetry and telemetry tracking modules for interplanetary observation satellites. Regular keynote speaker at PPGIT tech symposia.",
    careerMilestones: [
      { year: "2013", title: "B.E. ECE Gold Medalist", company: "PPG Institute of Technology" },
      { year: "2017", title: "M.Tech & PhD Avionics", company: "IISc Bengaluru" },
      { year: "2021", title: "Lead Satellite Telemetry Specialist", company: "ISRO SAC" },
      { year: "2025", title: "Senior Flight Systems Architect", company: "ISRO SAC" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Aerospace Engineering", "Embedded Avionics", "National Research Fellowships"],
    featured: true,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-7",
    rank: 7,
    name: "Ramesh Krishnan",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "RK",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Electrical & Electronics Engineering",
    batchYear: "Batch of 2011",
    currentRole: "Founder & Managing Director",
    company: "Kongu Microgrid & Clean Energy",
    location: "Coimbatore, Tamil Nadu",
    domain: "Core Engineering & Automotive",
    overallScore: 93,
    starRating: 4.0,
    participatedEvents: [
      {
        id: "evt-p7-1",
        eventId: "cleantech-conclave-2025",
        eventTitle: "PPG Clean Energy & Microgrid Industrial Conclave",
        eventDate: "January 20, 2025",
        eventType: "Conclave",
        role: "Event Judge",
        starBonus: 1.0,
        notes: "Evaluated green energy prototypes and offered internship slots"
      },
      {
        id: "evt-p7-2",
        eventId: "eee-homecoming-2024",
        eventTitle: "Annual PPGIT EEE Alumni Gathering",
        eventDate: "June 14, 2024",
        eventType: "Reunion",
        role: "Attendee",
        starBonus: 0.5
      }
    ],
    scorecard: {
      leadershipInnovation: 27.5,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Ramesh built a sustainable industrial clean energy enterprise providing employment to over 350 local engineering graduates, demonstrating the entrepreneurial DNA nurtured at PPGIT.",
      endorsedBy: "Dr. V. Bindhu",
      designation: "Principal, PPG Institute of Technology",
      date: "September 2025"
    },
    bio: "Engineered solar microgrids reducing carbon emissions for 200+ textile and engineering industrial units across the Coimbatore-Tirupur corridor.",
    careerMilestones: [
      { year: "2011", title: "B.E. Electrical & Electronics", company: "PPG Institute of Technology" },
      { year: "2015", title: "Incorporated Kongu CleanTech", company: "Coimbatore" },
      { year: "2020", title: "Best Green Entrepreneur", company: "CII Tamil Nadu" },
      { year: "2024", title: "250 MW Clean Capacity Milestone", company: "Kongu Microgrid" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Renewable Energy", "Startup Operations", "Industrial Management"],
    featured: false,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-8",
    rank: 8,
    name: "Pooja Balachandar",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "PB",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Computer Science & Engineering",
    batchYear: "Batch of 2016",
    currentRole: "Staff AI Research Scientist",
    company: "Google DeepMind Health",
    location: "London, UK & Saravanampatti native",
    domain: "DeepTech / AI",
    overallScore: 93,
    starRating: 3.5,
    participatedEvents: [
      {
        id: "evt-p8-1",
        eventId: "ai-health-webinar-2025",
        eventTitle: "PPG Global AI in Healthcare Masterclass",
        eventDate: "March 02, 2025",
        eventType: "Guest Lecture",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Live streaming lecture from London on DeepMind health predictive models"
      }
    ],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.0,
      industryImpact: 24.0,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Pooja's foundational machine learning projects at PPGIT set the course for her current world-renowned research in clinical predictive neural models.",
      endorsedBy: "Dr. V. Bindhu",
      designation: "Principal, PPG Institute of Technology",
      date: "November 2025"
    },
    bio: "Developing deep learning computer vision algorithms for non-invasive cardiovascular and retinal diagnosis. Actively conducts virtual AI seminars for PPG students.",
    careerMilestones: [
      { year: "2016", title: "B.E. CSE First Class with Honors", company: "PPG Institute of Technology" },
      { year: "2019", title: "M.S. Artificial Intelligence", company: "University of Edinburgh" },
      { year: "2022", title: "Senior AI Researcher", company: "DeepMind" },
      { year: "2025", title: "Staff AI Scientist", company: "Google DeepMind Health" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Medical AI", "Computer Vision", "Overseas MS & Scholarships"],
    featured: false,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-9",
    rank: 9,
    name: "Arunachalam Murugan",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "AM",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Mechatronics Engineering",
    batchYear: "Batch of 2015",
    currentRole: "Founder & CEO",
    company: "AgriPulse Sensor Labs",
    location: "Coimbatore & Pollachi",
    domain: "Core Engineering & Automotive",
    overallScore: 92,
    starRating: 2.5,
    participatedEvents: [
      {
        id: "evt-p9-1",
        eventId: "agtech-clinic-2024",
        eventTitle: "PPGIT AgriTech & Smart Farming Sensor Showcase",
        eventDate: "September 09, 2024",
        eventType: "Mentorship",
        role: "Session Mentor",
        starBonus: 1.0,
        notes: "Mentored mechatronics students in IoT soil sensor firmware"
      }
    ],
    scorecard: {
      leadershipInnovation: 27.0,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Arunachalam merged the agricultural roots of the Kongu region with smart IoT sensor technology first tested in PPGIT's mechatronics laboratories.",
      endorsedBy: "Dr. R. Manikandan",
      designation: "Head of Mechatronics & Mechanical, PPGIT",
      date: "July 2025"
    },
    bio: "Created soil biosensors utilized by 20,000+ farmers across Tamil Nadu, dramatically improving precision water conservation and organic fertilizer efficiency.",
    careerMilestones: [
      { year: "2015", title: "B.E. Mechatronics", company: "PPG Institute of Technology" },
      { year: "2018", title: "Incubated AgriPulse Labs", company: "Saravanampatti" },
      { year: "2022", title: "National AgriTech Innovation Award", company: "Govt of India" },
      { year: "2025", title: "Series A Expansion", company: "AgriPulse Labs" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Bio-Sensors", "IoT Hardware", "AgTech Startups"],
    featured: false,
    linkedinUrl: "https://linkedin.com"
  },
  {
    id: "alum-10",
    rank: 10,
    name: "Deepa Swaminathan",
    avatarUrl: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "DS",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Electronics & Communication",
    batchYear: "Batch of 2014",
    currentRole: "Director of Silicon Firmware",
    company: "Qualcomm Wireless",
    location: "San Diego, CA & Chennai",
    domain: "Semiconductors",
    overallScore: 92,
    starRating: 1.5,
    participatedEvents: [
      {
        id: "evt-p10-1",
        eventId: "embedded-clinic-2024",
        eventTitle: "PPG 5G Silicon Firmware & Embedded RTOS Clinic",
        eventDate: "November 08, 2024",
        eventType: "Guest Lecture",
        role: "Keynote Speaker",
        starBonus: 1.0,
        notes: "Conducted technical demo on modem firmware architectures"
      }
    ],
    scorecard: {
      leadershipInnovation: 27.5,
      mentorshipContribution: 23.0,
      industryImpact: 23.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Deepa's analytical brilliance was evident from her very first year in PPGIT's embedded systems labs. She continues to fund lab equipment grants for student projects.",
      endorsedBy: "Prof. T. Arunkumar",
      designation: "Head of ECE Department, PPGIT",
      date: "October 2025"
    },
    bio: "Directs embedded firmware teams developing 5G modem silicon for top smartphone and smart automotive clients globally.",
    careerMilestones: [
      { year: "2014", title: "B.E. ECE Honors", company: "PPG Institute of Technology" },
      { year: "2017", title: "Staff Firmware Engineer", company: "Broadcom" },
      { year: "2021", title: "Principal Architect", company: "Qualcomm" },
      { year: "2024", title: "Director Silicon Firmware", company: "Qualcomm Wireless" }
    ],
    mentorshipAvailable: false,
    mentorshipAreas: ["Embedded C++", "RTOS", "Modem Architecture"],
    featured: false,
    linkedinUrl: "https://linkedin.com"
  }
];

export const STAFF_TRIBUTES: StaffTributePost[] = [
  {
    id: "trib-1",
    professorName: "Dr. V. Bindhu",
    professorTitle: "Principal & Professor of Electronics",
    department: "Department of ECE & Administration",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    authorName: "Venkatramani G.",
    authorBatch: "B.E. CSE '14",
    authorDegree: "B.E. CSE",
    authorCompany: "Director of Engineering, PPG Alum",
    authorInitials: "VG",
    tributeStory: "I will never forget Dr. Bindhu ma'am's dedication to student excellence at PPGIT Saravanampatti campus. She encouraged our batch to participate in national hackathons even when we had doubts about our skills. She would personally review our presentation slides in the main seminar hall after regular college hours, pushing us to articulate complex engineering concepts with clarity and confidence. The culture of discipline, academic rigor, and boundless encouragement she built at PPGIT is the foundation upon which my entire tech leadership career rests.",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=80",
    throwbackPhotoUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=80",
    celebrationCount: 284,
    userCelebrated: false,
    date: "2 days ago",
    tags: ["PPGITLegend", "PrincipalMentor", "SaravanampattiMemories"]
  },
  {
    id: "trib-2",
    professorName: "Dr. K. Saravanan",
    professorTitle: "Professor & Dean of Academic Affairs",
    department: "Department of Computer Science & Engineering",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    authorName: "Meenakshi Sridhar",
    authorBatch: "B.Tech IT '16",
    authorDegree: "B.Tech IT",
    authorCompany: "VP Sustainability, BioClean Tech Singapore",
    authorInitials: "MS",
    tributeStory: "At PPGIT Saravanampatti campus, Dr. Saravanan sir didn't just teach algorithms and database management; he taught us how to think like system architects. When our team was building our final-year campus automation project, we ran out of cloud hosting credits. He arranged server infrastructure from the department's dedicated laboratory and stayed until 8 PM ensuring our database queries were optimized. He always said: 'A PPG engineer must never compromise on code quality.' That lesson stays with me every single day.",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
    throwbackPhotoUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
    celebrationCount: 198,
    userCelebrated: true,
    date: "4 days ago",
    tags: ["PPGITFamily", "CSEMentors", "CampusNostalgia"]
  },
  {
    id: "trib-3",
    professorName: "Dr. R. Manikandan",
    professorTitle: "Head of Mechanical & Mechatronics Engineering",
    department: "Department of Mechanical Engineering",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    authorName: "Dhanasekar Palaniswamy",
    authorBatch: "B.E. Mechatronics '15",
    authorDegree: "B.E. Mechatronics",
    authorCompany: "Head of Robotics, GreyOrange",
    authorInitials: "DP",
    tributeStory: "The mechanical and robotics workshops at PPGIT along Sathy Road were our second home. Manikandan sir would stand beside the CNC machines and robotic arm stations, showing us how precision tolerances make or break industrial equipment. He always linked classroom theory to real industry challenges in Coimbatore's manufacturing corridor. When we built our solar electric vehicle prototype for the inter-collegiate expo, his hands-on guidance was indispensable. A true engineer and an unforgettable teacher.",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
    throwbackPhotoUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
    celebrationCount: 247,
    userCelebrated: false,
    date: "1 week ago",
    tags: ["PPGMechatronics", "HandsOnEngineering", "SathyRoadCampus"]
  },
  {
    id: "trib-4",
    professorName: "Dr. V. Bindhu",
    professorTitle: "Principal & Academic Mentor",
    department: "Department of Electronics & Communication Engineering",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    authorName: "Keerthana Natarajan",
    authorBatch: "B.E. ECE '21",
    authorDegree: "B.E. ECE",
    authorCompany: "Senior Hardware Engineer, Qualcomm",
    authorInitials: "KN",
    tributeStory: "Dr. Bindhu madam transformed PPGIT into a buzzing vibrant center of technical growth and engineering innovation. Her open-door policy meant any student could walk into the principal's office to discuss technical ideas, from national hackathons to patent filings. She taught us that true engineering leadership comes with humility, precision, and persistent curiosity. Every hardware architecture milestone I achieve today reminds me of the confidence she instilled in us during our college days.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
    throwbackPhotoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
    celebrationCount: 312,
    userCelebrated: false,
    date: "1 week ago",
    tags: ["PPGITPride", "BindhuMadam", "EngineeringMemories"]
  }
];

export const PLATFORM_NOTIFICATIONS: PlatformNotification[] = [
  {
    id: "notif-1",
    title: "New Staff Tribute Published",
    description: "Venkatramani G. (PPGIT '14) published an emotional tribute to Dr. V. Bindhu.",
    time: "2 hours ago",
    read: false,
    type: "tribute"
  },
  {
    id: "notif-2",
    title: "PPG Executive Referral Open",
    description: "NVIDIA VP Anandakrishnan opened 3 senior cloud & AI systems referral positions for PPG alumni.",
    time: "5 hours ago",
    read: false,
    type: "referral"
  },
  {
    id: "notif-3",
    title: "PPG Global Alumni Meet 2026",
    description: "Registrations opened for the Annual PPG Alumni Homecoming at Saravanampatti campus.",
    time: "1 day ago",
    read: true,
    type: "event"
  }
];
