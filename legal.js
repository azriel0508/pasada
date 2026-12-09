/* Pasada: adds the "About & legal" links (site footer + home screen line).
   Kept in its own file so the game build does not need to change for legal text. */
(function () {
  "use strict";
  var URL_LEGAL = "legal.html";
  var YEAR = "2026", OWNER = "PasikLabs";

  function css() {
    if (document.getElementById("lgcss")) return;
    var st = document.createElement("style");
    st.id = "lgcss";
    st.textContent =
      ".lgfoot{position:relative;z-index:5;max-width:760px;margin:0 auto 18px;padding:0 16px;text-align:center}" +
      ".lgfoot div{display:inline-block;background:#FBF5E6;color:#2A1D14;border:1.5px solid #2A1D14;border-radius:8px;padding:6px 14px;font:italic 15px/1.5 'IM Fell English',Georgia,serif;box-shadow:3px 3px 0 rgb(42 29 20/.8)}" +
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
    f.innerHTML = '<div>&copy; ' + YEAR + ' ' + OWNER + ' &middot; <a href="' + URL_LEGAL + '#about">About</a> &middot; <a href="' + URL_LEGAL + '#privacy">Privacy</a> &middot; <a href="' + URL_LEGAL + '#terms">Terms</a> &middot; <a href="' + URL_LEGAL + '#credits">Credits</a></div>';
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
      var a = document.createElement("a");
      a.className = "hw-legal";
      a.href = URL_LEGAL;
      a.textContent = "About & legal";
      a.style.color = how.style.color || "inherit";
      a.addEventListener("click", function (e) { e.stopPropagation(); });
      line.appendChild(document.createTextNode(" · "));
      line.appendChild(a);
    });
  }

  function start() {
    css();
    footer();
    homeLink();
    new MutationObserver(homeLink).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
