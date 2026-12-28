export interface NavItem {
  label: string
  href: string
  external?: boolean
  targetId?: string
}

export interface EducationEntry {
  institution: string
  degree: string
  metricLabel: string
  metricValue: string
  location: string
  duration: string
}

export interface ProjectEntry {
  number: string
  title: string
  date?: string
  technologies: string[]
  category: string
  bullets: string[]
  tintRgb: [number, number, number]
  architectureTag: string
}

export interface SkillGroup {
  category: string
  items: string[]
}

export interface CertificationEntry {
  title: string
}

export interface AchievementEntry {
  title: string
  description: string
  tag: string
}

export interface ResumeCategoryCard {
  number: string
  id:
    | 'about-me'
    | 'education'
    | 'projects'
    | 'skills'
    | 'coursework'
    | 'certifications'
    | 'achievements'
    | 'coding-profiles'
  title: string
  category: string
  yearOrMeta: string
  image: string
  tintRgb: [number, number, number]
  panelIndex: number
  summary: string
}

/**
 * Centralized placeholder image paths — replace any path below with your own image
 * inside `public/placeholders/` or a custom URL while keeping 1:1 square proportions.
 */
export const CARD_IMAGE_ASSETS = {
  aboutMe: '/placeholders/01-about-me.svg',
  education: '/placeholders/02-education.svg',
  projects: '/placeholders/03-projects.svg',
  skills: '/placeholders/04-skills.svg',
  coursework: '/placeholders/05-coursework.svg',
  certifications: '/placeholders/06-certifications.svg',
  achievements: '/placeholders/07-achievements.svg',
  codingProfiles: '/placeholders/08-coding-profiles.svg',
} as const

export interface SectionBackgroundConfig {
  image: string
  positionDesktop: string
  positionTablet: string
  positionMobile: string
  opacity: number
  overlay: string
}

/**
 * Centralized section background artwork paths — swap any file in `public/images/`
 * or update its focal position, opacity, or readability overlay here.
 */
export const SECTION_BACKGROUND_ASSETS: Partial<
  Record<ResumeCategoryCard['id'] | 'hero', SectionBackgroundConfig>
> = {
  hero: {
    image: '/images/hero-background.webp',
    positionDesktop: 'center 22%',
    positionTablet: 'center 24%',
    positionMobile: '46% 24%',
    opacity: 0.5,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.44) 0%, rgba(11,10,15,0.06) 34%, rgba(11,10,15,0.14) 64%, rgba(11,10,15,0.72) 100%), radial-gradient(65% 48% at 0% 100%, rgba(11,10,15,0.58) 0%, transparent 72%)',
  },
  'about-me': {
    image: '/images/bg-about-me.webp',
    positionDesktop: '38% 36%',
    positionTablet: '38% 34%',
    positionMobile: '36% 28%',
    opacity: 0.44,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.68) 0%, rgba(11,10,15,0.48) 46%, rgba(11,10,15,0.82) 100%), radial-gradient(70% 60% at 68% 45%, rgba(11,10,15,0.42) 0%, transparent 80%)',
  },
  education: {
    image: '/images/bg-education.webp',
    positionDesktop: 'center 24%',
    positionTablet: 'center 22%',
    positionMobile: '62% 22%',
    opacity: 0.46,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.66) 0%, rgba(11,10,15,0.42) 50%, rgba(11,10,15,0.80) 100%)',
  },
  projects: {
    image: '/images/bg-projects.webp',
    positionDesktop: 'center 42%',
    positionTablet: 'center 40%',
    positionMobile: '50% 42%',
    opacity: 0.46,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.70) 0%, rgba(11,10,15,0.46) 46%, rgba(11,10,15,0.84) 100%)',
  },
  skills: {
    image: '/images/bg-skills.webp',
    positionDesktop: 'center 32%',
    positionTablet: 'center 30%',
    positionMobile: '48% 30%',
    opacity: 0.42,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.72) 0%, rgba(11,10,15,0.52) 48%, rgba(11,10,15,0.86) 100%)',
  },
  coursework: {
    image: '/images/bg-coursework.webp',
    positionDesktop: 'center 24%',
    positionTablet: 'center 24%',
    positionMobile: '52% 24%',
    opacity: 0.44,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.68) 0%, rgba(11,10,15,0.46) 46%, rgba(11,10,15,0.86) 100%)',
  },
  certifications: {
    image: '/images/bg-certifications.webp',
    positionDesktop: 'center 22%',
    positionTablet: 'center 22%',
    positionMobile: '52% 22%',
    opacity: 0.48,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.64) 0%, rgba(11,10,15,0.38) 50%, rgba(11,10,15,0.78) 100%)',
  },
  achievements: {
    image: '/images/bg-achievements.webp',
    positionDesktop: 'center 26%',
    positionTablet: 'center 26%',
    positionMobile: '62% 28%',
    opacity: 0.44,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.72) 0%, rgba(11,10,15,0.50) 48%, rgba(11,10,15,0.86) 100%)',
  },
  'coding-profiles': {
    image: '/images/bg-coding-profiles.webp',
    positionDesktop: 'center 42%',
    positionTablet: 'center 42%',
    positionMobile: 'center 42%',
    opacity: 0.4,
    overlay:
      'linear-gradient(180deg, rgba(11,10,15,0.78) 0%, rgba(11,10,15,0.64) 50%, rgba(11,10,15,0.86) 100%)',
  },
}

export const RESUME_CATEGORY_CARDS: ResumeCategoryCard[] = [
  {
    number: '01',
    id: 'about-me',
    title: 'About Me',
    category: 'Summary',
    yearOrMeta: '2026',
    image: CARD_IMAGE_ASSETS.aboutMe,
    tintRgb: [0.16, 0.36, 0.67],
    panelIndex: 0,
    summary: 'Computer Science undergraduate focused on scalable systems in C, Java, Python, React, and Spring Boot.',
  },
  {
    number: '02',
    id: 'education',
    title: 'Education',
    category: 'Academics',
    yearOrMeta: '2022–Present',
    image: CARD_IMAGE_ASSETS.education,
    tintRgb: [0.0, 0.66, 0.6],
    panelIndex: 1,
    summary: 'B.Tech CSE at K L University (CGPA 9.30) and Intermediate MPC at Tirumala Junior College (97%).',
  },
  {
    number: '03',
    id: 'projects',
    title: 'Projects',
    category: 'Full Stack',
    yearOrMeta: '2025',
    image: CARD_IMAGE_ASSETS.projects,
    tintRgb: [0.77, 0.22, 0.11],
    panelIndex: 2,
    summary: 'Peer Grading Review System, Multi-Property Hotel Booking System, and Student Work-Study Management System.',
  },
  {
    number: '04',
    id: 'skills',
    title: 'Technical Skills',
    category: 'Engineering',
    yearOrMeta: 'Core Stack',
    image: CARD_IMAGE_ASSETS.skills,
    tintRgb: [0.94, 0.63, 0.24],
    panelIndex: 3,
    summary: 'Languages, React, Node.js, Spring Boot, Hibernate, PostgreSQL, MySQL, MongoDB, AWS, and Developer Tools.',
  },
  {
    number: '05',
    id: 'coursework',
    title: 'Coursework',
    category: 'Core CS',
    yearOrMeta: 'Foundations',
    image: CARD_IMAGE_ASSETS.coursework,
    tintRgb: [0.15, 0.77, 0.52],
    panelIndex: 4,
    summary: 'OOP, Operating Systems, Data Structures and Algorithms, DBMS, and Autonomous & Embedded Systems.',
  },
  {
    number: '06',
    id: 'certifications',
    title: 'Certifications',
    category: 'Verified',
    yearOrMeta: 'AWS · GitHub',
    image: CARD_IMAGE_ASSETS.certifications,
    tintRgb: [0.82, 0.23, 0.38],
    panelIndex: 5,
    summary: 'AWS Certified Cloud Practitioner (CLF-C02) and GitHub Copilot (GH-300).',
  },
  {
    number: '07',
    id: 'achievements',
    title: 'Leadership & Achievements',
    category: 'Honors',
    yearOrMeta: '2025–2026',
    image: CARD_IMAGE_ASSETS.achievements,
    tintRgb: [0.41, 0.26, 0.72],
    panelIndex: 6,
    summary: 'Smart India Hackathon 2025 & 2026 Internal Round Finalist and interdisciplinary Autonomous Systems work.',
  },
  {
    number: '08',
    id: 'coding-profiles',
    title: 'Coding Profiles',
    category: 'Problem Solving',
    yearOrMeta: 'kl2400030433',
    image: CARD_IMAGE_ASSETS.codingProfiles,
    tintRgb: [0.29, 0.33, 0.41],
    panelIndex: 7,
    summary: 'Competitive programming and algorithmic problem-solving profiles on LeetCode and CodeChef.',
  },
]

export const PORTFOLIO_DATA = {
  brand: 'AKHIL',
  footerBrand: 'AKHIL.',
  fullName: 'Bellana Akhil',
  roleLine: 'Computer Science Undergraduate | Software Developer',
  location: 'Guntur, Andhra Pradesh, India',
  heroStatus: 'Open to Software Engineering',
  summary: {
    partOne:
      'Computer Science undergraduate with a strong foundation in software development and problem-solving, proficient in C, Java, and Python.',
    partTwo:
      'Experienced in building web applications using React and Spring Boot, with an interest in developing scalable and reliable software systems.',
  },
  profiles: {
    leetcode: {
      label: 'LeetCode',
      handle: 'kl2400030433',
      url: 'https://leetcode.com/u/kl2400030433/',
    },
    codechef: {
      label: 'CodeChef',
      handle: 'kl2400030433',
      url: 'https://www.codechef.com/users/kl2400030433',
    },
    linkedin: {
      label: 'LinkedIn',
      handle: 'bellana-akhil-279569368',
      url: 'https://www.linkedin.com/in/bellana-akhil-279569368/',
    },
    github: {
      label: 'GitHub',
      handle: 'Akhilbellana',
      url: 'https://github.com/Akhilbellana',
    },
  },
  navItems: [
    {
      label: 'LeetCode',
      href: 'https://leetcode.com/u/kl2400030433/',
      external: true,
    },
    {
      label: 'Insights',
      href: '#insights',
      targetId: 'insights',
    },
    {
      label: 'CodeChef',
      href: 'https://www.codechef.com/users/kl2400030433',
      external: true,
    },
    {
      label: 'Contact',
      href: '#contact',
      targetId: 'contact',
    },
  ] satisfies NavItem[],
  education: [
    {
      institution: 'K L University',
      degree: 'B.Tech — Computer Science and Engineering',
      metricLabel: 'CGPA',
      metricValue: '9.30',
      location: 'Guntur, Andhra Pradesh',
      duration: 'August 2024 – Present',
    },
    {
      institution: 'Tirumala Junior College',
      degree: 'Intermediate — MPC',
      metricLabel: 'Percentage',
      metricValue: '97%',
      location: 'Tagarapuvalasa, Visakhapatnam, Andhra Pradesh',
      duration: 'June 2022 – April 2024',
    },
  ] satisfies EducationEntry[],
  projects: [
    {
      number: '01',
      title: 'Peer Grading Review System',
      date: 'October 2025',
      technologies: ['React.js'],
      category: 'React.js',
      bullets: [
        'Developed a web application for students to submit peer reviews, ratings, and project feedback.',
        'Implemented an interactive interface to streamline peer evaluation and make feedback easier to review.',
      ],
      tintRgb: [0.77, 0.22, 0.11],
      architectureTag: 'SPA · PEER EVALUATION',
    },
    {
      number: '02',
      title: 'Multi-Property Hotel Booking System',
      date: 'September 2025',
      technologies: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'JWT'],
      category: 'Spring Boot',
      bullets: [
        'Built a Spring Boot microservices platform using PostgreSQL and JWT for room availability, reservations, cancellations, and secure authentication.',
        'Designed independent services to manage hotel operations and coordinate reservation workflows.',
      ],
      tintRgb: [0.0, 0.66, 0.6],
      architectureTag: 'MICROSERVICES · JWT',
    },
    {
      number: '03',
      title: 'Student Work-Study Management System',
      technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
      category: 'MERN Stack',
      bullets: [
        'Built a React and Node.js application using Express.js and MongoDB to manage campus jobs, student applications, and administrative workflows.',
        'Implemented authentication and application tracking to simplify coordination between students and administrators.',
      ],
      tintRgb: [0.94, 0.63, 0.24],
      architectureTag: 'FULL STACK · EXPRESS',
    },
  ] satisfies ProjectEntry[],
  skills: [
    {
      category: 'Programming Languages',
      items: ['C', 'Java', 'Python', 'JavaScript', 'HTML', 'CSS'],
    },
    {
      category: 'Web Technologies',
      items: ['React.js', 'Node.js', 'Spring Framework', 'Spring Boot', 'Hibernate'],
    },
    {
      category: 'Databases',
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQL'],
    },
    {
      category: 'Cloud',
      items: ['AWS'],
    },
    {
      category: 'Tools',
      items: ['Git', 'GitHub', 'Eclipse', 'VS Code'],
    },
    {
      category: 'Soft Skills',
      items: ['Problem Solving', 'Analytical Thinking', 'Teamwork', 'Leadership', 'Communication'],
    },
  ] satisfies SkillGroup[],
  coursework: [
    'Object-Oriented Programming',
    'Operating Systems',
    'Data Structures and Algorithms',
    'Database Management Systems',
    'Autonomous Systems & Embedded Systems',
  ],
  certifications: [
    { title: 'AWS Certified Cloud Practitioner (CLF-C02)' },
    { title: 'GitHub Copilot (GH-300)' },
  ] satisfies CertificationEntry[],
  achievements: [
    {
      title: 'Smart India Hackathon (SIH) 2025 & 2026 – Internal Round Finalist',
      description:
        'Selected among the top 50 teams at the university level in both 2025 and 2026.',
      tag: '2025 & 2026 · TOP 50',
    },
    {
      title: 'Autonomous Systems, Embedded Intelligence & Real-Time Networks',
      description:
        'Collaborated on interdisciplinary learning activities involving autonomous navigation, edge intelligence, secure real-time networks, and embedded control systems.',
      tag: 'INTERDISCIPLINARY LEARNING',
    },
  ] satisfies AchievementEntry[],
  contact: {
    name: 'Bellana Akhil',
    email: '2400030433@kluniversity.in',
    phone: '+91 9121417481',
    phoneHref: 'tel:+919121417481',
    location: 'Guntur, Andhra Pradesh, India',
  },
}
