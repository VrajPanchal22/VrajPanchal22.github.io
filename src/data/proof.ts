import ai from "./code/ai.txt?raw";
import api from "./code/api.txt?raw";
import cloud from "./code/cloud.txt?raw";
import database from "./code/database.txt?raw";
import frontend from "./code/frontend.txt?raw";
import queue from "./code/queue.txt?raw";

/** Links point to one commit, so the line numbers always match the code shown. */
const repo = "https://github.com/VrajPanchal22/ai-code-review-assistant/blob/375dc737e934f8c58cc0a6252dd96eb6749216bb/";
const at = (file: string, from: number, to: number) => ({ file: file.split("/").pop()!, url: `${repo}${file}#L${from}-L${to}` });

export interface Proof { id: string; layer: string; tool: string; claim: string; look: string; code: string; file: string; url: string }

export const proofs: Proof[] = [
  {
    id: "frontend", layer: "Frontend", tool: "Next.js, TypeScript", code: frontend,
    claim: "I build the screens people use.",
    look: "One row of the dashboard: the project, its review status, who wrote the code and when it changed.",
    ...at("frontend/app/page.tsx", 36, 48),
  },
  {
    id: "api", layer: "API", tool: "NestJS, TypeScript", code: api,
    claim: "I build the services behind them.",
    look: "The API checks the signature first, so only real messages from GitHub get any further.",
    ...at("backend-node/src/webhook/webhook.controller.ts", 35, 45),
  },
  {
    id: "queue", layer: "Background work", tool: "Redis, BullMQ", code: queue,
    claim: "I keep slow work out of the way.",
    look: "Reviews wait in a queue. Each version of the code is queued once, and a failed review is tried up to three times.",
    ...at("backend-node/src/queue/pr-review-queue.service.ts", 31, 46),
  },
  {
    id: "database", layer: "Database", tool: "PostgreSQL, SQL", code: database,
    claim: "I design how the data is stored.",
    look: "The table that holds every suggestion, linked to its review so nothing is left behind when a review is deleted.",
    ...at("backend-node/src/database/migrations/1736200000000-ReviewsAndReviewIssues.ts", 32, 45),
  },
  {
    id: "ai", layer: "AI service", tool: "Python, FastAPI", code: ai,
    claim: "I make AI features dependable.",
    look: "The service goes through the AI providers in order and skips any that are down or keep failing.",
    ...at("ai-service-python/app/gateway/gateway.py", 80, 93),
  },
  {
    id: "cloud", layer: "Deployment", tool: "Docker", code: cloud,
    claim: "I package it to run in the cloud.",
    look: "One recipe builds the API and the AI service together, so they run the same way everywhere.",
    ...at("Dockerfile.all-in-one", 13, 26),
  },
];
