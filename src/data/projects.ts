export interface Shot { file: string; alt: string; caption: string }
export interface Project {
  id: string;
  title: string;
  summary: string;
  problem: string;
  contribution: string;
  features: string[];
  decisions: { title: string; text: string }[];
  tech: string[];
  repo: string;
  /** Add a URL when a project has a working public demo. */
  demo?: string;
  shots: Shot[];
}

export const projects: Project[] = [
  {
    id: "code-review",
    title: "AI Code Review Assistant",
    summary: "A GitHub App that reviews new code and posts its feedback on the pull request, before a teammate picks it up.",
    problem: "Authors often wait for a first review, and reviewers spend that time on issues a tool could catch.",
    contribution: "I designed and built the full product: the dashboard, the API, the database, the background worker and the AI service.",
    features: [
      "Comments on the exact lines of a pull request and adds a summary",
      "Looks at code quality and missing tests in separate passes",
      "Falls back from Gemini to OpenRouter to Groq when a provider fails",
      "Saves every review and shows it in a web dashboard",
    ],
    decisions: [
      { title: "Reviews run in the background", text: "GitHub gets an answer right away, and a queue does the slow work. Failed reviews are tried up to three times, and each commit is queued once." },
      { title: "Every request is verified", text: "The API checks GitHub's signature on each webhook before it does anything with the contents." },
      { title: "The AI part is its own service", text: "It uses existing models through their APIs. The work was in the prompts, turning replies into structured comments, removing repeats and switching providers." },
    ],
    tech: ["Next.js", "NestJS", "TypeScript", "Python", "FastAPI", "PostgreSQL", "TypeORM", "Redis", "BullMQ", "Docker"],
    repo: "https://github.com/VrajPanchal22/ai-code-review-assistant",
    shots: [
      { file: "review-detail", alt: "Review page with a summary and suggestions grouped by file", caption: "One review: a summary, then suggestions by file. Shown with sample data." },
      { file: "review-list", alt: "Dashboard listing pull requests with their review status", caption: "The dashboard, with the status of each review. Shown with sample data." },
    ],
  },
  {
    id: "chatbot",
    title: "Gemini Chatbot",
    summary: "A chat app with user accounts that keeps each conversation for the next visit.",
    problem: "A plain call to a model forgets everything. People expect their earlier messages to be there when they come back.",
    contribution: "I built the whole app: the chat screen, the API, the accounts and the database.",
    features: [
      "Sign-up and sign-in with hashed passwords",
      "Chat history saved for each user",
      "Code in replies shown with syntax highlighting",
    ],
    decisions: [
      { title: "The model key stays on the server", text: "The browser talks to Next.js routes, which pass requests to an Express API. Only that API calls Gemini." },
      { title: "Your message appears at once", text: "The screen shows it before the server answers, so the chat feels quick even when the model is slow." },
    ],
    tech: ["Next.js", "TypeScript", "Express", "PostgreSQL", "TypeORM", "TanStack Query", "Tailwind CSS", "Gemini API"],
    repo: "https://github.com/VrajPanchal22/gemini-chatbot",
    shots: [{ file: "chatbot", alt: "Chat screen with a question about React and a reply that includes highlighted code", caption: "The chat screen. Shown with sample messages." }],
  },
  {
    id: "contacts",
    title: "Contact Manager with Charts and Maps",
    summary: "Contact management beside a map and chart built on live public health data.",
    problem: "Hundreds of country markers on one map are unreadable, and raw daily figures say little without a trend.",
    contribution: "I built the front end, the state handling and the data views.",
    features: [
      "Create, edit and delete contacts, saved in the browser",
      "World map that groups nearby markers and splits them as you zoom",
      "Chart of cases, deaths and recoveries over time",
    ],
    decisions: [
      { title: "State without an extra library", text: "React Context and a reducer are enough for contacts, so the app doesn't carry a state library it doesn't need." },
      { title: "Requests are cached", text: "React Query fetches the public data and handles loading and error states for both views." },
    ],
    tech: ["React", "TypeScript", "React Query", "Leaflet", "Chart.js", "Tailwind CSS"],
    repo: "https://github.com/VrajPanchal22/Contact-Management-App-with-Charts-and-Maps",
    shots: [{ file: "contacts-map", alt: "Map of South Asia with grouped country markers", caption: "The map view, grouping markers that sit close together." }],
  },
];
