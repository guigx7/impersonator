"use client";

import { motion, useReducedMotion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";

const heroCharacters = [
  { id: "zuzu", position: "hero-character-left", delay: 0.08, float: -7, tilt: -2, duration: 3.2 },
  { id: "nino", position: "hero-character-center", delay: 0, float: -9, tilt: 1.5, duration: 2.8 },
  { id: "pingo", position: "hero-character-right", delay: 0.14, float: -6, tilt: 2, duration: 3.5 },
];

export function HeroCharacters() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="hero-character-stage" aria-hidden="true">
      {heroCharacters.map((item) => (
        <div className={`hero-character-slot ${item.position}`} key={item.id}>
          <motion.div
            className="hero-character-entrance"
            initial={reduceMotion ? false : { y: 34, opacity: 0, scale: .84 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: item.delay }}
          >
            <motion.div
              className="hero-character-float"
              animate={reduceMotion ? { y: 0, rotate: 0 } : { y: [0, item.float, 0], rotate: [0, item.tilt, 0] }}
              transition={{ duration: item.duration, repeat: reduceMotion ? 0 : Infinity, ease: "easeInOut", delay: .35 + item.delay }}
            >
              <CharacterAvatar id={item.id} size="hero" decorative />
            </motion.div>
          </motion.div>
        </div>
      ))}
      <motion.span className="hero-spark hero-spark-one" animate={reduceMotion ? undefined : { rotate: [0, 18, 0], scale: [1, 1.18, 1] }} transition={{ duration: 2.8, repeat: Infinity }}>✦</motion.span>
      <motion.span className="hero-spark hero-spark-two" animate={reduceMotion ? undefined : { y: [0, -7, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>●</motion.span>
      <motion.span className="hero-spark hero-spark-three" animate={reduceMotion ? undefined : { rotate: [0, -20, 0], scale: [1, .82, 1] }} transition={{ duration: 3.1, repeat: Infinity }}>◆</motion.span>
    </div>
  );
}
