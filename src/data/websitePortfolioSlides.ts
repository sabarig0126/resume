import {
  ACADEMIC_SUBJECTS,
  AREAS_OF_INTEREST,
  HOBBIES,
  PROFILE,
  SOFT_SKILLS,
  STRENGTHS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
} from './projects';

export const PORTFOLIO_SLIDE_WATERMARK_PNG = '/assets/portal-logo.png';

export interface Slide01CoverData {
  kind: 'cover';
  slideTitle: string;
  eyebrow: string;
  heading: string;
  name: string;
  college: string;
  meta: string;
}

export interface Slide02AboutData {
  kind: 'about';
  slideTitle: string;
  heading: string;
  paragraphs: string[];
  detailsHeading: string;
  details: Array<{ label: string; value: string; highlight?: boolean }>;
}

export interface Slide03ObjectiveData {
  kind: 'objective';
  slideTitle: string;
  heading: string;
  primaryText: string;
  secondaryText: string;
}

export interface Slide04EducationData {
  kind: 'education';
  slideTitle: string;
  heading: string;
  ugHeading: string;
  ugItems: Array<{ label: string; value: string; highlight?: boolean }>;
  schoolHeading: string;
  schoolItems: Array<{ label: string; score: string; school: string }>;
}

export interface Slide05TechSkillsData {
  kind: 'technical-skills';
  slideTitle: string;
  heading: string;
  groups: Array<{ heading: string; items: string[] }>;
}

export interface Slide06SoftSkillsData {
  kind: 'soft-skills';
  slideTitle: string;
  heading: string;
  skills: string[];
}

export interface Slide07InterestsData {
  kind: 'interests';
  slideTitle: string;
  heading: string;
  areas: Array<{ number: string; label: string }>;
}

export interface Slide08AcademicData {
  kind: 'academic';
  slideTitle: string;
  heading: string;
  subjects: string[];
  goalHeading: string;
  goalText: string;
}

export interface Slide09CertsPart1Data {
  kind: 'certs-part1';
  slideTitle: string;
  heading: string;
  nptel: { heading: string; items: string[] };
  ibm: { heading: string; items: string[] };
  matlab: { heading: string; items: string[] };
}

export interface Slide10CertsPart2Data {
  kind: 'certs-part2';
  slideTitle: string;
  heading: string;
  infosys: { heading: string; items: string[] };
  databases: { heading: string; items: string[] };
  cybersecurity: { heading: string; items: string[] };
  dataAnalysis: { heading: string; items: string[] };
}

export interface Slide11AchievementsData {
  kind: 'achievements';
  slideTitle: string;
  heading: string;
  items: Array<{ heading: string; detail: string }>;
}

export interface Slide12StrengthsHobbiesData {
  kind: 'strengths-hobbies';
  slideTitle: string;
  heading: string;
  strengthsHeading: string;
  strengths: string[];
  hobbiesHeading: string;
  hobbies: string[];
}

export interface Slide13ClosingData {
  kind: 'closing';
  slideTitle: string;
  heading: string;
  name: string;
  degreeLine: string;
  contactHeading: string;
  emailLabel: string;
  emailValue: string;
  mobileLabel: string;
  mobileValue: string;
  locationLabel: string;
  locationValue: string;
  githubLabel: string;
  githubValue: string;
  linkedinLabel: string;
  linkedinValue: string;
}

export type WebsitePortfolioSlideData =
  | Slide01CoverData
  | Slide02AboutData
  | Slide03ObjectiveData
  | Slide04EducationData
  | Slide05TechSkillsData
  | Slide06SoftSkillsData
  | Slide07InterestsData
  | Slide08AcademicData
  | Slide09CertsPart1Data
  | Slide10CertsPart2Data
  | Slide11AchievementsData
  | Slide12StrengthsHobbiesData
  | Slide13ClosingData;

export interface WebsitePortfolioSlidesSnapshot {
  author: string;
  slides: [
    Slide01CoverData,
    Slide02AboutData,
    Slide03ObjectiveData,
    Slide04EducationData,
    Slide05TechSkillsData,
    Slide06SoftSkillsData,
    Slide07InterestsData,
    Slide08AcademicData,
    Slide09CertsPart1Data,
    Slide10CertsPart2Data,
    Slide11AchievementsData,
    Slide12StrengthsHobbiesData,
    Slide13ClosingData,
  ];
  watermarkSrc: string;
}

export function getWebsitePortfolioSlides(): WebsitePortfolioSlidesSnapshot {
  return {
    author: PROFILE.name,
    watermarkSrc: PORTFOLIO_SLIDE_WATERMARK_PNG,
    slides: [
      {
        kind: 'cover',
        slideTitle: 'Resume',
        eyebrow: 'Department of Artificial Intelligence & Data Science',
        heading: 'Resume',
        name: PROFILE.name,
        college: PROFILE.college,
        meta: `${PROFILE.yearLabel} · Academic Year ${PROFILE.academicYear}`,
      },
      {
        kind: 'about',
        slideTitle: 'About Me',
        heading: 'About Me',
        paragraphs: [
          `2nd-year B.Tech AI & DS student at ${PROFILE.college}.`,
          'Focused on programming, data analysis, certified learning & hands-on AI.',
        ],
        detailsHeading: 'Personal Details',
        details: [
          { label: 'Name', value: PROFILE.name, highlight: false },
          { label: 'Department', value: 'Artificial Intelligence & Data Science', highlight: false },
          { label: 'Year', value: PROFILE.yearLabel, highlight: true },
          { label: 'College', value: PROFILE.college, highlight: false },
        ],
      },
      {
        kind: 'objective',
        slideTitle: 'Career Objective',
        heading: 'Career Objective',
        primaryText: 'Apply programming, data analysis & math to AI and Data Science.',
        secondaryText: 'Grow continuously through dedication and hands-on practice.',
      },
      {
        kind: 'education',
        slideTitle: 'Educational Qualification',
        heading: 'Educational Qualification',
        ugHeading: 'Undergraduate Education',
        ugItems: [
          { label: 'Degree', value: 'B.Tech', highlight: false },
          { label: 'Department', value: 'Artificial Intelligence & Data Science', highlight: false },
          { label: 'Institution', value: PROFILE.college, highlight: false },
          { label: 'Current Year', value: PROFILE.yearLabel, highlight: true },
        ],
        schoolHeading: 'School Education',
        schoolItems: [
          {
            label: 'Higher Secondary -',
            score: '85.5%',
            school: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
          },
          {
            label: 'SSLC –',
            score: '81%',
            school: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
          },
        ],
      },
      {
        kind: 'technical-skills',
        slideTitle: 'Technical Skills',
        heading: 'Technical Skills',
        groups: [
          { heading: 'Programming Languages', items: ['Python Programming', 'C Programming'] },
          { heading: 'Database Technologies', items: ['SQL', 'DBMS', 'MongoDB'] },
          { heading: 'Technical Tools', items: ['MATLAB', 'Microsoft Excel'] },
          {
            heading: 'Technical Knowledge',
            items: [
              'Data Analysis · AI Fundamentals',
              'Data Structures and Algorithms · Mathematical Computing',
            ],
          },
        ],
      },
      {
        kind: 'soft-skills',
        slideTitle: 'Soft Skills',
        heading: 'Soft Skills',
        skills: [...SOFT_SKILLS],
      },
      {
        kind: 'interests',
        slideTitle: 'Areas of Interest',
        heading: 'Areas of Interest',
        areas: AREAS_OF_INTEREST.map((area) => ({ ...area })),
      },
      {
        kind: 'academic',
        slideTitle: 'Academic Learning',
        heading: 'Academic Learning',
        subjects: [...ACADEMIC_SUBJECTS],
        goalHeading: 'Learning Goal',
        goalText: PROFILE.learningGoal,
      },
      {
        kind: 'certs-part1',
        slideTitle: 'Certifications & Technical Courses',
        heading: 'Certifications & Technical Courses',
        nptel: {
          heading: '1. NPTEL – IIT Madras',
          items: ['Design Thinking – A Primer (Elite, 63%)'],
        },
        ibm: {
          heading: '2. IBM Career Education Program',
          items: ['Clean Coding', 'DevOps, Agile & Design Thinking'],
        },
        matlab: {
          heading: '3. MATLAB – MathWorks',
          items: [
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
            '+ 5 Data Analysis Courses (Slide 10)',
          ],
        },
      },
      {
        kind: 'certs-part2',
        slideTitle: 'Technical Courses & Data Specializations',
        heading: 'Technical Courses & Data Specializations',
        infosys: {
          heading: '4. Python & Data Science (Infosys)',
          items: [
            'Python for Data Science and Machine Learning Bootcamp',
            'Introduction to Data Science',
            'Data Science Foundation',
            'Basics of Linear Algebra using Python',
            'Probability and Statistics using Python',
            'Statistical Inference using Python',
            'Probability Distribution using Python',
          ],
        },
        databases: {
          heading: '5. Databases & Systems',
          items: [
            'Project on MySQL',
            'MongoDB: Basics, AI Agents, RAG, Vector Search & AI Data Strategy',
            'Unix Linux OS – Unix Fundamentals',
            'Ethical AI (Infosys Springboard)',
            'Simplilearn: Excel Macros & VBA, Database SQL, Business Analytics & ML Using Python',
          ],
        },
        cybersecurity: {
          heading: '7. Cybersecurity',
          items: ['Tech Mahindra Foundation (Skill India Digital Hub, 10 Hours)'],
        },
        dataAnalysis: {
          heading: '6. Data Analysis (MathWorks)',
          items: [
            'Common Data Analysis Techniques',
            'Calculations on Grouped Data',
            'Find and Extract Subsets of Data',
            'Clean and Prepare Data for Analysis',
            'Tables',
          ],
        },
      },
      {
        kind: 'achievements',
        slideTitle: 'Achievements & Participation',
        heading: 'Achievements & Participation',
        items: [
          {
            heading: 'NPTEL Elite Certification',
            detail: 'Design Thinking – A Primer (Elite, 63%) · IIT Madras.',
          },
          {
            heading: 'TEDxSRIT Participation',
            detail: '1st Edition · Theme: “Human in the Loop”.',
          },
          {
            heading: 'Technical Learning',
            detail: `${VERIFIED_CERTIFICATES_COUNT - 3} courses & 3 events · ${VERIFIED_ISSUER_COUNT} organizations.`,
          },
          {
            heading: 'Entrepreneurship Participation',
            detail: 'Illuminate Bootcamp · E-Cell IIT Bombay at SRIT.',
          },
          {
            heading: 'Hackathons (SIH & INNOVATHON 2026)',
            detail: 'SIH (Internal Round) & INNOVATHON 2026 (Dec 21–22, 2026).',
          },
          {
            heading: 'Featured Project — Pearl AI',
            detail: 'Personal AI Assistant · Basic Model (Flask, JS, SQLAlchemy, AI APIs).',
          },
        ],
      },
      {
        kind: 'strengths-hobbies',
        slideTitle: 'Strengths & Hobbies',
        heading: 'Strengths & Hobbies',
        strengthsHeading: 'My Strengths',
        strengths: [...STRENGTHS],
        hobbiesHeading: 'My Hobbies',
        hobbies: [...HOBBIES],
      },
      {
        kind: 'closing',
        slideTitle: 'Thank You!',
        heading: 'Thank You!',
        name: PROFILE.name,
        degreeLine: `${PROFILE.degree} · ${PROFILE.college}`,
        contactHeading: 'Contact Details',
        emailLabel: 'Email',
        emailValue: PROFILE.email,
        mobileLabel: 'Mobile',
        mobileValue: PROFILE.mobile,
        locationLabel: 'Location',
        locationValue: PROFILE.location,
        githubLabel: 'GitHub',
        githubValue: 'sabarig0126',
        linkedinLabel: 'LinkedIn',
        linkedinValue: PROFILE.name,
      },
    ],
  };
}

function readSlideText(root: ParentNode, selector: string, fallback: string): string {
  const el = root.querySelector<HTMLElement>(selector);
  const raw = el?.textContent?.replace(/\s+/g, ' ').trim();
  return raw || fallback;
}

function stripBulletPrefix(text: string): string {
  return text.replace(/^[•▪]\s*/, '').trim();
}

/**
 * Captures the live 13-slide Portfolio presentation snapshot, merging live DOM edits
 * from any currently mounted TV stage slide over getWebsitePortfolioSlides().
 */
export function captureLiveWebsitePortfolioSlides(): WebsitePortfolioSlidesSnapshot {
  const base = getWebsitePortfolioSlides();
  if (typeof document === 'undefined') return base;

  const watermarkImg = document.querySelector<HTMLImageElement>(
    'img[data-portfolio-watermark="true"]'
  );
  const watermarkSrc =
    watermarkImg?.getAttribute('src')?.trim() || base.watermarkSrc;

  const stageArticle = document.querySelector<HTMLElement>(
    'article[data-portfolio-slide-index]'
  );
  if (!stageArticle) {
    return { ...base, watermarkSrc };
  }

  const idxAttr = stageArticle.getAttribute('data-portfolio-slide-index');
  const activeIdx = idxAttr ? Number.parseInt(idxAttr, 10) : -1;
  if (Number.isNaN(activeIdx) || activeIdx < 0 || activeIdx >= base.slides.length) {
    return { ...base, watermarkSrc };
  }

  const slides = base.slides;
  const active = slides[activeIdx];

  switch (active.kind) {
    case 'cover': {
      active.eyebrow = readSlideText(stageArticle, '[data-slide-field="eyebrow"]', active.eyebrow);
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      active.name = readSlideText(stageArticle, '[data-slide-field="name"]', active.name);
      active.college = readSlideText(stageArticle, '[data-slide-field="college"]', active.college);
      active.meta = readSlideText(stageArticle, '[data-slide-field="meta"]', active.meta);
      break;
    }
    case 'about': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const pNodes = Array.from(
        stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="paragraph"]')
      );
      if (pNodes.length > 0) {
        active.paragraphs = active.paragraphs.map(
          (orig, i) => pNodes[i]?.textContent?.replace(/\s+/g, ' ').trim() || orig
        );
      }
      active.detailsHeading = readSlideText(
        stageArticle,
        '[data-slide-field="detailsHeading"]',
        active.detailsHeading
      );
      const detailLabels = Array.from(
        stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="detailLabel"]')
      );
      const detailValues = Array.from(
        stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="detailValue"]')
      );
      active.details = active.details.map((d, i) => ({
        ...d,
        label: detailLabels[i]?.textContent?.replace(/\s+/g, ' ').trim() || d.label,
        value: detailValues[i]?.textContent?.replace(/\s+/g, ' ').trim() || d.value,
      }));
      break;
    }
    case 'objective': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      active.primaryText = readSlideText(
        stageArticle,
        '[data-slide-field="primaryText"]',
        active.primaryText
      );
      active.secondaryText = readSlideText(
        stageArticle,
        '[data-slide-field="secondaryText"]',
        active.secondaryText
      );
      break;
    }
    case 'education': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      active.ugHeading = readSlideText(stageArticle, '[data-slide-field="ugHeading"]', active.ugHeading);
      const ugLabels = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="ugLabel"]'));
      const ugValues = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="ugValue"]'));
      active.ugItems = active.ugItems.map((item, i) => ({
        ...item,
        label: ugLabels[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.label,
        value: ugValues[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.value,
      }));
      active.schoolHeading = readSlideText(
        stageArticle,
        '[data-slide-field="schoolHeading"]',
        active.schoolHeading
      );
      const sLabels = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="schoolLabel"]'));
      const sScores = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="schoolScore"]'));
      const sSchools = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="schoolName"]'));
      active.schoolItems = active.schoolItems.map((item, i) => ({
        label: sLabels[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.label,
        score: sScores[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.score,
        school: sSchools[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.school,
      }));
      break;
    }
    case 'technical-skills': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const gHeadings = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="groupHeading"]'));
      const gLists = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="groupList"]'));
      active.groups = active.groups.map((grp, i) => {
        const listEl = gLists[i];
        const items = listEl
          ? Array.from(listEl.querySelectorAll('li'))
              .map((li) => stripBulletPrefix(li.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
              .filter(Boolean)
          : grp.items;
        return {
          heading: gHeadings[i]?.textContent?.replace(/\s+/g, ' ').trim() || grp.heading,
          items: items.length > 0 ? items : grp.items,
        };
      });
      break;
    }
    case 'soft-skills': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const items = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="softSkillItem"]'))
        .map((el) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '')
        .filter(Boolean);
      if (items.length > 0) active.skills = items;
      break;
    }
    case 'interests': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const nums = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="areaNum"]'));
      const labels = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="areaLabel"]'));
      if (labels.length > 0) {
        active.areas = active.areas.map((a, i) => ({
          number: nums[i]?.textContent?.replace(/\s+/g, ' ').trim() || a.number,
          label: labels[i]?.textContent?.replace(/\s+/g, ' ').trim() || a.label,
        }));
      }
      break;
    }
    case 'academic': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const subjects = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="subjectItem"]'))
        .map((el) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '')
        .filter(Boolean);
      if (subjects.length > 0) active.subjects = subjects;
      active.goalHeading = readSlideText(stageArticle, '[data-slide-field="goalHeading"]', active.goalHeading);
      active.goalText = readSlideText(stageArticle, '[data-slide-field="goalText"]', active.goalText);
      break;
    }
    case 'certs-part1': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const readTrack = (key: string, fallback: { heading: string; items: string[] }) => {
        const heading = readSlideText(stageArticle, `[data-slide-field="${key}Heading"]`, fallback.heading);
        const list = stageArticle.querySelector<HTMLElement>(`[data-slide-field="${key}List"]`);
        const items = list
          ? Array.from(list.querySelectorAll('li'))
              .map((li) => stripBulletPrefix(li.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
              .filter(Boolean)
          : fallback.items;
        return { heading, items: items.length > 0 ? items : fallback.items };
      };
      active.nptel = readTrack('nptel', active.nptel);
      active.ibm = readTrack('ibm', active.ibm);
      active.matlab = readTrack('matlab', active.matlab);
      break;
    }
    case 'certs-part2': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const readTrack = (key: string, fallback: { heading: string; items: string[] }) => {
        const heading = readSlideText(stageArticle, `[data-slide-field="${key}Heading"]`, fallback.heading);
        const list = stageArticle.querySelector<HTMLElement>(`[data-slide-field="${key}List"]`);
        const items = list
          ? Array.from(list.querySelectorAll('li, p'))
              .map((el) => stripBulletPrefix(el.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
              .filter(Boolean)
          : fallback.items;
        return { heading, items: items.length > 0 ? items : fallback.items };
      };
      active.infosys = readTrack('infosys', active.infosys);
      active.databases = readTrack('databases', active.databases);
      active.cybersecurity = readTrack('cybersecurity', active.cybersecurity);
      active.dataAnalysis = readTrack('dataAnalysis', active.dataAnalysis);
      break;
    }
    case 'achievements': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      const heads = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="achHeading"]'));
      const dets = Array.from(stageArticle.querySelectorAll<HTMLElement>('[data-slide-field="achDetail"]'));
      active.items = active.items.map((item, i) => ({
        heading:
          stripBulletPrefix(heads[i]?.textContent?.replace(/\s+/g, ' ').trim() ?? '') ||
          item.heading,
        detail: dets[i]?.textContent?.replace(/\s+/g, ' ').trim() || item.detail,
      }));
      break;
    }
    case 'strengths-hobbies': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      active.strengthsHeading = readSlideText(
        stageArticle,
        '[data-slide-field="strengthsHeading"]',
        active.strengthsHeading
      );
      const sList = stageArticle.querySelector<HTMLElement>('[data-slide-field="strengthsList"]');
      if (sList) {
        const items = Array.from(sList.querySelectorAll('li'))
          .map((li) => stripBulletPrefix(li.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
          .filter(Boolean);
        if (items.length > 0) active.strengths = items;
      }
      active.hobbiesHeading = readSlideText(
        stageArticle,
        '[data-slide-field="hobbiesHeading"]',
        active.hobbiesHeading
      );
      const hList = stageArticle.querySelector<HTMLElement>('[data-slide-field="hobbiesList"]');
      if (hList) {
        const items = Array.from(hList.querySelectorAll('li'))
          .map((li) => stripBulletPrefix(li.textContent?.replace(/\s+/g, ' ').trim() ?? ''))
          .filter(Boolean);
        if (items.length > 0) active.hobbies = items;
      }
      break;
    }
    case 'closing': {
      active.heading = readSlideText(stageArticle, '[data-slide-field="heading"]', active.heading);
      active.slideTitle = active.heading;
      active.name = readSlideText(stageArticle, '[data-slide-field="name"]', active.name);
      active.degreeLine = readSlideText(stageArticle, '[data-slide-field="degreeLine"]', active.degreeLine);
      active.contactHeading = readSlideText(
        stageArticle,
        '[data-slide-field="contactHeading"]',
        active.contactHeading
      );
      active.emailLabel = readSlideText(stageArticle, '[data-slide-field="emailLabel"]', active.emailLabel);
      active.emailValue = readSlideText(stageArticle, '[data-slide-field="emailValue"]', active.emailValue);
      active.mobileLabel = readSlideText(stageArticle, '[data-slide-field="mobileLabel"]', active.mobileLabel);
      active.mobileValue = readSlideText(stageArticle, '[data-slide-field="mobileValue"]', active.mobileValue);
      active.locationLabel = readSlideText(stageArticle, '[data-slide-field="locationLabel"]', active.locationLabel);
      active.locationValue = readSlideText(stageArticle, '[data-slide-field="locationValue"]', active.locationValue);
      active.githubLabel = readSlideText(stageArticle, '[data-slide-field="githubLabel"]', active.githubLabel);
      active.githubValue = readSlideText(stageArticle, '[data-slide-field="githubValue"]', active.githubValue);
      active.linkedinLabel = readSlideText(stageArticle, '[data-slide-field="linkedinLabel"]', active.linkedinLabel);
      active.linkedinValue = readSlideText(stageArticle, '[data-slide-field="linkedinValue"]', active.linkedinValue);
      break;
    }
  }

  return { ...base, watermarkSrc };
}
