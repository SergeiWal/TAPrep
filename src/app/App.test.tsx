import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { of } from 'rxjs';
import { Provider } from 'react-redux';
import { App } from './App';
import { createStore } from './store';

const renderApp = () => {
  const store = createStore({ runInWorker: () => of(), storage: { load: () => undefined, save: () => {} }, now: Date.now });
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  return store;
};

describe('App', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('switches language and theme', async () => {
    const store = renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'RU' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Подготовка к техассессменту' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Technical assessment preparation' })).toBeInTheDocument();
    const before = store.getState().settings.theme;
    await userEvent.click(screen.getByRole('button', { name: before === 'dark' ? 'Light theme' : 'Dark theme' }));
    expect(document.documentElement.dataset.theme).toBe(before === 'dark' ? 'light' : 'dark');
  });

  it('lists every topic on the home page', () => {
    renderApp();
    expect(screen.getByRole('heading', { level: 2, name: 'JavaScript' })).toBeInTheDocument();
  });
});
