import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';

export function useSession() {
  const session = useSelector((s: RootState) => s.auth.session);
  return session;
}
