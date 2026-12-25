import type { Language } from "../lib/highlight";
import client from "./browser/client.ts?raw";
import controller from "./server/payments.controller.ts?raw";
import database from "./server/db.ts?raw";
import provider from "./server/provider.ts?raw";
import repository from "./server/payments.repository.ts?raw";
import schema from "./server/schema.sql?raw";
import server from "./server/server.ts?raw";
import service from "./server/payments.service.ts?raw";
import tests from "./server/server.test.ts?raw";
import validation from "./server/validation.ts?raw";
import worker from "./server/payment.worker.ts?raw";
import form from "./ui/PaymentForm.tsx?raw";

const repo = "https://github.com/VrajPanchal22/VrajPanchal22.github.io/blob/main/src/lab/";
export interface LabFile { id: string; label: string; path: string; url: string; language: Language; code: string; about: string }
const file = (id: string, label: string, path: string, code: string, about: string): LabFile =>
  ({ id, label, path, url: repo + path, language: path.endsWith(".sql") ? "sql" : "ts", code: code.trimEnd(), about });

/** These are the files the lab runs, loaded as text. What visitors read is what they use. */
export const files: LabFile[] = [
  file("form", "Payment form", "ui/PaymentForm.tsx", form, "The React form. It checks input early, shows errors by field, and keeps one key per payment until it succeeds."),
  file("client", "API client", "browser/client.ts", client, "Sends requests, measures them and keeps the shared state for every panel."),
  file("server", "Server setup", "server/server.ts", server, "Connects the parts, handles each request and turns errors into safe answers."),
  file("controller", "Routes", "server/payments.controller.ts", controller, "The API's addresses, and what each one needs."),
  file("validation", "Input rules", "server/validation.ts", validation, "One set of rules, used by both the form and the API."),
  file("service", "Business rules", "server/payments.service.ts", service, "Duplicate protection, the daily limit, and which changes a payment allows."),
  file("repository", "SQL queries", "server/payments.repository.ts", repository, "Every payment query in one place, with values kept apart from the SQL."),
  file("schema", "Database schema", "server/schema.sql", schema, "Tables, relationships, constraints, indexes and the trigger that wakes the worker."),
  file("database", "Transactions", "server/db.ts", database, "Runs each block completely or not at all, and records every query."),
  file("worker", "Background worker", "server/payment.worker.ts", worker, "Picks up jobs, calls the provider, retries with longer waits and knows when to stop."),
  file("provider", "Payment provider", "server/provider.ts", provider, "The one simulated part. It stands in for an outside payment company."),
  file("tests", "Tests", "server/server.test.ts", tests, "Start the same server against PostgreSQL. They run before every release of this website."),
];
