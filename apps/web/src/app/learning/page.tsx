import { learningEntry } from "@/lib/learning-entry";
import { LearningDashboard } from "@/components/learning-dashboard";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "我的学习" };

export default async function LearningPage({ searchParams }: {
  searchParams: Promise<{ run?: string | string[]; task?: string | string[]; skill?: string; version?: string; review?: string }>;
}) {
  const { run, task, skill, version, review } = await searchParams;
  const scoped = review === "1" && typeof run === "string" && typeof task === "string" &&
    typeof skill === "string" && typeof version === "string" && skill && version;
  const entry = scoped ? { skill_id: skill, skill_version: version } : learningEntry;
  const localExample = (process.env.CLOUD_STUDY_DEPLOYMENT_MODE ?? "local") === "local" &&
    [run, task, skill, version, review].every(value => value === undefined);
  return (
    <main id="main-content" tabIndex={-1} className="page learning-page">
      <PageHeader
        title="我的学习"
      />
      {entry ? <LearningDashboard
        key={JSON.stringify([entry.skill_id, entry.skill_version, run, task, review, localExample])}
        localExample={localExample}
        skillId={entry.skill_id}
        skillVersion={entry.skill_version}
        reviewRequest={Boolean(scoped)}
        resumeRunId={typeof run === "string" ? run : undefined}
        resumeTaskId={typeof task === "string" ? task : undefined}
      /> : <p>学习入口待补，请核对技能和版本。</p>}
    </main>
  );
}
