import {
  Character,
  CharacterPatch,
  HealthPoint,
  Armor,
  Skill,
  Skills,
} from '../characters/characters.model';
export type Edit =
  | { kind: 'health' | 'willpower' | 'integrity' | 'beats'; index: number }
  | { kind: 'armor'; field: keyof Armor; delta: -1 | 1 }
  | { kind: 'convert' }
  | { kind: 'merit'; meritIndex: number; index: number }
  | { kind: 'skill'; group: keyof Skills; key: string; index: number };
const healthStates = Object.values(HealthPoint);
const groups = ['mental', 'physical', 'social'] as const;
function level(skill: Skill) {
  return typeof skill === 'number' ? skill : skill.level;
}
function adjustment(index: number, value: number, baseline: number) {
  if (index === value && value < 5) return 1;
  if (index === value - 1 && value > baseline) return -1;
  return 0;
}
export function derivePatch(baseline: Character | null, draft: Character | null): CharacterPatch {
  const patch: CharacterPatch = {};
  if (!baseline || !draft) return patch;
  for (const key of ['willpower', 'integrity', 'beats', 'experience'] as const)
    if (draft[key] !== baseline[key]) patch[key] = draft[key];
  if (JSON.stringify(draft.health) !== JSON.stringify(baseline.health)) patch.health = draft.health;
  if (JSON.stringify(draft.merits) !== JSON.stringify(baseline.merits)) patch.merits = draft.merits;
  for (const key of ['melee', 'ranged'] as const) {
    const value = draft.armor?.[key] ?? 0;
    if (value !== (baseline.armor?.[key] ?? 0)) patch[`armor.${key}`] = value;
  }
  for (const group of groups) {
    const initial: Record<string, Skill> = baseline.skills?.[group] ?? {};
    for (const [key, skill] of Object.entries(draft.skills?.[group] ?? {})) {
      if (initial[key] === undefined || level(initial[key]) === level(skill)) continue;
      patch[`skills.${group}.${key}${typeof skill === 'number' ? '' : '.level'}`] = level(skill);
    }
  }
  return patch;
}
export function applyEdit(draft: Character, baseline: Character, edit: Edit): Character {
  switch (edit.kind) {
    case 'health': {
      if (edit.index < 0 || edit.index >= draft.health.length) return draft;
      const health = [...draft.health];
      health[edit.index] =
        healthStates[(healthStates.indexOf(health[edit.index]) + 1) % healthStates.length];
      return { ...draft, health };
    }
    case 'willpower':
    case 'integrity':
    case 'beats': {
      const key = edit.kind,
        value = draft[key];
      const max =
        key === 'willpower' ? draft.maxWillpower : key === 'integrity' ? draft.maxIntegrity : 5;
      const cost = key === 'integrity' ? 2 : 0;
      if (edit.index === value - 1 && value > 0) return { ...draft, [key]: value - 1 };
      if (edit.index === value && value < max && draft.experience >= cost)
        return { ...draft, [key]: value + 1, experience: draft.experience - cost };
      return draft;
    }
    case 'armor':
      return draft.armor[edit.field] + edit.delta < 0
        ? draft
        : {
            ...draft,
            armor: { ...draft.armor, [edit.field]: draft.armor[edit.field] + edit.delta },
          };
    case 'convert':
      return draft.beats === 5 ? { ...draft, beats: 0, experience: draft.experience + 1 } : draft;
    case 'merit': {
      const merit = draft.merits[edit.meritIndex],
        initial = baseline.merits[edit.meritIndex];
      if (!merit || !initial) return draft;
      const delta = adjustment(edit.index, merit.level, initial.level);
      if (!delta || draft.experience < delta) return draft;
      const merits = [...draft.merits];
      merits[edit.meritIndex] = { ...merit, level: merit.level + delta };
      return { ...draft, merits, experience: draft.experience - delta };
    }
    case 'skill': {
      const skills: Record<string, Skill> = draft.skills?.[edit.group] ?? {};
      const initial: Record<string, Skill> = baseline.skills?.[edit.group] ?? {};
      const skill = skills[edit.key];
      if (skill === undefined || initial[edit.key] === undefined) return draft;
      const delta = adjustment(edit.index, level(skill), level(initial[edit.key])),
        cost = 2 * delta;
      if (!delta || draft.experience < cost) return draft;
      const updated =
        typeof skill === 'number' ? skill + delta : { ...skill, level: skill.level + delta };
      return {
        ...draft,
        experience: draft.experience - cost,
        skills: { ...draft.skills, [edit.group]: { ...skills, [edit.key]: updated } },
      };
    }
  }
}
