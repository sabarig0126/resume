import type {
  CertificationTrack,
  PortfolioItem,
  ProofMetric,
} from '../types/portfolio.ts';
import { CERTIFICATES } from './certificates.ts';

export const VERIFIED_CERTIFICATES_COUNT = CERTIFICATES.length;
export const VERIFIED_ISSUER_COUNT = new Set(
  CERTIFICATES.map((cert) =>
    (cert.issuer || cert.issuerShort).replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
  )
).size;

export const PROFILE = {
  name: 'Sabarivasan G',
  department: 'Department of Artificial Intelligence & Data Science',
  degree: 'B.Tech in Artificial Intelligence & Data Science',
  yearLabel: '2nd Year Student',
  academicYear: '2026–2027',
  college: 'Sri Ramakrishna Institute of Technology',
  location: 'Coimbatore',
  email: 'gsabarivasan007@gmail.com',
  mobile: '9688283942',
  linkedinUrl: 'https://www.linkedin.com/in/sabarivasan-g-774ba6375',
  githubUrl: 'https://github.com/sabarig0126',
  aboutLead:
    'Second-year B.Tech Artificial Intelligence and Data Science student at Sri Ramakrishna Institute of Technology, passionate about programming, data analysis, and emerging technologies, building skills through certified courses and hands-on practice.',
  careerObjective:
    'To build a successful career in technology by applying my knowledge of programming, data analysis and mathematics to Artificial Intelligence and Data Science, growing through continuous learning, dedication and hands-on practice.',
  learningGoal:
    'Turn core theory into practical skills through hands-on learning.',
};

export interface ProjectTechLayer {
  label: string;
  value: string;
}

export interface VerifiedProject {
  id: 'pearl-ai' | 'agampani';
  indexNumber: string;
  navTitle: string;
  categoryLabel: string;
  platformLabel: string;
  title: string;
  subtitle: string;
  description: string;
  secondaryDescription?: string;
  technology: string;
  techStack?: readonly ProjectTechLayer[];
  status: string;
  vision?: string;
  liveUrl?: string;
  liveCtaLabel?: string;
  githubUrl?: string;
  featuresTitle: string;
  featuresCountLabel: string;
  features: readonly string[];
  featuresFootnote: string;
}

export const VERIFIED_PROJECTS: readonly VerifiedProject[] = [
  {
    id: 'pearl-ai',
    indexNumber: '01',
    navTitle: '1. Pearl AI',
    categoryLabel: '01 · Featured Project',
    platformLabel: 'Live Web App',
    title: 'Pearl AI',
    subtitle: 'Personal AI Assistant · Basic Model',
    description:
      'Personal AI Assistant · Basic Model with AI APIs, auth, chat history, image generation & file uploads.',
    technology: 'Python (Flask), JavaScript, HTML/CSS, SQLAlchemy, AI API Integration',
    status: 'BASIC MODEL – Further Development',
    liveUrl: 'https://pearl-ai-op97.onrender.com/',
    liveCtaLabel: 'PEARL AI',
    githubUrl: 'https://github.com/sabarig0126/PEARL-AI',
    featuresTitle: 'Project Features',
    featuresCountLabel: 'Modules',
    features: [
      'AI chat',
      'AI image generation & editing',
      'Login & Registration',
      'Persistent chat history',
      'File & PDF upload',
      'User settings',
      'Voice Interaction',
      'Multilingual Support',
      'Chat Sharing',
      'Pinned Conversations',
      'AI Provider Fallback',
    ],
    featuresFootnote:
      'Built with Python (Flask) & PostgreSQL/SQLAlchemy.',
  },
  {
    id: 'agampani',
    indexNumber: '02',
    navTitle: '2. AGAMPANI',
    categoryLabel: '02 · Upcoming Project',
    platformLabel: 'On-Demand Home Services Platform',
    title: 'AGAMPANI',
    subtitle: 'On-Demand Home Services Platform',
    description:
      'On-demand platform connecting customers with nearby, verified home service professionals.',
    secondaryDescription:
      'Real-time requests for plumbing, electrical, cleaning & household repairs.',
    technology:
      'HTML, CSS, JavaScript, Python, FastAPI, Neon PostgreSQL, Razorpay, Groq',
    techStack: [
      { label: 'Frontend', value: 'HTML, CSS, JavaScript' },
      { label: 'Backend', value: 'Python, FastAPI' },
      { label: 'Database', value: 'Neon PostgreSQL' },
      { label: 'Payments', value: 'Razorpay' },
      { label: 'AI', value: 'Groq' },
    ],
    status: '🚧 Coming Soon',
    vision: 'Faster, smarter, more reliable home services.',
    featuresTitle: 'Key Features',
    featuresCountLabel: 'Features',
    features: [
      'On-demand home service booking',
      'Real-time worker availability and GPS tracking',
      'Nearby worker discovery within a 10 km radius',
      'Real-time job acceptance and status updates',
      'Customer and worker dashboards',
      'Secure online payments and UPI integration',
      'Membership plans and customer discounts',
      'AI-powered worker recommendations',
    ],
    featuresFootnote:
      'On-Demand Home Services · 🚧 Coming Soon',
  },
];

export const PROOF_METRICS: ProofMetric[] = [
  {
    value: String(VERIFIED_CERTIFICATES_COUNT),
    label: 'Verified Certificates',
    context: `${VERIFIED_CERTIFICATES_COUNT - 3} Courses · 3 Events · ${VERIFIED_ISSUER_COUNT} Orgs`,
  },
  {
    value: '85.5%',
    label: 'Higher Secondary (HSC)',
    context: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
  },
  {
    value: '63%',
    label: 'NPTEL Elite Score',
    context: 'Design Thinking – A Primer · IIT Madras',
  },
  {
    value: '81%',
    label: 'SSLC Qualification',
    context: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
  },
];

export const INITIAL_PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'nptel-design-thinking',
    indexNumber: '01',
    title: 'Design Thinking – A Primer (Elite)',
    category: 'Achievements',
    organization: 'NPTEL – IIT Madras',
    timeframe: 'Elite · 63%',
    location: 'IIT Madras (Online)',
    imageUrl: '/assets/organizations/nptel-iit-madras.webp',
    imageAlt: 'NPTEL – IIT Madras official logo',
    summary:
      'Elite certificate in Design Thinking – A Primer · IIT Madras (63%).',
    details:
      'NPTEL Elite · Design Thinking – A Primer, IIT Madras · Score: 63%.',
    highlights: [
      'NPTEL Elite',
      'IIT Madras',
      'Score: 63%',
    ],
    featured: true,
    specs: {
      issuerOrContext: 'NPTEL – IIT Madras',
      focusArea: 'Design Thinking',
      credentialOrOutcome: 'Elite Certificate (63%)',
      location: 'Online (IIT Madras)',
    },
  },
  {
    id: 'smart-india-hackathon',
    indexNumber: '02',
    title: 'Smart India Hackathon (SIH) – Internal Round Participant',
    category: 'Achievements',
    organization: 'Sri Ramakrishna Institute of Technology',
    timeframe: 'College Level',
    location: 'Coimbatore',
    imageUrl: '/assets/aistudio/Watercolor_Dog-Filter_Group_Selfie_a2b3ea92.webp',
    imageAlt:
      'Ghibli-style group photo from Smart India Hackathon (SIH) internal round at Sri Ramakrishna Institute of Technology',
    badgeLogoUrl: '/assets/organizations/sih-logo.webp',
    badgeLogoAlt: 'Smart India Hackathon (SIH) official logo',
    preserveFullImage: true,
    summary:
      'College-level internal round participant at SRIT.',
    details:
      'Smart India Hackathon (SIH) internal round · Sri Ramakrishna Institute of Technology.',
    highlights: [
      'SIH Internal Round',
      'College Level',
      'SRIT',
    ],
    specs: {
      issuerOrContext: 'Smart India Hackathon (SIH)',
      focusArea: 'Hackathon Participation',
      credentialOrOutcome: 'Internal Round Participant',
      location: 'Coimbatore',
    },
  },
  {
    id: 'innovathon-2026-hackathon',
    indexNumber: '03',
    title: 'INNOVATHON 2026 – HACKATHON',
    category: 'Achievements',
    organization: 'Sri Ramakrishna Institute of Technology',
    timeframe: 'Dec 21 & 22, 2026',
    location: 'Coimbatore',
    imageUrl: '/assets/organizations/craffixweb-technologies.webp',
    imageAlt: 'CraffixWeb Technologies official logo',
    summary:
      'Hackathon participant · CraffixWeb Technologies & Tekace Association, SRIT (Dec 21–22, 2026).',
    details:
      'INNOVATHON 2026 – HACKATHON · CraffixWeb Technologies & Dept. of CSE – Tekace Association, SRIT, Coimbatore · Dec 21–22, 2026.',
    highlights: [
      'INNOVATHON 2026',
      'CraffixWeb Technologies & Tekace',
      'Dec 21–22, 2026',
    ],
    specs: {
      issuerOrContext: 'CraffixWeb Technologies & Dept. of CSE – Tekace Association (SRIT)',
      focusArea: 'Hackathon Participation',
      credentialOrOutcome: 'Certificate of Participation',
      location: 'SRIT, Coimbatore',
    },
  },
  {
    id: 'illuminate-iit-bombay',
    indexNumber: '04',
    title: 'Illuminate Entrepreneurship Bootcamp',
    category: 'Achievements',
    organization: 'E-Cell, IIT Bombay',
    timeframe: 'Oct 2025 · Bootcamp',
    location: 'SRIT, Coimbatore',
    imageUrl: '/assets/organizations/ecell-iit-bombay.webp',
    imageAlt: 'E-Cell, IIT Bombay official logo',
    summary:
      'Entrepreneurship bootcamp at SRIT · E-Cell, IIT Bombay (Oct 16, 2025).',
    details:
      'Illuminate Entrepreneurship Bootcamp · E-Cell, IIT Bombay at SRIT · Oct 16, 2025.',
    highlights: [
      'Illuminate Bootcamp',
      'E-Cell, IIT Bombay',
      'Oct 16, 2025',
    ],
    specs: {
      issuerOrContext: 'E-Cell, IIT Bombay',
      focusArea: 'Entrepreneurship Bootcamp',
      credentialOrOutcome: 'Certificate of Appreciation',
      location: 'SRIT, Coimbatore',
    },
  },
  {
    id: 'tedxsrit-human-in-the-loop',
    indexNumber: '05',
    title: 'TEDxSRIT — Human in the Loop',
    category: 'Achievements',
    organization: 'Sri Ramakrishna Institute of Technology',
    timeframe: 'Feb 2026 · Event',
    location: 'Coimbatore',
    imageUrl: '/assets/organizations/tedx-srit.webp',
    imageAlt: 'TEDxSRIT official logo',
    summary:
      '1st edition participant · Theme: “Human in the Loop” (Feb 24, 2026).',
    details:
      'TEDxSRIT (1st Edition) · “Human in the Loop” · Feb 24, 2026.',
    highlights: [
      'TEDxSRIT (1st Ed.)',
      'Human in the Loop',
      'Feb 24, 2026',
    ],
    specs: {
      issuerOrContext: 'TEDxSRIT',
      focusArea: 'Conference / Event Participation',
      credentialOrOutcome: 'Certificate of Participation',
      location: 'Coimbatore',
    },
  },
  {
    id: 'mathworks-matlab-track',
    indexNumber: '06',
    title: 'MATLAB & Data Analysis — MathWorks',
    category: 'Certifications',
    organization: 'MathWorks Training Services',
    timeframe: '15 Courses',
    location: 'Online Certification',
    summary:
      '15 self-paced courses · MATLAB, matrices, linear algebra, statistics & data analysis.',
    details:
      'MATLAB Onramp, Symbolic Math Onramp, MATLAB Coder Onramp, The How and Why of Writing Functions, Introduction to Linear Algebra with MATLAB, Calculations with Vectors and Matrices, Statistics Onramp, Programming Constructs, Make and Manipulate Matrices, MATLAB Desktop Tools and Troubleshooting Scripts, Common Data Analysis Techniques, Calculations on Grouped Data, Find and Extract Subsets of Data, Clean and Prepare Data for Analysis, and Tables.',
    highlights: [
      'MATLAB, Symbolic Math, Coder, Writing Functions & Programming Constructs',
      'Linear Algebra, Vectors & Matrices, Statistics Onramp & Desktop Tools',
      '5 Data Analysis & Tables Modules',
    ],
    specs: {
      issuerOrContext: 'MathWorks Training Services',
      focusArea: 'MATLAB, Math & Data Analysis',
      credentialOrOutcome: '15 Completed Courses',
      location: 'Online',
    },
  },
  {
    id: 'python-data-science-track',
    indexNumber: '07',
    title: 'Python & Data Science — Infosys Springboard',
    category: 'Certifications',
    organization: 'Infosys Springboard',
    timeframe: '7 Courses',
    location: 'Online Certification',
    summary:
      '7 courses · Python ML, data science, linear algebra, probability & inference.',
    details:
      'Python for Data Science and Machine Learning Bootcamp, Introduction to Data Science, Data Science Foundation Certification, Basics of Linear Algebra using Python, Probability and Statistics using Python, Statistical Inference using Python, and Probability Distribution using Python.',
    highlights: [
      'Python for Data Science and Machine Learning Bootcamp',
      'Introduction to Data Science & Data Science Foundation',
      'Linear Algebra, Probability & Statistical Inference using Python',
    ],
    specs: {
      issuerOrContext: 'Infosys Springboard',
      focusArea: 'Python & Data Science',
      credentialOrOutcome: '7 Completed Courses',
      location: 'Online',
    },
  },
  {
    id: 'ibm-clean-coding-devops',
    indexNumber: '08',
    title: 'IBM Career Education Program',
    category: 'Certifications',
    organization: 'IBM Career Education Program',
    timeframe: '2 Courses',
    location: 'Online Certification',
    summary:
      '2 courses · Clean Coding & Devops, Agile & Design Thinking.',
    details:
      'Clean Coding; Devops, Agile & Design Thinking (IBM Career Education Program).',
    highlights: [
      'Clean Coding',
      'Devops, Agile & Design Thinking',
    ],
    specs: {
      issuerOrContext: 'IBM Career Education Program',
      focusArea: 'Software Practices & Design Thinking',
      credentialOrOutcome: '2 Completed Courses',
      location: 'Online',
    },
  },
  {
    id: 'databases-linux-cyber',
    indexNumber: '09',
    title: 'MongoDB, Databases, Systems & Cybersecurity',
    category: 'Certifications',
    organization: 'MongoDB, Infosys Springboard, Simplilearn & Tech Mahindra',
    timeframe: '13 Courses',
    location: 'Online / Skill India Digital Hub',
    summary:
      '13 courses · MongoDB (5), Infosys Springboard (3), Simplilearn (4) & Tech Mahindra Foundation (1).',
    details:
      'MongoDB (MongoDB Basics for Students, AI Agents with MongoDB, RAG with MongoDB, Vector Search Fundamentals, AI Data Strategy with MongoDB), Infosys Springboard (Project on MySQL, Unix Linux OS - Unix Fundamentals, Ethical AI), Simplilearn SkillUP (Excel Macros & VBA for Beginners, Fundamentals of Database : What is SQL?, Business Analytics with Excel, Machine Learning Using Python), and Tech Mahindra Foundation (Cybersecurity, 10 Hours).',
    highlights: [
      '5 MongoDB Courses (Basics, AI Agents, RAG, Vector Search & AI Data Strategy)',
      'Project on MySQL, Unix Fundamentals, Ethical AI & 4 Simplilearn Courses (Excel/VBA, SQL & ML Using Python)',
      'Cybersecurity — Tech Mahindra Foundation (10 Hours)',
    ],
    specs: {
      issuerOrContext: 'MongoDB, Infosys, Simplilearn & Tech Mahindra',
      focusArea: 'Databases, AI Agents, ML, OS & Cybersecurity',
      credentialOrOutcome: '13 Completed Courses',
      location: 'Online / Skill India Digital Hub',
    },
  },
  {
    id: 'btech-ai-ds-curriculum',
    indexNumber: '10',
    title: 'B.Tech AI & Data Science Academic Learning',
    category: 'Academic',
    organization: 'Sri Ramakrishna Institute of Technology',
    timeframe: '2nd Year · 2026–2027',
    location: 'Coimbatore',
    summary:
      'Core coursework · Programming, DBMS, DSA, Math, AI & Data Analysis.',
    details:
      '2nd-year B.Tech AI & Data Science · Sri Ramakrishna Institute of Technology, Coimbatore (2026–2027).',
    highlights: [
      'Programming Fundamentals, DBMS & Data Structures and Algorithms',
      'Linear Algebra & Probability and Statistics',
      'Python for Scientific Computing, AI Fundamentals & Data Analysis Techniques',
    ],
    specs: {
      issuerOrContext: 'Sri Ramakrishna Institute of Technology',
      focusArea: 'B.Tech AI & Data Science',
      credentialOrOutcome: '2nd Year (2026–2027)',
      location: 'Coimbatore',
    },
  },
];

export const TECHNICAL_SKILLS = [
  {
    category: 'Programming Languages',
    items: ['Python Programming', 'C Programming'],
  },
  {
    category: 'Database Technologies',
    items: ['SQL', 'DBMS', 'MongoDB'],
  },
  {
    category: 'Technical Tools',
    items: ['MATLAB', 'Microsoft Excel'],
  },
  {
    category: 'Technical Knowledge',
    items: [
      'Data Analysis',
      'AI Fundamentals',
      'Data Structures and Algorithms',
      'Mathematical Computing',
    ],
  },
];

export const AREAS_OF_INTEREST = [
  { number: '01', label: 'Artificial Intelligence' },
  { number: '02', label: 'Machine Learning' },
  { number: '03', label: 'Data Science' },
  { number: '04', label: 'Python Programming' },
  { number: '05', label: 'Data Analytics' },
  { number: '06', label: 'Database Management' },
  { number: '07', label: 'Mathematical Computing' },
  { number: '08', label: 'Emerging Technologies' },
];

export const ACADEMIC_SUBJECTS = [
  'Programming Fundamentals',
  'Database Management Systems',
  'Data Structures and Algorithms',
  'Linear Algebra',
  'Probability and Statistics',
  'Python for Scientific Computing',
  'Fundamentals of Artificial Intelligence',
  'Data Analysis Techniques',
];

export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    number: '01.',
    provider: 'NPTEL – IIT Madras',
    category: 'National Certification',
    courses: ['Design Thinking – A Primer (Elite, 63%)'],
  },
  {
    number: '02.',
    provider: 'IBM Career Education Program',
    category: 'Software & Design Practices',
    courses: ['Clean Coding', 'Devops, Agile & Design Thinking'],
  },
  {
    number: '03.',
    provider: 'MATLAB – MathWorks',
    category: 'Mathematical Computing',
    courses: [
      'MATLAB Onramp',
      'Symbolic Math Onramp',
      'MATLAB Coder Onramp',
      'The How and Why of Writing Functions',
      'Introduction to Linear Algebra with MATLAB',
      'Calculations with Vectors and Matrices',
      'Statistics Onramp',
      'Programming Constructs',
      'Make and Manipulate Matrices',
      'MATLAB Desktop Tools and Troubleshooting Scripts',
    ],
  },
  {
    number: '04.',
    provider: 'Python & Data Science (Infosys Springboard)',
    category: 'Python, Math & Statistics',
    courses: [
      'Python for Data Science and Machine Learning Bootcamp',
      'Introduction to Data Science',
      'Data Science Foundation Certification',
      'Basics of Linear Algebra using Python',
      'Probability and Statistics using Python',
      'Statistical Inference using Python',
      'Probability Distribution using Python',
    ],
  },
  {
    number: '05.',
    provider: 'MongoDB, Databases & Systems',
    category: 'MongoDB, MySQL, OS, ML & Tools',
    courses: [
      'MongoDB Basics for Students',
      'AI Agents with MongoDB',
      'RAG with MongoDB',
      'Vector Search Fundamentals',
      'AI Data Strategy with MongoDB',
      'Project on MySQL',
      'Unix Linux OS - Unix Fundamentals',
      'Ethical AI',
      'Excel Macros & VBA for Beginners',
      'Fundamentals of Database : What is SQL?',
      'Business Analytics with Excel',
      'Machine Learning Using Python',
    ],
  },
  {
    number: '06.',
    provider: 'Data Analysis (MathWorks)',
    category: 'Data Preparation & Analysis',
    courses: [
      'Common Data Analysis Techniques',
      'Calculations on Grouped Data',
      'Find and Extract Subsets of Data',
      'Clean and Prepare Data for Analysis',
      'Tables',
    ],
  },
  {
    number: '07.',
    provider: 'Cybersecurity',
    category: 'Security Foundations',
    courses: ['Cybersecurity — Tech Mahindra Foundation (Skill India Digital Hub, 10 Hours)'],
  },
];

export const SOFT_SKILLS = [
  'Communication Skills',
  'Problem-Solving Skills',
  'Teamwork and Collaboration',
  'Time Management',
  'Critical Thinking',
  'Adaptability',
  'Quick Learning',
  'Self-Motivation',
];

export const STRENGTHS = [
  'Self-Motivated',
  'Hardworking',
  'Quick Learner',
  'Positive Attitude',
  'Adaptability',
  'Willingness to Learn',
];

export const HOBBIES = [
  'Exploring New Technologies',
  'Learning Programming',
  'Listening to Music',
  'Improving Technical Knowledge',
  'Exploring New Ideas',
];
