import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import ApiService from '../../services/api-service';
import { showSnackbar } from '../../features/snackbar/snackbarSlice';

export default function PasswordResetPage() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const request = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await ApiService.getInstance().auth.passwordResetRequest({ email });
      setDemoToken(res.demoResetToken ?? null);
      dispatch(showSnackbar({ severity: 'success', message: 'Reset request sent (demo returns token in response).' }));
    } catch (err) {
      dispatch(showSnackbar({ severity: 'error', message: err instanceof Error ? err.message : 'Request failed' }));
    } finally {
      setLoading(false);
    }
  };

  const confirm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ApiService.getInstance().auth.passwordResetConfirm({ token, newPassword });
      dispatch(showSnackbar({ severity: 'success', message: 'Password updated. You can now sign in.' }));
    } catch (err) {
      dispatch(showSnackbar({ severity: 'error', message: err instanceof Error ? err.message : 'Reset failed' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4">
        <div className="w-full max-w-lg space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
            <h1 className="text-2xl font-bold text-gray-900">Password reset</h1>
            <p className="mt-1 text-sm text-gray-600">Request a reset token, then confirm with a new password.</p>

            <form onSubmit={request} className="mt-6 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Sending…' : 'Send reset token'}
              </button>
              {demoToken && (
                <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  Demo reset token: <code className="rounded bg-amber-100 px-1">{demoToken}</code>
                </div>
              )}
            </form>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900">Confirm reset</h2>
            <form onSubmit={confirm} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="token">
                  Token
                </label>
                <input
                  id="token"
                  value={token}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="newPassword">
                  New password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                  minLength={8}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"
              >
                {loading ? 'Updating…' : 'Update password'}
              </button>
            </form>

            <div className="mt-4 text-sm">
              <Link to="/login" className="text-blue-700 hover:underline">
                Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
