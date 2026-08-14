import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/api-service';
import { clearSession } from '../features/auth/authSlice';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { AuthRefreshResponse } from '../types';

export function useApiErrorHandler() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handle = async (err: unknown): Promise<void> => {
    const msg = err instanceof Error ? err.message : 'Request failed';
    if (/Missing access token|Invalid access token/i.test(msg)) {
      dispatch(clearSession());
      navigate('/login');
      return;
    }
    dispatch(showSnackbar({ severity: 'error', message: msg }));
  };

  return { handle };
}

export async function tryRefresh(refreshToken: string): Promise<AuthRefreshResponse> {
  return ApiService.getInstance().auth.refresh({ refreshToken });
}
