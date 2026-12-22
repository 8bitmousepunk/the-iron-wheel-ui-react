import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, Outlet, useParams, useMatch } from 'react-router';
import { useAppDispatch, useAppSelector } from '../store';
import { beginVisit, leaveVisit, loadVisit, saveSheet, revertSheet } from './character-visit.slice';
import { loadRoster } from '../characters/roster.slice';
import { characterPortraitUrl } from '../characters/character-portrait';
import { Header } from '../header/Header';
import { ThemeButton } from '../theme-button/ThemeButton';
import type { Character } from '../characters/characters.model';
import './character-layout.css';
import { derivePatch } from '../character-sheet/character-sheet.service';
function Profile({ character }: { character: Character }) {
  const [failed, setFailed] = useState(false);
  const portrait = characterPortraitUrl(character.imageUrl);
  return (
    <div className="info-section">
      {!failed && portrait && (
        <div className="character-image">
          <img src={portrait} alt="" onError={() => setFailed(true)} />
        </div>
      )}
      <div className="character-name">{character.name}</div>
      <div className="character-age">{character.age} y.o.</div>
      <div className="info-table">
        <table>
          <tbody>
            {(['virtue', 'vice', 'concept'] as const).map((key) => (
              <tr key={key}>
                <td className="info-table-label">{key[0].toUpperCase() + key.slice(1)}</td>
                <td className="info-table-value">{character[key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export function CharacterLayout() {
  const { id = '' } = useParams();
  const view = useMatch('/:id/inventory') ? 'inventory' : 'sheet';
  const dispatch = useAppDispatch();
  const visit = useAppSelector((state) => state.visit);
  const records = useAppSelector((state) => state.roster.records);
  useEffect(() => {
    const request = dispatch(loadRoster());
    return () => request.abort();
  }, [dispatch]);
  useLayoutEffect(() => {
    const action = beginVisit(id, view);
    const controller = new AbortController();
    dispatch(action);
    void dispatch(loadVisit(action.payload, controller.signal));
    return () => {
      controller.abort();
      dispatch(leaveVisit(action.payload.visitId));
    };
  }, [dispatch, id, view]);
  const current = visit.visit?.id === id && visit.visit.view === view;
  const character = current ? visit.draft : null;
  const dirty = current && view === 'sheet' && Object.keys(derivePatch(visit.saved, visit.draft)).length > 0;
  return (
    <div className="character-sheet-wrapper">
      <div className="header">
        <div className="header-content">
          <Link to="/" aria-label="Roster home">
            <Header />
          </Link>
        </div>
      </div>
      <div className="navigation">
        <div className="navigation-section">
          <ul className="navigation-items">
            <li className="navigation-item">
              <Link to="/">Roster</Link>
            </li>
            {records.map((record) => (
              <li className="navigation-item" key={record.id}>
                <Link
                  to={`/${encodeURIComponent(record.id)}`}
                  className={id === record.id ? 'active' : ''}
                  aria-current={id === record.id ? 'page' : undefined}
                >
                  {record.name} · {record.playerName}
                </Link>
              </li>
            ))}
          </ul>
          <div className="controls">
            {current &&
              view === 'sheet' &&
              (visit.status === 'saving' ? (
                <span role="status">Saving…</span>
              ) : visit.status === 'refreshing' ? (
                <span role="status">Refreshing sheet…</span>
              ) : visit.status === 'refresh-failed' ? (
                <button type="button" className="control" onClick={() => dispatch(saveSheet(true))}>
                  Reload sheet
                </button>
              ) : (
                dirty && (
                  <>
                    <button type="button" className="control" onClick={() => dispatch(saveSheet())}>
                      {visit.status === 'write-failed' ? 'Retry save' : 'Save'}
                    </button>
                    <button
                      type="button"
                      className="control"
                      onClick={() => dispatch(revertSheet())}
                    >
                      Revert
                    </button>
                  </>
                )
              ))}
            <ThemeButton />
          </div>
        </div>
      </div>
      <div className="info">
        {character && <Profile key={visit.visit!.visitId} character={character} />}
      </div>
      <div className="sheet">
        {current && view === 'sheet' && visit.status === 'write-failed' && (
          <p className="loader" role="alert">
            Could not save your changes. Retry the save or revert your edits.
          </p>
        )}
        {current && view === 'sheet' && visit.status === 'refresh-failed' && (
          <p className="loader" role="alert">
            Changes were saved, but the sheet could not be refreshed. Reload the sheet to continue
            editing.
          </p>
        )}
        {character ? (
          <Outlet key={visit.visit!.visitId} />
        ) : current && visit.status === 'unavailable' ? (
          <div className="loader">
            <p role="alert">This character {view} is unavailable.</p>
            <Link to="/">Return to roster</Link>
          </div>
        ) : (
          <p className="loader" role="status">
            Loading character {view}…
          </p>
        )}
      </div>
    </div>
  );
}
