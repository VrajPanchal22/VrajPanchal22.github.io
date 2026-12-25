import { ArrowRight } from "lucide-react";

const layers: { name: string; tools: string; work: string }[] = [
  { name: "Customer apps", tools: "React, Next.js", work: "Pages customers use, built from reusable parts" },
  { name: "Internal tools", tools: "Angular", work: "Screens the team works in every day" },
  { name: "Services", tools: "NestJS, .NET", work: "Microservices with REST APIs, validation and business rules that can be changed in configuration" },
  { name: "Data", tools: "PostgreSQL, SQL Server", work: "Table design, migrations and stored procedures" },
  { name: "Background work", tools: ".NET, PostgreSQL", work: "Workers that react when data changes, handle it in batches and guard against repeats" },
  { name: "Cloud", tools: "AWS, Docker, Terraform", work: "Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch" },
];
const outside = ["Payments", "Bank account linking", "Text messages", "Email", "Identity checks"];

/** The layers I work on. Kept general on purpose: no company details. */
export function WorkMap() {
  return (
    <div className="grid overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-[1fr_15rem]">
      <dl className="divide-y divide-line">
        {layers.map((l) => (
          <div key={l.name} className="grid gap-x-6 gap-y-0.5 px-5 py-4 sm:grid-cols-[10rem_1fr] sm:px-6">
            <dt className="font-bold leading-snug">{l.name}<span className="block text-[0.95rem] font-medium text-accent">{l.tools}</span></dt>
            <dd className="self-center text-muted">{l.work}</dd>
          </div>
        ))}
      </dl>
      <div className="border-line bg-bg p-5 max-lg:border-t sm:p-6 lg:border-l">
        <p className="font-bold">Outside services</p>
        <p className="mt-1 text-[0.95rem] leading-snug text-muted">Connected to the services on the left, with retries and central error handling</p>
        <ul className="mt-4 divide-y divide-line border-y border-line max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6 max-lg:divide-y-0 max-lg:py-2">{outside.map((name) => <li key={name} className="py-2 font-medium">{name}</li>)}</ul>
      </div>
    </div>
  );
}

function Flow({ label, steps, before = false }: { label: string; steps: string[]; before?: boolean }) {
  return (
    <div>
      <p className={`text-[0.95rem] font-semibold ${before ? "text-muted" : "text-accent"}`}>{label}</p>
      <ol className="mt-2 flex gap-y-2 max-sm:flex-wrap sm:items-stretch">
        {steps.map((step, i) => (
          <li key={step} className="flex min-w-0 items-center sm:flex-1">
            {i > 0 && <ArrowRight className={`mx-1.5 size-4 shrink-0 ${before ? "text-muted" : "text-accent"}`} aria-hidden="true" />}
            <span className={`flex flex-1 items-center self-stretch rounded-md border px-3 py-2 text-[0.95rem] sm:py-2.5 leading-snug ${before ? "border-dashed border-muted/60 text-muted" : "border-line bg-surface"}`}>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const changes: { title: string; text: string; before?: string[]; after: string[] }[] = [
  {
    title: "From scheduled syncing to event-driven processing",
    text: "I replaced a scheduled sync with a .NET and PostgreSQL worker. It cleared the backlogs, removed the wait between runs and guards against handling anything twice.",
    before: ["Data changes", "Waits for the next run", "The run works through the backlog"],
    after: ["Data changes", "The database signals the worker", "Handled in batches as it arrives", "Repeats are recognised"],
  },
  {
    title: "Payment integrations in one service",
    text: "I moved payment integrations into one AWS service, so failures are handled the same way every time and secrets live in one place.",
    after: ["Our products", "One payment service", "Retries, central errors, secure configuration", "Payment providers"],
  },
  {
    title: "Bounced emails without the manual work",
    text: "I automated how bounced emails are handled, which cut work the team did by hand.",
    before: ["An email bounces", "Someone deals with it by hand"],
    after: ["An email bounces", "SES reports it", "SNS passes it on", "Lambda handles it"],
  },
];

export function WorkResults() {
  return (
    <div className="mt-14">
      <h3 className="text-2xl font-bold tracking-tight">What I changed</h3>
      <div className="mt-6 divide-y divide-line border-y border-line">
        {changes.map((c) => (
          <div key={c.title} className="grid gap-x-12 gap-y-6 py-9 lg:grid-cols-[20rem_1fr]">
            <div><h4 className="text-xl font-bold leading-snug tracking-tight">{c.title}</h4><p className="mt-2 text-muted">{c.text}</p></div>
            <div className="min-w-0 space-y-5">{c.before && <Flow label="Before" steps={c.before} before />}<Flow label={c.before ? "After" : "Now"} steps={c.after} /></div>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-muted">I also trace live problems with CloudWatch and write the technical designs the team plans and builds from. This code belongs to the company, so it isn't public. The <a className="link" href="#lab">lab above</a> is my own code and works on the same kinds of problems.</p>
    </div>
  );
}
