import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function AuditHistory({ history, onSelect }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="space-y-3">
      <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-muted-foreground">
        Tvoje předchozí audity
      </span>

      <div className="space-y-1.5">
        {history.map((item, i) => (
          <motion.button
            key={item.id || i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(item)}
            className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-secondary/40 hover:bg-secondary text-left group transition-colors"
          >
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-primary">
                {item.verdict_label}
              </span>
              <p className="font-serif text-sm text-foreground/80 truncate mt-0.5">
                {item.input}
              </p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}