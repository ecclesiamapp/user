'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'catedral' | 'surface';
  ariaLabel?: string;
  className?: string;
  buttonClassName?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Seletor em pílula com indicador deslizante GPU-accelerated e leve efeito elástico.
 * Suporta larguras assimétricas, responsivo mobile-first e prefers-reduced-motion.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'catedral',
  ariaLabel,
  className = '',
  buttonClassName = '',
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measureIndicator = useCallback(() => {
    const container = containerRef.current;
    const activeBtn = buttonRefs.current[value];
    if (!container || !activeBtn) return;

    const width = activeBtn.offsetWidth;
    const left = activeBtn.offsetLeft;
    if (width <= 0) return;

    setIndicator((prev) =>
      prev.left === left && prev.width === width && prev.ready
        ? prev
        : { left, width, ready: true }
    );
  }, [value]);

  useIsomorphicLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, options]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => measureIndicator();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [measureIndicator]);

  const indicatorClasses =
    variant === 'catedral'
      ? 'bg-gradient-to-r from-[#8B1E22] to-[#5E1417] shadow-sm'
      : 'bg-[var(--dash-surface)] shadow-xs border border-[var(--dash-border)]';

  const activeTextClasses =
    variant === 'catedral'
      ? 'text-[#FFCC36]'
      : 'text-[#8B1E22] dark:text-[#FFA82A]';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative p-1 rounded-xl border border-[var(--dash-border)] ${className}`}
    >
      {/* Pílula deslizante GPU-accelerated */}
      <div
        aria-hidden="true"
        className={`segmented-pill-indicator absolute top-1 bottom-1 left-0 rounded-lg pointer-events-none ${indicatorClasses} ${
          indicator.ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: indicator.width,
          transform: `translate3d(${indicator.left}px, 0, 0)`,
        }}
      />

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              buttonRefs.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 min-h-[40px] cursor-pointer transition-colors duration-200 ${
              isActive
                ? activeTextClasses
                : 'text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)]'
            } ${buttonClassName} ${opt.className || ''}`}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
