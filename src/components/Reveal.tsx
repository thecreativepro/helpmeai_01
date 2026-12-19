import React, { useEffect, useRef, useState } from 'react';

type RevealVariant = 'fade-up' | 'slide-left' | 'slide-right' | 'scale-in';
type RevealDelay = 0 | 75 | 100 | 150 | 200 | 300 | 500;

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: RevealDelay;
  className?: string;
}

const DELAY_CLASS: Record<RevealDelay, string> = {
  0: 'delay-0',
  75: 'delay-75',
  100: 'delay-100',
  150: 'delay-150',
  200: 'delay-200',
  300: 'delay-300',
  500: 'delay-500',
};

const HIDDEN_CLASS: Record<RevealVariant, string> = {
  'fade-up': 'opacity-0 translate-y-8',
  'slide-left': 'opacity-0 -translate-x-10',
  'slide-right': 'opacity-0 translate-x-10',
  'scale-in': 'opacity-0 scale-95 translate-y-4',
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transform transition-all duration-700 ease-out ${
        DELAY_CLASS[delay]
      } ${
        visible
          ? 'opacity-100 translate-x-0 translate-y-0 scale-100'
          : `will-change-transform ${HIDDEN_CLASS[variant]}`
      } ${className}`}
    >
      {children}
    </div>
  );
};
