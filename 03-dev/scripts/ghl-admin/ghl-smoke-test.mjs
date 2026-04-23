#!/usr/bin/env node
// Q4 smoke-test: authenticate via PIT and list contacts.
//
// Usage:
//   cp .env.example .env.local && edit .env.local
//   node --env-file=.env.local ghl-smoke-test.mjs
//
// Expected: prints contact count and first 5 contacts. Exit 0 on success.
// Fails fast with a clear error if auth or scope is wrong.

const {
  GHL_LOCATION_ID,
  GHL_PIT_TOKEN,
  GHL_API_VERSION = "2021-07-28",
  GHL_API_BASE = "https://services.leadconnectorhq.com",
} = process.env;

function fail(msg) {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

if (!GHL_LOCATION_ID) fail("GHL_LOCATION_ID not set");
if (!GHL_PIT_TOKEN) fail("GHL_PIT_TOKEN not set");

const headers = {
  Authorization: `Bearer ${GHL_PIT_TOKEN}`,
  Version: GHL_API_VERSION,
  Accept: "application/json",
};

const url = new URL("/contacts/", GHL_API_BASE);
url.searchParams.set("locationId", GHL_LOCATION_ID);
url.searchParams.set("limit", "100");

const res = await fetch(url, { headers });

if (!res.ok) {
  const body = await res.text();
  fail(`HTTP ${res.status} ${res.statusText}\n${body}`);
}

const data = await res.json();
const contacts = data.contacts ?? [];
const total = data.meta?.total ?? contacts.length;

console.log(`OK: authenticated against location ${GHL_LOCATION_ID}`);
console.log(`Total contacts: ${total}`);
console.log(`Returned in this page: ${contacts.length}`);
console.log("First 5:");
for (const c of contacts.slice(0, 5)) {
  const name = c.contactName ?? `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim();
  console.log(`  - ${name || "(no name)"} <${c.email ?? "no email"}> tags=[${(c.tags ?? []).join(",")}]`);
}
