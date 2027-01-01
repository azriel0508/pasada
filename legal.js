/* Pasada: adds the "About & legal" links (site footer + home screen line).
   Kept in its own file so the game build does not need to change for legal text. */
(function () {
  "use strict";
  var URL_LEGAL = "legal.html", URL_GUIDE = "how-to-play/";
  var YEAR = "2026", OWNER = "PasikLabs";
  /* the title calls Pasada "the Filipino Krillion", so the home screen must always show this line */
  var NOTE = "Not made by, connected with, or endorsed by Krillion.";

  function css() {
    if (document.getElementById("lgcss")) return;
    var st = document.createElement("style");
    st.id = "lgcss";
    st.textContent =
      ".lgfoot{position:fixed;z-index:5;left:0;right:0;bottom:24px;padding:0 16px;text-align:center;pointer-events:none}" +
      ".lgfoot div{pointer-events:auto;display:inline-block;background:rgb(251 245 230/.88);color:#2A1D14;border-radius:6px;padding:2px 10px;font:italic 12px/1.5 'IM Fell English',Georgia,serif}" +
      "@media(max-width:700px){.lgfoot{position:static;margin:14px 0 10px}}" +
      /* when the page scrolls, the strip sits at the end of the page instead of floating over the cards */
      ".lgfoot.lgflow{position:relative;bottom:auto;margin:-104px auto 0;max-width:none;padding-bottom:40px}" +
      ".lgfoot a{color:#B5382A;text-underline-offset:3px}" +
      ".lgfoot a:focus-visible,.hw-legal:focus-visible{outline:3px solid #C8A043;outline-offset:2px}" +
      "body.hw-cover .lgfoot{display:none}" +
      ".hw-legal{color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px}";
    document.head.appendChild(st);
  }

  function footer() {
    if (document.querySelector(".lgfoot")) return;
    var f = document.createElement("footer");
    f.className = "lgfoot";
    f.innerHTML = '<div>&copy; ' + YEAR + ' ' + OWNER + ' &middot; <a href="' + URL_GUIDE + '">How to play</a> &middot; <a href="' + URL_LEGAL + '#about">About</a> &middot; <a href="' + URL_LEGAL + '#privacy">Privacy</a> &middot; <a href="' + URL_LEGAL + '#terms">Terms</a> &middot; <a href="' + URL_LEGAL + '#credits">Credits</a></div>';
    var main = document.getElementById("app");
    if (main && main.parentNode) main.parentNode.insertBefore(f, main.nextSibling);
    else document.body.appendChild(f);
  }

  /* home overlay (#hw) is rebuilt by the game: add the link next to "How scoring works" each time */
  function homeLink() {
    var hw = document.getElementById("hw");
    if (!hw) return;
    hw.querySelectorAll(".hw-how").forEach(function (how) {
      var line = how.parentNode;
      if (!line || line.querySelector(".hw-legal")) return;
      if (line.namespaceURI === "http://www.w3.org/2000/svg") {
        var t = document.createElementNS(line.namespaceURI, "tspan");
        t.setAttribute("class", "hw-legal");
        t.setAttribute("style", "cursor:pointer;text-decoration:underline");
        t.textContent = "About & legal";
        t.addEventListener("click", function (e) { e.stopPropagation(); location.href = URL_LEGAL; });
        line.appendChild(document.createTextNode(" \u00b7 "));
        line.appendChild(t);
        /* a real SVG link, so search engines can follow it too */
        var ga = document.createElementNS(line.namespaceURI, "a");
        ga.setAttribute("href", URL_GUIDE);
        ga.setAttribute("class", "hw-legal hw-guide");
        ga.textContent = "How to play";
        ga.addEventListener("click", function (e) { e.stopPropagation(); });
        line.appendChild(document.createTextNode(" \u00b7 "));
        line.appendChild(ga);
        /* phones show it after the copyright; wide screens have no copyright text, so it follows the links */
        var svg = line.ownerSVGElement, copy = null;
        if (svg) svg.querySelectorAll("text").forEach(function (x) { if (x.textContent.indexOf("\u00a9") > -1) copy = x; });
        if (copy) {
          copy.removeAttribute("letter-spacing");
          copy.appendChild(document.createTextNode(" \u00b7 " + NOTE));
        } else line.appendChild(document.createTextNode(" \u00b7 " + NOTE));
        return;
      }
      var a = document.createElement("a");
      a.className = "hw-legal";
      a.href = URL_LEGAL;
      a.textContent = "About & legal";
      a.style.color = how.style.color || "inherit";
      a.addEventListener("click", function (e) { e.stopPropagation(); });
      line.appendChild(document.createTextNode(" · "));
      line.appendChild(a);
      var g = a.cloneNode(false);
      g.href = URL_GUIDE;
      g.textContent = "How to play";
      g.addEventListener("click", function (e) { e.stopPropagation(); });
      line.appendChild(document.createTextNode(" · "));
      line.appendChild(g);
      line.appendChild(document.createTextNode(" \u00b7 " + NOTE));
    });
  }

  /* fixed strip only while the whole screen fits; otherwise it would cover cards while scrolling */
  var placing = false;
  function place() {
    var f = document.querySelector(".lgfoot");
    if (!f || placing) return;
    placing = true;
    f.classList.remove("lgflow");
    var flow = innerWidth > 700 && document.documentElement.scrollHeight > innerHeight + 2;
    f.classList.toggle("lgflow", flow);
    placing = false;
  }
  function start() {
    css();
    footer();
    place();
    addEventListener("resize", place);
    var app = document.getElementById("app");
    /* speed: at most one check per frame, however many DOM changes happen (timer ticks, answers) */
    var pend = 0;
    function soon() { if (!pend) pend = requestAnimationFrame(function () { pend = 0; place(); homeLink(); }); }
    if (app) new MutationObserver(soon).observe(app, { childList: true, subtree: true });
    if (window.ResizeObserver && app) new ResizeObserver(soon).observe(app);
    homeLink();
    new MutationObserver(soon).observe(document.body, { childList: true });
    var hw = null;
    new MutationObserver(function () { var h = document.getElementById("hw"); if (h && h !== hw) { hw = h; new MutationObserver(soon).observe(h, { childList: true, subtree: true }); soon(); } }).observe(document.body, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
