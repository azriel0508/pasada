/* Pasada visit counter. (c) 2026 PasikLabs
   Uses GoatCounter (goatcounter.com): no cookies, nothing saved on the player's device, no personal data kept.
   - count.js is GoatCounter's own script (ISC licence), served from this site, so the CSP stays script-src 'self'.
   - It waits until the page has finished loading, so the game is never slowed down.
   - Paths are counted without the ?query, so /pasada/?ref=tiktok counts as /pasada/ and
     GoatCounter shows "tiktok" as where the visitor came from (it reads ?ref= and ?utm_source=).
   To change the GoatCounter site, edit ENDPOINT here AND the goatcounter host in the CSPs
   (tools/harden.py, legal.html, parapo.html). */
"use strict";
(function () {
  var ENDPOINT = "https://pasiklabs.goatcounter.com/count";
  window.goatcounter = {
    endpoint: ENDPOINT,
    no_events: true,
    path: function () { return location.pathname.replace(/index\.html$/, "") || "/"; }
  };
  function load() {
    var s = document.createElement("script");
    s.src = BASE + "count.js?v=1";
    s.async = true;
    document.head.appendChild(s);
  }
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "") || "stats/";
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", function () { setTimeout(load, 0); });
})();
