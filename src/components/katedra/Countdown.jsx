import React, { useEffect, useState } from "react";
import { formatDue } from "@/lib/auditLoop";

function pad(value) {
  return String(value).padStart(2, "0");
}

export default function Countdown({ due }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dueMs = due ? new Date(due).getTime() : NaN;
  if (Number.isNaN(dueMs)) return null;

  const diff = dueMs - now;
  const overdue = diff <= 0;
  const abs = Math.abs(diff);

  const hours = pad(Math.floor(abs / 3600000));
  const minutes = pad(Math.floor((abs % 3600000) / 60000));
  const seconds = pad(Math.floor((abs % 60000) / 1000));

  return (
    <div className="flex items-end justify-between gap-4 border-t border-border pt-4">
      <div>
        <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-muted-foreground block">
          {overdue ? "uzávěrka prošla" : "soud se vrací za"}
        </span>
        <div
          className={`font-mono text-3xl sm:text-4xl tabular-nums tracking-tight leading-none mt-1.5 ${
            overdue ? "text-primary" : "text-foreground"
          }`}
        >
          {hours}:{minutes}:{seconds}
        </div>
      </div>
      <span className="text-[10px] font-mono text-muted-foreground/60 text-right pb-1">
        uzávěrka
        <br />
        {formatDue(due)}
      </span>
    </div>
  );
}