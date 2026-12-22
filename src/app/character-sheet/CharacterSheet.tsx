import { Link } from 'react-router';
import { useAppSelector } from '../store';
import { Stats } from './stats/Stats';
import { StatsAdditional } from './stats-additional/StatsAdditional';
import { Merits } from './merits/Merits';
import { SkillSet } from './skill-set/SkillSet';
import './character-sheet.css';
export function CharacterSheet() {
  const status = useAppSelector((state) => state.visit.status);
  const character = useAppSelector((state) => state.visit.draft);
  if (!character) return null;
  return (
    <>
      <Link className="inventory-link" to={`/${encodeURIComponent(character.id)}/inventory`}>
        Inventory
      </Link>
      <div className="sheet-wrapper" inert={status !== 'ready' && status !== 'write-failed'}>
        <div className="section">
          <div className="section-row">
            <div className="section-column stats">
              <Stats character={character} />
            </div>
            <div className="section-column merits">
              <Merits character={character} />
            </div>
            <div className="section-column">
              <StatsAdditional character={character} />
            </div>
          </div>
        </div>
        {(['attributes', 'skills'] as const).map((field) => (
          <section className={`section ${field}`} key={field}>
            <h3 className="section-header">{field[0].toUpperCase() + field.slice(1)}</h3>
            <div className="section-row">
              {(['mental', 'physical', 'social'] as const).map((group) => (
                <div className="section-column" key={group}>
                  <SkillSet
                    skillSet={character[field]?.[group]}
                    group={field === 'skills' ? group : undefined}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
