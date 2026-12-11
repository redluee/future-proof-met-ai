import { describe, expect, it } from "bun:test";
import type { SnapshotStory } from "@/types/snapshot";
import { collectStoryEvidence, normalizeEvidenceUrl } from "./evidence";

function story(overrides: Partial<SnapshotStory> = {}): SnapshotStory {
  return {
    storyTypeCode: "US",
    storyNumber: "US 1.0",
    title: "Story",
    asA: null,
    iWant: null,
    soThat: null,
    learningOutcomes: [2],
    status: "done",
    orderIndex: 0,
    presentationData: null,
    acceptanceCriteria: [],
    qualityCriteria: [],
    evidence: [],
    ...overrides,
  };
}

describe("normalizeEvidenceUrl", () => {
  it("adds https to a bare domain and keeps absolute and site paths", () => {
    expect(normalizeEvidenceUrl("minor.stevenheijn.nl")).toBe("https://minor.stevenheijn.nl");
    expect(normalizeEvidenceUrl(" https://github.com/a ")).toBe("https://github.com/a");
    expect(normalizeEvidenceUrl("/minor/minor_x.pdf")).toBe("/minor/minor_x.pdf");
  });

  it("drops empty and non-http schemes", () => {
    expect(normalizeEvidenceUrl("  ")).toBeNull();
    expect(normalizeEvidenceUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("collectStoryEvidence", () => {
  it("splits images from links and labels each link", () => {
    const result = collectStoryEvidence(
      story({
        evidence: [
          { type: "document", title: "Screenshot", url: "/minor/minor_a.png" },
          { type: "document", title: "Verslag", url: "/minor/minor_b.pdf" },
          { type: "link", title: "Repo", url: "https://github.com/x/y" },
          { type: "app", title: "", url: "minor.stevenheijn.nl" },
        ],
      }),
    );
    expect(result.images).toEqual([{ url: "/minor/minor_a.png", caption: "Screenshot" }]);
    expect(result.links.map((l) => [l.title, l.label, l.source])).toEqual([
      ["Verslag", "PDF", "bestand"],
      ["Repo", "GitHub", "github.com"],
      ["minor.stevenheijn.nl", "Demo", "minor.stevenheijn.nl"],
    ]);
  });

  it("merges presentation links and removes duplicates", () => {
    const result = collectStoryEvidence(
      story({
        evidence: [{ type: "link", title: "Site", url: "https://example.com" }],
        presentationData: {
          demoUrl: "https://example.com",
          links: [{ url: "https://docs.example.com", name: "Docs" }],
          images: [{ url: "/minor/minor_c.jpg", caption: "Demo" }],
        },
      }),
    );
    expect(result.links.map((l) => l.url)).toEqual(["https://example.com", "https://docs.example.com"]);
    expect(result.images).toEqual([{ url: "/minor/minor_c.jpg", caption: "Demo" }]);
  });
});
