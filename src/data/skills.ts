import { caseStudy } from "../lib/asset";
import type { LayerId } from "./layers";

const review = "https://github.com/VrajPanchal22/ai-code-review-assistant";
const website = "https://github.com/VrajPanchal22/VrajPanchal22.github.io/blob/main";

export interface Skill { layer?: LayerId; area: string; tools: string[]; work: string; proof: { text: string; href: string }; anchor?: string }

/** Each skill once: the tools, where I've used them, and something to check. */
export const skills: Skill[] = [
  { layer: "screen", area: "Screen", tools: ["React", "Next.js", "Angular", "Redux", "Tailwind CSS"], work: "React everywhere, Angular at Thrivos, Redux in my internship.", proof: { text: "Review dashboard code", href: `${review}/tree/main/frontend` } },
  { layer: "service", area: "Service", tools: ["NestJS", ".NET", "Node.js", "Express", "FastAPI"], work: "NestJS and .NET at Thrivos, Express in my internship, FastAPI in the code review project.", proof: { text: "NestJS API code", href: `${review}/tree/main/backend-node` } },
  { layer: "data", area: "Data", tools: ["PostgreSQL", "SQL Server", "Redis", "MongoDB"], work: "PostgreSQL and SQL Server at Thrivos, Redis in the code review project, MongoDB in my internship.", proof: { text: "A PostgreSQL schema I wrote", href: `${website}/src/lab/server/schema.sql` } },
  { layer: "cloud", area: "Cloud", tools: ["AWS", "Docker", "Terraform", "GitHub Actions"], work: "On AWS I use Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch.", proof: { text: "The workflow that tests and publishes this site", href: `${website}/.github/workflows/deploy.yml` } },
  { area: "I test what would hurt most.", tools: ["Jest", "Node.js test runner"], work: "A payment that goes through twice, a reply that gets lost, a limit that is passed. At Thrivos I use Jest for NestJS services.", proof: { text: "Tests for a small payments API", href: `${website}/src/lab/server/server.test.ts` } },
  { area: "I build with AI, and I check it.", anchor: "ai", tools: ["Gemini API", "OpenRouter API", "Groq API", "Claude Code", "Cursor"], work: "I build products on top of AI models, with a plan for when a model fails. I also use AI tools to research, draft and debug. I review and test what they write, and I don't keep code I can't explain.", proof: { text: "Try the provider fallback", href: `${caseStudy("ai-code-review-assistant")}#fallback` } },
];
