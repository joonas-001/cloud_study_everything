const skill = process.env.NEXT_PUBLIC_ENTRY_SKILL;
const version = process.env.NEXT_PUBLIC_ENTRY_VERSION;
export const learningEntry = skill && version ? {
  skill_id: skill,
  skill_version: version,
} : null;
