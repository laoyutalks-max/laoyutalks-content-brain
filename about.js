/* About / Our Story: subtle reveal-on-scroll for .abReveal blocks.
   Content is fully visible without JS, with reduced motion, or if
   IntersectionObserver is missing. */
(function () {
  var els = document.querySelectorAll(".abReveal");
  if (!els.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("abJs");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el) {
    // anything already on screen shows at once (no flash on load)
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    else io.observe(el);
  });
})();
