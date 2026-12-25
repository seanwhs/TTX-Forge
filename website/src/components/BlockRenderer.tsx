// Renders the shared block model (same shapes as the docx generator) as HTML.
// Rigor-mode filtering happens here: Applied shows narrative + keyboxes; Analytical
// adds tables/callouts; Deep-Dive adds pitfalls and everything else.
import type { Block } from "../lib/api";
import { InlineText } from "./InlineText";

export type RigorMode = "applied" | "analytical" | "deepdive";

export function blockVisible(b: Block, mode: RigorMode): boolean {
  switch (b.type) {
    case "pitfall":
      return mode === "deepdive";
    case "table":
    case "callout":
      return mode !== "applied";
    case "keybox":
    case "figure":
    case "lab":
    case "para":
    case "list":
    case "h1":
    case "h2":
    case "h3":
      return true;
    default:
      return true;
  }
}

function Figure({ src, caption }: { src: string; caption?: string }) {
  return (
    <figure className="my-6 text-center">
      <img
        src={`${import.meta.env.BASE_URL}assets/${src}`}
        alt={caption ?? "figure"}
        loading="lazy"
        className="mx-auto max-w-full h-auto rounded-xl border border-slate-200"
      />
      {caption && <figcaption className="mt-2 text-xs italic text-ink-soft">{caption}</figcaption>}
    </figure>
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h1":
      return <h2 className="font-display mt-10 text-2xl font-bold text-brand-700">{block.text}</h2>;
    case "h2":
      return <h3 className="font-display mt-8 text-xl font-bold text-brand-600">{block.text}</h3>;
    case "h3":
      return <h4 className="font-display mt-6 text-lg font-bold text-ink">{block.text}</h4>;
    case "para":
      return (
        <p>
          <InlineText text={block.text ?? ""} />
        </p>
      );
    case "list":
      if (block.ordered) {
        return (
          <ol>
            {(block.items ?? []).map((it, i) => (
              <li key={i}><InlineText text={it} /></li>
            ))}
          </ol>
        );
      }
      return (
        <ul>
          {(block.items ?? []).map((it, i) => (
            <li key={i}><InlineText text={it} /></li>
          ))}
        </ul>
      );
    case "keybox":
      return (
        <div className="my-5 rounded-xl border border-brand-500 bg-brand-50/60 p-4">
          <div className="font-display font-bold text-brand-700">{block.title}</div>
          {(block.paras ?? []).map((p, i) => (
            <p key={i} className="mt-2 text-sm"><InlineText text={p} /></p>
          ))}
        </div>
      );
    case "callout":
      return (
        <div
          className={
            block.variant === "trap"
              ? "my-5 rounded-xl border border-red-300 bg-red-50 p-4"
              : "my-5 rounded-xl border border-green-300 bg-green-50 p-4"
          }
        >
          <div className={block.variant === "trap" ? "font-display font-bold text-red-700" : "font-display font-bold text-green-700"}>
            {block.title}
          </div>
          {(block.paras ?? []).map((p, i) => (
            <p key={i} className="mt-2 text-sm"><InlineText text={p} /></p>
          ))}
        </div>
      );
    case "table":
      return (
        <div className="my-6 overflow-x-auto">
          <div className="mb-1 text-xs font-bold text-ink-soft">{block.caption}</div>
          <table>
            <thead>
              <tr>
                {(block.headers ?? []).map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(block.rows ?? []).map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci}><InlineText text={c} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "figure":
      return <Figure src={block.src ?? ""} caption={block.caption} />;
    case "pitfall":
      return (
        <div className="my-6 overflow-hidden rounded-xl border border-brand-500">
          <div className="bg-brand-500 px-4 py-2 font-display font-bold text-white">{block.title}</div>
          <div className="space-y-3 bg-white p-4 text-sm">
            {[["The trap", block.setup], ["Your task", block.task], ["Guided steps", block.steps], ["Self-check", block.selfcheck], ["Answer", block.answer]].map(
              ([label, value], i) =>
                value ? (
                  <p key={i}>
                    <strong className="text-brand-600">{label}.</strong> <InlineText text={value} />
                  </p>
                ) : null,
            )}
          </div>
        </div>
      );
    case "lab":
      return (
        <div className="my-6 rounded-xl border border-teal-500 bg-teal-500/5 p-4">
          <div className="font-display font-bold text-teal-600">{block.title}</div>
          {(block.paras ?? []).map((p, i) => (
            <p key={i} className="mt-2 text-sm"><InlineText text={p} /></p>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function BlockList({ blocks, mode }: { blocks: Block[]; mode: RigorMode }) {
  return (
    <>
      {blocks.filter((b) => blockVisible(b, mode)).map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </>
  );
}
