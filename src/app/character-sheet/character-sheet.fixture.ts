import { Character, HealthPoint } from '../characters';

export function sheetFixture(id = 'rowan'): Character {
  return {
    id,
    name: 'Rowan',
    playerName: 'Morgan',
    age: 28,
    virtue: 'Loyal',
    vice: 'Reckless',
    concept: 'Scout',
    health: [HealthPoint.Healthy, HealthPoint.Healthy],
    maxHealth: 2,
    willpower: 4,
    maxWillpower: 4,
    integrity: 7,
    maxIntegrity: 7,
    size: 5,
    speed: 9,
    defense: 3,
    initiative: 5,
    armor: { melee: 0, ranged: 0 },
    merits: [{ name: 'Contacts', level: 1 }],
    beats: 4,
    experience: 8,
    inventory: [],
    attributes: {
      mental: { intelligence: 2, wits: 2, resolve: 2 },
      physical: { strenght: 2, dextery: 3, stamina: 2 },
      social: { presence: 2, manipulation: 2, composure: 2 },
    },
    skills: {
      mental: {
        academics: 0,
        computer: 0,
        crafts: 0,
        investigation: 0,
        medicine: { level: 1, specification: 'First aid' },
        occult: 0,
        politics: 0,
        science: 0,
      },
      physical: {
        athletics: 1,
        brawl: 0,
        drive: 0,
        firearms: 0,
        larceny: 0,
        stealth: 1,
        survival: 1,
        weaponry: 0,
      },
      social: {
        animalKen: 0,
        empathy: 0,
        expression: 0,
        intimidation: 0,
        persuasion: 0,
        socialize: 0,
        streetwise: 0,
        subterfuge: 0,
      },
    },
  };
}

export function sparseFixture(id = 'sparse'): Character {
  return {
    ...sheetFixture(id),
    skills: {
      mental: { medicine: { level: 1, specification: 'First aid' } },
    } as Character['skills'],
    armor: { melee: 0 } as Character['armor'],
  };
}

export function compactFixture(id = 'rowan') {
  const { name, playerName, imageUrl } = sheetFixture(id);
  return { id, name, playerName, imageUrl };
}
