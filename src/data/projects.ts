import {
  CertificationTrack,
  PortfolioItem,
  ProofMetric,
} from '../types/portfolio';
import { CERTIFICATES } from './certificates';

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
    'To build a successful career in technology by applying my knowledge of programming, data analysis, and mathematics to Artificial Intelligence and Data Science, growing through continuous learning, dedication, and hands-on practice.',
  learningGoal:
    'To strengthen my theoretical foundation and turn it into practical technical skills through continuous, hands-on learning.',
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
      'Developed a BASIC MODEL personal AI assistant web app powered by AI APIs with authentication, persistent chat history, image generation, and file uploads.',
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
      'Core web app modules implemented in Python (Flask) & PostgreSQL/SQLAlchemy.',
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
      'AGAMPANI is an on-demand home services platform designed to connect customers with nearby, verified home service professionals.',
    secondaryDescription:
      'Customers can request services such as plumbing, electrical repairs, cleaning, and other household needs. Available workers receive requests in real time and can accept or reject jobs, similar to ride-booking platforms.',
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
    vision: 'Making home services faster, smarter, and more reliable.',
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
      'On-Demand Home Services Platform · Status: 🚧 Coming Soon.',
  },
];

export const PROOF_METRICS: ProofMetric[] = [
  {
    value: String(VERIFIED_CERTIFICATES_COUNT),
    label: 'Verified Certificates',
    context: `${VERIFIED_CERTIFICATES_COUNT - 3} technical courses & 3 event credentials across ${VERIFIED_ISSUER_COUNT} organizations (MathWorks, Infosys Springboard, MongoDB, Simplilearn, IBM, NPTEL, Tech Mahindra Foundation, E-Cell IIT Bombay, TEDxSRIT & CraffixWeb Technologies)`,
  },
  {
    value: '85.5%',
    label: 'Higher Secondary (HSC)',
    context: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
  },
  {
    value: '63%',
    label: 'NPTEL Elite Score',
    context: 'Design Thinking – A Primer, IIT Madras',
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
      'Earned the NPTEL Elite certificate in Design Thinking – A Primer offered by IIT Madras with a score of 63%.',
    details:
      'Earned the NPTEL Elite certification for Design Thinking – A Primer through IIT Madras, scoring 63%.',
    highlights: [
      'NPTEL Elite Certification',
      'Course: Design Thinking – A Primer (IIT Madras)',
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
      'Participated in the internal round of the Smart India Hackathon (SIH) at Sri Ramakrishna Institute of Technology.',
    details:
      'Participated in the college-level internal round of the Smart India Hackathon at Sri Ramakrishna Institute of Technology.',
    highlights: [
      'Event: Smart India Hackathon (SIH)',
      'Level: Internal Round (College Level)',
      'Institution: Sri Ramakrishna Institute of Technology',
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
      'Certificate of Participation in INNOVATHON 2026 – HACKATHON, organized by CraffixWeb Technologies in association with the Department of CSE – Tekace Association, Sri Ramakrishna Institute of Technology, Coimbatore.',
    details:
      'Actively participated in INNOVATHON 2026 – HACKATHON, organized by CraffixWeb Technologies, in association with the Department of CSE – Tekace Association, Sri Ramakrishna Institute of Technology (SRIT), Coimbatore, held on 21st and 22nd December 2026.',
    highlights: [
      'Event: INNOVATHON 2026 – HACKATHON',
      'Organizer: CraffixWeb Technologies & Dept. of CSE – Tekace Association (SRIT)',
      'Date: December 21 & 22, 2026',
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
      'Completed the Illuminate Entrepreneurship Bootcamp held at Sri Ramakrishna Institute of Technology in association with E-Cell, IIT Bombay.',
    details:
      'Completed the Illuminate Entrepreneurship Bootcamp at Sri Ramakrishna Institute of Technology (SRIT), Tamil Nadu, organized in association with E-Cell, IIT Bombay on October 16, 2025.',
    highlights: [
      'Program: Illuminate Entrepreneurship Bootcamp',
      'Organizer: E-Cell, IIT Bombay (at SRIT)',
      'Date: October 16, 2025',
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
      'Participated in TEDxSRIT on the theme “Human in the Loop”.',
    details:
      'Participated in the 1st edition of TEDxSRIT centered on the theme “Human in the Loop” at Sri Ramakrishna Institute of Technology on February 24, 2026.',
    highlights: [
      'Event: TEDxSRIT (1st Edition)',
      'Theme: Human in the Loop',
      'Date: February 24, 2026',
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
      'Completed fifteen MathWorks self-paced training courses spanning MATLAB fundamentals, programming constructs, matrices, desktop troubleshooting tools, Symbolic Math, MATLAB Coder, linear algebra, statistics, and five data analysis & tables modules.',
    details:
      'Completed MATLAB Onramp, Symbolic Math Onramp, MATLAB Coder Onramp, The How and Why of Writing Functions, Introduction to Linear Algebra with MATLAB, Calculations with Vectors and Matrices, Statistics Onramp, Programming Constructs, Make and Manipulate Matrices, MATLAB Desktop Tools and Troubleshooting Scripts, Common Data Analysis Techniques, Calculations on Grouped Data, Find and Extract Subsets of Data, Clean and Prepare Data for Analysis, and Tables.',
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
      'Completed seven Infosys Springboard courses covering Python for Data Science and Machine Learning Bootcamp, Data Science Foundation, Linear Algebra, Probability, and Statistical Inference.',
    details:
      'Completed Python for Data Science and Machine Learning Bootcamp, Introduction to Data Science, Data Science Foundation Certification, Basics of Linear Algebra using Python, Probability and Statistics using Python, Statistical Inference using Python, and Probability Distribution using Python.',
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
      'Completed Clean Coding and Devops, Agile & Design Thinking under the IBM Career Education Program.',
    details:
      'Completed Clean Coding as well as Devops, Agile & Design Thinking through the IBM Career Education Program.',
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
      'Completed thirteen courses across MongoDB (5 AI & database modules), Infosys Springboard (MySQL, Unix Linux OS, Ethical AI), Simplilearn SkillUP (Excel Macros & VBA, SQL Fundamentals, Business Analytics with Excel, Machine Learning Using Python), and Tech Mahindra Foundation (Cybersecurity, 10 Hours).',
    details:
      'Completed five MongoDB courses (MongoDB Basics for Students, AI Agents with MongoDB, RAG with MongoDB, Vector Search Fundamentals, AI Data Strategy with MongoDB), three Infosys Springboard courses (Project on MySQL, Unix Linux OS - Unix Fundamentals, Ethical AI), four Simplilearn SkillUP courses (Excel Macros & VBA for Beginners, Fundamentals of Database : What is SQL?, Business Analytics with Excel, Machine Learning Using Python), and Cybersecurity (Tech Mahindra Foundation, 10 Hours).',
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
      'Academic coursework spanning Programming Fundamentals, Database Management Systems, Data Structures and Algorithms, Linear Algebra, Probability and Statistics, Python for Scientific Computing, Fundamentals of AI, and Data Analysis Techniques.',
    details:
      'Pursuing a B.Tech degree in Artificial Intelligence & Data Science (2nd Year) at Sri Ramakrishna Institute of Technology, focused on strengthening theoretical foundations and turning them into practical technical skills through continuous, hands-on learning.',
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
