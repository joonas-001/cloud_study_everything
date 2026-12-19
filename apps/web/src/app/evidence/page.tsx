import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { learningEntry } from "@/lib/learning-entry";
import { EvidenceCenter } from "@/components/evidence-center";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "学习记录" };

// Only read public citation fields from the selected package at build time.
function citations(skill: string, version: string) {
  if (![skill, version].every(value => /^[\w-][\w.-]*$/.test(value))) return [];
  const file = resolve(process.cwd(), "../../skill-packs", skill, "versions", version, "sources/catalog.yaml");
  try {
    const catalog = readFileSync(file, "utf8");
    if (catalog.match(/^skill_id: (.+)$/m)?.[1] !== skill ||
        catalog.match(/^skill_version: (.+)$/m)?.[1] !== version) return [];
    const sources = catalog.split(/^sources:\s*$/m)[1]?.split(/^\S/m)[0] ?? "";
    return sources.split(/^  - id: /m).slice(1).flatMap(block => {
      const id = block.split(/\r?\n/)[0].trim();
      const title = block.match(/^    title: (.+)$/m)?.[1].replace(/^"(.*)"$/, "$1");
      const url = block.match(/^    url: (https:\/\/\S+)$/m)?.[1];
      return title ? [{ id, title, url }] : [];
    });
  } catch {
    return [];
  }
}

export default function EvidencePage() {
  return (
    <main id="main-content" tabIndex={-1} className="page evidence-page">
      <PageHeader title="学习记录" />
      {learningEntry ? (
        <EvidenceCenter skillId={learningEntry.skill_id} skillVersion={learningEntry.skill_version}
          sources={citations(learningEntry.skill_id, learningEntry.skill_version)} />
      ) : <p>学习入口待补，请核对技能和版本。</p>}
    </main>
  );
}
