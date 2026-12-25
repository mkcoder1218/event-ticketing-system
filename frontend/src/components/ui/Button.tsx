import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'bg-brand text-white hover:bg-brand-hover focus-visible:ring-brand',
        secondary: 'bg-navy text-white hover:bg-navy-soft focus-visible:ring-navy',
        outline: 'border border-outline-variant bg-surface-card text-ink hover:bg-surface-low focus-visible:ring-brand',
        ghost: 'text-ink-muted hover:text-ink hover:bg-surface-low focus-visible:ring-brand',
        danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-700',
      },
      size: {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-5 py-3 text-sm',
        icon: 'size-9',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, asChild = false, isLoading = false, leftIcon, rightIcon, disabled, className, children, type = 'button', ...props }, ref,
) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) {
    return <Slot ref={ref} data-slot="button" className={classes} {...props}>{children}</Slot>;
  }
  return (
    <button ref={ref} data-slot="button" type={type} disabled={disabled || isLoading} aria-busy={isLoading || undefined} className={classes} {...props}>
      {isLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
});
