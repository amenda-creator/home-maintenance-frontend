import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import ApiService from '../../services/api-service';
import { setSession } from '../../features/auth/authSlice';
import { showSnackbar } from '../../features/snackbar/snackbarSlice';
import { STRINGS } from '../../i18n/strings';

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await ApiService.getInstance().auth.login({ email, password });
      if (res.twoFactorRequired) {
        dispatch(showSnackbar({ severity: 'info', message: '2FA is enabled for this account (stubbed in this contract build).' }));
        return;
      }
      if (!res.accessToken || !res.refreshToken || !res.userId || !res.email) {
        throw new Error('Invalid login response');
      }
      dispatch(
        setSession({
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
          userId: res.userId,
          email: res.email,
        }),
      );
      navigate('/');
    } catch (err) {
      dispatch(showSnackbar({ severity: 'error', message: err instanceof Error ? err.message : 'Login failed' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">{STRINGS.auth.loginTitle}</h1>
            <p className="mt-1 text-sm text-gray-600">Sign in to manage your households, assets, and tasks.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4" aria-label="Login form">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="email">
                {STRINGS.auth.email}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="password">
                {STRINGS.auth.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Signing in…' : STRINGS.auth.signIn}
            </button>

            <div className="flex items-center justify-between text-sm">
              <Link to="/password-reset" className="text-blue-700 hover:underline">
                {STRINGS.auth.forgotPassword}
              </Link>
              <Link to="/register" className="text-gray-700 hover:underline">
                Create account
              </Link>
            </div>
          </form>

          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-xs text-gray-600">
            Tip: This contract also seeds <code>demo@example.com</code> but its password hash is placeholder; use Register.
          </div>
        </div>
      </div>
    </div>
  );
}
