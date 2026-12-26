import type { LayerId } from "./layers";

export const site = {
  name: "Vraj Panchal",
  role: "Full Stack Engineer",
  location: "Vadodara, India",
  email: "vraj.panchal6271@gmail.com",
  github: "https://github.com/VrajPanchal22",
  linkedin: "https://www.linkedin.com/in/vrajpanchal22/",
  resume: "Vraj-Panchal-Resume.pdf",
};

/** Home page sections in the menu. */
export const nav = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/** The first screen: what I use in each layer. */
export const stack: Record<LayerId, string> = {
  screen: "Customer pages in React and Next.js, internal tools in Angular.",
  service: "NestJS and .NET services with REST APIs and validation.",
  data: "Tables, migrations and stored procedures in PostgreSQL and SQL Server.",
  cloud: "AWS for payment integrations, email handling and logs.",
};

/** Kept general on purpose: no company details. */
export const thrivos = {
  title: "Full Stack Engineer",
  company: "Thrivos",
  dates: "May 2023 to present",
  place: "Vadodara",
  summary: "I build fintech products across the whole system.",
};

interface Change { id: string; title: string; touched: LayerId[]; before?: string; did: string; changed: string; tools: string }

/** Work with a clear result, the most important first. The first one gets the most space. */
export const changes: Change[] = [
  {
    id: "real-time",
    title: "Work starts when data changes, not on a schedule",
    touched: ["service", "data"],
    before: "A scheduled sync. Work piled up into backlogs and waited for the next run.",
    did: "I replaced it with a .NET and PostgreSQL worker. The database signals the worker when data changes, and it handles the work in batches as it arrives.",
    changed: "The backlogs are cleared and the wait between runs is gone. The worker also guards against handling anything twice.",
    tools: ".NET and PostgreSQL",
  },
  {
    id: "payments",
    title: "Payment integrations, now in one service",
    touched: ["service", "cloud"],
    did: "I moved payment integrations into one AWS service with retries, central error handling, secure configuration and logs in S3.",
    changed: "Failures are now handled the same way every time.",
    tools: "AWS and S3",
  },
  {
    id: "email",
    title: "Bounced emails, handled automatically",
    touched: ["cloud"],
    did: "I automated the handling of bounced emails.",
    changed: "It cut manual work.",
    tools: "AWS SES, SNS and Lambda",
  },
];

/** Work that never really ends, sorted by layer. */
export const upkeep: { layer: LayerId; items: { title: string; text: string; tools?: string }[] }[] = [
  { layer: "screen", items: [{ title: "Customer pages and internal tools", text: "I build customer pages and internal tools, using reusable parts.", tools: "React, Next.js and Angular" }] },
  {
    layer: "service",
    items: [
      { title: "Services and APIs", text: "I build and maintain microservices with REST APIs, validation and business rules that can be changed in configuration.", tools: "NestJS and .NET" },
      { title: "Outside services", text: "I connect products to bank account linking, text messages and identity checks." },
    ],
  },
  { layer: "data", items: [{ title: "Databases", text: "I design tables, migrations and stored procedures.", tools: "PostgreSQL and SQL Server" }] },
  { layer: "cloud", items: [{ title: "Live systems", text: "I trace production problems, and I write technical designs for planning and maintenance.", tools: "CloudWatch" }] },
];

export const internship = {
  title: "Software Developer Intern",
  company: "Cloudmate Technologies",
  dates: "December 2022 to April 2023",
  place: "Vadodara",
  touched: ["screen", "service", "data"] as LayerId[],
  work: [
    { title: "APIs", text: "Built REST APIs with Node.js, Express and MongoDB, including business logic and more efficient database access." },
    { title: "Screens", text: "Built responsive, accessible screens and reusable components with React and Redux." },
    { title: "Team", text: "Worked with senior developers in an Agile team on features, fixes and Git." },
  ],
};

export const education = {
  title: "B.Tech in Computer Science and Engineering",
  school: "Parul Institute of Engineering and Technology",
  dates: "August 2019 to March 2023",
  detail: "CGPA 8.04 out of 10",
};
