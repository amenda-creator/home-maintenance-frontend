import { useState } from 'react';
import { useDispatch } from 'react-redux';
import ApiService from '../services/api-service';
import { useSession } from '../hooks/useSession';
import { showSnackbar } from '../features/snackbar/snackbarSlice';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { accessToken } = useSession();
  const [loading, setLoading] = useState(false);

  const enable2fa = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const res = await ApiService.getInstance().auth.enable2fa(accessToken);
      dispatch(showSnackbar({ severity: 'info', message: String((res as any)?.message ?? '2FA response') }));
    } catch (e) {
      dispatch(showSnackbar({ severity: 'error', message: e instanceof Error ? e.message : 'Failed' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-600">Profile and security.</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Two-factor authentication</h2>
        <p className="mt-1 text-sm text-gray-600">This contract build stubs 2FA (Enable2FA/Verify2FA).</p>
        <button
          type="button"
          onClick={() => void enable2fa()}
          disabled={loading}
          className="mt-4 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"
        >
          {loading ? 'Requesting…' : 'Enable 2FA'}
        </button>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Household preferences (timezone, reminder windows, notification preferences) are present in DB schema but not exposed
        via contract actions in this build.
      </div>
    </div>
  );
}
