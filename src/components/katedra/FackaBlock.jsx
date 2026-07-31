import React from "react";
import { motion } from "framer-motion";

export default function FackaBlock({ text, index = 0 }) {
  return (
    <motion.blockquote
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
      className="font-serif text-2xl sm:text-3xl leading-[1.25] text-foreground tracking-tight"
    >
      <span className="text-primary font-serif text-4xl leading-none align-[-0.15em] mr-1">“</span>
      {text}
      <span className="text-primary font-serif text-4xl leading-none align-[-0.15em] ml-1">”</span>
    </motion.blockquote>
  );
}