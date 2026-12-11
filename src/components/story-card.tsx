import { collectStoryEvidence, type StoryEvidence } from "@/lib/evidence";
import type { SnapshotCriterion, SnapshotStory } from "@/types/snapshot";
import { StatusBadge, TypeBadge } from "./badges";

function CriteriaList({ title, items }: { title: string; items: SnapshotCriterion[] }) {
  if (items.length === 0) return null;
  const done = items.filter((c) => c.isCompleted).length;
  return (
    <details className="group border-t border-white/10 py-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm text-zinc-200">
        <span>{title}</span>
        <span className="font-mono text-xs text-zinc-400">
          {done}/{items.length}
        </span>
      </summary>
      <ul className="mt-2 space-y-2">
        {items.map((c, i) => (
          <li key={i} className={`flex gap-2 text-sm ${c.indent ? "ml-6" : ""}`}>
            <span aria-hidden className={c.isCompleted ? "text-brand" : "text-zinc-500"}>
              {c.isCompleted ? "✓" : "○"}
            </span>
            <span className={c.isCompleted ? "text-zinc-200" : "text-zinc-400"}>
              {c.text}
              <span className="sr-only">{c.isCompleted ? " (voldaan)" : " (niet voldaan)"}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function EvidenceSection({ evidence, storyTitle }: { evidence: StoryEvidence; storyTitle: string }) {
  const { links, images } = evidence;
  if (links.length === 0 && images.length === 0) {
    return <p className="mt-4 text-xs text-zinc-500">Geen bewijsmateriaal toegevoegd</p>;
  }
  return (
    <section aria-label={`Bewijsmateriaal bij ${storyTitle}`} className="mt-4">
      <h5 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
        Bewijsmateriaal <span className="text-zinc-500">({links.length + images.length})</span>
      </h5>
      {images.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img) => (
            <li key={img.url}>
              <a
                href={img.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-lg border border-white/10 transition-colors hover:border-brand"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.caption || storyTitle}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              </a>
              {img.caption && <p className="mt-1 text-xs text-zinc-400">{img.caption}</p>}
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <ul className="mt-2 divide-y divide-white/10">
          {links.map((e) => (
            <li key={e.url}>
              <a
                href={e.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link flex min-h-11 items-center gap-3 py-2 text-sm"
              >
                <span className="inline-flex min-h-6 w-20 shrink-0 items-center justify-center rounded-full bg-white/5 font-mono text-[11px] text-zinc-300">
                  {e.label}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-brand underline-offset-4 group-hover/link:underline">
                    {e.title}
                  </span>
                  <span className="block truncate text-xs text-zinc-500">{e.source}</span>
                </span>
                <span aria-hidden className="text-zinc-500 group-hover/link:text-brand">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function StoryCard({ story }: { story: SnapshotStory }) {
  const evidence = collectStoryEvidence(story);

  return (
    <article className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <TypeBadge code={story.storyTypeCode} number={story.storyNumber} />
        <StatusBadge status={story.status} />
        {story.learningOutcomes.map((lu) => (
          <span key={lu} className="inline-flex min-h-7 items-center rounded-full bg-white/5 px-3 text-xs text-zinc-300">
            LU {lu}
          </span>
        ))}
      </div>
      <h4 className="mt-3 text-base font-semibold text-white">{story.title}</h4>
      {(story.asA || story.iWant || story.soThat) && (
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {story.asA && (
            <>
              Als <strong className="font-medium text-white">{story.asA}</strong>{" "}
            </>
          )}
          {story.iWant && (
            <>
              wil ik <strong className="font-medium text-white">{story.iWant}</strong>{" "}
            </>
          )}
          {story.soThat && (
            <>
              zodat <strong className="font-medium text-white">{story.soThat}</strong>
            </>
          )}
        </p>
      )}
      {story.presentationData?.summary && (
        <p className="mt-2 text-sm text-zinc-400">{story.presentationData.summary}</p>
      )}

      <EvidenceSection evidence={evidence} storyTitle={story.title} />

      <div className="mt-4">
        <CriteriaList title="Acceptatiecriteria" items={story.acceptanceCriteria} />
        <CriteriaList title="Kwaliteitscriteria" items={story.qualityCriteria} />
      </div>
    </article>
  );
}
