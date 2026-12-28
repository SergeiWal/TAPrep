import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './app/App';
import { createStore } from './app/store';
import { localStorageStorage } from './features/persistence/storage';
import { runInWorker } from './features/sandbox/runner/runInWorker';
import './styles/global.css';

const store = createStore({ runInWorker, storage: localStorageStorage, now: Date.now });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
