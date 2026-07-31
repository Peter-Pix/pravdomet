import React from "react";
import { motion } from "framer-motion";

export default function AnalyzaBlock({ text }) {
  const questions = text
    .split("\n")
    .map((q) => q.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);

  return (
    <div className="space-y-4">
      <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-muted-foreground">
        Analýza
      </span>
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 + i * 0.12, duration: 0.3 }}
            className="flex gap-3"
          >
            <span className="font-mono text-primary text-sm pt-1 shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="font-serif text-lg leading-snug text-foreground/90">{q}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}