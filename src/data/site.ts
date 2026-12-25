export const site = {
  name: "Vraj Panchal",
  role: "Full Stack Engineer",
  location: "Vadodara, India",
  /** Add an address here to show the email button in the contact section and footer. */
  email: "vraj.panchal6271@gmail.com",
  github: "https://github.com/VrajPanchal22",
  linkedin: "https://www.linkedin.com/in/vrajpanchal22/",
  resume: "Vraj-Panchal-Resume.pdf",
  /** Set to false to hide the contribution calendar in the GitHub section. */
  showContributions: false,
};

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/** The Thrivos map and results are in src/components/WorkMap.tsx. */
export const jobs = [
  {
    title: "Full Stack Engineer",
    company: "Thrivos",
    dates: "May 2023 to present",
    place: "Vadodara",
    summary: "I build fintech products across the whole system: the screens, the services behind them, the data and the cloud they run on.",
    points: [],
  },
  {
    title: "Software Developer Intern",
    company: "Cloudmate Technologies",
    dates: "Dec 2022 to Apr 2023",
    place: "Vadodara",
    summary: "",
    points: [
      "Built REST APIs with Node.js, Express and MongoDB, and made database access more efficient.",
      "Built fast, accessible interfaces and reusable components with React and Redux.",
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
    proof: "I follow a problem through the screen, the service and the data, then fix it where it starts.",
  },
  {
    title: "I move to whichever layer needs work",
    proof: "I've shipped code in TypeScript, C#, Python and SQL, from React and Angular screens to .NET services and AWS.",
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
