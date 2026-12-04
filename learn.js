/* =========================================================
   LAOYUTALKS 4.0 — Learning centre (learn.html)
   Guides and videos from learn-data.js, in seven categories,
   with category, difficulty and format filters. A guide opens
   on this page; a video opens on TikTok.
   Shareable links: learn.html#cat-excel, learn.html#guide-<id>,
   and the 3.0 links learn.html#topic-<ai|mfg|people|mindset>.
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA || { resources: [], levels: {} };
  var G = window.LAOYU_LEARN;
  if (!G) return;
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function O(en, cn) { return zh() ? cn : en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function res(id) { return D.resources.filter(function (r) { return r.id === id; })[0]; }
  var OLD = { ai: "aimfg", mfg: "mfg", people: "mgmt", mindset: "mgmt" }; /* 3.0 topic links */

  var S = { cat: "all", level: "all", kind: "all" }, guide = null;
  var CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>';
  var DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h4"/></svg>';

  function match(x) {
    return (S.cat === "all" || x.cat === S.cat) && (S.level === "all" || x.level === S.level) && (S.kind === "all" || x.kind === S.kind);
  }
  function card(x) {
    var vid = x.kind === "video", r = x.tool ? res(x.tool) : null;
    return '<div class="card learnCard">' +
      '<span class="kind' + (vid ? "" : " g") + '">' + (vid ? PLAY + T("Video", "视频") : DOC + T("Guide", "指南")) + " · " + esc(L(G.cats[x.cat].t)) + "</span>" +
      '<h3><a href="' + (vid ? x.url : "#guide-" + x.id) + '"' + (vid ? ' target="_blank" rel="noopener noreferrer"' : "") + ' style="color:inherit;text-decoration:none">' + esc(L(x.title)) + "</a></h3>" +
      (x.desc ? "<p>" + esc(L(x.desc)) + "</p>" : "") +
      '<span class="tMeta"><span>' + CLOCK + esc(L(x.time)) + "</span><span>" + esc(L(D.levels[x.level])) + "</span></span>" +
      '<span class="tFoot">' + (vid ? '<a class="lk" href="' + x.url + '" target="_blank" rel="noopener noreferrer">' + T("Watch on TikTok ↗", "在 TikTok 观看 ↗") + "</a>"
        : '<a class="lk" href="#guide-' + x.id + '">' + T("Read the guide →", "阅读指南 →") + "</a>") +
        (r ? '<a class="lk" href="' + r.url + '">' + T("Tool: ", "工具：") + esc(L(r.title)) + "</a>" : "") + "</span></div>";
  }
  function filters() {
    var n = function (k) { return G.items.filter(function (x) { return k === "all" || x.cat === k; }).length; };
    $("lnFilter").innerHTML = [["all", ["All categories", "全部分类"]]].concat(Object.keys(G.cats).map(function (k) { return [k, G.cats[k].t]; }))
      .map(function (x) { return '<button type="button" class="fChip" data-cat="' + x[0] + '" aria-pressed="' + (S.cat === x[0]) + '">' + esc(L(x[1])) + " (" + n(x[0]) + ")</button>"; }).join("");
    var opt = function (v, cur, label) { return '<option value="' + v + '"' + (cur === v ? " selected" : "") + ">" + esc(label) + "</option>"; };
    $("lnSel").innerHTML =
      '<label for="lnLevel">' + T("Difficulty", "难度") + '</label><select id="lnLevel">' + opt("all", S.level, O("All levels", "全部难度")) +
        Object.keys(D.levels).map(function (k) { return opt(k, S.level, O(D.levels[k][0], D.levels[k][1])); }).join("") + "</select>" +
      '<label for="lnKind">' + T("Format", "形式") + '</label><select id="lnKind">' + opt("all", S.kind, O("Guides and videos", "指南和视频")) + opt("guide", S.kind, O("Guides", "指南")) + opt("video", S.kind, O("Videos", "视频")) + "</select>";
  }
  function grid() {
    var list = G.items.filter(match);
    /* guides first, then videos, newest first within each */
    list.sort(function (a, b) { return a.kind === b.kind ? (a.date < b.date ? 1 : -1) : a.kind === "guide" ? -1 : 1; });
    $("lnCount").textContent = T(list.length + (list.length === 1 ? " item" : " items"), list.length + " 项内容");
    $("lnGrid").innerHTML = list.map(card).join("");
    var e = $("lnEmpty");
    e.hidden = !!list.length;
    e.innerHTML = list.length ? "" : T("Nothing matches these filters yet. ", "暂无符合这些筛选条件的内容。") + '<button type="button" class="tryLink" data-reset>' + T("Clear filters", "清除筛选") + "</button>";
  }
  function showGuide() {
    var box = $("lnGuide"), g = guide && G.guides.filter(function (x) { return x.id === guide; })[0];
    if (!g) { box.hidden = true; box.innerHTML = ""; return; }
    var tools = (g.tools || []).map(res).filter(Boolean);
    box.hidden = false;
    box.innerHTML = '<div class="guideNav"><span class="kind g">' + DOC + T("Guide", "指南") + " · " + esc(L(G.cats[g.cat].t)) + " · " + esc(L(g.time)) + " · " + esc(L(D.levels[g.level])) + '</span><button type="button" class="btn" data-close>' + T("Close", "关闭") + "</button></div>" +
      "<h2>" + esc(L(g.title)) + '</h2><p class="intro">' + esc(L(g.intro)) + "</p>" +
      "<ol>" + g.steps.map(function (s) { return "<li>" + esc(L(s)) + "</li>"; }).join("") + "</ol>" +
      '<p class="tip"><b>' + T("Tip: ", "提示：") + "</b>" + esc(L(g.tip)) + "</p>" +
      (tools.length ? '<div class="csFoot"><b>' + T("Use it now:", "马上用起来：") + "</b>" + tools.map(function (r) { return '<a class="lk" href="' + r.url + '">' + esc(L(r.title)) + " →</a>"; }).join("") + "</div>" : "");
  }
  function render() { filters(); grid(); showGuide(); }
  function setHash(h) { try { history.replaceState(null, "", h ? "#" + h : location.pathname); } catch (e) {} }

  function fromHash(scroll) {
    var h = (location.hash || "").slice(1), m;
    guide = null;
    if ((m = h.match(/^guide-([\w-]+)$/)) && G.guides.some(function (g) { return g.id === m[1]; })) guide = m[1];
    else if ((m = h.match(/^cat-(\w+)$/)) && G.cats[m[1]]) S.cat = m[1];
    else if ((m = h.match(/^topic-(\w+)$/)) && OLD[m[1]]) S.cat = OLD[m[1]];
    render();
    if (scroll && guide) { var b = $("lnGuide"); b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true }); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("lnGrid")) return;
    $("lnFilter").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      S.cat = b.dataset.cat; setHash(S.cat === "all" ? "" : "cat-" + S.cat); guide = null; render();
    });
    $("lnSel").addEventListener("change", function (e) {
      if (e.target.id === "lnLevel") S.level = e.target.value;
      if (e.target.id === "lnKind") S.kind = e.target.value;
      grid();
    });
    $("lnEmpty").addEventListener("click", function (e) { if (e.target.closest("[data-reset]")) { S = { cat: "all", level: "all", kind: "all" }; setHash(""); render(); } });
    $("lnGuide").addEventListener("click", function (e) {
      if (!e.target.closest("[data-close]")) return;
      var was = guide; guide = null; setHash(S.cat === "all" ? "" : "cat-" + S.cat); showGuide();
      var a = document.querySelector('#lnGrid a[href="#guide-' + was + '"]'); if (a) a.focus();
    });
    window.addEventListener("hashchange", function () { fromHash(true); });
    document.addEventListener("laoyu:lang", render);
    fromHash(true);
  });
})();
