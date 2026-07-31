import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const RESPONSES = {
  done: "Dobře. Ale tohle byl ten nejsnazší krok. Zítra to bude těžší.",
  failed: "Věděl jsem to. Zítra to zkus znova — nebo si najdi lepší výmluvu.",
};

export default function OutcomeVote() {
  const [vote, setVote] = useState(null);

  return (
    <div className="pt-2">
      <span className="text-[10px] font-mono font-semibold tracking-[0.2em] uppercase text-muted-foreground block mb-3">
        Soud se vrací zítra
      </span>

      <div className="flex gap-3">
        <button
          onClick={() => setVote("done")}
          disabled={!!vote}
          className={`flex-1 h-11 rounded-md border font-mono text-xs tracking-wider uppercase transition-all ${
            vote === "done"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
          } ${vote && vote !== "done" ? "opacity-30" : ""}`}
        >
          Splnil jsem
        </button>
        <button
          onClick={() => setVote("failed")}
          disabled={!!vote}
          className={`flex-1 h-11 rounded-md border font-mono text-xs tracking-wider uppercase transition-all ${
            vote === "failed"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
          } ${vote && vote !== "failed" ? "opacity-30" : ""}`}
        >
          Selhal jsem
        </button>
      </div>

      <AnimatePresence>
        {vote && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 font-serif text-base italic text-muted-foreground leading-snug"
          >
            {RESPONSES[vote]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}