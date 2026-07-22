"use client";

import { motion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";

const heroCharacters = [
  { id: "zuzu", className: "hero-character hero-character-left", delay: 0.08 },
  { id: "nino", className: "hero-character hero-character-center", delay: 0 },
  { id: "pingo", className: "hero-character hero-character-right", delay: 0.14 },
];

export function HeroCharacters() {
  return <div className="hero-character-stage" aria-hidden="true">{heroCharacters.map((item) => <motion.div className={item.className} key={item.id} initial={{ y: 36, opacity: 0, rotate: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 18, delay: item.delay }}><CharacterAvatar id={item.id} size="hero" decorative /></motion.div>)}<motion.span className="hero-spark hero-spark-one" animate={{ rotate: [0, 18, 0], scale: [1, 1.18, 1] }} transition={{ duration: 2.8, repeat: Infinity }}>✦</motion.span><motion.span className="hero-spark hero-spark-two" animate={{ y: [0, -7, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>●</motion.span></div>;
}
