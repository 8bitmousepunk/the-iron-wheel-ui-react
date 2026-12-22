import { it, expect } from 'vitest';
import { applyEdit, derivePatch } from './character-sheet.service';
import { sheetFixture } from './character-sheet.fixture';
import { HealthPoint } from '../characters/characters.model';
it('applies atomic edits with experience and produces dotted partial changes', () => {
  const baseline = sheetFixture();
  let draft = applyEdit(baseline, baseline, { kind: 'health', index: 0 });
  draft = applyEdit(draft, baseline, {
    kind: 'skill',
    group: 'mental',
    key: 'academics',
    index: 0,
  });
  draft = applyEdit(draft, baseline, { kind: 'skill', group: 'mental', key: 'medicine', index: 1 });
  draft = applyEdit(draft, baseline, { kind: 'armor', field: 'melee', delta: 1 });
  expect(derivePatch(baseline, draft)).toEqual({
    health: [HealthPoint.Bashing, HealthPoint.Healthy],
    experience: 4,
    'skills.mental.academics': 1,
    'skills.mental.medicine.level': 2,
    'armor.melee': 1,
  });
  expect(draft.skills.mental.medicine).toEqual({ level: 2, specification: 'First aid' });
  draft = applyEdit(draft, baseline, { kind: 'skill', group: 'mental', key: 'medicine', index: 1 });
  expect(draft.experience).toBe(6);
});
it('enforces capacity, advancement cost, armor floor and beat conversion', () => {
  const baseline = sheetFixture();
  let draft = applyEdit(baseline, baseline, { kind: 'armor', field: 'melee', delta: -1 });
  expect(draft.armor.melee).toBe(0);
  draft = applyEdit(draft, baseline, { kind: 'beats', index: 4 });
  draft = applyEdit(draft, baseline, { kind: 'convert' });
  expect([draft.beats, draft.experience]).toEqual([0, 9]);
  draft = applyEdit(draft, baseline, { kind: 'integrity', index: 6 });
  draft = applyEdit(draft, baseline, { kind: 'integrity', index: 6 });
  expect([draft.integrity, draft.experience]).toEqual([7, 7]);
});
it('supports sparse records, whole merit arrays, staged refunds, health cycle and limits', () => {
  const baseline = sheetFixture();
  baseline.skills = {
    mental: { academics: 0, medicine: { level: 1, specification: 'First aid' } },
  } as typeof baseline.skills;
  let draft = baseline;
  for (const expected of [
    HealthPoint.Bashing,
    HealthPoint.Lethal,
    HealthPoint.Agravated,
    HealthPoint.Healthy,
  ]) {
    draft = applyEdit(draft, baseline, { kind: 'health', index: 0 });
    expect(draft.health[0]).toBe(expected);
  }
  draft = applyEdit(draft, baseline, { kind: 'merit', meritIndex: 0, index: 1 });
  expect(derivePatch(baseline, draft)).toEqual({
    experience: 7,
    merits: [{ name: 'Contacts', level: 2 }],
  });
  draft = applyEdit(draft, baseline, { kind: 'merit', meritIndex: 0, index: 1 });
  expect(derivePatch(baseline, draft)).toEqual({});
  draft = applyEdit(draft, baseline, { kind: 'willpower', index: 3 });
  expect(draft.willpower).toBe(3);
  const insufficient = { ...draft, experience: 0 };
  expect(
    applyEdit(insufficient, baseline, {
      kind: 'skill',
      group: 'mental',
      key: 'medicine',
      index: 1,
    }),
  ).toBe(insufficient);
  expect(
    applyEdit(draft, baseline, { kind: 'skill', group: 'social', key: 'empathy', index: 0 }),
  ).toBe(draft);
});
