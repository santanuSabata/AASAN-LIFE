import React, { useEffect, useRef, useState } from 'react';
import { Award, Building2, Users } from 'lucide-react';
import { KEY_METRICS, KeyMetric } from '../config/company';

const METRIC_ICONS: Record<
  KeyMetric['id'],
  React.ComponentType<{ className?: string }>
> = {
  'students-enrolled': Users,
  'industry-partners': Building2,
  'courses-completed': Award,
};

interface AnimatedCounterProps {
  target: number;
  suffix: string;
  shouldStart: boolean;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  suffix,
  shouldStart,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }

    const durationMs = 1100;
    let startTime: number | null = null;
    let rafId: number;

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic for smooth settling
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldStart, target]);

  return (
    <span className="tabular-nums">
      {displayValue.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

const FALLBACK_ICONS = [Users, Building2, Award];

interface KeyMetricsSectionProps {
  data?: Record<string, any>;
}

export const KeyMetricsSection: React.FC<KeyMetricsSectionProps> = ({ data }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  const eyebrow = data?.eyebrow ?? 'Programme Milestones';
  const title = data?.title ?? 'Key Metrics';
  const description =
    data?.description ??
    'Measuring our commitment to structured online insurance learning and industry readiness.';
  const metrics = Array.isArray(data?.metrics) ? data.metrics : KEY_METRICS;

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="key-metrics"
      className="py-16 sm:py-20 bg-[#0A2055] text-white relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#1455D9]/25 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-sm font-semibold text-[#E4B052] mb-2">{eyebrow}</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            {title}
          </h2>
          <p className="text-base sm:text-lg text-white/80 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {metrics.map((metric: any, idx: number) => {
            const Icon =
              METRIC_ICONS[metric.id as KeyMetric['id']] ||
              FALLBACK_ICONS[idx % FALLBACK_ICONS.length];
            const numericVal = Number(metric.targetValue) || 0;
            return (
              <article
                key={metric.id || `metric-${idx}`}
                className="bg-white/8 border border-white/15 rounded-2xl p-7 sm:p-8 text-center flex flex-col items-center hover:bg-white/12 transition-colors"
              >
                <div className="w-13 h-13 rounded-xl bg-[#1455D9] flex items-center justify-center mb-5 shadow-sm">
                  <Icon className="w-6 h-6 text-[#E4B052]" aria-hidden="true" />
                </div>

                <p
                  className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2"
                  aria-label={`${numericVal.toLocaleString('en-IN')}${metric.suffix || ''} ${metric.label}`}
                >
                  <AnimatedCounter
                    target={numericVal}
                    suffix={metric.suffix || ''}
                    shouldStart={hasEnteredView}
                  />
                </p>

                <h3 className="text-lg font-bold text-[#E4B052] mb-2">{metric.label}</h3>
                <p className="text-sm text-white/75 leading-relaxed max-w-xs">
                  {metric.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
