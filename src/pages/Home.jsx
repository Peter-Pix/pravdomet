import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, RefreshCw } from "lucide-react";
import VerdictStamp from "@/components/katedra/VerdictStamp";
import FackaBlock from "@/components/katedra/FackaBlock";
import AnalyzaBlock from "@/components/katedra/AnalyzaBlock";
import PrikazBlock from "@/components/katedra/PrikazBlock";
import OutcomeVote from "@/components/katedra/OutcomeVote";
import AuditHistory from "@/components/katedra/AuditHistory";
import { generateAudit } from "@/lib/generateAudit";

export default function Home() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [audit, setAudit] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const items = await base44.entities.Audit.list("-created_date", 5);
    setHistory(items);
  };

  const saveAudit = async (data) => {
    await base44.entities.Audit.create({
      input,
      verdict_label: data.verdict_label,
      facka: data.facka,
      analyza: data.analyza,
      prikaz: data.prikaz,
    });
    loadHistory();
  };

  const handleGenerate = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    setAudit(null);

    try {
      const result = await generateAudit(input);
      setAudit(result);
      await saveAudit(result);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item) => {
    setAudit({
      verdict_label: item.verdict_label,
      facka: item.facka,
      analyza: item.analyza,
      prikaz: item.prikaz,
    });
    setInput(item.input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-5 flex items-baseline justify-between">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-base font-mono font-bold text-foreground tracking-tight">
              Katedra<span className="text-primary">.</span>
            </h1>
            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
              Sokrates, co tě nakope do zadku.
            </p>
          </motion.div>
          <span className="hidden sm:block text-[10px] font-mono text-muted-foreground/40 tracking-wider uppercase">
            est. 2026
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-2xl mx-auto px-5 py-10 w-full">
        {/* Input */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <label className="font-serif text-3xl sm:text-4xl text-foreground leading-tight block mb-5">
            Co tě brzdí?
          </label>
          <p className="text-sm font-mono text-muted-foreground mb-4">
            Popiš, co chceš. Já řeknu, proč to neděláš.
          </p>

          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="chci začít podnikat / chci pustit toxickej vztah / chci konečně zhubnout..."
              rows={3}
              className="w-full bg-secondary border border-border rounded-lg p-4 pr-12 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm resize-none focus:outline-none focus:border-primary/40 transition-colors"
            />
            <button
              onClick={handleGenerate}
              disabled={!input.trim() || isLoading}
              className="absolute bottom-3 right-3 w-9 h-9 rounded-md bg-primary hover:bg-primary/90 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-primary-foreground transition-colors"
              aria-label="Prokoukni mě"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!input.trim() || isLoading}
            className="mt-3 font-mono text-xs tracking-wider uppercase text-foreground hover:text-primary disabled:opacity-30 transition-colors"
          >
            Prokoukni mě
          </button>
        </motion.section>

        {/* Loading */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-16 gap-3"
            >
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-xs font-mono text-muted-foreground">
                zamyšlím se nad tvou výmluvou...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audit Result */}
        <AnimatePresence>
          {!isLoading && audit && (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-12 space-y-9"
            >
              <div>
                <VerdictStamp label={audit.verdict_label} />
              </div>

              <FackaBlock text={audit.facka} />

              <AnalyzaBlock text={audit.analyza} />

              <PrikazBlock text={audit.prikaz} />

              <div className="pt-2 space-y-6">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-primary transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Ještě jednou, jestli to vydržíš
                </button>

                <OutcomeVote />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* History */}
        {audit && history.length > 0 && (
          <div className="mt-16 pt-8 border-t border-border">
            <AuditHistory history={history} onSelect={handleSelectHistory} />
          </div>
        )}

        {!audit && history.length > 0 && (
          <div className="mt-12">
            <AuditHistory history={history} onSelect={handleSelectHistory} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-2xl mx-auto px-5 py-4">
          <p className="text-[10px] font-mono text-muted-foreground/40 text-center">
            žádné rady. jen otázky, co bolí.
          </p>
        </div>
      </footer>
    </div>
  );
}