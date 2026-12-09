/* ==========================================================================
   Karl-Patrik Poldre — Portfolio interactions
   No dependencies. Every feature degrades gracefully without JavaScript.
   ========================================================================== */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------
     1. Config binding
     [data-href="key"]      → sets href (email becomes mailto:)
     [data-text="key"]      → sets text content
     [data-requires="key"]  → element is hidden in HTML by default and
                              revealed only when the value exists
                              (or marked as a placeholder in preview mode)
     ------------------------------------------------------------------ */
  function getValue(path) {
    return path.split(".").reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : "";
    }, config);
  }

  function isPreview() {
    if (config.showPlaceholders === true) return true;
    if (config.showPlaceholders === false) return false;
    var host = location.hostname;
    return location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "" || host === "[::1]";
  }

  var preview = isPreview();
  var missing = [];

  function noteMissing(key) {
    if (missing.indexOf(key) === -1) missing.push(key);
  }

  document.querySelectorAll("[data-href]").forEach(function (el) {
    var key = el.getAttribute("data-href");
    var value = String(getValue(key) || "").trim();
    if (value) {
      el.setAttribute("href", key === "email" ? "mailto:" + value : value);
      if (/^https?:\/\//.test(value)) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    } else {
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      noteMissing(key);
    }
  });

  document.querySelectorAll("[data-text]").forEach(function (el) {
    var value = String(getValue(el.getAttribute("data-text")) || "").trim();
    if (value) el.textContent = value;
  });

  document.querySelectorAll("[data-requires]").forEach(function (el) {
    var key = el.getAttribute("data-requires");
    var value = String(getValue(key) || "").trim();
    if (value) {
      el.hidden = false;
    } else if (preview) {
      el.hidden = false;
      el.classList.add("is-placeholder");
      el.setAttribute("data-placeholder-note", "Placeholder: set " + key + " in js/config.js");
      noteMissing(key);
    } else {
      el.hidden = true;
    }
  });

  if (preview && missing.length) {
    var banner = document.createElement("div");
    banner.className = "preview-banner";
    banner.setAttribute("role", "note");
    banner.textContent = "Local preview · unset in js/config.js: " + missing.join(", ") + " (hidden automatically on the live site)";
    document.body.appendChild(banner);
  }

  /* ------------------------------------------------------------------
     2. Header state on scroll
     ------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  var ticking = false;
  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    ticking = false;
  }
  if (header) {
    updateHeader();
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     3. Mobile menu (accessible: aria-expanded, Esc, focus containment)
     ------------------------------------------------------------------ */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");

  function focusables() {
    return Array.prototype.slice.call(
      menu.querySelectorAll("a[href], button:not([disabled])")
    ).filter(function (el) { return !el.closest("[hidden]"); });
  }

  function setMenu(open, restoreFocus) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
    document.body.classList.toggle("menu-open", open);
    if (open) {
      var items = focusables();
      if (items[0]) items[0].focus({ preventScroll: true });
    } else if (restoreFocus) {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true", true);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false, false);
    });
    document.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        setMenu(false, true);
      } else if (e.key === "Tab") {
        // Keep focus within the toggle + menu while open
        var items = [toggle].concat(focusables());
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Close the panel if the viewport grows past the mobile breakpoint
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (mq) {
      if (mq.matches && menu.classList.contains("is-open")) setMenu(false, false);
    });
  }

  /* ------------------------------------------------------------------
     4. Scroll spy — marks the current section in the navigation
     ------------------------------------------------------------------ */
  var navLinks = document.querySelectorAll(".nav__link[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var linkFor = {};
    navLinks.forEach(function (a) { linkFor[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var active = linkFor[entry.target.id];
        if (active) active.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------------------------------------------------
     5. Reveal on scroll
     ------------------------------------------------------------------ */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    revealables.forEach(function (el) { revealer.observe(el); });
  }

  /* ------------------------------------------------------------------
     6. Copy email to clipboard
     ------------------------------------------------------------------ */
  var copyBtn = document.querySelector("[data-copy-email]");
  var copyStatus = document.getElementById("copy-status");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = String(config.email || "").trim();
      if (!email || !navigator.clipboard) return;
      navigator.clipboard.writeText(email).then(function () {
        copyBtn.textContent = "Copied";
        if (copyStatus) copyStatus.textContent = "Email address copied to clipboard.";
        setTimeout(function () {
          copyBtn.textContent = "Copy";
          if (copyStatus) copyStatus.textContent = "";
        }, 2000);
      }).catch(function () { /* clipboard unavailable — the mailto link still works */ });
    });
  }

  /* ------------------------------------------------------------------
     7. Back to top + current year
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-back-to-top]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      var skip = document.querySelector(".brand");
      if (skip) skip.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  root.classList.add("is-ready");
})();
