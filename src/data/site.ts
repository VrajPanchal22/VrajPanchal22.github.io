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

/** Checked against my work, and kept general on purpose: no names, numbers or details from inside the company. */
export const thrivos = {
  title: "Full Stack Engineer",
  company: "Thrivos",
  dates: "May 2023 to present",
  place: "Vadodara",
  summary: "I build fintech products for the web and mobile apps that customers use to apply, manage their account and make payments.",
};

interface Fact { name: string; text: string }
interface Story { id: string; title: string; touched: LayerId[]; facts: Fact[]; tools: string }

/** The piece of work that gets the most space, with the path one record takes through it. */
export const mainStory: Story & { path: { name: string; tool: string; layer: LayerId; text: string }[] } = {
  id: "worker",
  title: "A queue and a worker, instead of one slow scheduled job",
  touched: ["service", "data", "cloud"],
  facts: [
    { name: "Why it was needed", text: "One scheduled job copied accepted applications to an older system in small batches. As volume grew, records arrived faster than the job could clear them, and every next step had to wait." },
    { name: "My decision", text: "A bigger batch only moved the limit, so I used it as a short-term fix. For the lasting one, I designed a queue with its own worker, in a separate service, so the service that takes applications stays simple." },
    { name: "What changed", text: "The backlog cleared, and no records were lost or created twice. It also taught me to watch how long work has been waiting, not only whether a job ran." },
  ],
  path: [
    { name: "Queue", tool: "PostgreSQL", layer: "data", text: "A new row in the queue wakes the worker at once. A short timer catches any signal that gets missed." },
    { name: "Work", tool: ".NET", layer: "service", text: "The worker takes the oldest records first and locks each one, so two workers can't take the same record." },
    { name: "Try again", tool: ".NET", layer: "service", text: "A failed record is tried again, with a longer wait each time. After the last try, the reason is saved." },
    { name: "Receive once", tool: ".NET", layer: "service", text: "Each request carries a unique key, so a repeated request doesn't create a second customer." },
  ],
  tools: ".NET, PostgreSQL, Docker, Terraform and CloudWatch. I wrote the design and built it, and teammates reviewed and tested it.",
};

/** Larger pieces of work, the most important first. */
export const stories: Story[] = [
  {
    id: "mobile",
    title: "The backend for customer mobile apps, moved part by part",
    touched: ["service", "data"],
    facts: [
      { name: "Why it was needed", text: "The mobile backend was part of an older system and had to move to a new service. The apps also needed many new features." },
      { name: "What I built", text: "I'm one of the main backend developers. I moved key parts, such as account activity, to a new .NET service. Then I built payments scheduled for a later date, card and bank account checks, and filters for older activity. All of it is live." },
      { name: "The hard part", text: "The team moved it in parts instead of all at once, so the old and new systems had to give the same answers while both were in use." },
    ],
    tools: ".NET, SQL Server and NestJS",
  },
  {
    id: "income",
    title: "Income details that customers can manage themselves",
    touched: ["screen", "service", "data", "cloud"],
    facts: [
      { name: "Why it was needed", text: "Customers couldn't manage their income details in the app, and the same details have to match in two systems." },
      { name: "What I built", text: "I wrote the design, built the backend to add, change, verify and remove income, and moved the existing records. The new flow is live, behind a switch that let the team go back if something went wrong." },
      { name: "My decision", text: "When copies didn't match, I fixed the causes first and the data second. Repairing only the data wouldn't have stopped new differences." },
    ],
    tools: "NestJS, .NET, PostgreSQL, SQL Server, Angular and S3",
  },
  {
    id: "limits",
    title: "One place for every credit limit change",
    touched: ["service", "data"],
    facts: [
      { name: "Why it was needed", text: "Several processes could change a customer's credit limit, each in its own way. When a limit looks wrong, the team needs to know what changed it." },
      { name: "My decision", text: "I kept the calculation in one service. Other systems only say which customer it is and why the change is needed, so they can't disagree. A switch for each product keeps the old and new ways from running together." },
      { name: "What changed", text: "Every change now has a saved reason, and the team confirmed that the new calculation works as expected. The business team decided the rules." },
    ],
    tools: ".NET, SQL Server and REST APIs",
  },
];

/** Problems where finding the cause was most of the work. */
export const causes: { title: string; cause: string; fix: string }[] = [
  {
    title: "Old data that overwrote new data",
    cause: "Two processes ran at almost the same time. One read a record, the other updated it, and then the first saved its old copy. I found it by comparing the saved history of both.",
    fix: "Once a record is finished, an update with older data can't change it back.",
  },
  {
    title: "Duplicates with more than one cause",
    cause: "Copying data between systems at the same moment could save a record twice. Merging duplicates later doesn't stop new ones.",
    fix: "I changed the copy process itself, then checked the remaining cases for other causes. Monitoring showed no new duplicates from that process.",
  },
  {
    title: "An outside service that didn't answer",
    cause: "Applications waited for a phone check that sometimes never came back. Trying again wasn't enough when the service was down.",
    fix: "A short time limit and a safe answer to fall back on. The other checks go on, and the team can see each time it happens.",
  },
];

/** Work that never really ends, sorted by layer. */
export const upkeep: { layer: LayerId; items: { title: string; text: string; tools?: string }[] }[] = [
  {
    layer: "screen",
    items: [
      { title: "Customer pages", text: "I build the steps where customers upload an ID or a bank statement and confirm their phone number, with clear error messages.", tools: "React, Next.js and TypeScript" },
      { title: "Staff screens", text: "I build screens to review documents, and a session timeout that also works when the browser tab is in the background.", tools: "Angular" },
    ],
  },
  {
    layer: "service",
    items: [
      { title: "New applications", text: "I took over the service that checks every new application. I designed and built its new flow, with settings the business team can change without a code change.", tools: ".NET, NestJS and AWS Lambda" },
      { title: "Payments", text: "I helped move payment integrations into one service. If the right provider settings are missing, the payment stops with a clear message and never uses other settings.", tools: "NestJS, S3, Secrets Manager and Jest" },
      { title: "Outside checks", text: "I connect services that check identity, bank accounts, emails and phone numbers. Results are saved and used again for a while, because each extra call costs time and money." },
    ],
  },
  {
    layer: "data",
    items: [
      { title: "A very busy table", text: "Reading from it started to time out, so I built a job that moves old records to an archive in small batches. The history is kept, and the job stops at the first error.", tools: ".NET and PostgreSQL" },
      { title: "Tables and procedures", text: "I design tables, migrations and queries, and write stored procedures for the older system.", tools: "PostgreSQL and SQL Server" },
    ],
  },
  {
    layer: "cloud",
    items: [
      { title: "Email", text: "Bounced emails are now recorded automatically instead of going to a mailbox. I also moved email texts out of the database, and staff read old and new ones the same way.", tools: "AWS Lambda, SES, SNS and S3" },
      { title: "Live systems", text: "I follow production problems through logs, code and data across several systems, and set up service settings and releases.", tools: "CloudWatch, Terraform and Docker" },
    ],
  },
];

/** What comes back again and again, by how often. */
export const routine: { when: string; what: string }[] = [
  { when: "Every day", what: "I check the service that takes new applications, and watch new work after a release." },
  { when: "Most weeks", what: "I build APIs, database changes and background jobs, and fix bugs, starting from the cause." },
  { when: "Regularly", what: "I review teammates' code, ask the business team about unclear rules before I build, and help decide how mobile features are built." },
  { when: "Before bigger features", what: "I write a design first: the problem, the data, the APIs, the open questions and how to test it." },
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
