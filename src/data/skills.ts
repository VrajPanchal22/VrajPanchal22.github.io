import { CreditCard, Database, HardDrive, Hash, Cloud, Landmark, Layers, MessageSquare, SquareTerminal, Table2, Wallet, Zap, type LucideIcon } from "lucide-react";
import {
  siAngular, siClaude, siCss, siCursor, siDocker, siDotnet, siElasticsearch, siExpress, siFastapi, siGit, siGithub,
  siGithubactions, siGooglegemini, siHtml5, siJavascript, siJira, siMongodb, siMysql, siNestjs, siNextdotjs, siNodedotjs,
  siNx, siOpenrouter, siPostgresql, siPostman, siPython, siReact, siRedis, siRedux, siTailwindcss, siTypeorm, siTypescript,
} from "simple-icons";

export type Where = "work" | "projects";
export interface Skill {
  name: string;
  /** SVG path of the brand icon. Tools without one in the icon set use a plain `icon`. */
  path?: string;
  icon?: LucideIcon;
  /** Where I've used it, based on the resume and public code. Empty when the resume lists it without a context. */
  where: Where[];
}

const skill = (name: string, icon: { path: string } | LucideIcon, ...where: Where[]): Skill =>
  "path" in icon ? { name, path: icon.path, where } : { name, icon, where };

export const skillGroups: { title: string; summary: string; skills: Skill[] }[] = [
  {
    title: "Languages",
    summary: "TypeScript first, with C# and Python where they fit better.",
    skills: [
      skill("TypeScript", siTypescript, "work", "projects"),
      skill("JavaScript", siJavascript, "work", "projects"),
      skill("C#", Hash, "work"),
      skill("Python", siPython, "projects"),
      skill("SQL", Database, "work", "projects"),
    ],
  },
  {
    title: "Frontend",
    summary: "Responsive screens built from reusable parts.",
    skills: [
      skill("React", siReact, "work", "projects"),
      skill("Next.js", siNextdotjs, "work", "projects"),
      skill("Angular", siAngular, "work"),
      skill("Redux", siRedux, "work"),
      skill("Tailwind CSS", siTailwindcss, "projects"),
      skill("HTML5", siHtml5, "work", "projects"),
      skill("CSS3", siCss, "work", "projects"),
    ],
  },
  {
    title: "Backend",
    summary: "REST APIs, microservices, queues and background workers.",
    skills: [
      skill("NestJS", siNestjs, "work", "projects"),
      skill(".NET and ASP.NET Core", siDotnet, "work"),
      skill("Node.js", siNodedotjs, "work", "projects"),
      skill("Express", siExpress, "work", "projects"),
      skill("FastAPI", siFastapi, "projects"),
      skill("BullMQ", Layers, "projects"),
    ],
  },
  {
    title: "Databases",
    summary: "Designing tables, writing queries and keeping data correct.",
    skills: [
      skill("PostgreSQL", siPostgresql, "work", "projects"),
      skill("SQL Server", HardDrive),
      skill("MongoDB", siMongodb, "work"),
      skill("Redis", siRedis, "projects"),
      skill("TypeORM", siTypeorm, "projects"),
      skill("MySQL", siMysql),
      skill("Entity Framework Core", Table2),
      skill("Elasticsearch", siElasticsearch),
    ],
  },
  {
    title: "Cloud and delivery",
    summary: "Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch on AWS.",
    skills: [
      skill("AWS", Cloud, "work"),
      skill("Docker", siDocker, "projects"),
      skill("GitHub Actions", siGithubactions),
    ],
  },
  {
    title: "Tools and integrations",
    summary: "Payments, messaging and everyday team tools.",
    skills: [
      skill("Git", siGit, "work", "projects"),
      skill("GitHub", siGithub, "work", "projects"),
      skill("Postman", siPostman),
      skill("Jira", siJira),
      skill("Nx", siNx),
      skill("Twilio", MessageSquare),
      skill("Plaid", Landmark),
      skill("CyberSource", CreditCard),
      skill("Repay", Wallet),
    ],
  },
  {
    title: "AI tools",
    summary: "Coding assistants for my own work, and model APIs inside products.",
    skills: [
      skill("Cursor", siCursor, "projects"),
      skill("Claude Code", siClaude, "projects"),
      skill("Kiro", SquareTerminal),
      skill("Gemini API", siGooglegemini, "projects"),
      skill("OpenRouter API", siOpenrouter, "projects"),
      skill("Groq API", Zap, "projects"),
    ],
  },
];
