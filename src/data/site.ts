export const site = {
  name: "Vraj Panchal",
  role: "Full Stack Engineer",
  location: "Vadodara, India",
  /** Add an address here to show the email button in the contact section and footer. */
  email: "",
  github: "https://github.com/VrajPanchal22",
  linkedin: "https://www.linkedin.com/in/vrajpanchal22/",
  resume: "Vraj-Panchal-Resume.pdf",
  /** Set to false to hide the contribution calendar in the GitHub section. */
  showContributions: false,
};

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const jobs = [
  {
    title: "Full Stack Engineer",
    company: "Thrivos",
    dates: "May 2023 to present",
    place: "Vadodara",
    points: [
      "Build and maintain NestJS and .NET microservices, with REST APIs, validation and configurable business rules.",
      "Build reusable Next.js and Angular modules that are shared across products.",
      "Replaced scheduled syncing with event-driven processing in .NET and PostgreSQL, which cleared backlogs and guards against duplicates.",
      "Moved payment integrations into a dedicated AWS service with retries, central error handling and secure configuration.",
      "Automated email handling with AWS SES, SNS and Lambda to cut manual work.",
      "Trace production issues with CloudWatch and document technical designs for the team.",
    ],
  },
  {
    title: "Software Developer Intern",
    company: "Cloudmate Technologies",
    dates: "Dec 2022 to Apr 2023",
    place: "Vadodara",
    points: [
      "Built REST APIs with Node.js, Express and MongoDB.",
      "Built responsive interfaces and reusable components with React and Redux.",
      "Worked with senior developers in an Agile team on features, fixes and code in Git.",
    ],
  },
];

export const education = {
  title: "B.Tech in Computer Science and Engineering",
  school: "Parul Institute of Engineering and Technology",
  dates: "Aug 2019 to Mar 2023",
  detail: "CGPA 8.04 out of 10",
};

export const strengths = [
  {
    title: "I stay with a feature after it ships",
    proof: "At Thrivos I build services, keep them running, and trace problems in production when they appear.",
  },
  {
    title: "I look for the cause before I change the code",
    proof: "When a scheduled job kept falling behind, I replaced it with processing that reacts as each record arrives.",
  },
  {
    title: "I move to whichever layer needs work",
    proof: "I've shipped code in TypeScript, C# and Python, from React screens to .NET workers and AWS services.",
  },
  {
    title: "I write things down",
    proof: "I document technical designs, so the next person can plan and maintain the work without guessing.",
  },
];

export const aiStages = [
  { stage: "Plan", ai: "Exploring options and getting through unfamiliar documentation", me: "Requirements, architecture and trade-offs" },
  { stage: "Build", ai: "Repetitive code, refactoring and first drafts", me: "The logic, and every line I choose to keep" },
  { stage: "Debug", ai: "Narrowing down likely causes", me: "Confirming the real cause and the right fix" },
  { stage: "Release", ai: "Drafting tests and documentation", me: "Review, testing, security and performance" },
];
