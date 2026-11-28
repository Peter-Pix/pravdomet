import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { formatDue } from "@/lib/auditLoop";

const STATE = {
  pending: { label: "čeká", className: "text-muted-foreground" },
  done: { label: "splněno", className: "text-foreground/70" },
  failed: { label: "selhal", className: "text-primary" },
  dropped: { label: "opuštěno", className: "text-muted-foreground/40" },
  closed: { label: "uzavřeno", className: "text-muted-foreground/40" },
};

export default function AuditHistory({ history, onSelect }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="space-y-3">
      <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-muted-foreground">
        Posledních pět soudů
      </span>

      <div className="space-y-1.5">
        {history.map((item, i) => {
          const state = STATE[item.outcome] || null;

          return (
            <motion.button
              key={item.id || i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onSelect(item)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-secondary/40 hover:bg-secondary text-left group transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-primary">
                    {item.verdict_label}
                  </span>
                  {state && (
                    <span className={`text-[10px] font-mono tracking-wider uppercase ${state.className}`}>
                      {state.label}
                    </span>
                  )}
                </div>
                <p className="font-serif text-sm text-foreground/80 truncate mt-0.5">{item.input}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] font-mono text-muted-foreground/50 hidden sm:block">
                  {formatDue(item.created_date)}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}