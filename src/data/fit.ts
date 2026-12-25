/** What the job matcher knows. Every proof has to be true on the resume or in public code. */
export type Source = "work" | "project" | "both" | "resume";
export interface Known { name: string; find: RegExp; source: Source; proof: string; url?: string }
export interface Gap { name: string; find: RegExp; closest: string }

const review = "https://github.com/VrajPanchal22/ai-code-review-assistant";
const chatbot = "https://github.com/VrajPanchal22/gemini-chatbot";

export const known: Known[] = [
  { name: "Full stack development", find: /\bfull[- ]?stack\b/i, source: "work", proof: "My job title since May 2023: screens, services, data and cloud." },
  { name: "TypeScript", find: /\btypescript\b/i, source: "both", proof: "Used at Thrivos and in both of my public projects.", url: review },
  { name: "JavaScript", find: /\bjavascript\b|\bES6\b/i, source: "both", proof: "Used in both of my jobs, on screens and on servers." },
  { name: "C#", find: /\bc#|\bcsharp\b/i, source: "work", proof: "Used at Thrivos for services and background work." },
  { name: "Python", find: /\bpython\b/i, source: "project", proof: "The AI service in my AI Code Review Assistant.", url: review },
  { name: "SQL", find: /\bsql\b(?! server)|\bstored procedures?\b/i, source: "work", proof: "Tables, migrations and stored procedures at Thrivos." },
  { name: "HTML and CSS", find: /\bhtml5?\b|\bcss3?\b/i, source: "both", proof: "Every screen I've built, at work and in my projects." },

  { name: "React", find: /\breact(?:\.?js)?\b(?![ -]?(?:native|query))/i, source: "both", proof: "Customer-facing screens at Thrivos, my internship and both projects.", url: chatbot },
  { name: "Next.js", find: /\bnext\.?js\b/i, source: "both", proof: "Customer-facing pages at Thrivos and both of my projects.", url: review },
  { name: "Angular", find: /\bangular(?:\.?js)?\b/i, source: "work", proof: "Internal tools at Thrivos." },
  { name: "Redux", find: /\bredux\b/i, source: "work", proof: "Interfaces I built during my internship." },
  { name: "Tailwind CSS", find: /\btailwind\b/i, source: "both", proof: "Used at work, in both projects and on this website.", url: chatbot },
  { name: "React Query", find: /\breact[- ]?query\b|\btanstack\b/i, source: "both", proof: "Used at work, and for the chat screen in my Gemini Chatbot.", url: chatbot },
  { name: "Responsive, accessible screens", find: /\bresponsive\b|\baccessib\w+|\bwcag\b/i, source: "work", proof: "A focus of my internship. This website works with a keyboard and on small phones too." },

  { name: "NestJS", find: /\bnest\.?js\b/i, source: "both", proof: "Microservices at Thrivos and the API in my AI Code Review Assistant.", url: review },
  { name: ".NET", find: /(?<!\w)\.net\b|\basp\.net\b|\bdotnet\b/i, source: "work", proof: "Services and background workers at Thrivos." },
  { name: "Node.js", find: /\bnode(?:\.?js)?\b/i, source: "both", proof: "Services in both of my jobs and in both projects.", url: chatbot },
  { name: "Express", find: /\bExpress(?:\.?js)?\b|\bexpress\.?js\b/, source: "both", proof: "APIs during my internship and in my Gemini Chatbot.", url: chatbot },
  { name: "FastAPI", find: /\bfastapi\b/i, source: "project", proof: "The AI service in my AI Code Review Assistant.", url: review },
  { name: "REST APIs", find: /\bREST(?:ful)?\b|\b[Rr]estful\b|\bAPIs?\b/, source: "both", proof: "Built in both of my jobs and in both projects.", url: review },
  { name: "API documentation", find: /\bopenapi\b|\bswagger\b/i, source: "work", proof: "OpenAPI (Swagger) used at Thrivos." },
  { name: "Microservices", find: /\bmicro-?services?\b/i, source: "work", proof: "I build and maintain NestJS and .NET microservices at Thrivos." },
  { name: "Event-driven systems", find: /\bevent[- ]driven\b/i, source: "both", proof: "Replaced scheduled syncing with event-driven processing at Thrivos." },
  { name: "Queues and background jobs", find: /\bbull ?mq\b|\bmessage queues?\b|\bqueues?\b|\bbackground (?:jobs?|workers?|processing)\b/i, source: "both", proof: "Background workers at Thrivos, and a Redis queue in my AI Code Review Assistant.", url: review },

  { name: "PostgreSQL", find: /\bpostgres(?:ql)?\b/i, source: "both", proof: "Used at Thrivos and in both projects.", url: review },
  { name: "SQL Server", find: /\b(?:ms ?)?sql server\b|\bmssql\b/i, source: "work", proof: "Tables, migrations and stored procedures at Thrivos." },
  { name: "MongoDB", find: /\bmongo(?:db)?\b/i, source: "work", proof: "Used for the APIs I built during my internship." },
  { name: "MySQL", find: /\bmysql\b/i, source: "resume", proof: "On my resume. Ask me about it." },
  { name: "Redis", find: /\bredis\b/i, source: "project", proof: "The review queue in my AI Code Review Assistant.", url: review },
  { name: "TypeORM and Entity Framework", find: /\btypeorm\b|\bentity framework\b|\bef core\b|\borms?\b/i, source: "work", proof: "Both used at Thrivos." },

  { name: "AWS", find: /\baws\b|\bamazon web services\b|\blambda\b|\bs3\b|\bcloudwatch\b|\bcognito\b/i, source: "work", proof: "Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch at Thrivos." },
  { name: "Docker", find: /\bdocker\b|\bcontaineri[sz]\w+|\bcontainers?\b/i, source: "both", proof: "Used at Thrivos and in my AI Code Review Assistant.", url: review },
  { name: "Terraform", find: /\bterraform\b|\binfrastructure[- ]as[- ]code\b/i, source: "work", proof: "Used at Thrivos." },
  { name: "Automated releases (CI/CD)", find: /\bci ?\/ ?cd\b|\bgithub actions\b|\bcontinuous (?:integration|delivery|deployment)\b/i, source: "project", proof: "This website builds and publishes itself with GitHub Actions.", url: "https://github.com/VrajPanchal22/VrajPanchal22.github.io/actions" },
  { name: "Monitoring and fixing live systems", find: /\bmonitoring\b|\bobservability\b|\btroubleshoot\w*|\bdebug\w*|\bproduction (?:issues?|support|incidents?)\b/i, source: "work", proof: "I trace live problems with CloudWatch at Thrivos." },

  { name: "Automated testing", find: /\bjest\b|\bunit test\w*|\bautomated test\w*|\btest coverage\b/i, source: "work", proof: "Jest, used at Thrivos." },
  { name: "Git", find: /\bgit(?:hub)?\b(?! actions)|\bversion control\b/i, source: "both", proof: "Used in both of my jobs. My public work is on GitHub.", url: "https://github.com/VrajPanchal22" },
  { name: "Agile teamwork", find: /\bagile\b|\bscrum\b|\bkanban\b|\bjira\b/i, source: "work", proof: "An Agile team during my internship, and Jira at Thrivos." },
  { name: "Technical design", find: /\btechnical (?:designs?|documentation|specifications?|specs?)\b|\bsystem design\b|\bdesign documents?\b/i, source: "work", proof: "I write technical designs the team plans and builds from." },
  { name: "Payments and fintech", find: /\bpayments?\b|\bfin-?tech\b|\bbanking\b|\bfinancial (?:services|products?|technology)\b/i, source: "work", proof: "Fintech products at Thrivos, including payments and bank account linking." },
  { name: "Connecting outside services", find: /\bthird[- ]party\b|\bintegrations?\b/i, source: "work", proof: "Payments, bank account linking, text messages, email and identity checks." },
  { name: "Sign-in and accounts", find: /\bauthentication\b|\bjwt\b/i, source: "project", proof: "Sign-up, hashed passwords and JWT sign-in in my Gemini Chatbot.", url: chatbot },

  { name: "Building with AI models", find: /\bllms?\b|\bgenerative ai\b|\bgen ?ai\b|\bai[- ]powered\b|\bprompt engineering\b|\bgemini\b|\bai (?:features?|products?|models?|applications?)\b/i, source: "project", proof: "Two projects on Gemini, one with OpenRouter and Groq as backups.", url: review },
  { name: "AI coding tools", find: /\bcursor\b|\bclaude\b|\bkiro\b|\bai[- ](?:assisted|coding|tools?)\b/i, source: "both", proof: "Cursor, Claude Code and Kiro. I review and test what goes in." },
  { name: "Computer science degree", find: /\bbachelor'?s?\b|\bb\.?tech\b|\bb\.?e\.?\b(?= )|\bcomputer science\b|\bdegree\b/i, source: "resume", proof: "B.Tech in Computer Science and Engineering, CGPA 8.04 out of 10." },
  { name: "Remote work", find: /\bremote(?:ly)?\b/i, source: "resume", proof: "I'm looking for roles that are remote or based in India." },
];

export const gaps: Gap[] = [
  { name: "Kubernetes", find: /\bkubernetes\b|\bk8s\b/i, closest: "Docker and Terraform" },
  { name: "Azure", find: /\bazure\b/i, closest: "AWS" },
  { name: "Google Cloud", find: /\bgcp\b|\bgoogle cloud\b/i, closest: "AWS" },
  { name: "Other AWS services", find: /\bec2\b|\becs\b|\beks\b|\brds\b|\bsqs\b|\bdynamodb\b/i, closest: "Lambda, S3, SES and SNS" },
  { name: "Java", find: /\bjava\b/i, closest: "C# and TypeScript" },
  { name: "Spring", find: /\bspring(?: ?boot)?\b/i, closest: "NestJS and .NET" },
  { name: "Go", find: /\bgolang\b|\bGo\b(?=\s*(?:[,/).]|or\b|and\b|developer|services?|programming))/, closest: "TypeScript, C# and Python" },
  { name: "Rust", find: /\brust\b/i, closest: "C#" },
  { name: "Kotlin", find: /\bkotlin\b/i, closest: "C# and TypeScript" },
  { name: "PHP", find: /\bphp\b|\blaravel\b/i, closest: "Node.js and .NET" },
  { name: "Ruby", find: /\bruby\b|\brails\b/i, closest: "Node.js and Python" },
  { name: "Django or Flask", find: /\bdjango\b|\bflask\b/i, closest: "FastAPI, also in Python" },
  { name: "Vue", find: /\bvue(?:\.?js)?\b|\bnuxt\b/i, closest: "React and Angular" },
  { name: "Svelte", find: /\bsvelte\w*/i, closest: "React and Angular" },
  { name: "GraphQL", find: /\bgraphql\b/i, closest: "REST APIs" },
  { name: "gRPC", find: /\bgrpc\b/i, closest: "REST APIs" },
  { name: "Kafka or RabbitMQ", find: /\bkafka\b|\brabbitmq\b/i, closest: "Redis queues and event-driven work" },
  { name: "Mobile apps", find: /\breact native\b|\bflutter\b|\bswift\b|\bandroid\b|\bios\b/i, closest: "Responsive web apps in React" },
  { name: "Elasticsearch", find: /\belastic ?search\b/i, closest: "PostgreSQL" },
  { name: "Oracle", find: /\boracle\b/i, closest: "PostgreSQL and SQL Server" },
  { name: "Firebase", find: /\bfirebase\b/i, closest: "AWS" },
  { name: "Browser testing tools", find: /\bcypress\b|\bplaywright\b|\bselenium\b/i, closest: "Jest" },
  { name: "Jenkins", find: /\bjenkins\b/i, closest: "GitHub Actions" },
  { name: "Ansible", find: /\bansible\b/i, closest: "Terraform" },
  { name: "Figma", find: /\bfigma\b/i, closest: "Building screens in code" },
  { name: "Training AI models", find: /\bpytorch\b|\btensorflow\b|\bmachine learning\b|\bfine[- ]tun\w+/i, closest: "Building products on existing AI models" },
  { name: "Data engineering", find: /\bspark\b|\bsnowflake\b|\bairflow\b|\bdatabricks\b/i, closest: "SQL and background processing" },
  { name: "Master's degree or PhD", find: /\bmaster'?s\b|\bph\.?d\b/i, closest: "B.Tech in Computer Science and Engineering" },
];

/** Years of experience, counted from the internship that started in December 2022. */
export const years = 4;

export const samples = [
  {
    label: "Full stack",
    text: `Full Stack Engineer (sample job)

We're looking for a full stack engineer with 3+ years of experience to build features from start to finish.

You will:
- Build screens in React, Next.js and TypeScript
- Design REST APIs and microservices in Node.js, ideally with NestJS
- Work with PostgreSQL and Redis
- Release on AWS with Docker and CI/CD
- Connect third-party payment services

Nice to have: Kubernetes, GraphQL`,
  },
  {
    label: "Frontend",
    text: `Frontend Engineer (sample job)

Join a small team that cares about how a product feels. You have 2+ years of experience.

You will:
- Build responsive, accessible screens in React and TypeScript
- Work with Next.js, Redux and Tailwind
- Connect screens to REST APIs
- Write unit tests and review code on GitHub
- Work with designers in Figma

Nice to have: Angular, Vue`,
  },
  {
    label: "Backend",
    text: `Backend Engineer (sample job)

Help us run services that thousands of businesses depend on. 5+ years of experience preferred.

You will:
- Build microservices in C# and .NET
- Design event-driven systems and message queues
- Write fast SQL for PostgreSQL and SQL Server
- Run services on AWS with Terraform
- Improve monitoring and fix production issues

Nice to have: Kafka, Kubernetes, Go or Python`,
  },
];
