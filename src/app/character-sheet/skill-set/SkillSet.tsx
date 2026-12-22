import { useAppDispatch } from '../../store';
import { editSheet } from '../../character-layout/character-visit.slice';
import { Skill, Skills } from '../../characters/characters.model';
import { SkillLevel } from '../skill-level/SkillLevel';
import './skill-set.css';
export function SkillSet({
  skillSet,
  group,
}: {
  skillSet?: Record<string, Skill>;
  group?: keyof Skills;
}) {
  const dispatch = useAppDispatch();
  return (
    <div className="skill-set-wrapper">
      <ul className="skill-set-list">
        {Object.entries(skillSet ?? {}).map(([key, skill]) => (
          <li className="skill-set-item" key={key}>
            <SkillLevel
              title={key}
              onSelect={
                group
                  ? (index) => dispatch(editSheet({ kind: 'skill', group, key, index }))
                  : undefined
              }
              level={typeof skill === 'number' ? skill : skill.level}
              specification={typeof skill === 'number' ? undefined : skill.specification}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
