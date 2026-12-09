/* ==========================================================================
   SITE CONFIGURATION — edit contact details and links here, in one place.

   Empty values ("") are treated as "not configured":
     • On the live site, every element that depends on them is hidden,
       so visitors never see a broken or placeholder link.
     • On localhost / file:// they show as dashed orange placeholder
       markers so you can see what is still missing.
   ========================================================================== */

/* Flags that JavaScript is running, so reveal animations may hide content
   until it scrolls into view. Kept here because this file loads in <head>. */
document.documentElement.classList.add("js");

window.SITE_CONFIG = {
  /* Public contact email, e.g. "hello@yourdomain.com" */
  email: "patrik.poldre@gmail.com",

  /* Full LinkedIn profile URL, e.g. "https://www.linkedin.com/in/your-handle/" */
  linkedin: "https://www.linkedin.com/in/karl-patrik-poldre-9296a043b/",

  /* GitHub profile */
  github: "https://github.com/nonkylmik",

  /* Optional public repository / project links. Leave "" to hide. */
  projects: {
    cargohaven: { repo: "https://github.com/nonkylmik/CargoHaven" },
    larkova: { repo: "" },
    seashield: { repo: "https://github.com/nonkylmik/SeaShields---First-engine-migration-for-CargoHaven" },
    astra: { repo: "https://github.com/nonkylmik/Astra" }
  },

  /* "auto" = show placeholder markers only on localhost or file://
     true   = always show them, false = never show them */
  showPlaceholders: "true"
};
