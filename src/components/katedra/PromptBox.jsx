import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function PromptBox({ label, sub, placeholder, rows = 3, onSubmit, busy, cta = "Prokoukni mě" }) {
  const [value, setValue] = useState("");

  const submit = async () => {
    if (!value.trim() || busy) return;
    const ok = await onSubmit(value.trim());
    if (ok) setValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
    >
      <label className="font-serif text-3xl sm:text-4xl text-foreground leading-tight block mb-4">
        {label}
      </label>

      {sub && <p className="text-sm font-mono text-muted-foreground mb-4">{sub}</p>}

      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={rows}
          className="w-full bg-secondary border border-border rounded-lg p-4 pr-12 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm resize-none focus:outline-none focus:border-primary/40 transition-colors"
        />
        <button
          onClick={submit}
          disabled={!value.trim() || busy}
          className="absolute bottom-3 right-3 w-9 h-9 rounded-md bg-primary hover:bg-primary/90 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-primary-foreground transition-colors"
          aria-label={cta}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>

      <button
        onClick={submit}
        disabled={!value.trim() || busy}
        className="mt-3 font-mono text-xs tracking-wider uppercase text-foreground hover:text-primary disabled:opacity-30 transition-colors"
      >
        {cta}
      </button>
    </motion.section>
  );
}