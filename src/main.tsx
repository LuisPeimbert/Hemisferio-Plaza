import {Component, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface BoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{children: ReactNode}, BoundaryState> {
  state: BoundaryState = {hasError: false};

  static getDerivedStateFromError(): BoundaryState {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-[#f1efe9] text-zinc-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-zinc-200 bg-[#faf9f6] p-7 text-center shadow-sm">
            <h1 className="font-display text-xl font-bold text-zinc-900">Hemisferio Plaza</h1>
            <p className="mt-2 text-sm text-zinc-600">
              Ocurrió un problema al cargar la vista en tu navegador. Intenta recargar la página.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full bg-zinc-900 px-6 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-zinc-800"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>,
  );
}
