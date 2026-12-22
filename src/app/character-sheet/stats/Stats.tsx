import { useAppDispatch } from '../../store';
import { editSheet } from '../../character-layout/character-visit.slice';
import { Character, HealthPoint } from '../../characters/characters.model';
import { Icon } from '../../icon/Icon';
import { Icon as IconName } from '../../icons';
import './stats.css';
const healthIcons = {
  [HealthPoint.Healthy]: IconName.PointFilled,
  [HealthPoint.Bashing]: IconName.PointCrossed,
  [HealthPoint.Lethal]: IconName.Lethal,
  [HealthPoint.Agravated]: IconName.Agravated,
};
export function Stats({ character }: { character: Character }) {
  const dispatch = useAppDispatch();
  return (
    <div className="stats-wrapper">
      <div className="health">
        <div className="label">Health ({character.maxHealth} boxes)</div>
        <div className="value">
          {character.health.map((point, i) => (
            <button
              className="value-icon icon-control"
              key={i}
              type="button"
              aria-label={`Health ${i + 1}: ${point}`}
              onClick={() => dispatch(editSheet({ kind: 'health', index: i }))}
            >
              <Icon name={healthIcons[point]} />
            </button>
          ))}
        </div>
      </div>
      {(['willpower', 'integrity'] as const).map((field) => {
        const capacity = field === 'willpower' ? character.maxWillpower : character.maxIntegrity;
        const title = field[0].toUpperCase() + field.slice(1);
        return (
          <div className={field} key={field}>
            <div className="label">
              {title} ({character[field]} / {capacity})
            </div>
            <div className="value">
              {Array.from({ length: capacity }, (_, i) => (
                <button
                  type="button"
                  className="value-icon icon-control"
                  key={i}
                  aria-label={`${title} ${i + 1}`}
                  onClick={() => dispatch(editSheet({ kind: field, index: i }))}
                >
                  <Icon
                    name={i < character[field] ? IconName.PointFilled : IconName.PointCrossed}
                  />
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
