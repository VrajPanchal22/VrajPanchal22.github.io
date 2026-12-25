import { CalendarCheck } from "lucide-react";
import { useState } from "react";
import { useSaved } from "../../lib/useSaved";
import { AppHeader, mainButton, step } from "./parts";

const days = [["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"]];
const times = ["9:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
const taken = new Set(["Mon 10:00", "Mon 14:00", "Mon 15:00", "Tue 9:00", "Tue 12:00", "Wed 11:00", "Wed 16:00", "Wed 17:00"]);

export function Booking({ name }: { name: string }) {
  const [mine, save] = useSaved<string[]>("booking", []);
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState("");
  const [message, setMessage] = useState("");
  const slot = `${days[day][0]} ${pick}`;
  const isMine = mine.includes(slot);

  const confirm = () => {
    save(isMine ? mine.filter((m) => m !== slot) : [...mine, slot]);
    setMessage(isMine ? "Booking cancelled." : `Booked: ${days[day][1]} at ${pick}.`);
    setPick("");
  };

  return (
    <>
      <AppHeader name={name} icon={<CalendarCheck className="size-5" />}>
        <span data-box style={step(1)} className="flex h-9 items-center rounded-lg bg-[var(--app-soft)] px-3 text-[0.95rem] font-semibold text-[var(--app)]"><span data-value>{mine.length} booked</span></span>
      </AppHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4">
        <div role="group" aria-label="Day" className="grid grid-cols-3 gap-2.5">
          {days.map(([short, long], i) => (
            <button key={short} type="button" data-box style={step(i + 2)} aria-pressed={i === day} onClick={() => { setDay(i); setPick(""); setMessage(""); }} className={`h-10 min-w-0 rounded-lg border font-semibold max-[22rem]:text-[0.8rem] ${i === day ? "border-[var(--app)] bg-[var(--app-soft)] text-[var(--app)]" : "border-[var(--app-line)]"}`}><span data-text style={step(i + 2)}>{long}</span></button>
          ))}
        </div>
        <div role="group" aria-label="Time" className="grid min-h-0 flex-1 grid-cols-4 gap-2 sm:gap-2.5">
          {times.map((time, i) => {
            const id = `${days[day][0]} ${time}`;
            const busy = taken.has(id);
            const own = mine.includes(id);
            return (
              <button key={time} type="button" data-box style={step(i / 2 + 4)} disabled={busy} aria-pressed={pick === time} onClick={() => { setPick(time); setMessage(""); }} className={`min-w-0 rounded-lg border text-[0.95rem] font-semibold leading-tight tabular-nums ${pick === time ? "border-[var(--app)] bg-[var(--app)] text-white" : own ? "border-[var(--app)] bg-[var(--app-soft)] text-[var(--app)]" : busy ? "border-transparent bg-[var(--app-line)] text-[var(--app-muted)]" : "border-[var(--app-line)]"}`}>
                <span data-value style={step(i / 2)}>{time}<span className="block text-[0.8rem] font-medium">{own ? "Yours" : busy ? "Taken" : "Free"}</span></span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-t border-[var(--app-line)] px-4">
        <p role="status" className="text-[0.95rem] font-semibold leading-tight"><span data-value style={step(3)}>{message || (pick ? `${days[day][1]} at ${pick}` : "Pick a free time")}</span></p>
        <button type="button" data-box style={step(8)} onClick={confirm} disabled={!pick} className={`${mainButton} h-10 shrink-0 px-4 disabled:opacity-45`}><span data-text style={step(8)}>{pick && isMine ? "Cancel it" : "Book it"}</span></button>
      </div>
    </>
  );
}
