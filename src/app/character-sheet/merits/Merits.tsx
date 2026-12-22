import { useAppDispatch } from '../../store';
import { editSheet } from '../../character-layout/character-visit.slice';
import { Character } from '../../characters/characters.model';
import { SkillLevel } from '../skill-level/SkillLevel';
import './merits.css';
export function Merits({ character }: { character: Character }) {
  const dispatch = useAppDispatch();
  return (
    <div className="merits-wrapper">
      <h3 className="merits-header">Merits</h3>
      <ul className="merits-list">
        {character.merits.map((merit, i) => (
          <li key={i} className="merit-item">
            <SkillLevel
              title={merit.name}
              level={merit.level}
              onSelect={(index) => dispatch(editSheet({ kind: 'merit', meritIndex: i, index }))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
