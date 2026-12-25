const TOKENS = /(\/\/.*|#(?=\s).*)|('[^']*'|"[^"]*"|`[^`]*`)|\b(await|return|if|for|in|is|not|or|continue|const|new|this|None|CREATE|TABLE|NOT|NULL|DEFAULT|CONSTRAINT|PRIMARY|FOREIGN|KEY|REFERENCES|ON|DELETE|CASCADE|WORKDIR|COPY|RUN|FROM)\b/g;
const styles = ["text-muted", "text-signal", "font-semibold text-accent"];

/** Light colouring for the short excerpts on this page. It isn't a full syntax highlighter. */
export function Code({ children }: { children: string }) {
  const parts = [];
  let last = 0;
  for (const match of children.matchAll(TOKENS)) {
    parts.push(children.slice(last, match.index));
    parts.push(<span key={match.index} className={styles[match.slice(1).findIndex(Boolean)]}>{match[0]}</span>);
    last = match.index + match[0].length;
  }
  parts.push(children.slice(last));
  return <code>{parts}</code>;
}
