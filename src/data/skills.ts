import type { View } from "../lab/view";

const review = "https://github.com/VrajPanchal22/ai-code-review-assistant";
const chatbot = "https://github.com/VrajPanchal22/gemini-chatbot";
const website = "https://github.com/VrajPanchal22/VrajPanchal22.github.io";

export interface Proof { text: string; url?: string; lab?: Partial<View>; page?: string }
export interface Capability { title: string; claim: string; here: Proof[]; code: Proof[]; work: string }

/** Each capability with something to use, something to read, and where I've done it professionally. */
export const capabilities: Capability[] = [
  {
    title: "Frontend",
    claim: "Interfaces that stay clear when things go wrong, not only when they work.",
    here: [{ text: "Submit the payment form empty, then with a bad amount", lab: { tab: "app" } }],
    code: [{ text: "Form with errors by field and safe retries", lab: { tab: "code", file: "form" } }, { text: "Review dashboard in Next.js", url: `${review}/tree/main/frontend` }],
    work: "Customer pages in React and Next.js, internal tools in Angular. React and Redux during my internship.",
  },
  {
    title: "Backend",
    claim: "APIs that check what they receive, and answer in a way callers can act on.",
    here: [{ text: "Send your own requests to the API", lab: { tab: "api" } }],
    code: [{ text: "Routes, rules and queries in separate layers", lab: { tab: "code", file: "service" } }, { text: "NestJS API that verifies GitHub webhooks", url: `${review}/tree/main/backend-node` }, { text: "Express API with accounts", url: `${chatbot}/tree/main/gemini-chatbot-backend` }],
    work: "Microservices in NestJS and .NET, with validation and configurable business rules.",
  },
  {
    title: "Databases",
    claim: "Rules that live next to the data, so a bug in the code can't break them.",
    here: [{ text: "Follow the relationships and write SQL", lab: { tab: "database" } }],
    code: [{ text: "Tables, constraints, indexes and a trigger", lab: { tab: "code", file: "schema" } }, { text: "TypeORM entities and migrations", url: `${review}/tree/main/backend-node/src/database` }],
    work: "Tables, migrations and stored procedures in PostgreSQL and SQL Server. MongoDB during my internship.",
  },
  {
    title: "Reliability",
    claim: "Systems that expect failure, and recover without a person or a duplicate.",
    here: [{ text: "Run six failure scenarios", lab: { tab: "failures" } }],
    code: [{ text: "Worker with retries and crash recovery", lab: { tab: "code", file: "worker" } }, { text: "BullMQ queue and processor", url: `${review}/tree/main/backend-node/src/queue` }],
    work: "Event-driven processing in .NET and PostgreSQL. Payment integrations with retries and central error handling.",
  },
  {
    title: "Cloud and delivery",
    claim: "Releases that are routine, because a machine does the same steps every time.",
    here: [{ text: "This site tests itself and only then goes live", url: `${website}/actions` }],
    code: [{ text: "GitHub Actions workflow", url: `${website}/blob/main/.github/workflows/deploy.yml` }, { text: "Docker Compose setup for four services", url: `${review}/blob/main/docker-compose.yml` }],
    work: "AWS Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch, with Docker and Terraform.",
  },
  {
    title: "AI in products",
    claim: "Model features that behave like the rest of the system: structured, checked and with a fallback.",
    here: [{ text: "Break a provider and watch the fallback", page: "#ai" }],
    code: [{ text: "Gateway for three AI providers", url: `${review}/tree/main/ai-service-python/app/gateway` }],
    work: "My own projects are where I've built with model APIs.",
  },
  {
    title: "Testing",
    claim: "Tests for the things that would hurt: money moved twice, limits passed, data lost.",
    here: [{ text: "Read the tests that run before each release", lab: { tab: "code", file: "tests" } }],
    code: [{ text: "Tests for the fallback rules", url: `${website}/blob/main/src/lib/gateway.test.ts` }],
    work: "Jest at Thrivos.",
  },
];

/** Every tool on my resume, by where I've used it. "listed" is on the resume without a place. */
export const tools: { area: string; work: string[]; projects: string[]; listed?: string[] }[] = [
  { area: "Languages", work: ["TypeScript", "JavaScript", "C#", "SQL", "HTML5", "CSS3"], projects: ["TypeScript", "JavaScript", "Python", "SQL"] },
  { area: "Frontend", work: ["React", "Next.js", "Angular", "Redux", "React Query", "Tailwind CSS"], projects: ["React", "Next.js", "React Query", "Tailwind CSS", "Vite"] },
  { area: "Backend", work: ["NestJS", ".NET", "ASP.NET Core", "Node.js", "Express", "OpenAPI (Swagger)"], projects: ["NestJS", "Express", "FastAPI", "BullMQ"] },
  { area: "Databases", work: ["PostgreSQL", "SQL Server", "MongoDB", "TypeORM", "Entity Framework Core"], projects: ["PostgreSQL", "Redis", "TypeORM"], listed: ["MySQL"] },
  { area: "Architecture", work: ["Microservices", "Event-driven systems", "Batch processing", "Retries", "Data integrity"], projects: ["Queues and workers", "Provider fallback", "Idempotency"] },
  { area: "Cloud and delivery", work: ["AWS", "Docker", "Terraform"], projects: ["Docker", "GitHub Actions"] },
  { area: "Tools", work: ["Git", "GitHub", "Jest", "Jira", "Nx"], projects: ["Git", "GitHub"], listed: ["Postman", "Serilog"] },
  { area: "AI", work: ["Claude Code"], projects: ["Cursor", "Claude Code", "Gemini API", "OpenRouter API", "Groq API"], listed: ["Kiro"] },
];
