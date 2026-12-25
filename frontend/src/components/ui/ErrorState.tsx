import { AlertCircle, RefreshCw } from 'lucide-react';

import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-6 text-[#7F1D1D] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-sm mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
          className="border-[#FCA5A5] text-[#7F1D1D] hover:bg-rose-50 shrink-0"
        >
          Retry
        </Button>
      ) : null}
    </div>
  );
}
