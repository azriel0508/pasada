/* Pasada links page: counts which button was tapped. (c) 2026 PasikLabs
   Each tap is sent to GoatCounter as an event named "links/<button>" (no cookies, nothing about who tapped).
   count.js sends it with sendBeacon, so it still arrives when the tap opens another page. */
"use strict";
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[data-go]");
  if (!a) return;
  var gc = window.goatcounter;
  if (gc && typeof gc.count === "function") {
    gc.count({ path: "links/" + a.getAttribute("data-go"), title: a.textContent.replace(/\s+/g, " ").trim(), event: true });
  }
});
