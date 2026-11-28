import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { cs } from "date-fns/locale";

export const COMMAND_WINDOW_HOURS = 24;

export function nextDueIso() {
  return new Date(Date.now() + COMMAND_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
}

export function formatDue(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return format(date, "d. M. H:mm", { locale: cs });
}

export function isOverdue(dueIso, now = Date.now()) {
  if (!dueIso) return true;
  const due = new Date(dueIso).getTime();
  if (Number.isNaN(due)) return true;
  return due <= now;
}

export function formatRemaining(dueIso, now = Date.now()) {
  if (!dueIso) return "uzávěrka prošla";
  const due = new Date(dueIso).getTime();
  if (Number.isNaN(due)) return "uzávěrka prošla";

  const diff = due - now;
  const abs = Math.abs(diff);
  const hours = Math.floor(abs / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const text = hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`;

  return diff > 0 ? `zbývá ${text}` : `po uzávěrce ${text}`;
}

export async function loadOpenAudit() {
  const page = await base44.entities.Audit.filter(
    { outcome: "pending" },
    { sort: "-created_date", limit: 1 }
  );
  return page?.items?.[0] || null;
}

export async function loadHistory(limit = 5) {
  const page = await base44.entities.Audit.list({ sort: "-created_date", limit });
  return page?.items || [];
}

export async function saveNewAudit({ input, data, parent = null }) {
  const payload = {
    input,
    verdict_label: data.verdict_label,
    facka: data.facka,
    analyza: data.analyza,
    prikaz: data.prikaz,
    prikaz_due: nextDueIso(),
    outcome: "pending",
  };

  if (parent) {
    payload.parent_audit_id = parent.id;
    payload.previous_prikaz = parent.prikaz;
    payload.previous_outcome = parent.outcome;
  }

  return base44.entities.Audit.create(payload);
}

export async function resolveAudit(audit, outcome) {
  return base44.entities.Audit.update(audit.id, {
    outcome,
    outcome_at: new Date().toISOString(),
  });
}

export async function dropAudit(audit) {
  return base44.entities.Audit.update(audit.id, {
    outcome: "dropped",
    outcome_at: new Date().toISOString(),
  });
}

export function followUpInput(audit, outcome) {
  const report = outcome === "done" ? "Splnil jsem" : "Selhal jsem";
  return `${report}: ${audit.prikaz}`;
}