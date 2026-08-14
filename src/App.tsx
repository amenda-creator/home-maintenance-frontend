import { useEffect, useState } from 'react';
import AppRoutes from './routes/routes';
import ContractService from './services/contract-service';
import Loading from './Components/Shared/Loading';
import Snackbar from './Components/Shared/Snackbar';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await ContractService.getInstance().init();
        setReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to initialize contract client');
      }
    };
    void init();
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md rounded-2xl bg-white p-6 shadow-lg">
          <h1 className="text-xl font-bold text-rose-600">Initialization failed</h1>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <p className="mt-3 text-sm text-gray-500">
            Tip: set <code className="rounded bg-gray-100 px-1">VITE_MOCK_MODE=true</code> or verify{' '}
            <code className="rounded bg-gray-100 px-1">VITE_CONTRACT_URLS</code>.
          </p>
        </div>
      </div>
    );
  }

  if (!ready) return <Loading text="Connecting to contract…" heightClass="min-h-screen" />;

  return (
    <>
      <AppRoutes />
      <Snackbar />
    </>
  );
}
