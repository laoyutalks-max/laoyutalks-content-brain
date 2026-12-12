/* =========================================================
   LAOYU "MY TOOLS" (4.2) — Save and Recently opened.

   Supports the Return step of the visitor journey without an account:
   - a "Save" button on every resource card ([data-save="page.html"]) and
     on every tool page (added to the breadcrumb bar);
   - "Recently opened": tool pages (pages with a breadcrumb under
     Resources or AI Tools) are remembered when opened;
   - a shelf ([data-me-shelf]) on the homepage and Resources page lists both,
     hidden while empty.
   Stored only in this browser (localStorage "laoyuMe": page names and
   titles, nothing else). Nothing is sent anywhere. Clear any time.
   ========================================================= */
(function () {
  "use strict";
  var KEY = "laoyuMe", MAX_RECENT = 6, MAX_SAVED = 24;

  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* a page, or (12.0) one workflow in the Automation Library: automation.html#wf-… */
  function okPage(u) { return typeof u === "string" && (/^[a-z0-9-]+\.html$/.test(u) || /^automation\.html#wf-[a-z0-9-]+$/.test(u)); }

  /* read defensively: anything malformed is dropped */
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    function list(a) { return Array.isArray(a) ? a.filter(function (x) { return x && okPage(x.u); }).map(function (x) { return { u: x.u, t: String(x.t || "").slice(0, 120), at: +x.at || 0 }; }) : []; }
    return { saved: list(d && d.saved).slice(0, MAX_SAVED), recent: list(d && d.recent).slice(0, MAX_RECENT) };
  }
  function store(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }

  /* title for a page: the resource data when loaded, else what was stored */
  function title(u, fallback) {
    var D = window.LAOYU_DATA, r = D && D.resources ? D.resources.filter(function (x) { return x.url === u; })[0] : null;
    if (r) return T(r.title[0], r.title[1]);
    return fallback || u.replace(/\.html$/, "");
  }
  function pageTitle() {
    var cur = document.querySelector(".crumbs [aria-current] .en") || document.querySelector(".crumbs [aria-current]");
    return cur ? cur.textContent.trim() : document.title.split(" | ")[0];
  }

  function isSaved(u) { return load().saved.some(function (x) { return x.u === u; }); }
  function toggle(u, t) {
    var d = load(), had = d.saved.some(function (x) { return x.u === u; });
    d.saved = d.saved.filter(function (x) { return x.u !== u; });
    if (!had) d.saved.unshift({ u: u, t: t || "", at: Date.now() });
    d.saved = d.saved.slice(0, MAX_SAVED);
    var ok = store(d);
    if (ok && window.LAOYU_TRACK) window.LAOYU_TRACK(had ? "unsave" : "save", { tool: u.replace(/\.html(#|$)/, "$1") });
    return ok ? !had : had;
  }

  /* ---------- live message for screen readers and a short visual toast ---------- */
  var live = null, toastT = 0;
  function say(msg) {
    if (!live) { live = document.createElement("div"); live.className = "meToast"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); document.body.appendChild(live); }
    live.textContent = msg; live.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { live.classList.remove("on"); }, 2600);
  }

  /* ---------- Save buttons ---------- */
  function btnHTML(on) {
    return '<span aria-hidden="true">' + (on ? "★" : "☆") + "</span> " + (on ? T("Saved", "已收藏") : T("Save", "收藏"));
  }
  function paint() {
    document.querySelectorAll("[data-save]").forEach(function (b) {
      var on = isSaved(b.getAttribute("data-save"));
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.innerHTML = btnHTML(on);
      var nm = b.getAttribute("data-save-title");
      if (nm) b.setAttribute("aria-label", (on ? T("Remove from saved: ", "取消收藏：") : T("Save: ", "收藏：")) + nm);
    });
  }

  /* tool pages: remember the visit and offer Save in the breadcrumb bar */
  function toolPage() {
    var crumbs = document.querySelector(".crumbs ol");
    if (!crumbs) return;
    var parents = [].slice.call(crumbs.querySelectorAll("a")).map(function (a) { return a.getAttribute("href"); });
    if (parents.indexOf("resources.html") < 0 && parents.indexOf("ai-tools.html") < 0) return;
    var u = location.pathname.split("/").pop();
    if (!okPage(u)) return;
    var d = load(), t = pageTitle();
    d.recent = [{ u: u, t: t, at: Date.now() }].concat(d.recent.filter(function (x) { return x.u !== u; })).slice(0, MAX_RECENT);
    store(d);
    if (!crumbs.parentNode.querySelector(".meSave")) {
      var li = document.createElement("li");
      li.className = "meSaveLi";
      li.innerHTML = '<button type="button" class="meSave" data-save="' + esc(u) + '" data-save-title="' + esc(t) + '"></button>';
      crumbs.appendChild(li);
    }
  }

  /* ---------- the shelf ---------- */
  function row(x, kind) {
    return '<li><a href="' + esc(x.u) + '">' + esc(title(x.u, x.t)) + "</a>" +
      '<button type="button" class="meX" data-me-remove="' + kind + '" data-u="' + esc(x.u) + '" aria-label="' + esc(T("Remove ", "移除 ") + title(x.u, x.t)) + '">✕</button></li>';
  }
  function shelf() {
    var d = load();
    document.querySelectorAll("[data-me-shelf]").forEach(function (box) {
      var any = d.saved.length || d.recent.length;
      box.hidden = !any;
      if (!any) { box.innerHTML = ""; return; }
      box.innerHTML = '<div class="wrap meWrap"><div class="meHead"><h2>' + T("Your tools", "我的工具") + "</h2><p>" +
          T("Saved and recently opened in this browser. Nothing is sent anywhere.", "仅保存在本浏览器中的收藏和最近打开记录，不会发送到任何地方。") + "</p></div>" +
        '<div class="meCols">' +
          (d.saved.length ? '<div><h3>★ ' + T("Saved", "已收藏") + '</h3><ul class="meList">' + d.saved.map(function (x) { return row(x, "saved"); }).join("") + "</ul></div>" : "") +
          (d.recent.length ? '<div><h3>' + T("Recently opened", "最近打开") + '</h3><ul class="meList">' + d.recent.map(function (x) { return row(x, "recent"); }).join("") + "</ul></div>" : "") +
        "</div>" +
        '<button type="button" class="lk meClear" data-me-clear>' + T("Clear my tools", "清除我的工具") + "</button></div>";
    });
  }

  function all() { paint(); shelf(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-save]");
    if (b) {
      var u = b.getAttribute("data-save"); if (!okPage(u)) return;
      var nm = b.getAttribute("data-save-title") || title(u);
      var before = isSaved(u), now = toggle(u, nm);
      if (now === before) say(T("Couldn't save in this browser (storage is blocked).", "无法在本浏览器中保存（存储被阻止）。"));
      else say(now ? T("Saved. Find it under Your tools on the home and Resources pages.", "已收藏。可在首页和资源页的“我的工具”中找到。") : T("Removed from saved.", "已取消收藏。"));
      all(); return;
    }
    var r = e.target.closest("[data-me-remove]");
    if (r) {
      var d = load(), k = r.getAttribute("data-me-remove"), ru = r.getAttribute("data-u");
      if (k === "saved" || k === "recent") d[k] = d[k].filter(function (x) { return x.u !== ru; });
      store(d); all(); say(T("Removed.", "已移除。"));
      var first = document.querySelector("[data-me-shelf] a, [data-me-shelf] button"); if (first) first.focus();
      return;
    }
    if (e.target.closest("[data-me-clear]")) {
      store({ saved: [], recent: [] }); all(); say(T("Your tools were cleared.", "已清除我的工具。"));
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    toolPage(); all();
    /* cards are re-drawn by other scripts (filters, language); repaint Save buttons after each change */
    var t = 0;
    if ("MutationObserver" in window) new MutationObserver(function (ms) {
      if (!ms.some(function (m) { return [].some.call(m.addedNodes, function (n) { return n.nodeType === 1 && (n.matches("[data-save]") || n.querySelector && n.querySelector("[data-save]")); }); })) return;
      clearTimeout(t); t = setTimeout(paint, 30);
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("laoyu:lang", function () { setTimeout(all, 0); });
  });
  window.LAOYU_ME = { load: load, isSaved: isSaved };
})();
