import { Loader2 } from 'lucide-react';

interface LoadingProps {
  text?: string;
  heightClass?: string;
}

export default function Loading({ text = 'Loading…', heightClass = 'h-64' }: LoadingProps) {
  return (
    <div className={`flex items-center justify-center ${heightClass}`} role="status" aria-live="polite">
      <div className="text-center">
        <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-blue-600" />
        <p className="text-sm text-gray-600">{text}</p>
      </div>
    </div>
  );
}
