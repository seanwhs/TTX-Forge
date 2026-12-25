// Renders the single-source inline markup: **bold**, *italic*, `code`.
import * as React from "react";

export function InlineText({ text, className }: { text: string; className?: string }) {
  const nodes: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  const push = (t: string) => {
    if (t) nodes.push(<React.Fragment key={key++}>{t}</React.Fragment>);
  };
  while ((m = re.exec(text)) !== null) {
    push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("**")) nodes.push(<strong key={key++}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) nodes.push(<code key={key++}>{t.slice(1, -1)}</code>);
    else nodes.push(<em key={key++}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  push(text.slice(last));
  return <span className={className}>{nodes}</span>;
}
