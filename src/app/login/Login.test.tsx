import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../app.routes';
import { createAppStore } from '../store';
import { resolved } from '../auth/auth.slice';
import { authService } from '../auth/auth.service';
vi.mock('../auth/auth.service', () => ({ authService: { login: vi.fn(), token: vi.fn() } }));
afterEach(cleanup);
it('waits for restored auth then protects direct links and permits login retry', async () => {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/a/inventory']}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
  expect(screen.getByText('Checking session…')).toBeTruthy();
  store.dispatch(resolved(null));
  const email = await screen.findByPlaceholderText('email');
  const password = screen.getByPlaceholderText('password') as HTMLInputElement;
  fireEvent.change(email, { target: { value: 'test@example.test' } });
  fireEvent.change(password, { target: { value: 'password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(password.type).toBe('text');
  vi.mocked(authService.login).mockRejectedValueOnce(new Error('invalid'));
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Incorrect email or password');
});
it('lands on roster on successful login and handles restored authentication', async () => {
  const store = createAppStore();
  store.dispatch(resolved(null));
  vi.mocked(authService.login).mockImplementationOnce(async () => {
    store.dispatch(resolved('user'));
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
  fireEvent.change(screen.getByPlaceholderText('email'), {
    target: { value: 'test@example.test' },
  });
  fireEvent.change(screen.getByPlaceholderText('password'), { target: { value: 'password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));
  expect(await screen.findByRole('button', { name: 'Switch theme' })).toBeTruthy();
});
