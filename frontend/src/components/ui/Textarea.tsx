import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import { Label } from './Label';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, id, className, 'aria-describedby': describedBy, ...props }, ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const messageId = error || hint ? `${fieldId}-message` : undefined;
  const description = [describedBy, messageId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label && <Label htmlFor={fieldId}>{label}</Label>}
      <textarea
        {...props}
        ref={ref}
        id={fieldId}
        data-slot="textarea"
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description}
        className={cn('min-h-24 resize-y w-full rounded-lg border border-outline-variant bg-surface-card px-3.5 py-2.5 text-sm text-ink outline-none transition-[color,border-color,box-shadow] placeholder:text-slate-400 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface-low aria-invalid:border-red-700 aria-invalid:focus-visible:ring-red-700/15', className)}
      />
      {error ? <p id={messageId} className="text-[13px] text-red-700">{error}</p> : hint ? <p id={messageId} className="text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
});
