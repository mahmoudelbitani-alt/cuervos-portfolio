/* ---------- CONTACT: put Cuervos' real details here (empty = link stays inactive) ----------
   email     e.g. "hello@cuervos.com"
   whatsapp  number with country code, digits only, e.g. "201000000000"
   instagram profile link, e.g. "https://instagram.com/cuervos"
   social    links for the round icons */
(function () {
  "use strict";
  const CONTACT = {
    email: "",
    whatsapp: "",
    instagram: "",
    social: { behance: "", linkedin: "", instagram: "", facebook: "" },
  };
  const href = {
    email: CONTACT.email && "mailto:" + CONTACT.email,
    brief: CONTACT.email && "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent("New brief"),
    whatsapp: CONTACT.whatsapp && "https://wa.me/" + CONTACT.whatsapp.replace(/\D/g, ""),
    instagram: CONTACT.instagram,
  };
  const set = (a, url, external) => {
    if (!url) { a.addEventListener("click", (e) => e.preventDefault()); a.setAttribute("aria-disabled", "true"); return; }
    a.href = url;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
  };
  document.querySelectorAll("[data-contact]").forEach((a) => {
    const k = a.dataset.contact;
    set(a, href[k], k === "whatsapp" || k === "instagram");
  });
  document.querySelectorAll("[data-social]").forEach((a) => set(a, CONTACT.social[a.dataset.social] || (a.dataset.social === "instagram" && CONTACT.instagram), true));
})();
