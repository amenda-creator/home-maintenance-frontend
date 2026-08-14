import { useDispatch, useSelector } from 'react-redux';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import type { RootState } from '../../app/store';
import { hideSnackbar, type SnackbarSeverity, type SnackbarState } from '../../features/snackbar/snackbarSlice';

const ICONS: Record<SnackbarSeverity, typeof Info> = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
};

const COLORS: Record<SnackbarSeverity, string> = {
  success: 'bg-emerald-600',
  error: 'bg-rose-600',
  info: 'bg-blue-600',
};

export default function Snackbar() {
  const dispatch = useDispatch();
  const { open, message, severity }: SnackbarState = useSelector<RootState, SnackbarState>((s: RootState) => s.snackbar);

  if (!open) return null;

  const sev: SnackbarSeverity = severity ?? 'info';
  const Icon = ICONS[sev];

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex max-w-[90vw] items-start gap-3 rounded-xl px-4 py-3 text-white shadow-lg ${COLORS[sev]}`}
      role="status"
      aria-live="polite"
    >
      <Icon className="mt-0.5 h-5 w-5" />
      <div className="text-sm leading-snug">{message}</div>
      <button
        onClick={() => dispatch(hideSnackbar())}
        className="ml-1 rounded-lg p-1 hover:bg-white/10"
        aria-label="Dismiss notification"
        type="button"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
