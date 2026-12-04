/* =========================================================
   LAOYUTALKS 4.0 — Case studies page (case-studies.html)
   Gallery with an area filter; opening a case shows the eight
   standard sections. Data: cases-data.js. Links: #<case id>,
   #area-<area>.
   ========================================================= */
(function () {
  "use strict";
  var C = window.LAOYU_CASES, D = window.LAOYU_DATA || { resources: [] };
  if (!C) return;
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function res(id) { return D.resources.filter(function (r) { return r.id === id; })[0]; }
  function byId(id) { return C.items.filter(function (c) { return c.id === id; })[0]; }
  var ASK = { manufacturing: ["Manufacturing AI", "制造 AI"], quality: ["Quality AI", "质量 AI"], management: ["Management AI", "管理 AI"], data: ["Data AI", "数据 AI"] };

  var area = "all", open = null;

  function filter() {
    var areas = Object.keys(C.areas).filter(function (k) { return C.items.some(function (c) { return c.area === k; }); });
    $("csFilter").innerHTML = [["all", ["All case studies", "全部案例"]]].concat(areas.map(function (k) { return [k, C.areas[k]]; })).map(function (x) {
      return '<button type="button" class="fChip" data-area="' + x[0] + '" aria-pressed="' + (area === x[0]) + '">' + esc(L(x[1])) + "</button>";
    }).join("");
  }
  function grid() {
    var list = C.items.filter(function (c) { return area === "all" || c.area === area; });
    $("csGrid").innerHTML = list.map(function (c) {
      return '<a class="card caseCard" href="#' + c.id + '" data-case="' + c.id + '"' + (open === c.id ? ' aria-current="true"' : "") + '><span class="chips"><span class="chip">' + esc(L(C.areas[c.area])) + '</span><span class="chip a">' + T("Illustrative", "示例") + "</span></span>" +
        "<h3>" + esc(L(c.title)) + "</h3><p>" + esc(L(c.summary)) + '</p><span class="go">' + (open === c.id ? T("Shown above ↑", "已在上方展开 ↑") : T("Read the case →", "阅读案例 →")) + "</span></a>";
    }).join("");
  }
  function list(items, tag, cls) {
    return "<" + tag + (cls ? ' class="' + cls + '"' : "") + ">" + items.map(function (x) { return "<li>" + esc(L(x)) + "</li>"; }).join("") + "</" + tag + ">";
  }
  function sec(n, key, body, wide) {
    return '<section' + (wide ? ' class="wide"' : "") + "><h3><i>" + n + "</i>" + esc(L(C.sections[key])) + "</h3>" + body + "</section>";
  }
  function detail() {
    var box = $("csDetail"), c = open && byId(open);
    if (!c) { box.hidden = true; box.innerHTML = ""; return; }
    var rel = c.related.map(res).filter(Boolean);
    box.hidden = false;
    box.innerHTML =
      '<div class="csTop"><div><span class="chips"><span class="chip">' + esc(L(C.areas[c.area])) + '</span><span class="chip a">' + T("Illustrative", "示例") + "</span></span>" +
        '<h2 id="csTitle">' + esc(L(c.title)) + "</h2><p>" + esc(L(c.summary)) + '</p></div><button type="button" class="btn" data-close>' + T("Close", "关闭") + "</button></div>" +
      '<div class="csGrid">' +
        sec(1, "challenge", "<p>" + esc(L(c.challenge)) + "</p>") +
        sec(2, "existing", "<p>" + esc(L(c.existing)) + "</p>") +
        sec(3, "opportunity", "<p>" + esc(L(c.opportunity)) + "</p>") +
        sec(4, "solution", "<p>" + esc(L(c.solution)) + "</p>") +
        sec(5, "tech", '<div class="chips">' + c.tech.map(function (t) { return '<span class="chip">' + esc(typeof t === "string" ? t : L(t)) + "</span>"; }).join("") + "</div>") +
        sec(6, "approach", list(c.approach, "ol")) +
        sec(7, "impact", "<p>" + T("What to measure, before and after:", "改善前后应衡量的指标：") + "</p>" + list(c.impact, "ul", "metric") + "<p>" + esc(L(c.impactNote)) + "</p>", true) +
        sec(8, "lessons", list(c.lessons, "ul"), true) +
      "</div>" +
      '<p class="notice4">' + esc(L(C.note)) + "</p>" +
      '<div class="csFoot"><b>' + T("Try it yourself:", "自己动手试试：") + "</b>" +
        rel.map(function (r) { return '<a class="lk" href="' + r.url + '">' + esc(L(r.title)) + " →</a>"; }).join("") +
        '<a class="lk" href="ai-lab.html?a=' + c.ask + '">' + T("Ask the ", "问") + esc(L(ASK[c.ask])) + " →</a></div>";
  }
  function render() { $("csNote").innerHTML = "<span><b>" + T("About these cases.", "关于这些案例。") + "</b> " + esc(L(C.note)) + "</span>"; filter(); grid(); detail(); }

  function fromHash(scroll) {
    var h = (location.hash || "").slice(1);
    var m = h.match(/^area-(\w+)$/);
    if (m && C.areas[m[1]]) { area = m[1]; open = null; }
    else if (byId(h)) { open = h; }
    else { open = null; }
    render();
    if (scroll && open) { var d = $("csDetail"); d.scrollIntoView({ block: "start" }); d.focus({ preventScroll: true }); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("csGrid")) return;
    $("csFilter").addEventListener("click", function (e) {
      var b = e.target.closest("[data-area]"); if (!b) return;
      area = b.dataset.area; open = null;
      try { history.replaceState(null, "", area === "all" ? location.pathname : "#area-" + area); } catch (er) {}
      render();
    });
    $("csDetail").addEventListener("click", function (e) {
      if (!e.target.closest("[data-close]")) return;
      var was = open; open = null;
      try { history.replaceState(null, "", location.pathname); } catch (er) {}
      render();
      var card = document.querySelector('[data-case="' + was + '"]'); if (card) card.focus();
    });
    window.addEventListener("hashchange", function () { fromHash(true); });
    document.addEventListener("laoyu:lang", render);
    fromHash(true);
  });
})();
