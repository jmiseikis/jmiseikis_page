// Build-time loader for the Tech Events and Swiss VCs public Google Sheets.
// Tries the live gviz endpoints first, writes fresh snapshots to src/content/*.snapshot.json on success,
// and falls back to the last saved snapshot if the network is unreachable during a build.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sheetUrl = (id) => `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:json`;

export const SHEET_URLS = {
  events: sheetUrl("1k4vfFfSX9Pmi5tNVuijUmubuTPSoFvBnIxC1kH_25x4"),
  vcs: sheetUrl("1FqX_G9qw9srGHumCWfQH1L4RCDlW4EtJ8-iXTfzsblI"),
};

const SNAPSHOT_PATHS = {
  events: join(root, "src", "content", "events.snapshot.json"),
  vcs: join(root, "src", "content", "vcs.snapshot.json"),
};

const normalise = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const ALIASES = {
  name: ["event name", "name", "organisation name", "organization name"],
  startDate: ["start date"],
  finishDate: ["finish date", "end date"],
  location: ["location"],
  category: ["category"],
  officialUrl: ["official url"],
  size: ["size"],
  targetAudience: ["target audience"],
  scope: ["local/international", "scope"],
  description: ["one paragraph description", "description"],
  ticketPrice: ["ticket price", "price"],
  sector: ["sector"],
  investmentRounds: ["investment rounds"],
  targetGeography: ["target geography"],
  estimatedFundSize: ["estimated fund size"],
  crunchbaseUrl: ["crunchbase url"],
  pitchbookUrl: ["pitchbook url"],
  linkedinUrl: ["linkedin url"],
};

const isHeaderRow = (headers) => headers.some((h) => ALIASES.name.includes(h));
const cellText = (cell) => (cell?.v === null || cell?.v === undefined ? "" : String(cell.v).trim());
const rowCells = (row) => row?.c ?? [];

function parseGviz(text, required = ["name"]) {
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/);
  if (!match) throw new Error("Unrecognised Google Sheets response");
  const parsed = JSON.parse(match[1]);
  if (parsed.status && parsed.status !== "ok") throw new Error("Directory query failed");
  const table = parsed.table;
  if (!table || !Array.isArray(table.cols) || !Array.isArray(table.rows)) {
    throw new Error("Missing table in Google Sheets response");
  }
  let rows = table.rows;
  let headers = table.cols.map((col) => normalise(col?.label));
  if (isHeaderRow(headers)) {
    if (rows.length && isHeaderRow(rowCells(rows[0]).map((c) => normalise(cellText(c))))) rows = rows.slice(1);
  } else {
    if (!rows.length) return { records: [], availableFields: [] };
    headers = rowCells(rows[0]).map((c) => normalise(cellText(c)));
    if (!isHeaderRow(headers)) throw new Error("Missing name column");
    rows = rows.slice(1);
  }
  const indexes = Object.entries(ALIASES)
    .map(([field, names]) => [field, headers.findIndex((h) => names.includes(h))])
    .filter(([, index]) => index >= 0);
  const availableFields = indexes.map(([field]) => field);
  const missing = required.filter((field) => !availableFields.includes(field));
  if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}`);
  const records = rows
    .map((row) => {
      const cells = rowCells(row);
      const record = {};
      for (const [field, index] of indexes) record[field] = cellText(cells[index]);
      return record;
    })
    .filter((record) => record.name);
  return { records, availableFields };
}

function gvizDate(value) {
  const raw = String(value ?? "").trim();
  const gviz = raw.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})/);
  if (gviz) {
    const [, year, month, day] = gviz;
    return `${year}-${String(Number(month) + 1).padStart(2, "0")}-${String(Number(day)).padStart(2, "0")}`;
  }
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : "";
}

export function zurichToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function toEvents(sheet) {
  const hasTicketPrice = sheet.availableFields.includes("ticketPrice");
  const rows = sheet.records.map((r) => {
    const startDate = gvizDate(r.startDate);
    const location = r.location ?? "";
    const event = {
      name: r.name,
      startDate,
      finishDate: gvizDate(r.finishDate) || startDate,
      location,
      canton: location.split(",").map((part) => part.trim()).filter(Boolean).pop() ?? "",
      category: r.category ?? "",
      officialUrl: r.officialUrl ?? "",
      size: r.size ?? "",
      targetAudience: r.targetAudience ?? "",
      scope: r.scope ?? "",
      description: r.description ?? "",
    };
    if (hasTicketPrice) event.ticketPrice = r.ticketPrice ?? "";
    return event;
  });
  const seen = new Map();
  const out = [];
  for (const record of rows) {
    if (!record.name || !record.startDate || !record.finishDate || !record.officialUrl) {
      out.push(record);
      continue;
    }
    const key = [
      normalise(record.name),
      record.startDate,
      record.finishDate,
      record.officialUrl.trim().replace(/\/+$/, "").toLowerCase(),
    ].join("|");
    const first = seen.get(key);
    if (first) {
      first.sourceVariants = [...(first.sourceVariants ?? []), record];
    } else {
      const copy = { ...record };
      seen.set(key, copy);
      out.push(copy);
    }
  }
  out.sort((a, b) => (a.startDate || "9999-99-99").localeCompare(b.startDate || "9999-99-99") || a.name.localeCompare(b.name));
  return { events: out, sourceCount: rows.length, hasTicketPrice };
}

function toInvestors(sheet) {
  return sheet.records.map((r) => ({
    name: r.name,
    sector: r.sector ?? "",
    investmentRounds: r.investmentRounds ?? "",
    targetGeography: r.targetGeography ?? "",
    targetAudience: r.targetAudience ?? "",
    estimatedFundSize: r.estimatedFundSize ?? "",
    officialUrl: r.officialUrl ?? "",
    crunchbaseUrl: r.crunchbaseUrl ?? "",
    pitchbookUrl: r.pitchbookUrl ?? "",
    linkedinUrl: r.linkedinUrl ?? "",
    description: r.description ?? "",
  }));
}

async function fetchWithTimeout(url, ms = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

function readSnapshot(path) {
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

async function loadOne(key, required, transform, { writeSnapshot = true } = {}) {
  const snapshotPath = SNAPSHOT_PATHS[key];
  try {
    const text = await fetchWithTimeout(SHEET_URLS[key]);
    const data = transform(parseGviz(text, required));
    const count = key === "events" ? data.events.length : data.length;
    if (count === 0) throw new Error("Empty directory response");
    if (writeSnapshot) {
      writeFileSync(snapshotPath, `${JSON.stringify(data, null, 2)}\n`);
    }
    return { data, source: "live" };
  } catch (error) {
    const fallback = readSnapshot(snapshotPath);
    if (fallback) {
      console.warn(`[directories] ${key}: live fetch failed (${error.message}); using saved snapshot`);
      return { data: fallback, source: "snapshot" };
    }
    console.warn(`[directories] ${key}: live fetch failed (${error.message}) and no snapshot exists`);
    return { data: null, source: "none" };
  }
}

export async function loadDirectories(options = {}) {
  const [events, vcs] = await Promise.all([
    loadOne("events", ["name", "startDate", "finishDate", "location", "officialUrl"], toEvents, options),
    loadOne("vcs", ["name", "sector", "investmentRounds", "description"], toInvestors, options),
  ]);
  return {
    events: events.data,
    vcs: vcs.data,
    sources: { events: events.source, vcs: vcs.source },
  };
}

export function readDirectorySnapshots() {
  return {
    events: readSnapshot(SNAPSHOT_PATHS.events),
    vcs: readSnapshot(SNAPSHOT_PATHS.vcs),
  };
}