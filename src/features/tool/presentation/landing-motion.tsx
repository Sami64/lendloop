'use client';

import { useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function LandingMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useLandingMotion(scope);
  return <div ref={scope}>{children}</div>;
}

function useLandingMotion(scope: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
          allowMotion: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const reduceMotion = context.conditions?.reduceMotion === true;
          const revealTargets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
          const boardCards = gsap.utils.toArray<HTMLElement>('[data-board-card]');

          if (reduceMotion) {
            gsap.set(revealTargets, { y: 0, scale: 1 });
            gsap.set(boardCards, { y: 0, scale: 1 });
            return;
          }

          gsap.from('[data-hero-copy]', {
            y: 28,
            duration: 0.8,
            ease: 'power3.out',
          });

          revealTargets.forEach((target) => {
            gsap.from(target, {
              y: 32,
              duration: 0.7,
              ease: 'power2.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: target,
                start: 'top 86%',
                once: true,
              },
            });
          });

          boardCards.forEach((card) => {
            gsap.fromTo(
              card,
              { scale: 0.96, y: 18 },
              {
                scale: 1,
                y: 0,
                duration: 0.55,
                ease: 'power2.out',
                immediateRender: false,
                scrollTrigger: {
                  trigger: card,
                  start: 'top 90%',
                  once: true,
                },
              },
            );
          });
        },
      );

      return () => {
        media.revert();
      };
    },
    { scope },
  );
}
