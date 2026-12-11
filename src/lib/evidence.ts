import type { SnapshotStory } from "@/types/snapshot";
import { getDomainFromUrl, isImageUrl } from "./minor-constants";

export type EvidenceKind = "link" | "github" | "document" | "app";

export interface EvidenceLink {
  title: string;
  url: string;
  kind: EvidenceKind;
  label: string;
  source: string;
}

export interface EvidenceImage {
  url: string;
  caption: string | null;
}

export interface StoryEvidence {
  links: EvidenceLink[];
  images: EvidenceImage[];
}

const KIND_LABELS: Record<EvidenceKind, string> = {
  link: "Link",
  github: "GitHub",
  document: "Document",
  app: "Demo",
};

export function normalizeEvidenceUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (url.startsWith("/")) return url;
  if (/^https?:\/\//i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
  return `https://${url}`;
}

function fileExtension(url: string): string | null {
  const match = url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i);
  return match ? match[1].toUpperCase() : null;
}

function evidenceLabel(kind: EvidenceKind, url: string): string {
  if (url.startsWith("/")) return fileExtension(url) ?? KIND_LABELS.document;
  if (/^https?:\/\/(www\.)?(github\.com|gist\.github\.com)\//i.test(url)) return KIND_LABELS.github;
  return KIND_LABELS[kind];
}

function evidenceSource(url: string): string {
  return url.startsWith("/") ? "bestand" : getDomainFromUrl(url);
}

export function collectStoryEvidence(story: SnapshotStory): StoryEvidence {
  const raw: Array<{ title: string; url: string; kind: EvidenceKind }> = story.evidence.map((e) => ({
    title: e.title,
    url: e.url,
    kind: e.type,
  }));
  const images: EvidenceImage[] = [];
  const p = story.presentationData;
  if (p) {
    if (p.demoUrl) raw.push({ title: p.demoTitle || "Demo", url: p.demoUrl, kind: "app" });
    for (const l of [...(p.links ?? []), ...(p.websites ?? [])]) {
      raw.push({ title: l.title || l.name || "", url: l.url, kind: "link" });
    }
    for (const d of p.documents ?? []) raw.push({ title: d.title, url: d.url, kind: "document" });
    for (const img of p.images ?? []) images.push({ url: img.url, caption: img.caption?.trim() || null });
  }

  const seen = new Set<string>();
  const links: EvidenceLink[] = [];
  const allImages: EvidenceImage[] = [];

  for (const img of images) {
    const url = normalizeEvidenceUrl(img.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    allImages.push({ url, caption: img.caption });
  }

  for (const item of raw) {
    const url = normalizeEvidenceUrl(item.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const title = item.title.trim();
    if (isImageUrl(url)) {
      allImages.push({ url, caption: title || null });
      continue;
    }
    links.push({
      title: title || getDomainFromUrl(url),
      url,
      kind: item.kind,
      label: evidenceLabel(item.kind, url),
      source: evidenceSource(url),
    });
  }

  return { links, images: allImages };
}
