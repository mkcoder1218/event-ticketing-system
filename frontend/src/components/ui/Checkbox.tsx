import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { useId, type ComponentProps } from 'react';
import { cn } from '../../lib/utils';
import { Label } from './Label';

interface CheckboxProps extends Omit<ComponentProps<typeof CheckboxPrimitive.Root>, 'children'> {
  label: string;
  error?: string;
}

export function Checkbox({ label, error, id, className, ...props }: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-2.5">
        <CheckboxPrimitive.Root {...props} id={controlId} data-slot="checkbox" aria-invalid={Boolean(error)} aria-describedby={error ? controlId + '-error' : undefined} className={cn('mt-0.5 size-4 shrink-0 rounded-[4px] border border-outline-variant bg-surface-card outline-none focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground', className)}>
          <CheckboxPrimitive.Indicator className="flex items-center justify-center"><Check className="size-3.5" /></CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        <Label htmlFor={controlId} className="cursor-pointer select-none text-[13px] font-normal leading-[19px] tracking-normal text-ink-muted">{label}</Label>
      </div>
      {error && <p id={controlId + '-error'} className="text-[13px] text-red-700">{error}</p>}
    </div>
  );
}
