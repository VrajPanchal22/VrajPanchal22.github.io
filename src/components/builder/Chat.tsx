import { MessageCircle, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSaved } from "../../lib/useSaved";
import { AppHeader, mainButton, step } from "./parts";

interface Message { mine: boolean; text: string }
const questions = ["Are you open today?", "Do you deliver?"];

/** Ready-made answers. There is no person or AI on the other side, and the app says so. */
const answer = (text: string) =>
  /open|hour|time/i.test(text) ? "Yes, we're open until 6 pm today."
    : /deliver|ship/i.test(text) ? "We do. Most orders arrive in two days."
      : /price|cost|how much/i.test(text) ? "Prices start at $8. Which item do you like?"
        : /^(hi|hello|hey)\b/i.test(text) ? "Hello! How can we help?"
          : "Thanks, we've saved your message.";

export function Chat({ name }: { name: string }) {
  const [messages, save] = useSaved<Message[]>("chat", []);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [messages, typing]);
  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => {
      setTyping(false);
      save([...messages, { mine: false, text: answer(messages[messages.length - 1].text) }]);
    }, 900);
    return () => clearTimeout(timer);
  }, [typing]);

  const send = (value: string) => {
    if (!value.trim() || typing) return;
    save([...messages.slice(-18), { mine: true, text: value.trim() }]);
    setText("");
    setTyping(true);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(text); };

  return (
    <>
      <AppHeader name={name} icon={<MessageCircle className="size-5" />}>
        <span data-box style={step(1)} className="flex h-9 items-center gap-2 rounded-lg bg-[var(--app-soft)] px-3 text-[0.95rem] font-semibold text-[var(--app)]"><span data-text style={step(1)}>Sample replies</span></span>
      </AppHeader>
      <div ref={list} role="log" aria-label="Messages" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 sm:p-4">
        <p data-box style={step(2)} className="max-w-[80%] self-start rounded-2xl rounded-bl-md bg-[var(--app-soft)] px-3.5 py-2 leading-snug"><span data-text style={step(3)}>Welcome! Ask us anything.</span></p>
        {!messages.length && (
          <div className="mt-1 flex flex-wrap justify-end gap-2">
            {questions.map((q, i) => <button key={q} type="button" data-box style={step(i + 4)} onClick={() => send(q)} className="rounded-2xl border border-[var(--app)] px-3.5 py-2 font-medium leading-snug text-[var(--app)]"><span data-text style={step(i + 4)}>{q}</span></button>)}
          </div>
        )}
        {messages.map((msg, i) => <p key={i} className={`max-w-[80%] rounded-2xl px-3.5 py-2 leading-snug [overflow-wrap:anywhere] ${msg.mine ? "self-end rounded-br-md bg-[var(--app)] text-white" : "self-start rounded-bl-md bg-[var(--app-soft)]"}`}>{msg.text}</p>)}
        {typing && <p className="self-start rounded-2xl bg-[var(--app-soft)] px-3.5 py-2 leading-snug text-[var(--app-muted)]">Typing…</p>}
      </div>
      <form onSubmit={submit} className="flex h-16 shrink-0 items-center gap-2.5 border-t border-[var(--app-line)] px-3 sm:px-4">
        <input data-box style={step(6)} value={text} onChange={(e) => setText(e.target.value)} maxLength={120} aria-label="Your message" placeholder="Write a message" className="h-10 min-w-0 flex-1 rounded-lg border border-[var(--app-line)] bg-transparent px-3 placeholder:text-[var(--app-muted)]" />
        <button data-box style={step(7)} aria-label="Send" className={`${mainButton} grid size-10 shrink-0 place-items-center`}><SendHorizontal className="size-5" aria-hidden="true" /></button>
      </form>
    </>
  );
}
