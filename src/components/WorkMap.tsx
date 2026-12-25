import { ArrowDown, ArrowLeftRight, Clock3, CreditCard, Landmark, Mail, MessageSquare, ShieldCheck, Zap, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { siAngular, siDocker, siDotnet, siNestjs, siNextdotjs, siPostgresql, siReact, siTerraform } from "simple-icons";
import { BrandIcon } from "./BrandIcons";

const outside: [LucideIcon, string][] = [[CreditCard, "Payments"], [Landmark, "Bank account linking"], [MessageSquare, "Text messages"], [Mail, "Email"], [ShieldCheck, "Identity checks"]];

function Node({ title, text, icons = [], className = "" }: { title: string; text: string; icons?: { path: string; title: string }[]; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-bg p-5 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <h4 className="text-lg font-bold leading-snug tracking-tight">{title}</h4>
        <span className="flex shrink-0 gap-2.5 pt-0.5 text-accent">{icons.map((i) => <BrandIcon key={i.title} path={i.path} className="size-5" />)}</span>
      </div>
      <p className="mt-1 text-[0.95rem] leading-snug text-muted">{text}</p>
    </div>
  );
}

const Down = () => <ArrowDown className="mx-auto my-2 size-5 text-accent" aria-hidden="true" />;

/** How the parts I work on fit together. Kept general on purpose: no company details. */
export function WorkMap() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-7">
      <div className="grid lg:grid-cols-[1fr_3.5rem_16rem]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Node title="Customer screens" text="Pages and reusable parts in React and Next.js" icons={[siReact, siNextdotjs]} />
            <Node title="Internal tools" text="Screens for the team, built in Angular" icons={[siAngular]} />
          </div>
          <Down />
          <Node title="Services and APIs" text="NestJS and .NET microservices that check each request and apply business rules the team can configure" icons={[siNestjs, siDotnet]} className="!border-accent !bg-accent-soft" />
          <Down />
          <div className="grid gap-3 sm:grid-cols-2">
            <Node title="Databases" text="Tables, migrations and stored procedures in PostgreSQL and SQL Server" icons={[siPostgresql]} />
            <Node title="Background work" text=".NET workers that react as soon as data changes" icons={[siDotnet]} />
          </div>
        </div>
        <ArrowLeftRight className="m-auto hidden size-6 text-accent lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto my-2 size-5 text-accent lg:hidden" aria-hidden="true" />
        <div className="rounded-xl border border-dashed border-muted/60 p-5">
          <h4 className="text-lg font-bold leading-snug tracking-tight">Outside services</h4>
          <p className="mt-1 text-[0.95rem] leading-snug text-muted">Connected with retries and clear error handling</p>
          <ul className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
            {outside.map(([Icon, label]) => <li key={label} className="flex items-center gap-3 font-medium"><Icon className="size-5 shrink-0 text-accent" aria-hidden="true" />{label}</li>)}
          </ul>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-xl bg-accent px-5 py-4 text-on-accent">
        <div>
          <h4 className="text-lg font-bold leading-snug tracking-tight">Running on AWS</h4>
          <p className="text-[0.95rem]">Lambda, S3, SES, SNS, Cognito, Secrets Manager and CloudWatch</p>
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-2 font-medium"><span className="flex items-center gap-2"><BrandIcon path={siDocker.path} />Docker</span><span className="flex items-center gap-2"><BrandIcon path={siTerraform.path} />Terraform</span></p>
      </div>
    </div>
  );
}

const dots = (positions: number[]) => positions.map((x) => <circle key={x} cx={x} cy="12" r="5" />);

function Timeline({ icon: Icon, label, children, muted = false }: { icon: LucideIcon; label: string; children: ReactNode; muted?: boolean }) {
  return (
    <div className={muted ? "text-muted" : "text-accent"}>
      <p className="flex items-center gap-2 font-semibold"><Icon className="size-4" aria-hidden="true" />{label}</p>
      <svg viewBox="0 0 400 24" className="mt-1.5 w-full" fill="currentColor" aria-hidden="true"><path d="M0 12H400" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />{children}</svg>
    </div>
  );
}

export function WorkResults() {
  const small = [
    { title: "Payments that recover from failures", text: "Moved payment integrations into one AWS service, with retries, central error handling and secure configuration." },
    { title: "Less work done by hand", text: "Automated the handling of bounced emails with AWS SES, SNS and Lambda." },
    { title: "Systems that are easier to support", text: "I trace live problems with CloudWatch, and write technical designs the team can plan and build from." },
  ];
  return (
    <div className="mt-12">
      <h4 className="text-2xl font-bold tracking-tight">What I changed</h4>
      <div className="mt-6 grid items-center gap-x-14 gap-y-6 border-y border-line py-8 lg:grid-cols-2">
        <div>
          <h5 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Work gets handled as it arrives</h5>
          <p className="mt-3 text-muted">I replaced scheduled syncing with event-driven processing in .NET and PostgreSQL. It cleared the backlogs and guards against handling anything twice.</p>
        </div>
        <div className="space-y-5">
          <Timeline icon={Clock3} label="Before: on a schedule, so work piled up" muted>{dots([112, 118, 124, 130, 136, 248, 254, 260, 266, 272, 378, 384, 390])}</Timeline>
          <Timeline icon={Zap} label="After: each item as it comes in">{dots([10, 41, 72, 103, 134, 165, 196, 227, 258, 289, 320, 351, 382])}</Timeline>
        </div>
      </div>
      <ul className="grid gap-x-10 gap-y-7 pt-8 md:grid-cols-3">
        {small.map((s) => <li key={s.title}><h5 className="text-lg font-bold leading-snug tracking-tight">{s.title}</h5><p className="mt-1.5 text-muted">{s.text}</p></li>)}
      </ul>
    </div>
  );
}
