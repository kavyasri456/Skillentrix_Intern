export interface PresetProfile {
  title: string;
  subtitle: string;
  jobTitle: string;
  resumeText: string;
  jobDescription: string;
}

export const PRESETS: PresetProfile[] = [
  {
    title: "Jane Doe - Senior React Engineer",
    subtitle: "Highly Aligned Candidate Profile (Tech Focus)",
    jobTitle: "Senior Front-End Specialist",
    resumeText: `JANE DOE
jane.doe@email.com
+1 (555) 123-4567
San Francisco, CA

PROFESSIONAL SUMMARY
Senior Front-End Engineer with over 6 years of experience designing, architecting, and building interactive, pixel-perfect web applications. Expert in React 18, TypeScript, Tailwind CSS, and state management systems (Zustand, Redux Toolkit). Strong advocate for modern UI design guidelines, fluid animations, and accessibility (WCAG).

WORK EXPERIENCE
Senior Frontend Developer | Enterprise SaaS Inc | 2021 - Present
- Spearheaded the design system migration to React 18, TypeScript, and and Tailwind CSS, improving initial page load speeds by 42%.
- Architected the core visual dashboard featuring complex charting, responsive bento grid layouts, and advanced state caching.
- Restructured complex components to support smooth, fluid interaction states using standard spring-based motion libraries.
- Mentored 4 junior frontend developers on custom hooks, performance profiling, and clean testing principles.

Software Engineer (Frontend) | Creative Web Studios | 2018 - 2021
- Developed interactive SPA dashboard interfaces using React, Redux, and CSS-in-JS.
- Collaborated closely with design team to execute highly polished micro-interactions and transitions.
- Reduced legacy bundle sizes by 35% through robust code-splitting, critical bundle loading, and asset auditing.
- Implemented responsive patterns ensuring seamless cross-device mobile support.

SKILLS
- Technical Core: React, TypeScript, Next.js, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS
- State & Data: Redux, Zustand, React Query, RESTful APIs, GraphQL
- Tools & DevOps: Git, Webpack, Vite, Jest, Vitest, CI/CD, Figma
- Methodologies: Agile/Scrum, Responsive Design, Web Performance, UI/UX Guidelines, WCAG Compliance

EDUCATION
Bachelor of Science in Computer Science | California State University | 2018

CERTIFICATIONS
- Certified React Developer (Meta Certification)
- Modern Responsive Web Design (W3C)`,
    jobDescription: `Position: Senior Front-End Specialist
Department: Engineering
Location: Hybrid (San Francisco, CA)

About the Role:
We are looking for a Senior Front-End Specialist to lead the development of our next-generation analytical platforms. You will collaborate closely with UX designers and product managers to create beautiful, accessible, and high-performance interactive interfaces.

Key Requirements:
- 5+ years of software design experience specializing in client-side web technologies.
- Expert proficiency in React 17/18, modern TypeScript, and contemporary styling libraries like Tailwind CSS.
- proven experience with declarative component states, state managers (Zustand or Redux), and bundle optimization.
- Outstanding eye for visual details, typography, responsive layouts, and elegant microinteractions.
- Commitment to high code quality, automated testing (Jest/Vitest), and standard Agile methodologies.
- Excellent communication and collaborative problem-solving skills.`
  },
  {
    title: "Carlos Diaz - Project Manager & PMO",
    subtitle: "Medium Aligned Candidate Profile (Business & PM Focus)",
    jobTitle: "Technical Project Manager",
    resumeText: `CARLOS DIAZ, PMP
carlos.diaz@email.com
+1 (555) 987-6543
Austin, TX

PROFESSIONAL SUMMARY
Dynamic, result-oriented Project Manager & Agile Practitioner with 5+ years of experience steering high-impact software initiatives. Expert in sprint lifecycle design, PMO governance, risk assessment, and stakeholder communications. Certified PMP and Scrum Master with a proven track record of delivering cross-functional engineering deliverables on schedule.

WORK EXPERIENCE
Agile Project Manager | FinTech Systems Ltd | 2022 - Present
- Structured and executed sprint schedules across 3 dedicated engineering pods, leading to a 20% surge in on-time delivery metric.
- Initiated PMO governance workflows, tracking timeline benchmarks, resource velocity, and project interdependencies.
- Mediated daily standups, backlog refinement sessions, sprint reviews, and cross-functional retrospective cycles.
- Formulated visual KPI scorecards and stakeholder reports detailing product roadmap progress.

Project Coordinator | Cloud Nexus Soluciones | 2020 - 2022
- Maintained detailed project logbooks, resource mapping tables, and risk registries for multi-tenant SaaS deployments.
- Served as the primary informational liaison between engineering heads, sales leads, and client account owners.
- Optimized Jira ticket lifecycles and workflow automation, cutting backlog noise by 30%.
- Accelerated user acceptance testing (UAT) cycles by devising modern automated feedback pipelines.

SKILLS
- Methodologies: Agile, Scrum, Kanban, Waterfall, SDLC, Sprint Planning, BACKLOG Refinement
- Tools: Jira, Confluence, Trello, MS Project, Slack, Figma, ASANA
- Business/Soft: Stakeholder Alignment, PMO Governance, Risk Management, Budgeting, Executive Briefings
- Technical Knowledge: RESTful APIs, Git, Basic SQL Queries

EDUCATION & CERTIFICATIONS
- Project Management Professional (PMP) | PMI | 2022
- Certified ScrumMaster (CSM) | Scrum Alliance | 2021
- Bachelor of Business Administration, Management | University of Texas | 2019`,
    jobDescription: `Position: Technical Project Manager
Department: Platform & Systems
Location: Remote (US)

Role Overview:
We are looking for a Technical Project Manager to coordinate cross-functional software teams, clear blockers, and govern the development roadmap for our developer platform. You will organize standups, groom backlogs, and ensure product release criteria are achieved on schedule.

Core Qualifications:
- 4+ years of project management history driving web/mobile software lifecycles.
- Deep, practical mastery of Agile, Scrum frameworks, Jira configurations, and PMO timelines.
- Professional certifications such as PMP, CapM, or CSM (Certified Scrum Master).
- Strong technical fluency: Comfort discussing API lifecycles, database schemas, and git pipelines.
- Impeccable organization and writing skills, capable of summarizing engineering hurdles for executive leadership.
- Proactive team leadership and consensus-building capability.`
  },
  {
    title: "Alex Smith - Marketing Specialist",
    subtitle: "Low Aligned Candidate Profile (Gaps & Mismatches)",
    jobTitle: "Senior Data Scientist",
    resumeText: `ALEX SMITH
alex.smith@email.com
+1 (555) 555-0199
Chicago, IL

PROFESSIONAL SUMMARY
Highly creative Digital Marketing Specialist with 4 years of experience planning, executing, and optimizing cross-channel growth campaigns. Analytical mindset with deep experience in Google Analytics, metadata targeting, copywriting, and user acquisition strategies. Passionate about telling brand stories and maximizing conversion funnels.

WORK EXPERIENCE
Growth Marketing Lead | Retail Hub Corp | 2021 - Present
- Oversaw $15K monthly advertising budgets, engineering high-impact Facebook, Instagram, and Google PPC ad structures.
- Deployed split testing (A/B) on landing pages, boosting customer registration click rates by 18%.
- Evaluated market interest metrics and customer acquisition cost (CAC) reports using MS Excel.
- Drafted monthly newsletter templates and managed promotional social channels.

Marketing Assistant | Vanguard Innovations | 2019 - 2021
- Authored engaging search engine optimized (SEO) blog columns, increasing organic site discoverability by 25%.
- Kept social scheduling planners active, coordinating digital banners, press briefs, and customer answers.
- Checked Google Analytics daily to compile basic clickstream and visitor bounce rate reports.

SKILLS
- Campaign Channels: Paid Search (SEM), Social Advertising, SEO, Email Marketing, Content Strategy
- Tools: Google Analytics, Google Ads, Mailchimp, Canva, Excel, Figma, HubSpot
- Creative: Copywriting, Aesthetic Design, Typography Pairings, Brand Voice Design
- Soft Skills: Creative Concepting, Client Interactivity, Collaborative Teamwork

EDUCATION
Bachelor of Arts in Communication | DePaul University | 2019`,
    jobDescription: `Position: Senior Data Scientist
Department: AI Research & Data Systems
Location: Chicago, IL (Onsite)

Requirements:
- Master's or Ph.D. in Computer Science, Statistics, Mathematics, or a highly quantitative discipline.
- 5+ years of practical industry experience building, maintaining, and deploying machine learning pipelines in production.
- Advanced proficiency in Python, SQL, R, and big data engines (such as Spark, Pandas, and Hadoop).
- Extensive familiarity with neural networks, natural language processing (NLP), regression analysis, and quantitative modeling.
- Background writing custom database endpoints, optimizing query performance, and implementing statistical validations.
- Strong team cooperation, with ability to publish research findings or technical documentation.`
  }
];
