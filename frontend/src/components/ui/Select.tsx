import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Label } from './Label';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  leftIcon?: ReactNode;
  className?: string;
  menuClassName?: string;
  onChange: (value: string) => void;
}

// Radix reserves the empty string for its placeholder. Prefix every item value
// so existing filters can still use an empty string for an explicit "All" item.
const encodeValue = (value: string) => 'option:' + value;

export function Select({ id, label, ariaLabel, value, options, placeholder = 'Select an option', error, disabled = false, leftIcon, className, menuClassName, onChange }: SelectProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const selected = options.some((option) => option.value === value);
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && <Label htmlFor={controlId}>{label}</Label>}
      <SelectPrimitive.Root value={selected ? encodeValue(value) : ''} disabled={disabled} onValueChange={(next) => onChange(next.slice('option:'.length))}>
        <SelectPrimitive.Trigger id={controlId} data-slot="select-trigger" aria-label={label ? undefined : ariaLabel} aria-invalid={Boolean(error)} aria-describedby={error ? controlId + '-error' : undefined} className="group flex w-full items-center justify-between gap-2 rounded-lg border border-outline-variant bg-surface-card px-3.5 py-2.5 text-left text-sm text-ink outline-none hover:border-slate-400 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/15 disabled:bg-surface-low disabled:cursor-not-allowed data-placeholder:text-slate-400 aria-invalid:border-red-700">
          <span className="flex min-w-0 items-center gap-2">
            {leftIcon && <span className="shrink-0 text-ink-muted">{leftIcon}</span>}
            <span className="truncate"><SelectPrimitive.Value placeholder={placeholder} /></span>
          </span>
          <SelectPrimitive.Icon asChild><ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" /></SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content position="popper" sideOffset={6} data-slot="select-content" className={cn('z-[60] max-h-[min(15rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-outline-variant bg-surface-card p-1 shadow-md', menuClassName)}>
            <SelectPrimitive.ScrollUpButton className="flex justify-center py-1"><ChevronUp className="size-4" /></SelectPrimitive.ScrollUpButton>
            <SelectPrimitive.Viewport>
              {options.map((option) => (
                <SelectPrimitive.Item key={option.value} value={encodeValue(option.value)} className="relative flex cursor-pointer select-none items-center rounded-md py-2 pl-3 pr-8 text-sm text-ink outline-none data-highlighted:bg-surface-low data-[state=checked]:bg-brand-soft data-[state=checked]:text-brand">
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-2"><Check className="size-4" /></SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
            <SelectPrimitive.ScrollDownButton className="flex justify-center py-1"><ChevronDown className="size-4" /></SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {error && <p id={controlId + '-error'} className="text-[13px] text-red-700">{error}</p>}
    </div>
  );
}
