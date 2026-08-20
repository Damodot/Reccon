/*
 * Minimal IAST agent for the FakeBank lab.
 *
 * IAST = Interactive Application Security Testing: an agent runs INSIDE the
 * application process and watches an untrusted SOURCE (req.query/body/params)
 * reach a dangerous SINK (res.send writing HTML) with no sanitiser in between.
 * Unlike SAST (reads code, guesses) and DAST (pokes from outside, observes),
 * IAST sees the real data flow in the running process — very low false positives.
 *
 * Run it by loading it BEFORE the app, so it instruments Express first:
 *
 *     node --require ./labs/iast/iast-agent.js server.js
 *
 * Then drive the app with normal traffic / curl. When tainted input lands in an
 * HTML response unescaped, the agent prints a finding with the exact request path.
 *
 * This is a teaching agent (reflected-XSS detector). Real IAST products
 * (e.g. Contrast) instrument dozens of sink types the same way.
 */

'use strict';

// Load Express here so we get the SAME cached module the app will require,
// then wrap its response.send sink.
const express = require('express');

const HTML_SINK = 'res.send';
let findings = 0;

// Collect candidate SOURCES for this request (untrusted, user-controlled input).
function collectSources(req) {
  const out = [];
  for (const loc of ['query', 'body', 'params']) {
    const bag = req && req[loc];
    if (!bag || typeof bag !== 'object') continue;
    for (const key of Object.keys(bag)) {
      const val = bag[key];
      if (typeof val === 'string' && val.length >= 3) {
        out.push({ where: 'req.' + loc + '.' + key, value: val });
      }
    }
  }
  return out;
}

// A body "looks like HTML" if it opens a tag — that's our sink content type.
function looksLikeHtml(body) {
  return typeof body === 'string' && /<[a-z!/]/i.test(body);
}

// The core check: did a tainted source reach the HTML sink UNESCAPED?
// If the app had escaped it, the raw value (with < > " ') would NOT appear
// verbatim in the body — so the agent stays silent. That is the IAST signal.
function inspect(req, body) {
  if (!looksLikeHtml(body)) return;
  for (const src of collectSources(req)) {
    const dangerous = /[<>"'`]/.test(src.value);
    if (dangerous && body.includes(src.value)) {
      findings++;
      const route = (req.method || 'GET') + ' ' + (req.originalUrl || req.url || '?');
      const sample = src.value.length > 50 ? src.value.slice(0, 50) + '...' : src.value;
      console.log(
        '\n[IAST] VULNERABILITY #' + findings + ' -- Reflected XSS (CWE-79)\n' +
        '  source : ' + src.where + ' = "' + sample + '"\n' +
        '  sink   : ' + HTML_SINK + ' (HTML response, unescaped)\n' +
        '  route  : ' + route + '\n' +
        '  why    : tainted input reached the HTML sink with no sanitiser between them'
      );
    }
  }
}

// Instrument the sink: wrap express.response.send once, before the app uses it.
const originalSend = express.response.send;
express.response.send = function patchedSend(body) {
  try { inspect(this.req, body); } catch (_) { /* never break the app */ }
  return originalSend.apply(this, arguments);
};

console.log('[IAST] agent attached -- instrumenting ' + HTML_SINK + ' (source: req.query/body/params -> sink: HTML)');
