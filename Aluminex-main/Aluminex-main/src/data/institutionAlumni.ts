import { AlumniProfile } from "@/types/alumnex";

export const INSTITUTION_ALUMNI_PROFILES: AlumniProfile[] = [
  // ==========================================
  // 0. Featured Alumnus (PPG Institute of Technology)
  // ==========================================
  {
    id: "custom-alumni-1789730253356-ik2fb",
    rank: 1,
    name: "Jegankumar Perumal",
    avatarUrl: "https://fqgfc6snwj4fe1fw.public.blob.vercel-storage.com/avatars/custom-alumni-1789730253356-ik2fb-1792759738876.jpeg",
    image: "https://fqgfc6snwj4fe1fw.public.blob.vercel-storage.com/avatars/custom-alumni-1789730253356-ik2fb-1792759738876.jpeg",
    fallbackInitials: "JP",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Computer Science & Engineering",
    batchYear: "Batch of 2023",
    currentRole: "Founder",
    company: "Tech Key Monk",
    location: "Coimbatore, Tamil Nadu",
    domain: "Enterprise SaaS",
    overallScore: 88,
    starRating: 0,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 26,
      mentorshipContribution: 22,
      industryImpact: 22,
      almaMaterSupport: 18,
    },
    endorsement: {
      quote: "",
      endorsedBy: "",
      designation: "",
      date: "",
    },
    bio: "Jegankumar Perumal graduated from PPGIT (Engineering) in 2023 and currently works as founder at Tech Key Monk. Open to alumni networking and student mentorship.",
    careerMilestones: [
      { year: "2023", title: "Graduate B.E. CSE", company: "PPG Institute of Technology" },
      { year: "2024", title: "Founder", company: "Tech Key Monk" },
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Full-Stack Engineering", "Startup Founding", "Product Architecture"],
    featured: true,
  },
  // ==========================================
  // 1. PPG Institute of Technology (ppgit)
  // ==========================================
  {
    id: "alum-ppgit-1",
    rank: 1,
    name: "Dr. K. Anandakrishnan",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "KA",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Computer Science & Engineering",
    batchYear: "Batch of 2012",
    currentRole: "VP of Cloud & AI Infrastructure",
    company: "NVIDIA Corp",
    location: "Santa Clara, CA & Coimbatore native",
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
      }
    ],
    scorecard: {
      leadershipInnovation: 29.5,
      mentorshipContribution: 24.5,
      industryImpact: 25.0,
      almaMaterSupport: 19.0
    },
    endorsement: {
      quote: "Anandakrishnan has represented PPGIT with exemplary distinction on the global stage. His endowment for the Advanced AI Innovation Center at PPGIT has empowered hundreds of engineering students.",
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
    featured: true
  },
  {
    id: "alum-ppgit-2",
    rank: 2,
    name: "Sowmya Soundararajan",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "SS",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.Tech Information Technology",
    batchYear: "Batch of 2014",
    currentRole: "Chief Technology Officer & Co-Founder",
    company: "FinScale Technologies",
    location: "Bengaluru & Singapore",
    domain: "FinTech",
    overallScore: 96,
    starRating: 8.5,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 24.0,
      industryImpact: 24.5,
      almaMaterSupport: 19.0
    },
    endorsement: {
      quote: "Sowmya's relentless drive for architectural elegance made her an exemplary engineering student at PPGIT, now leading a multi-national FinTech scaleup.",
      endorsedBy: "Dr. V. Bindhu",
      designation: "Principal, PPG Institute of Technology",
      date: "May 2025"
    },
    bio: "Architecting high-frequency payment gateways processing $2B+ annually. Passionate about guiding young female engineers into high-growth tech leadership.",
    careerMilestones: [
      { year: "2014", title: "B.Tech IT Gold Medalist", company: "PPG Institute of Technology" },
      { year: "2018", title: "Staff Architect", company: "Razorpay" },
      { year: "2022", title: "CTO & Co-Founder", company: "FinScale Technologies" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["FinTech Architecture", "Women in Tech Leadership", "Startup Scaling"],
    featured: true
  },
  {
    id: "alum-ppgit-3",
    rank: 3,
    name: "Karthik Subramanian",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "KS",
    collegeId: "ppgit",
    collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT",
    degree: "B.E. Mechatronics Engineering",
    batchYear: "Batch of 2013",
    currentRole: "VP of Autonomous Propulsion & EV Battery Systems",
    company: "Rivian Automotive",
    location: "Bengaluru / US Hybrid",
    domain: "Core Engineering & Automotive",
    overallScore: 95,
    starRating: 7.5,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.5,
      industryImpact: 25.0,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Karthik's robotics capstone at PPGIT set a benchmark for industry collaboration in electric vehicle powertrain engineering.",
      endorsedBy: "Dr. K. Senthil",
      designation: "Head of Mechatronics, PPGIT",
      date: "October 2025"
    },
    bio: "Pioneering battery management firmware for next-generation electric vehicles. Mentors PPG students in robotics, firmware testing, and core automotive software.",
    careerMilestones: [
      { year: "2013", title: "Graduate B.E. Mechatronics", company: "PPG Institute of Technology" },
      { year: "2017", title: "Senior Firmware Architect", company: "Tesla Motors" },
      { year: "2023", title: "VP Autonomous Propulsion", company: "Rivian Automotive" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["EV Powertrains", "Embedded Systems", "Hardware-Software Integration"],
    featured: false
  },

  // ==========================================
  // 3. PPG College of Physiotherapy (ppgcp)
  // ==========================================
  {
    id: "alum-ppgcp-1",
    rank: 1,
    name: "Dr. Nivetha Balasubramanian, MPT",
    avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "NB",
    collegeId: "ppgcp",
    collegeName: "PPG College of Physiotherapy",
    collegeShort: "PPG Physiotherapy",
    degree: "MPT in Sports Physiotherapy & Rehabilitation",
    batchYear: "Batch of 2012",
    currentRole: "Lead Sports Physiotherapist & Rehabilitation Consultant",
    company: "BCCI National Cricket Academy & Apollo Hospitals",
    location: "Bengaluru, Karnataka",
    domain: "Healthcare",
    overallScore: 97,
    starRating: 9.2,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 29.0,
      mentorshipContribution: 24.5,
      industryImpact: 25.0,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Dr. Nivetha's clinical precision and sports biomechanics mastery gained during her MPT at PPG College of Physiotherapy made her a trusted name for elite international athletes.",
      endorsedBy: "Dr. S. Karthikeyan, MPT",
      designation: "Principal, PPG College of Physiotherapy",
      date: "November 2025"
    },
    bio: "Head physiotherapist for national athletic contingents and Olympic aspirants. Has treated over 5,000 professional sports injuries and mentors physiotherapy interns at PPG.",
    careerMilestones: [
      { year: "2012", title: "MPT Sports Gold Medalist", company: "PPG College of Physiotherapy" },
      { year: "2016", title: "Senior Consultant Physiotherapist", company: "Apollo Specialty" },
      { year: "2021", title: "Lead Sports Physiotherapist", company: "BCCI NCA" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Sports Rehabilitation", "Musculoskeletal Ultrasound", "Clinical Fellowship Guidance"],
    featured: true
  },
  {
    id: "alum-ppgcp-2",
    rank: 2,
    name: "Dr. Suresh Chandran, BPT",
    avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "SC",
    collegeId: "ppgcp",
    collegeName: "PPG College of Physiotherapy",
    collegeShort: "PPG Physiotherapy",
    degree: "Bachelor of Physiotherapy (BPT)",
    batchYear: "Batch of 2015",
    currentRole: "Chief Neurological Rehabilitation Specialist",
    company: "Manipal Health Enterprises",
    location: "Bengaluru & Coimbatore",
    domain: "Healthcare",
    overallScore: 93,
    starRating: 8.0,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Suresh's dedication to stroke and spinal trauma recovery demonstrates the compassionate clinical excellence nurtured at PPG College of Physiotherapy.",
      endorsedBy: "Dr. S. Karthikeyan, MPT",
      designation: "Principal, PPG College of Physiotherapy",
      date: "August 2025"
    },
    bio: "Specializing in robotic gait training and post-stroke motor recovery. Founded community rehabilitation camps across Western Tamil Nadu.",
    careerMilestones: [
      { year: "2015", title: "BPT Graduate", company: "PPG College of Physiotherapy" },
      { year: "2019", title: "Neuro Rehab In-Charge", company: "KMCH Coimbatore" },
      { year: "2024", title: "Chief Neuro Specialist", company: "Manipal Hospitals" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Neuro-Rehabilitation", "Gait Training Protocols", "Clinical Practice Setup"],
    featured: false
  },

  // ==========================================
  // 4. PPG College of Nursing (ppgcn)
  // ==========================================
  {
    id: "alum-ppgcn-1",
    rank: 1,
    name: "Sister Mary Varghese, RN",
    avatarUrl: "https://images.unsplash.com/photo-1594824813511-189f76a5b6c3?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "MV",
    collegeId: "ppgcn",
    collegeName: "PPG College of Nursing",
    collegeShort: "PPG Nursing",
    degree: "M.Sc in Critical Care Nursing",
    batchYear: "Batch of 2011",
    currentRole: "Director of Clinical Nursing & Patient Safety",
    company: "Cleveland Clinic Abu Dhabi",
    location: "Abu Dhabi, UAE",
    domain: "Healthcare",
    overallScore: 98,
    starRating: 9.6,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 29.5,
      mentorshipContribution: 25.0,
      industryImpact: 25.0,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Sister Mary's outstanding leadership in critical care nursing reflects the highest humanitarian ideals instilled at PPG College of Nursing.",
      endorsedBy: "Prof. Elizabeth Samuel",
      designation: "Principal, PPG College of Nursing",
      date: "September 2025"
    },
    bio: "Heading a team of 450+ specialized intensive care nurses. Spearheaded JCI accreditation protocols and supports international nursing licensing for PPG graduates.",
    careerMilestones: [
      { year: "2011", title: "M.Sc Nursing University Rank", company: "PPG College of Nursing" },
      { year: "2016", title: "ICU Nurse Supervisor", company: "Apollo Chennai" },
      { year: "2022", title: "Director of Clinical Nursing", company: "Cleveland Clinic Abu Dhabi" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["International Nursing Licensing (NCLEX, HAAD)", "ICU Protocols", "Hospital Management"],
    featured: true
  },
  {
    id: "alum-ppgcn-2",
    rank: 2,
    name: "Shalini Premkumar, RN",
    avatarUrl: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "SP",
    collegeId: "ppgcn",
    collegeName: "PPG College of Nursing",
    collegeShort: "PPG Nursing",
    degree: "B.Sc in Nursing",
    batchYear: "Batch of 2015",
    currentRole: "Senior Nursing Officer & Infection Control Lead",
    company: "Christian Medical College (CMC) Vellore",
    location: "Vellore, Tamil Nadu",
    domain: "Healthcare",
    overallScore: 94,
    starRating: 8.4,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 24.0,
      industryImpact: 23.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Shalini's rigorous clinical ethics and epidemiological vigilance at CMC Vellore represent the core training of PPG College of Nursing.",
      endorsedBy: "Prof. Elizabeth Samuel",
      designation: "Principal, PPG College of Nursing",
      date: "June 2025"
    },
    bio: "Pioneered automated infection surveillance in tertiary surgical wards. Trains young nursing graduates on emergency resuscitation and patient advocacy.",
    careerMilestones: [
      { year: "2015", title: "B.Sc Nursing Graduate", company: "PPG College of Nursing" },
      { year: "2019", title: "Infection Control Specialist", company: "CMC Vellore" },
      { year: "2024", title: "Senior Nursing Officer", company: "CMC Vellore" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Clinical Nursing Standards", "Infection Control", "Government Nursing Recruitment"],
    featured: false
  },

  // ==========================================
  // 5. PPG Institute of Allied Health Science (ppgiahs)
  // ==========================================
  {
    id: "alum-ppgiahs-1",
    rank: 1,
    name: "Dr. Arun Prasath",
    avatarUrl: "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "AP",
    collegeId: "ppgiahs",
    collegeName: "PPG Institute of Allied Health Science",
    collegeShort: "PPG Allied Health",
    degree: "B.Sc Cardio-Pulmonary Perfusion Care Technology",
    batchYear: "Batch of 2018",
    currentRole: "Senior Chief Perfusionist & Cardiac Tech Specialist",
    company: "Narayana Institute of Cardiac Sciences",
    location: "Bengaluru, Karnataka",
    domain: "Healthcare",
    overallScore: 96,
    starRating: 9.1,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 24.5,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Arun's mastery over extracorporeal life support systems during complex heart transplants speaks to the clinical excellence of PPG Institute of Allied Health Science.",
      endorsedBy: "Dr. K. Manoharan",
      designation: "Dean, PPG Institute of Allied Health Science",
      date: "October 2025"
    },
    bio: "Operated heart-lung machines for over 1,800 open-heart pediatric and adult cardiac surgeries. Conducts simulated perfusion workshops for allied health students.",
    careerMilestones: [
      { year: "2018", title: "B.Sc Cardiac Perfusion Top Rank", company: "PPG Institute of Allied Health Science" },
      { year: "2021", title: "Senior Perfusionist", company: "Fortis Escorts Heart Institute" },
      { year: "2025", title: "Chief Perfusionist", company: "Narayana Health" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Extracorporeal Membrane Oxygenation (ECMO)", "Cardiac Surgery Perfusion", "Allied Health Career Paths"],
    featured: true
  },
  {
    id: "alum-ppgiahs-2",
    rank: 2,
    name: "Deepa Senthilnathan",
    avatarUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "DS",
    collegeId: "ppgiahs",
    collegeName: "PPG Institute of Allied Health Science",
    collegeShort: "PPG Allied Health",
    degree: "B.Sc Radiography & Medical Imaging Technology",
    batchYear: "Batch of 2019",
    currentRole: "Lead MRI & Advanced Neuro-Imaging Technologist",
    company: "Kovai Medical Center & Hospital (KMCH)",
    location: "Coimbatore, Tamil Nadu",
    domain: "Healthcare",
    overallScore: 93,
    starRating: 8.2,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Deepa's precision in functional neuro-MRI acquisitions earned accolades from senior radiologists across South India.",
      endorsedBy: "Dr. K. Manoharan",
      designation: "Dean, PPG Institute of Allied Health Science",
      date: "July 2025"
    },
    bio: "Specializing in high-field 3T MRI sequences and vascular angiography. Mentors PPG students during clinical hospital rotations.",
    careerMilestones: [
      { year: "2019", title: "B.Sc Radiography", company: "PPG Institute of Allied Health Science" },
      { year: "2022", title: "Senior MRI Technologist", company: "KMCH" },
      { year: "2025", title: "Lead Imaging Specialist", company: "KMCH" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Advanced MRI Protocols", "Radiation Safety", "Diagnostic Imaging Certifications"],
    featured: false
  },

  // ==========================================
  // 6. PPG College of Education (ppgce)
  // ==========================================
  {
    id: "alum-ppgce-1",
    rank: 1,
    name: "Dr. Radhika Sundaram",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "RS",
    collegeId: "ppgce",
    collegeName: "PPG College of Education",
    collegeShort: "PPG Education",
    degree: "M.Ed in Educational Leadership & Policy",
    batchYear: "Batch of 2013",
    currentRole: "Associate Professor & Head of Teacher Pedagogy",
    company: "Regional Institute of Education (NCERT)",
    location: "Mysuru & New Delhi",
    domain: "Education & Pedagogy",
    overallScore: 97,
    starRating: 9.3,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 29.0,
      mentorshipContribution: 25.0,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Dr. Radhika's research into foundational literacy frameworks has reshaped national curriculum guidelines, embodying the pedagogical rigor of PPG College of Education.",
      endorsedBy: "Dr. N. Meenakshi",
      designation: "Principal, PPG College of Education",
      date: "August 2025"
    },
    bio: "Key contributor to national teacher evaluation frameworks. Authored 14 peer-reviewed books on progressive pedagogy and child cognitive development.",
    careerMilestones: [
      { year: "2013", title: "M.Ed University Gold Medal", company: "PPG College of Education" },
      { year: "2017", title: "PhD in Educational Psychology", company: "University of Madras" },
      { year: "2023", title: "Associate Professor Pedagogy", company: "NCERT" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Teacher Educator Careers", "Curriculum Design", "NET/SET Coaching", "Pedagogical Research"],
    featured: true
  },
  {
    id: "alum-ppgce-2",
    rank: 2,
    name: "Balaji Narayanan",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "BN",
    collegeId: "ppgce",
    collegeName: "PPG College of Education",
    collegeShort: "PPG Education",
    degree: "Bachelor of Education (B.Ed Physical Sciences)",
    batchYear: "Batch of 2016",
    currentRole: "Dean of Academic Innovation & STEM Pedagogy",
    company: "Kendriya Vidyalaya Sangathan",
    location: "Chennai, Tamil Nadu",
    domain: "Education & Pedagogy",
    overallScore: 93,
    starRating: 8.1,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.0,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Balaji's experiential STEM labs inspired over 10,000 students to take up pure science careers.",
      endorsedBy: "Dr. N. Meenakshi",
      designation: "Principal, PPG College of Education",
      date: "May 2025"
    },
    bio: "National Awardee for innovative classroom teaching. Mentors B.Ed teacher candidates on gamified learning methodologies.",
    careerMilestones: [
      { year: "2016", title: "B.Ed Graduate", company: "PPG College of Education" },
      { year: "2020", title: "Post Graduate Teacher Physics", company: "KVS" },
      { year: "2024", title: "Dean of Academic Innovation", company: "KVS Regional Office" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Interactive Science Pedagogy", "School Leadership", "EdTech Integration"],
    featured: false
  },

  // ==========================================
  // 7. PPG College of Pharmacy (ppgcpharm)
  // ==========================================
  {
    id: "alum-ppgcpharm-1",
    rank: 1,
    name: "Dr. Vigneshwaran K., Pharm.D",
    avatarUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "VK",
    collegeId: "ppgcpharm",
    collegeName: "PPG College of Pharmacy",
    collegeShort: "PPG Pharmacy",
    degree: "Doctor of Pharmacy (Pharm.D)",
    batchYear: "Batch of 2018",
    currentRole: "Director of Global Regulatory Affairs & Drug Safety",
    company: "Novartis Pharma",
    location: "Basel, Switzerland & Hyderabad",
    domain: "Pharma & Life Sciences",
    overallScore: 98,
    starRating: 9.4,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 29.5,
      mentorshipContribution: 24.5,
      industryImpact: 25.0,
      almaMaterSupport: 19.0
    },
    endorsement: {
      quote: "Dr. Vigneshwaran's clinical pharmacology expertise and dedication to pharmacovigilance during his Pharm.D days at PPG College of Pharmacy positioned him at the helm of global regulatory compliance.",
      endorsedBy: "Dr. M. Ramanathan",
      designation: "Principal, PPG College of Pharmacy",
      date: "September 2025"
    },
    bio: "Led FDA and EMA drug approval filings for novel cardiovascular therapeutics. Conducts regular masterclasses on global clinical trials for PPG pharmacy scholars.",
    careerMilestones: [
      { year: "2018", title: "Pharm.D Distinction", company: "PPG College of Pharmacy" },
      { year: "2021", title: "Lead Clinical Pharmacologist", company: "IQVIA" },
      { year: "2025", title: "Director Global Regulatory Affairs", company: "Novartis" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Clinical Drug Trials", "FDA/EMA Regulatory Affairs", "Pharmacovigilance Careers"],
    featured: true
  },
  {
    id: "alum-ppgcpharm-2",
    rank: 2,
    name: "Sangeetha Murugesan",
    avatarUrl: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "SM",
    collegeId: "ppgcpharm",
    collegeName: "PPG College of Pharmacy",
    collegeShort: "PPG Pharmacy",
    degree: "M.Pharm in Pharmaceutics & Drug Delivery",
    batchYear: "Batch of 2019",
    currentRole: "Principal Formulations R&D Scientist",
    company: "Sun Pharmaceutical Industries",
    location: "Vadodara & Chennai",
    domain: "Pharma & Life Sciences",
    overallScore: 94,
    starRating: 8.3,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 23.5,
      industryImpact: 24.0,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Sangeetha's patented nano-emulsion formulation for targeted drug delivery represents cutting-edge pharmaceutical innovation from PPG College of Pharmacy.",
      endorsedBy: "Dr. M. Ramanathan",
      designation: "Principal, PPG College of Pharmacy",
      date: "July 2025"
    },
    bio: "Holds 3 international patents in sustained-release oral dosage systems. Actively guides PPG M.Pharm candidates in analytical method development.",
    careerMilestones: [
      { year: "2019", title: "M.Pharm University Rank", company: "PPG College of Pharmacy" },
      { year: "2022", title: "Senior Formulation Scientist", company: "Dr. Reddy's" },
      { year: "2025", title: "Principal R&D Scientist", company: "Sun Pharma" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Novel Drug Delivery Systems", "Patent Drafting", "Pharma Formulation R&D"],
    featured: false
  },

  // ==========================================
  // 8. PPG Institute of Optometry (ppgio)
  // ==========================================
  {
    id: "alum-ppgio-1",
    rank: 1,
    name: "Dr. Naveen Kumar, B.Optom",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "NK",
    collegeId: "ppgio",
    collegeName: "PPG Institute of Optometry",
    collegeShort: "PPG Optometry",
    degree: "Bachelor of Clinical Optometry (B.Optom)",
    batchYear: "Batch of 2021",
    currentRole: "Consultant Optometrist & Cornea Specialty Fellow",
    company: "Aravind Eye Care System",
    location: "Madurai & Coimbatore",
    domain: "Healthcare",
    overallScore: 96,
    starRating: 9.0,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 24.5,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Dr. Naveen's clinical acumen in specialty scleral lenses and pediatric vision therapy demonstrates the high diagnostic standards of PPG Institute of Optometry.",
      endorsedBy: "Dr. P. Sundaramurthy",
      designation: "Head, PPG Institute of Optometry",
      date: "September 2025"
    },
    bio: "Fitted specialized contact lenses for over 2,200 keratoconus patients. Conducts comprehensive community eye screening programs across rural Tamil Nadu.",
    careerMilestones: [
      { year: "2021", title: "B.Optom Gold Medalist", company: "PPG Institute of Optometry" },
      { year: "2023", title: "Cornea & Scleral Lens Fellow", company: "L.V. Prasad Eye Institute" },
      { year: "2025", title: "Consultant Optometrist", company: "Aravind Eye Hospital" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Specialty Scleral Lenses", "Clinical Refraction", "Vision Therapy Protocols"],
    featured: true
  },
  {
    id: "alum-ppgio-2",
    rank: 2,
    name: "Divya Bharathi",
    avatarUrl: "https://images.unsplash.com/photo-1534751516642-a171ed282121?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "DB",
    collegeId: "ppgio",
    collegeName: "PPG Institute of Optometry",
    collegeShort: "PPG Optometry",
    degree: "Bachelor of Clinical Optometry (B.Optom)",
    batchYear: "Batch of 2022",
    currentRole: "Senior Pediatric Optometrist & Vision Scientist",
    company: "Sankara Eye Hospital",
    location: "Coimbatore, Tamil Nadu",
    domain: "Healthcare",
    overallScore: 92,
    starRating: 8.0,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 27.5,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 17.5
    },
    endorsement: {
      quote: "Divya's gentle and scientifically rigorous pediatric vision therapy protocols have restored functional binocular vision in hundreds of children.",
      endorsedBy: "Dr. P. Sundaramurthy",
      designation: "Head, PPG Institute of Optometry",
      date: "May 2025"
    },
    bio: "Pioneering non-invasive orthoptic visual training programs for amblyopia and binocular anomalies.",
    careerMilestones: [
      { year: "2022", title: "B.Optom Graduate", company: "PPG Institute of Optometry" },
      { year: "2024", title: "Senior Pediatric Optometrist", company: "Sankara Eye Care" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Pediatric Eye Care", "Binocular Vision Assessments", "Low Vision Aids"],
    featured: false
  },

  // ==========================================
  // 9. PPG College of Arts Science (ppgcas)
  // ==========================================
  {
    id: "alum-ppgcas-1",
    rank: 1,
    name: "Vignesh Velmurugan",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "VV",
    collegeId: "ppgcas",
    collegeName: "PPG College of Arts Science",
    collegeShort: "PPG Arts & Science",
    degree: "B.Sc Computer Science & Data Analytics",
    batchYear: "Batch of 2018",
    currentRole: "Co-Founder & Chief Product Officer",
    company: "DeskStream Technologies",
    location: "Bengaluru & Coimbatore",
    domain: "Enterprise SaaS",
    overallScore: 97,
    starRating: 9.3,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 29.5,
      mentorshipContribution: 24.5,
      industryImpact: 24.5,
      almaMaterSupport: 18.5
    },
    endorsement: {
      quote: "Vignesh combined mathematical rigor with entrepreneurial flair at PPG College of Arts Science, founding a SaaS enterprise now valued at over ₹120 Crore.",
      endorsedBy: "Dr. N. Muthusamy",
      designation: "Principal, PPG College of Arts Science",
      date: "August 2025"
    },
    bio: "Building zero-trust remote workspace operating systems used by 180,000+ daily knowledge workers. Regularly hires software and analytics graduates from PPG.",
    careerMilestones: [
      { year: "2018", title: "B.Sc CS Department Topper", company: "PPG College of Arts Science" },
      { year: "2021", title: "Launched DeskStream", company: "Coimbatore" },
      { year: "2024", title: "Series A Tech Founder Award", company: "DeskStream" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["SaaS Product Design", "Zero to One Startup Funding", "Applied Data Science"],
    featured: true
  },
  {
    id: "alum-ppgcas-2",
    rank: 2,
    name: "Meera Nambiar",
    avatarUrl: "https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "MN",
    collegeId: "ppgcas",
    collegeName: "PPG College of Arts Science",
    collegeShort: "PPG Arts & Science",
    degree: "Bachelor of Commerce (B.Com Professional Accounting)",
    batchYear: "Batch of 2017",
    currentRole: "Senior Financial Controller & Risk Analyst",
    company: "Goldman Sachs India",
    location: "Bengaluru & Mumbai",
    domain: "Business & Finance",
    overallScore: 95,
    starRating: 8.6,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 28.5,
      mentorshipContribution: 24.0,
      industryImpact: 24.5,
      almaMaterSupport: 18.0
    },
    endorsement: {
      quote: "Meera's impeccable analytical discipline in corporate taxation and auditing blossomed during her commerce studies at PPG College of Arts Science.",
      endorsedBy: "Dr. N. Muthusamy",
      designation: "Principal, PPG College of Arts Science",
      date: "September 2025"
    },
    bio: "Directing asset management regulatory disclosures and credit risk frameworks. Sponsors merit scholarships for underprivileged commerce students at PPG.",
    careerMilestones: [
      { year: "2017", title: "B.Com Distinction", company: "PPG College of Arts Science" },
      { year: "2020", title: "Senior Financial Analyst", company: "Deloitte India" },
      { year: "2024", title: "Senior Financial Controller", company: "Goldman Sachs" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Chartered Accountancy Prep", "Corporate Valuation", "Financial Risk Modelling"],
    featured: false
  },
  {
    id: "alum-ppgcas-3",
    rank: 3,
    name: "Aravind Swaminathan",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    fallbackInitials: "AS",
    collegeId: "ppgcas",
    collegeName: "PPG College of Arts Science",
    collegeShort: "PPG Arts & Science",
    degree: "B.A. in English Literature & Digital Journalism",
    batchYear: "Batch of 2016",
    currentRole: "VP of Brand Strategy & Communications",
    company: "Ogilvy & Mather",
    location: "Mumbai & Singapore",
    domain: "Enterprise SaaS",
    overallScore: 92,
    starRating: 7.8,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 27.5,
      mentorshipContribution: 23.5,
      industryImpact: 23.5,
      almaMaterSupport: 17.5
    },
    endorsement: {
      quote: "Aravind's creative communication and narrative mastery at Ogilvy prove the rich humanities foundation offered by PPG College of Arts Science.",
      endorsedBy: "Dr. N. Muthusamy",
      designation: "Principal, PPG College of Arts Science",
      date: "June 2025"
    },
    bio: "Directing omnichannel digital creative campaigns for Fortune 500 consumer brands across Southeast Asia.",
    careerMilestones: [
      { year: "2016", title: "B.A. English Literature", company: "PPG College of Arts Science" },
      { year: "2020", title: "Creative Director", company: "Dentsu Aegis" },
      { year: "2024", title: "VP Brand Strategy", company: "Ogilvy" }
    ],
    mentorshipAvailable: true,
    mentorshipAreas: ["Brand Communications", "Digital Media Strategy", "Content Leadership"],
    featured: false
  }
];

