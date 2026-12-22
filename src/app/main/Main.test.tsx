import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { Main } from './Main';
import { createAppStore } from '../store';
import { charactersService } from '../characters/characters.service';
afterEach(cleanup);
it('distinguishes failed roster from empty and preserves duplicate names by ID', async () => {
  vi.spyOn(charactersService, 'getAll')
    .mockRejectedValueOnce(new Error('failed'))
    .mockResolvedValueOnce([
      { id: 'a', name: 'Rowan', playerName: 'Morgan' },
      { id: 'b', name: 'Rowan', playerName: 'Morgan', imageUrl: 'missing.png' },
    ] as never);
  render(
    <Provider store={createAppStore()}>
      <MemoryRouter>
        <Main />
      </MemoryRouter>
    </Provider>,
  );
  expect(await screen.findByRole('alert')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  const links = await screen.findAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/a', '/b']);
});
it('renders a successful empty roster and hides a failed image without hiding its link', async () => {
  vi.spyOn(charactersService, 'getAll')
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([
      { id: 'a', name: 'Rowan', playerName: 'Morgan', imageUrl: 'missing.png' },
    ] as never);
  const first = render(
    <Provider store={createAppStore()}>
      <MemoryRouter>
        <Main />
      </MemoryRouter>
    </Provider>,
  );
  expect(await screen.findByText('There are no characters.')).toBeTruthy();
  first.unmount();
  const second = render(
    <Provider store={createAppStore()}>
      <MemoryRouter>
        <Main />
      </MemoryRouter>
    </Provider>,
  );
  const link = await screen.findByRole('link');
  const image = link.querySelector('img')!;
  fireEvent.error(image);
  expect(image.hidden).toBeTruthy();
  expect(link.textContent).toContain('Rowan');
  second.unmount();
});
