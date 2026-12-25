import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { openLab, type View } from "../lab/view";

const Lab = lazy(() => import("../lab/ui/Lab"));

const contents: [string, string][] = [
  ["App", "Take payments, refund them, edit them and break them"],
  ["Trace", "Every check, rule, query and background step behind a request"],
  ["API", "Send your own requests, with your own mistakes"],
  ["Database", "Browse the tables, follow relationships, write SQL"],
  ["Failures", "Six ways payments go wrong, and what protects each one"],
  ["Code", "The files that are running, and their tests"],
];

const notes: { question: string; answer: string; see: string; view: Partial<View> }[] = [
  { question: "Why charge in the background?", answer: "Another company's API sets the pace. If the request waited for it, a slow provider would mean slow pages, held connections and customers pressing the button again. Saving the payment takes a few milliseconds, so the customer gets an honest \"queued\" and the worker does the rest.", see: "Read the worker", view: { tab: "code", file: "worker" } },
  { question: "How do you stop the same payment from happening twice?", answer: "At three points. The form keeps one key per payment and sends the same key if it has to try again. The database has a unique constraint on that key, so even two requests at the same instant can't both be saved. And the provider gets a key based on the payment's id, so a retried charge is recognised as the same charge.", see: "Send a duplicate", view: { tab: "failures", scenario: "duplicate" } },
  { question: "Why save the job in the database instead of sending it to a queue?", answer: "Two systems can't commit together. If the payment is saved and the message to the queue fails, the payment is stuck. A jobs table shares the payment's transaction, so both exist or neither does. PostgreSQL's NOTIFY removes the delay of checking on a timer. When the volume calls for a separate queue, this table can feed it.", see: "Read the schema", view: { tab: "code", file: "schema" } },
  { question: "Why check the same input in more than one place?", answer: "Each check has a different job. The form helps people fix mistakes quickly. The API is the one that protects the system, because anyone can call it directly. The database constraints catch bugs in my own code, and scripts that skip the API.", see: "Skip the form", view: { tab: "failures", scenario: "invalid" } },
  { question: "What happens when another company's service fails?", answer: "First decide if waiting could help. An outage can pass, so the worker retries, doubling the wait each time to give the provider room. A lost reply is the hard one, because the money may have moved. Retrying with the same key is how you find out safely. After four attempts it stops and keeps the reason for a person. With many workers I would also add some randomness to the waits, so they don't all return at once.", see: "Lose a reply", view: { tab: "failures", scenario: "lost-reply" } },
  { question: "Why PostgreSQL?", answer: "Payments are related records with strict rules, and mistakes are expensive. Transactions, foreign keys, unique constraints and row locks put those rules next to the data. It also covers the job queue here, which means one system fewer to run until there is a reason to add it.", see: "Try to break a rule", view: { tab: "database" } },
  { question: "How do you keep numbers right when requests overlap?", answer: "The daily limit reads a total and then adds to it. Two requests could read the same total and both pass. Locking the customer's row first makes them take turns. For edits a lock would be too much, so each save names the version it started from, and an out-of-date one is refused.", see: "Edit from two places", view: { tab: "failures", scenario: "stale" } },
];

export function LabSection() {
  /** The lab is a separate download and only exists in the browser. The page itself doesn't wait for it. */
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <section id="lab" aria-labelledby="lab-title" className="border-t border-line py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <h2 id="lab-title" className="heading">The Full-Stack Engineering Lab</h2>
          <p className="mt-4 text-lg text-muted"><strong className="font-semibold text-ink">From interface to infrastructure. I build the whole system.</strong> This is a small payments product I built to show how I work. Use it, then look inside: the request, the rules, the SQL, the background job and the code.</p>
          <p className="mt-3 text-muted">The app, the API and the PostgreSQL database are real and run in your browser, on their own thread. Only the payment provider is simulated. The companies and payments are made up, and nothing you type leaves this page.</p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-[88rem] px-2 sm:px-5">
        <div id="lab-window" className="scroll-mt-5">
          {ready ? <LabBoundary><Suspense fallback={<Contents />}><Lab /></Suspense></LabBoundary> : <Contents />}
        </div>
      </div>
      <div className="mx-auto mt-14 max-w-6xl px-5 sm:px-8">
        <h3 className="text-2xl font-bold tracking-tight">The decisions behind it</h3>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {notes.map((note) => (
            <details key={note.question} name="lab-notes" className="group">
              <summary className="flex cursor-pointer items-baseline justify-between gap-6 py-4 text-lg font-semibold leading-snug marker:content-none hover:text-accent [&::-webkit-details-marker]:hidden">{note.question}<span aria-hidden="true" className="text-accent transition-transform group-open:rotate-45">+</span></summary>
              <div className="max-w-3xl pb-6"><p className="text-muted">{note.answer}</p><button type="button" className="link mt-3" onClick={() => openLab(note.view)}>{note.see}</button></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** If the lab fails to load or crashes, the rest of the page carries on. */
class LabBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" className="rounded-xl border border-line bg-surface p-6 sm:p-10"><p className="font-bold">The lab stopped working.</p><p className="mt-2 text-muted">Reload the page to start it again, or <a className="link" href="https://github.com/VrajPanchal22/VrajPanchal22.github.io/tree/main/src/lab">read its code on GitHub</a>.</p></div>;
  }
}

/** Shown while the lab loads, and to visitors without JavaScript. */
function Contents() {
  return (
    <div className="rounded-xl border border-line bg-surface p-6 sm:p-10 lg:min-h-[50rem]">
      <p className="font-bold">What's inside</p>
      <dl className="mt-4 divide-y divide-line border-y border-line">{contents.map(([name, text]) => <div key={name} className="grid gap-x-6 py-3 sm:grid-cols-[8rem_1fr]"><dt className="font-semibold">{name}</dt><dd className="text-muted">{text}</dd></div>)}</dl>
      <noscript><p className="mt-5">The lab needs JavaScript. Its <a className="link" href="https://github.com/VrajPanchal22/VrajPanchal22.github.io/tree/main/src/lab">code is on GitHub</a>.</p></noscript>
    </div>
  );
}
