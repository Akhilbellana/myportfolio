export interface NavItem {
  label: string
  href: string
  external?: boolean
  count?: string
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
  accentHex: string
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

export const PORTFOLIO_DATA = {
  brand: 'AKHIL.',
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
      degree: 'Bachelor of Technology in Computer Science and Engineering',
      metricLabel: 'CGPA',
      metricValue: '9.30',
      location: 'Guntur, Andhra Pradesh',
      duration: 'August 2024 – Present',
    },
    {
      institution: 'Tirumala Junior College',
      degree: 'Intermediate (MPC)',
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
      tintRgb: [0.16, 0.23, 1.0],
      accentHex: '#293bff',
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
      accentHex: '#00a899',
      architectureTag: 'MICROSERVICES · JWT',
    },
    {
      number: '03',
      title: 'Student Work-Study Management System',
      technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
      category: 'MERN Stack',
      bullets: [
        'Built a React and Node.js application using Express.js and MongoDB to manage campus jobs, student applications, and administrative workflows.',
        'Implemented authentication and application tracking to simplify coordination between students and administrators.',
      ],
      tintRgb: [0.9, 0.36, 0.1],
      accentHex: '#e65c1a',
      architectureTag: 'FULL STACK · EXPRESS',
    },
  ] satisfies ProjectEntry[],
  skills: [
    {
      category: 'Languages',
      items: ['C', 'Java', 'Python', 'JavaScript', 'HTML/CSS'],
    },
    {
      category: 'Web Development',
      items: ['React.js', 'Node.js', 'Spring Framework', 'Spring Boot', 'Hibernate'],
    },
    {
      category: 'Databases',
      items: ['SQL (PostgreSQL, MySQL)', 'MongoDB'],
    },
    {
      category: 'Cloud Technologies',
      items: ['Amazon Web Services (AWS)'],
    },
    {
      category: 'Developer Tools',
      items: ['Git', 'GitHub', 'Eclipse', 'VS Code'],
    },
    {
      category: 'Coursework',
      items: [
        'Object-Oriented Programming',
        'Operating Systems',
        'Data Structures and Algorithms',
        'Database Management Systems',
        'Autonomous Systems & Embedded Systems',
      ],
    },
    {
      category: 'Soft Skills',
      items: ['Problem Solving', 'Analytical Thinking', 'Teamwork', 'Leadership', 'Communication'],
    },
  ] satisfies SkillGroup[],
  certifications: [
    { title: 'AWS Certified Cloud Practitioner (CLF-C02)' },
    { title: 'GitHub Copilot (GH-300)' },
  ] satisfies CertificationEntry[],
  achievements: [
    {
      title: 'Smart India Hackathon (SIH) 2025 & 2026 – Internal Round Finalist',
      description: 'Selected among the top 50 teams at the university level in both 2025 and 2026.',
      tag: '2025 & 2026 · TOP 50',
    },
    {
      title: 'Autonomous Systems, Embedded Intelligence & Real-Time Networks',
      description:
        'Collaborated on interdisciplinary learning activities involving autonomous navigation, edge intelligence, secure real-time networks, and embedded control systems.',
      tag: 'INTERDISCIPLINARY RESEARCH',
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

