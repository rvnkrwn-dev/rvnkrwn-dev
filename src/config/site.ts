import portfolioImage from "../assets/projects/web-portfolio.png";
import pusonImage from "../assets/projects/web-puson.png";
import leciImage from "../assets/projects/apk-leci-kasir.png";
import naradevImage from "../assets/projects/naradev.png";
import prabuImage from "../assets/projects/company-profile-prabu.png";

// Site Configuration
export const SITE = {
  title: "Revan Kurniawan — Full-Stack Engineer | AI Applications & R&D",
  description:
    "Full-Stack Engineer building AI applications, enterprise systems, and SaaS platforms. Research & Development at BYRU HRIS Indonesia, from architecture to production.",
  author: "REVAN KURNIAWAN",
  name: "Revan Kurniawan",
  role: "Full-Stack Engineer",
  focus: "AI Applications · Research & Development",
  location: "Tangerang / Jakarta, Indonesia",
  currentRole: "R&D at BYRU HRIS Indonesia",
  email: "rvnkrwn@gmail.com",
  url: "https://rvnkrwn.leci.app",
};

// Social Media Links
const GITHUB_USERNAME = "rvnkrwn-dev";

export const SOCIAL_LINKS = {
  github: `https://github.com/${GITHUB_USERNAME}`,
  linkedin: "https://www.linkedin.com/in/rvnkrwn/",
  instagram: "https://instagram.com/nwknaver_",
  email: "mailto:rvnkrwn@gmail.com",
};

// Navigation Links
export const NAV_LINKS = [
  { name: "Work", targetId: "projects" },
  { name: "About", href: "/about" },
  { name: "Contact", targetId: "contact" },
];

// Hero Section
export const HERO = {
  subtitle: `Hello, I'm ${SITE.name}`,
  title: "Engineering real-world systems.",
  titleLines: ["Engineering", "real-world"],
  titleAccent: "systems.",
  description: "A Full-Stack Engineer connecting AI applications, enterprise software, and research & development. From system architecture to reliable production systems.",
  cta: {
    primary: { text: "Explore my work", targetId: "projects" },
    secondary: { text: "Let's talk", targetId: "contact" },
  },
};

// Stats
export const STATS = [
  { number: "80", suffix: "%", label: "Less letter processing time", context: "Up to · RUKUN" },
  { number: "99.9", suffix: "%", label: "Production uptime", context: "Contributed to · RUKUN" },
  { number: "50", suffix: "+", label: "Students mentored", context: "Telkom University" },
  { number: "75.75", suffix: "", label: "WebVR usability score", context: "System Usability Scale (SUS)" },
];

// Projects
export const PROJECTS = {
  sectionLabel: "Selected Work",
  sectionTitle: ["Featured", "Projects"],
  sectionDescription:
    "AI applications, SaaS automation, and research-backed software. Built end to end, with outcomes grounded in real engineering work.",
  highlights: [
    {
      title: "AI-Powered Lead Generation",
      company: "BYRU HRIS Indonesia",
      date: "2026",
      role: "R&D / Full-Stack Engineer",
      description: "Designed and developed keyword-based lead discovery across multiple social media sources, connecting scraping and data-processing workflows with ML-based relevance scoring.",
      outcome: "Leads scoring >70% are automatically forwarded.",
      tags: ["AI Applications", "ML Lead Scoring", "Automation"],
    },
    {
      title: "RUKUN",
      company: "CAZH Academy",
      date: "2025",
      role: "Web Developer Intern",
      description: "Developed and deployed a full-stack SaaS platform for community administration and financial management, with automated citizen letters and cloud-based document management.",
      outcome: "Up to 80% less letter processing time; contributed to 99.9% production uptime.",
      tags: ["Nuxt 3", "SSR", "Tailwind CSS", "Cloudinary"],
    },
    {
      title: "WebVR 360° E-Ticketing",
      company: "Telkom University / D'Las Lembah Asri",
      date: "2024 – 2025",
      role: "Lead Researcher & Full-Stack Developer",
      description: "Designed and developed an end-to-end e-commerce and e-ticketing platform with an interactive 360° virtual environment for immersive destination previews.",
      outcome: "100% functional test pass rate; a System Usability Scale score of 75.75.",
      tags: ["WebVR 360°", "Black Box Testing", "SUS"],
    },
  ],
  items: [
    {
      id: 1,
      slug: "web-portfolio",
      title: "Portfolio Website",
      category: "Web Developer",
      tagline: "A modern, minimalist portfolio showcasing my creative journey.",
      description:
        "Modern portfolio website with minimalist design and smooth animations, elegantly showcasing professional work and experience.",
      image: portfolioImage,
      tags: ["Astro", "GSAP"],
      link: "https://rvnkrwn.leci.app",
      github: SOCIAL_LINKS.github,
      overview: {
        purpose: "To create a strong online presence that reflects my personal brand and technical skills.",
        role: "Frontend Developer & UI/UX Designer",
        status: "Completed & Actively Maintained"
      },
      problemStatement: "As my career progressed, I needed a central hub to showcase my expanding portfolio of projects, skills, and professional journey in a visually engaging and high-performance way.",
      solution: "Developed a custom portfolio from scratch using Astro for optimal performance and SEO, paired with GSAP for complex, high-performance scroll animations to create an immersive user experience.",
      architecture: {
        frontend: "Astro, Vanilla CSS, GSAP",
        deployment: "Vercel",
        reasons: "Astro was chosen for its zero-JS by default approach ensuring lightning-fast load times. GSAP provided the robust animation capabilities needed for the scroll-driven storytelling."
      },
      features: [
        "High-performance scroll-triggered animations (Parallax, Reveal)",
        "Fully responsive and mobile-optimized design",
        "SEO-friendly static site generation",
        "Clean, maintainable component architecture"
      ],
      challenges: [
        {
          challenge: "Ensuring smooth 60fps animations across all devices without stuttering.",
          solution: "Optimized GSAP ScrollTrigger implementations and used hardware-accelerated CSS transforms (will-change) over layout-affecting properties."
        }
      ],
      impact: "Increased professional visibility and served as a direct testament to my frontend capabilities, helping secure new freelance opportunities."
    },
    {
      id: 2,
      slug: "puson",
      title: "PUSON",
      category: "Web Developer",
      tagline: "Innovative stunting data management platform for healthcare centers.",
      description:
        "Innovative web platform designed to enhance stunting data management for registered posyandu and puskesmas in Indonesia.",
      image: pusonImage,
      tags: ["Nuxt", "Tailwind"],
      link: "https://puson.zedis.live/",
      github: SOCIAL_LINKS.github,
      overview: {
        purpose: "To digitize and streamline the collection and analysis of child growth data to combat stunting.",
        role: "Full Stack Developer",
        status: "Production"
      },
      problemStatement: "Local healthcare centers (Posyandu & Puskesmas) in Indonesia historically relied on manual, paper-based records to track children's nutritional and growth data, leading to slow reporting, data loss, and delayed interventions for stunting.",
      solution: "Built a centralized web platform that allows health workers to quickly input, track, and visualize child growth metrics against WHO standards in real-time.",
      architecture: {
        frontend: "Nuxt 3, Vue.js, Vuex, Tailwind CSS",
        backend: "Node.js, Express REST API",
        database: "PostgreSQL",
        deployment: "VPS / Linux",
        reasons: "Nuxt offered excellent SSR capabilities for fast initial loads on lower-end devices common in remote healthcare centers. A relational database like PostgreSQL was essential for robust data integrity."
      },
      features: [
        "Real-time data visualization of growth charts",
        "Role-based access control for different healthcare workers",
        "Automated reporting and exporting capabilities",
        "Mobile-first responsive dashboard"
      ],
      challenges: [
        {
          challenge: "Designing an interface intuitive enough for users with limited technical literacy.",
          solution: "Conducted user research with actual health workers to simplify forms and used clear, consistent visual feedback for all actions."
        }
      ],
      impact: "Drastically reduced the time required to generate monthly stunting reports and improved data accuracy across multiple healthcare facilities."
    },
    {
      id: 3,
      slug: "kasir-leci",
      title: "Kasir Leci",
      category: "Mobile Apps",
      tagline: "Reliable Android POS application empowering local SMEs.",
      description:
        "Android POS application for SMEs with inventory management, sales reporting, receipt printing, and offline support.",
      image: leciImage,
      tags: ["Flutter"],
      link: "https://kasir.leci.app/",
      github: SOCIAL_LINKS.github,
      overview: {
        purpose: "To provide an affordable, easy-to-use Point of Sale system tailored for Micro, Small, and Medium Enterprises (SMEs).",
        role: "Lead Mobile Developer",
        status: "Production & Actively Maintained"
      },
      problemStatement: "Many small businesses struggle with manual transaction recording and inventory tracking. Existing POS systems were either too expensive, required constant internet connectivity, or were overly complex.",
      solution: "Developed an intuitive Android POS native app using Flutter that works smoothly offline and syncs data to the cloud when a connection is available.",
      architecture: {
        frontend: "Flutter, Dart",
        backend: "Node.js (Sync API)",
        database: "SQLite (Local), PostgreSQL (Cloud)",
        deployment: "Google Play Store",
        reasons: "Flutter allowed rapid UI development with native-like performance. SQLite was critical for the local-first, offline-capable architecture."
      },
      features: [
        "Offline-first transaction processing",
        "Bluetooth thermal printer integration for physical receipts",
        "Dynamic inventory and stock management",
        "Comprehensive daily and monthly sales reporting"
      ],
      challenges: [
        {
          challenge: "Ensuring reliable data synchronization between local SQLite and the cloud database without conflicts.",
          solution: "Implemented a robust queue-based sync mechanism with conflict resolution policies favoring the latest local transaction timestamps."
        }
      ],
      impact: "Helped over 50 local SMEs digitize their sales processes, significantly reducing accounting errors and stock discrepancies."
    },
    {
      id: 4,
      slug: "naradev",
      title: "Naradev",
      category: "Web Developer",
      tagline: "A modern, editorial full-stack article platform for engineering insights.",
      description:
        "A modern, editorial full-stack article platform for engineering insights. Features Markdown support, multi-language (i18n), and an intuitive management dashboard.",
      image: naradevImage,
      tags: ["Nuxt", "Tailwind"],
      link: "https://naradev.leci.app/",
      github: SOCIAL_LINKS.github,
      overview: {
        purpose: "To create a premium reading experience for sharing deep-dive engineering articles and technical insights.",
        role: "Full Stack Developer",
        status: "Completed"
      },
      problemStatement: "Existing blogging platforms often lacked the specific formatting capabilities needed for technical content, such as robust code highlighting, complex markdown support, and native internationalization.",
      solution: "Built a custom editorial platform that natively understands complex Markdown, providing authors with a rich text editing experience and readers with an elegant, distraction-free UI.",
      architecture: {
        frontend: "Nuxt 3, Tailwind CSS",
        backend: "Nuxt Server Routes (Nitro)",
        database: "MongoDB",
        deployment: "Vercel",
        reasons: "Nuxt 3 provided a seamless full-stack developer experience. MongoDB's document structure was a natural fit for storing highly variable article content and metadata."
      },
      features: [
        "Full syntax-highlighted Markdown and MDX support",
        "Built-in i18n for English and Indonesian languages",
        "Custom content management dashboard for authors",
        "Optimized reading typography and dark/light modes"
      ],
      challenges: [
        {
          challenge: "Rendering heavy Markdown content with complex code blocks quickly without degrading performance.",
          solution: "Implemented server-side rendering (SSR) for markdown parsing and edge caching to serve articles instantly to readers."
        }
      ],
      impact: "Successfully created an authoritative space for technical writing, improving engagement metrics such as average time on page compared to standard blogging sites."
    },
    {
      id: 5,
      slug: "prabu-maju-sukses",
      title: "Prabu Maju Sukses Mandiri",
      category: "Web Developer",
      tagline: "Professional company profile for a leading civil infrastructure contractor.",
      description:
        "A professional company profile website for a civil infrastructure and construction contractor in Indonesia, showcasing their services and extensive project portfolios.",
      image: prabuImage,
      tags: ["Company Profile", "Web Design"],
      link: "https://prabumajusuksesmandiri.com",
      github: SOCIAL_LINKS.github,
      overview: {
        purpose: "To establish a strong digital presence and credibility for a traditional construction company.",
        role: "Frontend Developer & UI/UX Designer",
        status: "Completed"
      },
      problemStatement: "The company lacked a modern website, making it difficult for potential clients to verify their credentials, view past projects, or contact them easily.",
      solution: "Designed and developed a highly professional, visually authoritative company profile website prioritizing trust, clear service offerings, and high-quality portfolio showcases.",
      architecture: {
        frontend: "Astro, Tailwind CSS",
        backend: "N/A (Static Site)",
        deployment: "Hostinger",
        reasons: "A static site generator was ideal for a company profile that doesn't require frequent dynamic updates, guaranteeing maximum security and speed."
      },
      features: [
        "Dynamic project portfolio gallery with filtering",
        "Contact form with direct WhatsApp integration",
        "Performance-optimized image delivery for high-res construction photos",
        "SEO optimization for construction-related keywords"
      ],
      challenges: [
        {
          challenge: "Organizing a large volume of project photos and specifications without overwhelming the user.",
          solution: "Created a categorised, lazy-loaded gallery system that allows users to quickly filter projects by type (e.g., Road, Building, Bridge)."
        }
      ],
      impact: "Significantly improved the company's brand perception and resulted in an uptick in inbound business inquiries through the new digital channel."
    }
  ],
};

export const EXPERTISE = [
  {
    title: "Full-stack engineering",
    description: "Enterprise applications and SaaS platforms, from architecture and interfaces to backend services, APIs, and production deployment.",
    tools: "Next.js / Nuxt 3 / React / Vue.js / Node.js / Golang",
    icon: "code",
  },
  {
    title: "AI applications",
    description: "Practical AI inside real software: lead scoring, face-recognition attendance, LLM integrations, and custom bot engines.",
    tools: "Python / LLMs / AI Agents / ML Lead Scoring",
    icon: "sparkle",
  },
  {
    title: "Research & development",
    description: "Evaluating technologies, improving system architecture, and validating software through testing, usability research, and engineering review.",
    tools: "System Architecture / CI/CD / Black Box Testing / SUS",
    icon: "layers",
  },
] as const;

// Contact
export const CONTACT = {
  sectionLabel: "Get in Touch",
  sectionTitle: ["Let's Work", "Together"],
  description: "Let's discuss full-stack systems, practical AI applications, and engineering collaboration.",
  methods: [
    {
      icon: "email",
      label: "Email",
      value: SITE.email,
      link: `mailto:${SITE.email}`,
    },
    {
      icon: "github",
      label: "GitHub",
      value: `@${GITHUB_USERNAME}`,
      link: SOCIAL_LINKS.github,
    },
    {
      icon: "linkedin",
      label: "LinkedIn",
      value: "/in/rvnkrwn",
      link: SOCIAL_LINKS.linkedin,
    },
    {
      icon: "instagram",
      label: "Instagram",
      value: "nwknaver_",
      link: SOCIAL_LINKS.instagram,
    },
  ],
};

// About Page
export const ABOUT = {
  pageLabel: "About",
  pageTitle: ["Full-Stack", "Engineer"],
  intro: `Hi, I'm ${SITE.name}, a Full-Stack Engineer based in ${SITE.location}. I build AI applications, enterprise web systems, and SaaS platforms, and currently work in Research & Development at BYRU HRIS Indonesia.`,
  paragraphs: [
    "My work at BYRU spans AI-powered lead generation, a configurable HRIS formula engine for payroll and attendance, and re-engineering AI face-recognition attendance services. I contribute across architecture, development, testing, deployment, and production maintenance.",
    "I connect frontend, backend, AI/ML, and data into complete systems. Research is part of that process: investigate the technology, shape the architecture, validate the behavior, and turn it into useful, maintainable software.",
    "At CAZH Academy, I developed RUKUN to automate community administration. My WebVR 360° e-ticketing research paired product development with functional and usability testing. I have also mentored 50+ students and led the Software Engineering R&D Division at SIRCLE RND.",
    "I graduated from Telkom University in January 2026 with a Bachelor of Computer Science (S.Kom.) in Informatics Engineering and a GPA of 3.78 / 4.00.",
  ],
  stats: [
    { number: "3.78", label: "GPA / 4.00 · Telkom University" },
    { number: "50+", label: "Students mentored" },
    { number: "75.75", label: "WebVR usability · SUS" },
  ],
  skills: {
    sectionLabel: "Expertise",
    sectionTitle: "Skills",
    categories: [
      {
        title: "Full-Stack",
        items: [
          "TypeScript / JavaScript (ES6+)",
          "Python / Golang / PHP",
          "Next.js / React",
          "Nuxt 3 / Vue.js",
          "Astro / Tailwind CSS / SSR",
          "HTML5 / CSS3",
          "Node.js / REST APIs / Backend Services",
        ],
      },
      {
        title: "AI & ML",
        items: [
          "LLM Integration / LLM Tunneling",
          "AI Agents / Prompt Engineering",
          "ML Lead Scoring",
          "AI Face Recognition",
          "Custom Bot Engines",
        ],
      },
      {
        title: "Data & Cloud",
        items: [
          "PostgreSQL / MySQL / MariaDB",
          "AWS / Vercel",
          "Cloudinary",
        ],
      },
      {
        title: "Engineering & Tools",
        items: [
          "System Architecture / OOP / Design Patterns",
          "Clean Code / SDLC / CI/CD",
          "Black Box Testing / SUS / WebVR 360°",
          "Git / GitHub / Postman / Katalon",
          "Linux CLI / VS Code",
          "AI Developer Tools / Claude Code / Codex",
        ],
      },
    ],
  },
  experience: {
    sectionLabel: "Journey",
    sectionTitle: "Experience",
    timeline: [
      {
        date: "May 2026 – Present",
        title: "Research & Development / Full-Stack Engineer",
        company: "BYRU HRIS Indonesia · Jakarta",
        description:
          "Developing AI-powered lead generation, a multi-company HRIS formula engine for payroll, attendance, and overtime, and company and product websites. Re-engineering AI face-recognition attendance and improving architecture, backend services, APIs, CI/CD, and production reliability.",
      },
      {
        date: "May 2025 – November 2025",
        title: "Web Developer Intern",
        company: "CAZH Academy · Purwokerto",
        description:
          "Developed and deployed RUKUN, a full-stack community administration and financial-management SaaS. Automated citizen letters with Nuxt 3, reducing processing time by up to 80%; implemented SSR, Tailwind CSS, and Cloudinary, and supported operations contributing to 99.9% uptime.",
      },
      {
        date: "July 2024 – July 2025",
        title: "Software Construction Laboratory Assistant",
        company: "Telkom University · Purwokerto",
        description:
          "Mentored 50+ students in OOP, design patterns, clean code, debugging, and the SDLC. Conducted code reviews and repository evaluations covering architecture, implementation quality, testing, and documentation.",
      },
      {
        date: "July 2024 – July 2025",
        title: "Head of RPLM Division",
        company: "SIRCLE RND · Purwokerto",
        description:
          "Led the Software Engineering R&D Division and coordinated teams from requirements gathering through deployment. Developed technology roadmaps and evaluated AI-powered developer tools to improve engineering productivity.",
      },
      {
        date: "March 2024 – December 2024",
        title: "Curriculum Developer",
        company: "AWS Cloud Club Indonesia",
        description:
          "Developed structured, practical learning materials covering AWS fundamentals, cloud infrastructure, and modern deployment practices for student developers.",
      },
      {
        date: "July 2023 – July 2024",
        title: "Secretary",
        company: "SIRCLE RND · Purwokerto",
        description:
          "Supported planning, documentation, project administration, and cross-team coordination for software engineering R&D initiatives throughout the development lifecycle.",
      },
    ],
  },
  education: {
    institution: "Telkom University",
    degree: "Bachelor of Computer Science (S.Kom.)",
    field: "Informatics Engineering",
    location: "Central Java, Indonesia",
    date: "October 2022 – January 2026",
    gpa: "3.78 / 4.00",
    coursework: ["Data Structures & Algorithms", "Software Engineering", "Database Systems", "Web Development", "Computer Networks", "Software Construction"],
  },
  certifications: [
    {
      title: "JavaScript (Intermediate) Certificate",
      issuer: "HackerRank",
      detail: "Issued August 2023",
      link: "https://www.hackerrank.com/certificates/a26c32bf5ec8",
    },
    {
      title: "Responsive Web Design",
      issuer: "freeCodeCamp",
      detail: "Responsive web development",
      link: "https://www.freecodecamp.org/certification/fcca5d83329-7b1f-4340-a4bc-fea81791a88c/responsive-web-design",
    },
    {
      title: "JavaScript Certification: Beginner to Advanced",
      issuer: "Programmer Zaman Now",
      detail: "JavaScript development",
      link: "https://www.udemy.com/certificate/UC-30ee0d59-41e3-4ba6-883c-0b40076f15ff/",
    },
    {
      title: "Alibaba Cloud Certification",
      issuer: "Alibaba Cloud",
      detail: "Issued December 2023 · Expired December 2025",
      link: null,
    },
  ],
  programs: [
    {
      title: "SEVIMA SEMESTA 2023",
      issuer: "PT Sentra Vidya Utama (SEVIMA)",
      detail: "Scholarship Awardee, Programmer Track — ranked 9th among 25 national recipients.",
      link: "https://sevima.com/selamat-inilah-25-penerima-beasiswa-semesta-2023/",
      linkLabel: "View official announcement",
    },
    {
      title: "Progressive Web Apps Using Nuxt.js",
      issuer: "Sekolah Beta / Gerakan Nasional 1000 Startup Digital",
      detail: "Intensive Online Bootcamp · Issued October 2023",
      link: "https://ems.1000startupdigital.id/downloads/certificates/certificate_1351698067670_123303.pdf?t=1788804687",
      linkLabel: "View certificate",
    },
  ],
  languages: [
    { name: "Bahasa Indonesia", proficiency: "Native / Professional Proficiency" },
    { name: "English", proficiency: "Basic Working Proficiency" },
    { name: "Javanese", proficiency: "Conversational" },
  ],
  cta: {
    title: "Let's Work Together",
    description:
      "Have a system to build, an AI application to explore, or an engineering challenge to discuss? Let's connect.",
    buttonText: "Get in Touch",
    buttonLink: "/#contact",
  },
};
