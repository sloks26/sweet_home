import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Button = React.forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      className = '',
      disabled = false,
      isLoading = false,
      icon: Icon,
      iconRight: IconRight,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-gold-bright/50 disabled:opacity-50 disabled:pointer-events-none cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent] select-none';

    const variants = {
      primary:
        'bg-gold-metallic text-night-900 font-bold border border-gold-light/60 shadow-[0_3px_0_#9a6f00,0_6px_14px_rgba(212,160,23,0.32),inset_0_1px_0_rgba(255,255,255,0.45)] hover:shadow-[0_4px_0_#9a6f00,0_10px_22px_rgba(242,193,78,0.48)] hover:bg-gold-metallic-hover hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[0_1px_0_#9a6f00,0_3px_8px_rgba(212,160,23,0.28)]',
      secondary:
        'bg-night-700/90 border border-gold-DEFAULT/35 text-text-primary shadow-[0_3px_0_#090311,0_6px_14px_rgba(18,7,31,0.38),inset_0_1px_0_rgba(255,224,138,0.16)] hover:border-gold-DEFAULT/75 hover:bg-night-600 hover:text-gold-light hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[0_1px_0_#090311]',
      nebula:
        'bg-gradient-to-r from-nebula-magenta via-nebula-pink to-galaxy-light text-white font-semibold border border-pink-300/30 shadow-[0_3px_0_#701a75,0_6px_16px_rgba(192,38,211,0.35),inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[0_1px_0_#701a75]',
      outline:
        'border border-gold-DEFAULT/45 text-gold-light bg-transparent shadow-[0_2px_0_rgba(212,160,23,0.2)] hover:bg-gold-DEFAULT/12 hover:border-gold-DEFAULT hover:-translate-y-0.5 active:translate-y-[1.5px] active:shadow-none',
      ghost: 'text-text-secondary hover:text-gold-light hover:bg-night-700/50 active:scale-[0.97]',
      danger:
        'bg-status-error/20 border border-status-error/40 text-status-error shadow-[0_2px_0_rgba(190,18,60,0.35)] hover:bg-status-error/30 active:translate-y-[1.5px] active:shadow-none',
      glow: 'btn-glow-border text-gold-light',
      glowGold: 'btn-glow-gold text-night-950 font-bold'
    };

    const sizes = {
      sm: 'text-xs px-3 py-1.5 gap-1.5',
      md: 'text-sm px-4 py-2.5 gap-2',
      lg: 'text-base px-6 py-3.5 gap-2.5 rounded-2xl',
      icon: 'p-2.5 rounded-xl aspect-square'
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin pointer-events-none" />
        ) : (
          <>
            {Icon && <Icon className="w-4 h-4 shrink-0 pointer-events-none" />}
            {children}
            {IconRight && <IconRight className="w-4 h-4 shrink-0 pointer-events-none" />}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
