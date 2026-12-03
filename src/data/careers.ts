import type {
  AptitudeQuestion,
  CareerProfile,
  OfficialBlockMeta,
} from '../types/careerOS.ts';

export const JOANZO_SLIDE_INTRO =
  '/src/assets/images/joanzo_pm_slide_preview_1796232953619.jpg';
export const JOANZO_SLIDE_CRISIS =
  '/src/assets/images/pm_slide_hook_crisis_1796239081237.jpg';
export const JOANZO_SLIDE_CLASH =
  '/src/assets/images/pm_slide_clash_room_1796239076501.jpg';
export const JOANZO_SLIDE_WIN =
  '/src/assets/images/pm_slide_launch_win_1796239077569.jpg';

export const OFFICIAL_BUILDING_BLOCKS: OfficialBlockMeta[] = [
  {
    id: 'discover',
    number: '01',
    officialName: 'DISCOVER',
    shortNavLabel: 'Discover',
    purpose:
      'Career interests, abilities, aptitude assessments, streams, courses, degrees, emerging careers and personalized recommendations.',
    status: 'active',
    accentColor: '#C66D52',
  },
  {
    id: 'roadmap',
    number: '02',
    officialName: 'ROADMAP',
    shortNavLabel: 'Roadmap',
    purpose:
      'Step-by-step career plans, qualifications, certifications, skills, short-term and long-term milestones, alternative pathways and progression.',
    status: 'active',
    accentColor: '#87977C',
  },
  {
    id: 'learn-and-upskill',
    number: '03',
    officialName: 'LEARN AND UPSKILL',
    shortNavLabel: 'Learn & Upskill',
    purpose:
      'Personalized learning recommendations, curated courses, certifications, skill-gap identification, daily learning plans, assignments, coding challenges and progress tracking.',
    status: 'planned',
    accentColor: '#87977C',
  },
  {
    id: 'build-and-showcase',
    number: '04',
    officialName: 'BUILD AND SHOWCASE',
    shortNavLabel: 'Build & Showcase',
    purpose:
      'Project ideas, AI-assisted project planning, GitHub portfolio development, open-source opportunities, project documentation and portfolio showcasing.',
    status: 'planned',
    accentColor: '#D7B66D',
  },
  {
    id: 'opportunities',
    number: '05',
    officialName: 'OPPORTUNITIES',
    shortNavLabel: 'Opportunities',
    purpose:
      'Hackathons, buildathons, ideathons, coding competitions, internships, apprenticeships, scholarships, fellowships, workshops, conferences, eligibility and deadline reminders.',
    status: 'planned',
    accentColor: '#C66D52',
  },
  {
    id: 'professional-identity',
    number: '06',
    officialName: 'PROFESSIONAL IDENTITY',
    shortNavLabel: 'Professional Identity',
    purpose:
      'Resume and CV creation, resume optimization, LinkedIn enhancement, portfolio websites, mock interviews and professional-readiness feedback.',
    status: 'planned',
    accentColor: '#87977C',
  },
  {
    id: 'internships-and-jobs',
    number: '07',
    officialName: 'INTERNSHIPS AND JOBS',
    shortNavLabel: 'Internships & Jobs',
    purpose:
      'AI-powered opportunity matching, skill and eligibility analysis, application tracking, reminders, company insights, interview preparation and placement readiness.',
    status: 'planned',
    accentColor: '#D7B66D',
  },
  {
    id: 'ai-career-agent',
    number: '08',
    officialName: 'YOUR AI CAREER AGENT',
    shortNavLabel: 'AI Career Agent',
    purpose:
      'An intelligent personal agent that understands evolving student goals, recommends learning and opportunities, creates weekly action plans, tracks progress and connects the entire career journey.',
    status: 'active',
    accentColor: '#C66D52',
  },
];

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: 'problemStyle',
    prompt: 'What kind of problem genuinely pulls your attention in?',
    options: [
      {
        value: 'aligning users, business trade-offs, and product priorities',
        label: 'Figuring out what to build and why users need it (Product)',
      },
      {
        value: 'writing clean systems, debugging logic, and engineering reliable software',
        label: 'Building reliable code, APIs, and technical systems (Software)',
      },
      {
        value: 'researching human behavior and crafting intuitive accessible interfaces',
        label: 'Understanding people and designing effortless interfaces (UI/UX)',
      },
      {
        value: 'finding patterns in datasets, investigating trends, and measuring outcomes',
        label: 'Investigating numbers, trends, and business metrics (Data / BA)',
      },
      {
        value: 'defending systems, auditing security risks, and keeping infrastructure resilient',
        label: 'Securing networks, cloud infrastructure, and uptime (Security / Cloud)',
      },
      {
        value: 'training intelligent models, auditing bias, and solving ML engineering problems',
        label: 'Training, evaluating, and deploying AI/ML models (AI/ML)',
      },
    ],
  },
  {
    id: 'collaboration',
    prompt: 'How do you enjoy working with others most days?',
    options: [
      {
        value: 'facilitating decisions across designers, engineers, and leadership',
        label: 'Leading discussions across design, engineering, and stakeholders',
      },
      {
        value: 'deep focused engineering paired with thoughtful code or architecture reviews',
        label: 'Deep focused building paired with sharp peer reviews',
      },
      {
        value: 'interviewing users, sketching flows, and iterating on feedback',
        label: 'Talking directly with users and co-creating prototypes',
      },
      {
        value: 'investigating operational or data puzzles and presenting crisp recommendations',
        label: 'Investigating evidence and presenting clear recommendations',
      },
    ],
  },
  {
    id: 'workOutput',
    prompt: 'Which finished outcome would make you proudest to share?',
    options: [
      {
        value: 'a shipped product launch that visibly solved a painful user problem',
        label: 'A shipped feature that measurably improved user lives',
      },
      {
        value: 'a fast, resilient application, cloud architecture, or hardened security defense',
        label: 'A fast, resilient software, cloud, or security system',
      },
      {
        value: 'an accessible interface and design system that feels calm to use',
        label: 'An intuitive, accessible product design and prototype',
      },
      {
        value: 'a transparent data analysis, ML model, or clear process redesign',
        label: 'A clear analysis, ML model, or operational improvement',
      },
    ],
  },
  {
    id: 'uncertainty',
    prompt: 'When instructions are ambiguous, what is your natural first move?',
    options: [
      {
        value: 'define the core goal, clarify stakeholder priorities, and scope trade-offs',
        label: 'Clarify the goal, narrow scope, and align everyone on priorities',
      },
      {
        value: 'reproduce the issue, inspect logs, and isolate the technical root cause',
        label: 'Inspect the system, isolate variables, and test hypotheses',
      },
      {
        value: 'observe real users and map where they get stuck before proposing solutions',
        label: 'Observe real people first to see where friction happens',
      },
      {
        value: 'gather baseline metrics and validate data accuracy before concluding',
        label: 'Verify data quality and baseline numbers systematically',
      },
    ],
  },
];

export const CAREER_PROFILES: CareerProfile[] = [
  {
    id: 'product-manager',
    title: 'Product Manager',
    stream: 'Technology, Strategy & Interdisciplinary',
    tagline: 'Bridge user needs, engineering reality, and business outcomes.',
    summary:
      'Product Managers define what a team should build, why it matters now, and how success is measured—balancing customer feedback, design craft, engineering capacity, and business goals.',
    mentor: {
      name: 'Joanzo',
      roleTitle: 'Product Management Guide',
      voiceName: 'Puck',
      voiceStyle: 'Energetic, warm, witty Product Management mentor telling a vivid story',
      greeting:
        "Hey! I'm Joanzo, your Product Management Guide. Curious about what this career is really like? Come, I'll show you.",
      persona:
        'Energetic, candid, practical Product Management mentor who explains trade-offs with concrete everyday examples instead of buzzwords. Honest about ambiguity, stakeholder friction, and prioritization.',
      sampleQuestions: [
        'What does a junior Product Manager actually do on Monday morning?',
        'How do PMs handle disagreements between design and engineering?',
        'How can I build a strong PM portfolio while still a student?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Identify real user pain points through interviews, support logs, and usage metrics.',
        'Write crisp problem statements and product briefs so designers and engineers align on what matters.',
        'Prioritize trade-offs when time, engineering capacity, and competing stakeholder requests collide.',
        'Define success metrics before launch and review user behavior afterward to iterate or cut scope.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Review customer tickets, onboarding drop-off metrics, and engineering questions.'},
        {time: '11:00', activity: 'Run scope trade-off sync with design and engineering before sprint lock.'},
        {time: '14:00', activity: 'Join two customer discovery calls and distill top unmet needs.'},
        {time: '16:30', activity: 'Refine a one-page launch brief and share clear timelines with leadership.'},
      ],
      tools: ['Figma (reviewing flows)', 'Linear or Jira', 'SQL & product analytics', 'Notion / Confluence', 'Spreadsheets'],
      skills: ['User empathy & interviewing', 'Prioritization & written clarity', 'Data fluency', 'Technical literacy', 'Influence without authority'],
      qualifications: [
        'No single mandatory degree—CS, Economics, Design, Engineering, Psychology, and Business all transition well.',
        'APM internships, product teardowns, and shipping student projects outweigh generic certificates.',
      ],
      progression: ['Product Intern / APM', 'Product Manager', 'Senior Product Manager', 'Group PM / Director → VP / CPO'],
      challenges: [
        'Accountable for outcomes without directly managing engineers or designers.',
        'Saying "not right now" respectfully to passionate teammates and executives.',
        'Making high-stakes calls under incomplete information and tight deadlines.',
      ],
      beginnerSteps: [
        'Pick an app you use daily and write a 1-page teardown of one friction point plus a proposed fix.',
        'Interview 5 classmates about a campus workflow and rank their top 3 pain points.',
        'Learn basic SQL so you can validate product assumptions with real evidence.',
      ],
    },
    watchSpec: {
      episodeTitle: '500 Complaints Before Noon: Inside Product Management with Joanzo',
      aspectRatio: '9:16',
      visualStyle:
        'Viral Roblox AI storytime aesthetic ("Huss Huss Huss / In This Town" cadence): blocky 3D humanoid characters, square heads, expressive cartoon faces without noses, dynamic camera cuts, multiple changing studio environments, dramatic reactions, and yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar shadowing Joanzo through a real launch storm',
      environments: [
        'Morning product studio whiteboard room',
        'Notification-flooded support crisis desk',
        'Glass conference room clash between Design & Engineering',
        'Golden-hour launch victory studio',
      ],
      captionLanguage: 'Spoken English narration + distinct student & Joanzo voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'pm-slide-1',
        sceneNumber: 1,
        environment: 'Bright Product Studio · Whiteboard & Roadmap Wall',
        cameraNote: 'Dynamic 9:16 medium shot — Joanzo welcoming your protagonist into the studio',
        speaker: 'Joanzo',
        captionPreview:
          "Hey! I'm Joanzo, your Product Management Guide. Curious about what this career is really like? Come, I'll show you.",
        statusNote:
          'Flagship Production Slide 01 — Generate the full Gemini episode script and spoken multi-speaker voice track in Watch mode.',
        conceptImage: JOANZO_SLIDE_INTRO,
        conceptImageAlt:
          'Blocky 3D mentor Joanzo in a terracotta jacket gesturing toward a geometric roadmap board inside a bright product studio',
      },
      {
        id: 'pm-slide-2',
        sceneNumber: 2,
        environment: 'Crisis Desk · 500 Incoming User Alerts',
        cameraNote: 'Low-angle dramatic push-in — alerts exploding off the monitor',
        speaker: 'Joanzo & Student Protagonist',
        captionPreview:
          'Ten minutes into your first morning, the support screen lights up with 500 user complaints—and launch is in 48 hours.',
        statusNote:
          'Flagship Production Slide 02 — Matched to Gemini-generated script scenes and spoken audio.',
        conceptImage: JOANZO_SLIDE_CRISIS,
        conceptImageAlt:
          'Blocky 3D mentor Joanzo and student protagonist reacting dramatically as alert icons fly out of a glowing computer screen',
      },
      {
        id: 'pm-slide-3',
        sceneNumber: 3,
        environment: 'Glass Conference Room · Design vs. Engineering',
        cameraNote: 'Wide angled shot — designer at wireframes, engineer pointing at countdown clock',
        speaker: 'Joanzo',
        captionPreview:
          'Design wants polish. Engineering wants stability. Leadership wants Friday. Welcome to the real heart of Product Management.',
        statusNote:
          'Flagship Production Slide 03 — Static illustrated storyboard synced with episode narration (not an animated video file).',
        conceptImage: JOANZO_SLIDE_CLASH,
        conceptImageAlt:
          'Blocky 3D characters inside a glass conference room with wireframes and a red countdown clock while Joanzo whispers to the student',
      },
      {
        id: 'pm-slide-4',
        sceneNumber: 4,
        environment: 'Sunlit Launch Studio · Post-Launch Reflection',
        cameraNote: 'Warm golden-hour hero shot — thumbs up beside glowing launch metrics',
        speaker: 'Joanzo',
        captionPreview:
          'You did not guess—you checked the data, protected users, and got the whole team aligned. That is how great products get built.',
        statusNote:
          'Flagship Production Slide 04 — Continue into Career Reality Lab to make real Product Management decisions yourself.',
        conceptImage: JOANZO_SLIDE_WIN,
        conceptImageAlt:
          'Blocky 3D mentor Joanzo giving an enthusiastic thumbs-up next to a proud student protagonist holding a notebook in warm sunlight',
      },
    ],
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    stream: 'Computer Science & Engineering',
    tagline: 'Design, build, test, and maintain reliable software systems at scale.',
    summary:
      'Software Engineers turn product requirements into clean, maintainable code—balancing reliability, speed, security, and team collaboration across web, mobile, and backend systems.',
    mentor: {
      name: 'Nadia',
      roleTitle: 'Software Engineering Guide',
      voiceName: 'Kore',
      voiceStyle: 'Sharp, reassuring, lively Senior Software Engineer',
      greeting:
        "Hi, I'm Nadia, your Software Engineering Guide. Ready to see what actually happens behind the code editors and pull requests? Let's dive in.",
      persona:
        'Calm, sharp Senior Software Engineer who explains debugging, code review trade-offs, and architecture clearly without gatekeeping.',
      sampleQuestions: [
        'How much of software engineering is debugging versus writing new features?',
        'What makes a student GitHub portfolio stand out to engineers?',
        'How do teams decide between shipping fast and refactoring?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Break ambiguous features into clear technical designs, data models, and modular code.',
        'Write, test, and review production code with teammates via Git pull requests.',
        'Diagnose performance bottlenecks, edge-case bugs, and production incidents calmly.',
        'Document architectural trade-offs so systems remain maintainable over time.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Review teammate pull requests and check overnight build alerts.'},
        {time: '10:30', activity: 'Deep coding block implementing an API route and automated tests.'},
        {time: '14:00', activity: 'Architecture pairing session with design and backend peers.'},
        {time: '16:00', activity: 'Profile a staging latency spike and verify deployment safety.'},
      ],
      tools: ['TypeScript / Python / Go / Java', 'Git & GitHub', 'Automated test suites', 'SQL & cloud tooling', 'Profilers & debuggers'],
      skills: ['Problem decomposition & data structures', 'Reading unfamiliar codebases', 'Systematic debugging', 'API & database design', 'Code review communication'],
      qualifications: [
        'Computer Science, Software Engineering, or related STEM degrees—plus strong self-taught portfolios.',
        'Live deployed projects with clean READMEs, error handling, and tests carry strong weight.',
      ],
      progression: ['SWE Intern / Junior Engineer', 'Software Engineer', 'Senior Software Engineer', 'Staff / Principal Engineer or Engineering Manager'],
      challenges: [
        'Balancing fast delivery against long-term code maintainability.',
        'Navigating legacy systems with evolving requirements.',
        'Debugging intermittent production issues under time pressure.',
      ],
      beginnerSteps: [
        'Build and deploy one complete full-stack app without copying a tutorial.',
        'Practice Git branching, pull requests, and writing unit tests.',
        'Read open-source code to learn how larger repositories stay organized.',
      ],
    },
    watchSpec: {
      episodeTitle: 'Checkout Down 10 Minutes Before Launch with Nadia',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, dynamic debugging cuts, expressive no-nose reactions, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar pairing with Nadia during a pre-launch outage',
      environments: ['Engineering workstation bay', 'Red-alert server monitor room', 'Code review whiteboard corner', 'Launch celebration desk'],
      captionLanguage: 'Spoken English narration + distinct student & Nadia voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'swe-slide-1',
        sceneNumber: 1,
        environment: 'Engineering Studio · Dual-Monitor Desk',
        cameraNote: 'Dynamic 9:16 intro — Nadia welcoming your protagonist',
        speaker: 'Nadia',
        captionPreview: "Hi, I'm Nadia, your Software Engineering Guide. Ready to see what happens when production starts flashing red?",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    stream: 'Design, HCI & Visual Systems',
    tagline: 'Turn confusing workflows into clear, accessible, humane digital products.',
    summary:
      'UI/UX Designers combine user research, information architecture, accessibility, and interaction craft to make software effortless for diverse users.',
    mentor: {
      name: 'Devon',
      roleTitle: 'UI/UX Design Guide',
      voiceName: 'Zephyr',
      voiceStyle: 'Observant, expressive, warm Product Designer',
      greeting:
        "Welcome in—I'm Devon, your UI/UX Design Guide. Real design is way more about listening and testing than decorating. Come see how it works.",
      persona:
        'Thoughtful Product Designer focused on user empathy, accessibility, honest usability critiques, and practical engineer handoff.',
      sampleQuestions: [
        'How do designers handle harsh usability-test feedback without getting defensive?',
        'What makes a student UI/UX case study genuinely impressive?',
        'How should I learn accessibility from day one?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Conduct usability interviews and observe where real users hesitate or get confused.',
        'Design user journeys, wireframes, and interactive prototypes before code is written.',
        'Ensure WCAG accessibility, clear typography, and consistent design systems.',
        'Collaborate closely with engineers on responsive layouts and edge states.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Synthesize recordings from five usability test sessions.'},
        {time: '11:30', activity: 'Run design critique focusing on checkout clarity and contrast.'},
        {time: '14:00', activity: 'Iterate interactive Figma flows and review edge cases with engineering.'},
        {time: '16:30', activity: 'Document accessible focus states in the shared component library.'},
      ],
      tools: ['Figma & FigJam', 'Usability testing platforms', 'Contrast & screen-reader checkers', 'Basic HTML/CSS'],
      skills: ['User research & unbiased interviewing', 'Information architecture', 'Visual hierarchy & typography', 'Accessibility (WCAG)', 'Constructive critique'],
      qualifications: [
        'HCI, Graphic/Industrial Design, Psychology, or self-directed portfolios.',
        '2–3 deep case studies showing research, messy iterations, and measurable outcomes.',
      ],
      progression: ['Design Intern / Junior Designer', 'UI/UX / Product Designer', 'Senior / Staff Designer', 'Design Lead / Head of Design'],
      challenges: [
        'Protecting user simplicity when stakeholders keep asking to add more clutter.',
        'Designing for real messy data, small screens, and assistive technologies.',
      ],
      beginnerSteps: [
        'Watch 3 friends try a confusing checkout flow and note every single hesitation.',
        'Redesign one specific broken flow in Figma and document why each change helps.',
        'Audit a favorite website using keyboard-only navigation and a contrast checker.',
      ],
    },
    watchSpec: {
      episodeTitle: 'Nobody Could Find the Checkout Button with Devon',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, exaggerated usability-test reactions, crisp studio lighting, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar observing live user tests with Devon',
      environments: ['Usability observation room', 'Sticky-note critique wall', 'Figma prototype lab', 'Accessible launch showcase'],
      captionLanguage: 'Spoken English narration + distinct student & Devon voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'ux-slide-1',
        sceneNumber: 1,
        environment: 'Design Critique Studio',
        cameraNote: 'Dynamic 9:16 intro — Devon welcoming your protagonist',
        speaker: 'Devon',
        captionPreview: "Welcome in—I'm Devon. Watch what happens when real users try our brand-new checkout screen for the first time.",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    stream: 'Analytics, Statistics & Business Intelligence',
    tagline: 'Uncover reliable evidence from messy data to guide real decisions.',
    summary:
      'Data Analysts audit raw datasets, write SQL queries, investigate sudden business shifts, choose meaningful metrics, and communicate findings clearly to leadership.',
    mentor: {
      name: 'Rohan',
      roleTitle: 'Data Analytics Guide',
      voiceName: 'Charon',
      voiceStyle: 'Clear, curious, engaging Data Analyst who loves detective stories in numbers',
      greeting:
        "Hello! I'm Rohan, your Data Analytics Guide. Think data work is just staring at spreadsheets? Wait until you see a real mystery drop in sales.",
      persona:
        'Sharp, detective-minded Data Analyst who teaches data skepticism, clean SQL, metric selection, and honest executive storytelling.',
      sampleQuestions: [
        'What do Data Analysts check first when a dashboard suddenly drops?',
        'Which SQL and Excel skills matter most for entry-level roles?',
        'How do I present data to executives without overwhelming them?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Query databases with SQL and clean inconsistent or duplicated records.',
        'Investigate unexpected dips or spikes in revenue, retention, or operations.',
        'Design clear dashboards and select metrics that reflect real outcomes rather than vanity counts.',
        'Translate analytical evidence and caveats into plain-English recommendations for management.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Spot a 14% drop in regional conversion and verify ETL pipeline freshness.'},
        {time: '11:30', activity: 'Segment users in SQL by device, channel, and cohort to isolate root cause.'},
        {time: '14:30', activity: 'Build a clean 3-chart memo explaining findings and confidence limits.'},
        {time: '16:00', activity: 'Present recommendations to operations and product leads.'},
      ],
      tools: ['SQL', 'Spreadsheets (Excel / Sheets)', 'Python (pandas)', 'BI dashboards (Looker, Tableau, Power BI)'],
      skills: ['SQL fluency', 'Data cleaning & anomaly checks', 'Metric design & statistics', 'Executive visual storytelling'],
      qualifications: [
        'Statistics, Economics, Business, Computer Science, Math, or quantitative portfolio.',
        'Original SQL + visual case studies answering real questions on messy public datasets.',
      ],
      progression: ['Data Analyst Intern / Junior Analyst', 'Data Analyst', 'Senior / Lead Analytics Engineer', 'Analytics Manager / Director of BI'],
      challenges: [
        'Catching silent tracking bugs before stakeholders act on wrong charts.',
        'Saying "the data does not prove that yet" under executive pressure.',
      ],
      beginnerSteps: [
        'Practice SQL joins, CTEs, and window functions on a real public dataset.',
        'Publish a 1-page analysis explaining a surprising trend—including data caveats.',
      ],
    },
    watchSpec: {
      episodeTitle: 'The Missing 18% Sales Mystery with Rohan',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, detective-style dashboard zooms, expressive no-nose reactions, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar investigating a sudden revenue dip with Rohan',
      environments: ['Analytics war room', 'Broken spreadsheet vault', 'Executive boardroom presentation'],
      captionLanguage: 'Spoken English narration + distinct student & Rohan voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'data-slide-1',
        sceneNumber: 1,
        environment: 'Analytics Investigation Room',
        cameraNote: 'Dynamic 9:16 intro — Rohan pointing at a sudden chart cliff',
        speaker: 'Rohan',
        captionPreview: "Hello! I'm Rohan. Sales just dropped 18% overnight—and everyone is blaming the wrong thing. Let's check the actual data.",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    stream: 'Security Operations, Networks & Risk',
    tagline: 'Detect threats early, contain incidents calmly, and protect people’s trust.',
    summary:
      'Cybersecurity Analysts monitor alerts, investigate suspicious logins and network traffic, respond to phishing or breach signals, and prioritize real risk reduction.',
    mentor: {
      name: 'Sora',
      roleTitle: 'Cybersecurity Guide',
      voiceName: 'Fenrir',
      voiceStyle: 'Focused, alert, calm Security Operations mentor with crisp pacing',
      greeting:
        "Hey—I'm Sora, your Cybersecurity Guide. Forget movie hackers typing green code in the dark; let me show you what real defense looks like.",
      persona:
        'Disciplined, clear-headed Security Analyst who teaches methodical triage, calm incident response, and practical risk prioritization.',
      sampleQuestions: [
        'How does a junior SOC analyst tell a real attack apart from a false alarm?',
        'What hands-on labs help students break into cybersecurity?',
        'How do security teams work with developers instead of blocking everything?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Triage suspicious authentication alerts, phishing reports, and network anomalies.',
        'Contain active threats quickly while preserving forensic logs for investigation.',
        'Prioritize software vulnerabilities by exploitability and business impact—not just raw counts.',
        'Educate teams and strengthen access controls, MFA, and monitoring rules.',
      ],
      typicalWorkday: [
        {time: '09:00', activity: 'Review overnight SIEM alerts and flag an impossible-travel admin login.'},
        {time: '11:00', activity: 'Inspect phishing email headers and quarantine affected mailboxes.'},
        {time: '14:00', activity: 'Meet cloud engineers to prioritize patching on internet-facing APIs.'},
        {time: '16:00', activity: 'Document incident timeline and tighten automated detection rules.'},
      ],
      tools: ['SIEM & log query tools', 'Network packet analyzers (Wireshark)', 'Vulnerability scanners', 'IAM & identity logs', 'Linux & scripting'],
      skills: ['Networking & OS fundamentals', 'Log analysis & threat triage', 'Incident containment', 'Calm communication under pressure'],
      qualifications: [
        'Cybersecurity, IT, CS, or hands-on lab credentials (e.g., Security+, practical blue-team labs).',
        'Documented home-lab investigations and capture-the-flag writeups stand out.',
      ],
      progression: ['SOC Analyst Tier 1 / Intern', 'Cybersecurity Analyst', 'Incident Response Lead / Security Engineer', 'Security Architect / CISO'],
      challenges: [
        'Alert fatigue—separating real danger from hundreds of noisy benign events.',
        'Balancing strict security controls with smooth everyday employee workflows.',
      ],
      beginnerSteps: [
        'Learn TCP/IP, HTTP, DNS, and Linux command-line basics thoroughly.',
        'Practice analyzing sample phishing headers and authentication logs in safe training labs.',
      ],
    },
    watchSpec: {
      episodeTitle: '3 AM Login From Two Continents with Sora',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, dramatic alert console lighting, quick triage cuts, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar triaging a live phishing & login alert with Sora',
      environments: ['Security Operations Center', 'Server log corridor', 'Executive incident briefing room'],
      captionLanguage: 'Spoken English narration + distinct student & Sora voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'sec-slide-1',
        sceneNumber: 1,
        environment: 'Security Operations Center',
        cameraNote: 'Dynamic 9:16 intro — Sora pointing at dual-continent login alerts',
        speaker: 'Sora',
        captionPreview: "Hey—I'm Sora. Someone just logged into our finance portal from two continents five minutes apart. Ready to investigate?",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    stream: 'Machine Learning, Applied AI & Software Systems',
    tagline: 'Build, evaluate, audit, and deploy reliable machine learning systems.',
    summary:
      'AI/ML Engineers combine software engineering and machine learning to train models, diagnose bias and accuracy failures, select meaningful evaluation metrics, and balance latency and cost.',
    mentor: {
      name: 'Tariq',
      roleTitle: 'AI/ML Engineering Guide',
      voiceName: 'Puck',
      voiceStyle: 'Curious, grounded, upbeat AI/ML Engineer who demystifies real ML',
      greeting:
        "Hey! I'm Tariq, your AI/ML Engineering Guide. Training a model is only 20% of the job—come see what actually makes AI work safely in the real world.",
      persona:
        'Pragmatic AI/ML Engineer who stresses data quality, fairness audits, proper evaluation metrics, and production cost trade-offs.',
      sampleQuestions: [
        'Why can a model with 96% accuracy still fail badly in production?',
        'How is AI/ML Engineering different from academic AI research?',
        'What end-to-end ML project should a student build first?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Audit training datasets for leakage, imbalance, and hidden demographic bias.',
        'Choose evaluation metrics aligned to real-world error costs (precision, recall, calibration).',
        'Monitor deployed models for data drift and sudden performance degradation.',
        'Optimize inference latency and compute budgets without sacrificing reliability.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Inspect error slices where model precision dropped on new user segments.'},
        {time: '11:30', activity: 'Run an ablation comparing a lightweight distilled model vs. a large model.'},
        {time: '14:30', activity: 'Review data pipeline schema changes causing feature drift.'},
        {time: '16:30', activity: 'Benchmark GPU cost per 1,000 requests before rollout.'},
      ],
      tools: ['Python (PyTorch, scikit-learn)', 'SQL & feature pipelines', 'Evaluation & experiment trackers', 'Containers & model serving APIs'],
      skills: ['ML fundamentals & statistics', 'Software engineering & testing', 'Error analysis & fairness auditing', 'Latency/cost optimization'],
      qualifications: [
        'CS, Data Science, Math, Electrical Engineering, or strong deployed ML projects.',
        'Showing honest error analysis and evaluation beats copying leaderboard notebooks.',
      ],
      progression: ['ML Intern / Junior ML Engineer', 'AI/ML Engineer', 'Senior / Staff ML Engineer', 'Principal AI Architect / Head of ML'],
      challenges: [
        'Silent data drift when real-world behavior changes after launch.',
        'Balancing model sophistication against latency, compute cost, and interpretability.',
      ],
      beginnerSteps: [
        'Build a simple baseline model first and write a thorough breakdown of its failure cases.',
        'Practice evaluating imbalanced datasets using precision-recall instead of accuracy alone.',
      ],
    },
    watchSpec: {
      episodeTitle: 'The 97% Accurate Model That Failed Everyone with Tariq',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, glowing neural-block lab props, energetic cuts, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar auditing a biased model with Tariq',
      environments: ['ML experiment studio', 'Data audit room', 'Cloud GPU cost dashboard hall'],
      captionLanguage: 'Spoken English narration + distinct student & Tariq voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'ml-slide-1',
        sceneNumber: 1,
        environment: 'AI/ML Experiment Studio',
        cameraNote: 'Dynamic 9:16 intro — Tariq uncovering a hidden accuracy trap',
        speaker: 'Tariq',
        captionPreview: "Hey! I'm Tariq. Our model says 97% accuracy—so why are real users furious? Come look under the hood.",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    stream: 'Business Strategy, Operations & Systems',
    tagline: 'Translate messy organizational goals into clear processes and requirements.',
    summary:
      'Business Analysts untangle conflicting stakeholder needs, diagnose operational bottlenecks, write crisp system requirements, and evaluate whether proposed initiatives actually deliver value.',
    mentor: {
      name: 'Elena',
      roleTitle: 'Business Analysis Guide',
      voiceName: 'Kore',
      voiceStyle: 'Articulate, poised, warm Business Analyst who makes complex operations crystal clear',
      greeting:
        "Welcome—I'm Elena, your Business Analysis Guide. Whenever three departments want three opposite things, we're the ones who find the truth. Let's step in.",
      persona:
        'Structured, diplomatic Business Analyst skilled at uncovering hidden assumptions, mapping bottlenecks, and quantifying business impact.',
      sampleQuestions: [
        'How does a Business Analyst differ from a Data Analyst or Product Manager?',
        'How do you resolve conflicting requirements from two senior managers?',
        'What documents or artifacts should a student practice creating?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Interview business stakeholders to separate surface wishes from underlying objectives.',
        'Map current workflows step by step to expose handoff delays and bottlenecks.',
        'Write unambiguous functional requirements and acceptance criteria for technical teams.',
        'Build cost-benefit cases to test whether proposed changes are worth the investment.',
      ],
      typicalWorkday: [
        {time: '09:30', activity: 'Facilitate a requirements workshop between finance and operations leads.'},
        {time: '11:30', activity: 'Map an order-approval workflow to find where 4-day delays occur.'},
        {time: '14:00', activity: 'Review acceptance criteria with software engineers before sprint kickoff.'},
        {time: '16:00', activity: 'Model expected savings vs. implementation cost for a proposed tool.'},
      ],
      tools: ['Process mapping (Miro, Lucidchart)', 'Spreadsheets & financial modeling', 'SQL basics', 'Jira / Confluence requirement specs'],
      skills: ['Stakeholder interviewing', 'Process mapping & bottleneck analysis', 'Clear requirements writing', 'Cost-benefit evaluation'],
      qualifications: [
        'Business, Economics, Information Systems, Industrial Engineering, or any analytical degree.',
        'Clear process-improvement case studies and requirement briefs demonstrate immediate readiness.',
      ],
      progression: ['Junior Business Analyst / Intern', 'Business Analyst', 'Senior / Lead Business Systems Analyst', 'Business Architecture Lead / Operations Director'],
      challenges: [
        'Navigating politics when departments optimize for conflicting KPIs.',
        'Spotting missing edge cases before engineering builds the wrong workflow.',
      ],
      beginnerSteps: [
        'Map a slow campus process (like club reimbursement) as a flowchart and pinpoint the top bottleneck.',
        'Practice writing clear "Given / When / Then" acceptance criteria for a simple app feature.',
      ],
    },
    watchSpec: {
      episodeTitle: 'Three Departments, One Broken Process with Elena',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, animated flowchart walls, crisp comedic conflict cuts, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar untangling a company bottleneck with Elena',
      environments: ['Operations mapping room', 'Conflicting stakeholder boardroom', 'Process launch review desk'],
      captionLanguage: 'Spoken English narration + distinct student & Elena voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'ba-slide-1',
        sceneNumber: 1,
        environment: 'Operations Mapping Room',
        cameraNote: 'Dynamic 9:16 intro — Elena beside a giant tangled process chart',
        speaker: 'Elena',
        captionPreview: "Welcome—I'm Elena. Three departments all swear their request is urgent. Let's untangle what the business actually needs.",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    stream: 'Cloud Infrastructure, DevOps & Site Reliability',
    tagline: 'Keep applications fast, resilient, secure, and cost-efficient in the cloud.',
    summary:
      'Cloud Engineers architect scalable infrastructure, investigate service outages, automate safe deployments, manage storage growth, and control unexpected cloud bills.',
    mentor: {
      name: 'Marcus',
      roleTitle: 'Cloud Engineering Guide',
      voiceName: 'Charon',
      voiceStyle: 'Steady, practical, energetic Cloud & Reliability Engineer',
      greeting:
        "Hey there—I'm Marcus, your Cloud Engineering Guide. Every app you love runs on real machines, networks, and budgets. Come see how we keep them alive.",
      persona:
        'Calm, hands-on Cloud Engineer who explains uptime, deployments, storage scaling, and cloud cost control in vivid everyday terms.',
      sampleQuestions: [
        'What does a Cloud Engineer actually do during a regional outage?',
        'How can students practice cloud skills without running up huge bills?',
        'What is Infrastructure as Code and why do teams rely on it?',
      ],
    },
    readGuide: {
      responsibilities: [
        'Architect reliable multi-zone infrastructure, load balancers, and failover plans.',
        'Automate repeatable deployments using CI/CD pipelines and Infrastructure as Code.',
        'Monitor cloud spending, diagnose runaway compute/storage bills, and right-size resources.',
        'Lead incident response during outages and harden systems against future failures.',
      ],
      typicalWorkday: [
        {time: '09:00', activity: 'Check uptime dashboards and spot an overnight 3x spike in cloud egress costs.'},
        {time: '11:00', activity: 'Review Terraform pull requests for a zero-downtime database upgrade.'},
        {time: '14:00', activity: 'Run a failover drill verifying automatic recovery if one region degrades.'},
        {time: '16:30', activity: 'Set up storage lifecycle archiving and budget anomaly alerts.'},
      ],
      tools: ['Google Cloud / AWS / Azure', 'Terraform / Infrastructure as Code', 'Docker & Kubernetes', 'Linux & Bash/Python', 'Cloud monitoring & FinOps tools'],
      skills: ['Linux & networking fundamentals', 'Automation & CI/CD', 'High-availability design', 'Cloud cost management (FinOps)'],
      qualifications: [
        'CS, IT, Networking, or practical cloud certifications paired with real automated deployments.',
        'Building a small containerized app with automated CI/CD and budget alerts proves real skill.',
      ],
      progression: ['Cloud / DevOps Intern', 'Cloud Engineer / SRE', 'Senior Cloud Architect', 'Principal Infrastructure Engineer / VP Infrastructure'],
      challenges: [
        'One misconfigured autoscaling rule or unclosed loop can spike bills overnight.',
        'Upgrading critical databases and storage without taking live users offline.',
      ],
      beginnerSteps: [
        'Containerize a small web app with Docker and deploy it using automated scripts.',
        'Learn how load balancers, DNS, backups, and billing alerts work together.',
      ],
    },
    watchSpec: {
      episodeTitle: 'The Overnight Cloud Bill Spike with Marcus',
      aspectRatio: '9:16',
      visualStyle: 'Viral Roblox AI storytime 3D blocky characters, glowing server racks and ticking cost counters, dynamic cuts, yellow/white English subtitles.',
      protagonistRole: 'Your personalized blocky 3D student avatar rescuing a live deployment with Marcus',
      environments: ['Cloud architecture control deck', 'Glowing data-center rack aisle', 'Deployment readiness console'],
      captionLanguage: 'Spoken English narration + distinct student & Marcus voices + synchronized English subtitles',
    },
    slides: [
      {
        id: 'cloud-slide-1',
        sceneNumber: 1,
        environment: 'Cloud Control Deck',
        cameraNote: 'Dynamic 9:16 intro — Marcus watching a cloud cost gauge climb',
        speaker: 'Marcus',
        captionPreview: "Hey—I'm Marcus. Our cloud bill just tripled before breakfast and storage is at 94%. Grab your keyboard, let's fix it.",
        statusNote: 'Generate an automatic Gemini Roblox-storytime script & voice track in Watch mode to populate all scene slides.',
      },
    ],
  },
];

// Backward-compatible lookup so previously saved IDs still resolve cleanly
const LEGACY_CAREER_ID_MAP: Record<string, string> = {
  'product-management': 'product-manager',
  'software-engineering': 'software-engineer',
  'ux-product-design': 'ui-ux-designer',
  'data-ai-science': 'data-analyst',
  'climate-energy-systems': 'business-analyst',
};

export function getCareerById(
  id: string | null | undefined,
): CareerProfile | undefined {
  if (!id) return undefined;
  const resolved = LEGACY_CAREER_ID_MAP[id] ?? id;
  return CAREER_PROFILES.find((career) => career.id === resolved);
}
