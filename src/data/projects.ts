import excerpts from "./excerpts.json";
import type { Language } from "../lib/highlight";
import type { LayerId } from "./layers";

export type ExcerptId = keyof typeof excerpts;
export const excerpt = (id: ExcerptId) => excerpts[id] as { path: string; language: Language; line: number; code: string; url: string };

export interface Shot { file: string; alt: string; caption: string }
export interface Stage {
  id: string;
  name: string;
  tool: string;
  layer: LayerId;
  /** One line for the home page. */
  short: string;
  what: string;
  ifItFails: string;
  code?: ExcerptId;
}
export interface Project {
  id: string;
  title: string;
  summary: string;
  problem: string[];
  built: string[];
  contribution: string;
  /** The path through the system, in order. */
  stages: Stage[];
  /** The tools in each layer, for the home page. */
  tools: Partial<Record<LayerId, string>>;
  /** The first one is also on the home page. */
  decisions: { title: string; text: string; instead: string }[];
  challenges: { title: string; text: string; code?: ExcerptId }[];
  failures: [problem: string, response: string][];
  data: { table: string; holds: string; rule: string }[];
  limits: string[];
  stack: [area: string, tools: string][];
  repo: string;
  /** Add a URL when a project has a working public demo. */
  demo?: string;
  shots: Shot[];
}

/** Everything here can be checked in the public code. */
export const projects: Project[] = [
  {
    id: "ai-code-review-assistant",
    title: "AI Code Review Assistant",
    summary: "A GitHub App that reviews pull requests with AI and posts its feedback on the changed lines, before a teammate picks them up.",
    problem: [
      "Authors wait for a first review, and reviewers spend that time on issues a tool could catch.",
      "The hard part isn't calling a model. A review takes a while, models fail or return text a program can't use, and GitHub expects an answer to its webhook within seconds.",
    ],
    built: [
      "Comments on the exact lines of a pull request, plus a summary",
      "Separate passes for code quality and missing tests",
      "Three AI providers, with automatic fallback between them",
      "A dashboard with every review, its status and its findings",
    ],
    contribution: "I designed and built the full product: the dashboard, the API, the database, the background worker and the AI service.",
    stages: [
      { id: "webhook", name: "Webhook", tool: "NestJS", layer: "service", short: "GitHub calls the API when a pull request opens or changes. The API checks GitHub's signature first.", what: "GitHub calls the API when a pull request opens or changes. The API recalculates GitHub's signature over the raw bytes of the request and compares the two in constant time.", ifItFails: "Unsigned or changed requests get a 403 before their contents are read. If no secret is configured, the API refuses everything instead of accepting everything.", code: "signature" },
      { id: "save", name: "Save", tool: "PostgreSQL", layer: "data", short: "The repository and pull request are saved, and marked as waiting for review.", what: "The repository and pull request are created or updated, and the pull request is marked as waiting for review.", ifItFails: "A unique constraint on repository and pull request number stops the same pull request from being saved twice.", code: "entity" },
      { id: "queue", name: "Queue", tool: "Redis, BullMQ", layer: "data", short: "A job is added, and GitHub gets its answer right away.", what: "A job is added, and GitHub gets its answer right away. The job's id is built from the repository, the pull request and the commit, so one commit is queued once.", ifItFails: "Three attempts, with a longer wait after each. Failed jobs are kept for a week so they can be looked into.", code: "enqueue" },
      { id: "worker", name: "Worker", tool: "NestJS", layer: "service", short: "It collects the changed files and sends them to the AI service.", what: "Up to five reviews run side by side. The worker signs in as the GitHub App, collects the changed files and sends them to the AI service.", ifItFails: "Errors that could go away are retried. If GitHub rejects the request itself with a 4xx, trying again can't help, so the job stops there.", code: "unrecoverable" },
      { id: "ai", name: "AI service", tool: "FastAPI", layer: "service", short: "One pass checks code quality, one checks tests. If a provider keeps failing, another takes over.", what: "Each file goes through two passes, one for code quality and one for tests. Replies become structured findings, and repeats are removed.", ifItFails: "The gateway tries again, then another model, then another provider. A provider that keeps failing is paused for a minute.", code: "circuit" },
      { id: "post", name: "Review", tool: "GitHub API", layer: "service", short: "The findings are posted on the changed lines, and saved for the dashboard.", what: "The findings are posted as one review with line comments, then saved so the dashboard can show them.", ifItFails: "The failure and its reason are saved with the review, so it shows up in the dashboard instead of disappearing." },
    ],
    tools: { screen: "Next.js, TypeScript, Tailwind CSS", service: "NestJS, BullMQ, Python, FastAPI, Docker", data: "PostgreSQL, Redis, TypeORM" },
    decisions: [
      { title: "Answer first, review later", text: "The webhook only checks, saves and queues. The slow work runs in a worker, so a slow model can't make GitHub's request time out.", instead: "Doing the review inside the webhook request" },
      { title: "The AI part is its own service", text: "Python is well served by AI libraries, and the rest of the product is TypeScript. A shared JSON schema describes what passes between them, and each side can be released on its own.", instead: "Calling the models from NestJS" },
      { title: "Fall back between providers", text: "Every AI provider limits how much you can send, and any of them can be down. The gateway knows which errors are worth retrying, and which ones mean it should move on.", instead: "Failing the review when one provider is busy" },
      { title: "The database remembers, the queue moves", text: "PostgreSQL holds the pull requests, reviews and findings. Redis only holds work in progress, so clearing the queue never loses history.", instead: "Reading review history from queue data" },
    ],
    challenges: [
      { title: "Signatures only match the original bytes", text: "By the time a framework has parsed JSON, the original spacing is gone and the signature no longer matches. I keep the raw request body and check that." },
      { title: "Models don't always return valid JSON", text: "Replies arrive wrapped in Markdown, with missing fields or unknown severities. The parser unwraps them, fixes what is safe to fix and drops the rest, so one bad reply can't break a review.", code: "parsing" },
      { title: "Large pull requests", text: "Sending everything would cost too much and could exceed a model's limit. Each review covers up to 20 files, and very long changes are shortened. Both limits can be changed in the settings." },
      { title: "Blocked requests between services", text: "Some hosts answered Node's built-in fetch with an HTML 403 page. I switched that call to a client built on Node's older HTTP code, and made errors include the start of the reply." },
    ],
    failures: [
      ["Fake or altered webhook", "403, and nothing is read or saved"],
      ["The same commit arrives twice", "The queue already has a job with that id"],
      ["A provider hits its limit", "Second attempt, next model, next provider"],
      ["A provider has a wrong key", "Skipped at once, because retrying can't fix it"],
      ["The AI service is down", "The job is retried, up to three attempts"],
      ["One of the two passes fails", "The other pass still delivers its findings"],
      ["GitHub refuses the review", "Saved as failed with the reason, and not retried"],
    ],
    data: [
      { table: "repositories", holds: "Repositories that installed the app", rule: "One row per GitHub repository" },
      { table: "pull_requests", holds: "Title, author, latest commit and review status", rule: "Unique by repository and number" },
      { table: "reviews", holds: "One review run, with its summary or failure reason", rule: "Deleted along with its pull request" },
      { table: "review_issues", holds: "One finding: file, line, severity and suggestion", rule: "Belongs to a review" },
    ],
    limits: [
      "If Redis is down when GitHub calls, the review is logged but not queued until the next push. A jobs table in PostgreSQL would close that gap.",
      "If every AI provider fails, the review is posted without findings. It should be retried instead.",
      "Each file is reviewed on its own, so a problem that spans several files can be missed.",
    ],
    stack: [["Dashboard", "Next.js, TypeScript, Tailwind CSS"], ["API and worker", "NestJS, BullMQ, TypeORM"], ["AI service", "Python, FastAPI, Gemini, OpenRouter, Groq"], ["Data", "PostgreSQL, Redis"], ["Running it", "Docker, Docker Compose"]],
    repo: "https://github.com/VrajPanchal22/ai-code-review-assistant",
    shots: [
      { file: "review-detail", alt: "Review page with a summary and suggestions grouped by file", caption: "One review: a summary, then suggestions by file. Shown with sample data." },
      { file: "review-list", alt: "Dashboard listing pull requests with their review status", caption: "The dashboard, with the status of each review. Shown with sample data." },
    ],
  },
  {
    id: "gemini-chatbot",
    title: "Gemini Chatbot",
    summary: "A chat app with user accounts, built on the Gemini API. Each conversation is saved and waiting on the next visit.",
    problem: [
      "A plain call to a model leaves nothing behind. People expect to come back and find their earlier messages.",
      "That turns one API call into a full product: accounts, a database, and a screen that stays quick while the model is thinking.",
    ],
    built: [
      "Sign-up and sign-in with hashed passwords",
      "Chat history saved for each user",
      "Code in replies shown with syntax highlighting",
    ],
    contribution: "I built the whole app: the chat screen, the API, the accounts and the database.",
    stages: [
      { id: "screen", name: "Chat screen", tool: "Next.js, React", layer: "screen", short: "Your message appears at once, before the server has answered.", what: "Your message appears at once, before the server has answered. React Query loads the history and runs the two requests behind each message.", ifItFails: "Your message stays on screen. A failed reply doesn't yet show an error, which is listed under known limits.", code: "optimistic" },
      { id: "routes", name: "Next.js routes", tool: "Route handlers", layer: "service", short: "The browser only talks to the site it came from. These routes pass requests on to the API.", what: "The browser only talks to the site it came from. These routes pass requests on to the API, whose address the browser never sees.", ifItFails: "The chat page sends visitors without a sign-in cookie to the login page." },
      { id: "api", name: "API", tool: "Express, TypeORM", layer: "service", short: "It saves your message, asks Gemini for a reply and saves that too.", what: "Routes, controllers and services are kept apart. The API saves your message, asks Gemini for a reply and saves that too.", ifItFails: "Each controller catches errors and answers with a 500 instead of crashing the server.", code: "reply" },
      { id: "accounts", name: "Accounts", tool: "bcrypt, JWT", layer: "service", short: "Passwords are hashed before they are saved. Signing in returns a token that lasts one day.", what: "Passwords are hashed with bcrypt before they are saved. Signing in returns a token that lasts one day.", ifItFails: "Emails are compared without regard to capitals, so the same person can't sign up twice by accident.", code: "password" },
      { id: "store", name: "Database", tool: "PostgreSQL", layer: "data", short: "Every message has its user, its conversation and who wrote it.", what: "Every message has its user, its conversation and who wrote it. Questions and replies share an id.", ifItFails: "Each message must belong to a user, and each email can be used once." },
    ],
    tools: { screen: "Next.js, React, TypeScript, Tailwind CSS, React Query", service: "Node.js, Express, Gemini API", data: "PostgreSQL, TypeORM" },
    decisions: [
      { title: "Save the question before asking the model", text: "Saving and replying are two requests. If the model fails, the question is already stored.", instead: "One request that saves both at the end" },
      { title: "The model key stays on the server", text: "Only the Express API calls Gemini. Nothing in the browser can read the key.", instead: "Calling Gemini straight from the page" },
      { title: "Show the message first, confirm later", text: "The screen adds your message right away, so the chat feels quick even when the model is slow.", instead: "Waiting for the server before showing anything" },
    ],
    challenges: [
      { title: "Replies mix text and code", text: "Gemini answers in Markdown. The screen splits each reply at its code fences, reads the language from the first line and highlights only the code.", code: "codeblocks" },
      { title: "Two kinds of state", text: "The saved history comes from the server, while new messages exist only on the screen at first. React Query owns the first and component state owns the second, and the screen shows them as one conversation." },
    ],
    failures: [
      ["An email that is already used", "A clear message, and no second account"],
      ["No sign-in cookie", "The chat page sends you to log in"],
      ["The model fails", "Your question is already saved"],
      ["An error in the API", "A 500 answer, and the server keeps running"],
    ],
    data: [
      { table: "users", holds: "Name, email and hashed password", rule: "Unique email" },
      { table: "messages", holds: "The text, who wrote it and which conversation it belongs to", rule: "Belongs to a user" },
    ],
    limits: [
      "The model sees only your newest message, not the ones before it.",
      "Replies arrive in one piece instead of word by word, and a failed reply shows no error yet.",
    ],
    stack: [["Screens", "Next.js, React, TypeScript, Tailwind CSS, React Query"], ["API", "Node.js, Express, TypeORM"], ["AI", "Gemini API"], ["Data", "PostgreSQL"]],
    repo: "https://github.com/VrajPanchal22/gemini-chatbot",
    shots: [{ file: "chatbot", alt: "Chat screen with a question about React and a reply that includes highlighted code", caption: "The chat screen. Shown with sample messages." }],
  },
];
