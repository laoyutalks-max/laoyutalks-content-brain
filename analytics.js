/* =========================================================
   LAOYU ANALYTICS (4.2) — privacy-first, consent-gated, OFF by default.

   Nothing is collected or sent until BOTH are true:
     1. the owner sets GOATCOUNTER below (a free, cookie-free counter,
        https://www.goatcounter.com — create a site, put its code here), and
     2. the visitor presses "Allow" on the banner.
   No cookies. No personal data: no names, emails, AI questions or IP
   addresses are recorded by this script. Search words are sent (max 60
   characters) so LAOYU can learn which problems people look for.

   Events (call from any page script):
     LAOYU_TRACK(name, detail)   e.g. LAOYU_TRACK("ai_question", { assistant: "quality" })
   Built in: page view (+ "returning" flag), resource impressions on the
   Resources page, resource launches, library / drawer searches and
   searches with no result, finder use, AI Lab questions, sign-ups.

   Testing without a counter: localStorage.laoyuAnalyticsDebug = "1"
   shows the banner and logs every event to the console; nothing is sent.
   Visitors can change their choice any time: footer "Privacy choices".
   ========================================================= */
(function () {
  "use strict";
  var GOATCOUNTER = "";               /* e.g. "laoyutalks" -> https://laoyutalks.goatcounter.com/count. Empty = analytics off. */
  var CKEY = "laoyuConsent", SKEY = "laoyuSeen", DKEY = "laoyuAnalyticsDebug";

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var debug = get(DKEY) === "1";
  var enabled = !!GOATCOUNTER || debug;          /* is there anything to ask consent for? */
  function consent() { return get(CKEY); }      /* "yes" | "no" | null */
  function on() { return enabled && consent() === "yes"; }

  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function page() { return (location.pathname.split("/").pop() || "index.html"); }
  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase().slice(0, 60); }

  function send(path, title, isEvent) {
    if (debug) { try { console.info("[LAOYU analytics]", isEvent ? "event" : "view", path, title || ""); } catch (e) {} }
    if (!GOATCOUNTER) return;
    var u = "https://" + GOATCOUNTER + ".goatcounter.com/count?p=" + encodeURIComponent(path) +
      "&t=" + encodeURIComponent(title || "") + (isEvent ? "&e=true" : "&r=" + encodeURIComponent(document.referrer || "")) +
      "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (window.devicePixelRatio || 1)) + "&rnd=" + Math.random().toString(36).slice(2);
    try { if (navigator.sendBeacon && navigator.sendBeacon(u)) return; } catch (e) {}
    try { var img = new Image(); img.src = u; } catch (e) {}
  }

  /* Public API. Detail values are joined into the event name, e.g. "search-fail/oee loss". */
  function track(name, detail) {
    if (!on()) return;
    var parts = [String(name)];
    if (detail) Object.keys(detail).forEach(function (k) { if (detail[k] !== undefined && detail[k] !== "") parts.push(k + ":" + clean(detail[k])); });
    send(parts.join("/"), page(), true);
  }
  window.LAOYU_TRACK = track;

  function pageview() {
    if (!on()) return;
    var seen = get(SKEY), today = new Date().toISOString().slice(0, 10);
    send(location.pathname || "/", document.title, false);
    if (seen && seen !== today) track("returning-visitor");
    set(SKEY, today);
  }

  /* ---------- consent banner ---------- */
  var bar = null;
  function banner(force) {
    if (!enabled) return;
    if (!force && consent()) return;
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "consentBar"; bar.setAttribute("role", "region"); bar.setAttribute("data-i18n-block", "");
      document.body.appendChild(bar);
    }
    bar.setAttribute("aria-label", T("Privacy choices", "隐私选项"));
    bar.innerHTML = '<p>' + T("May LAOYU count page visits and which tools are used? No cookies, no names or emails, nothing you type into a tool. ",
        "老鱼可以统计页面访问和工具使用情况吗？不使用 Cookie，不记录姓名、邮箱，也不记录你在工具里输入的内容。") +
      '<a href="privacy.html#analytics">' + T("Details", "详情") + "</a></p>" +
      '<div class="consentAct"><button type="button" class="btn outline" data-consent="no">' + T("No thanks", "不用了") + "</button>" +
      '<button type="button" class="btn pri" data-consent="yes">' + T("Allow", "允许") + "</button></div>";
    bar.hidden = false;
  }
  function choose(v) {
    var was = consent();
    set(CKEY, v);
    if (v === "no") set(SKEY, null);
    if (bar) bar.hidden = true;
    if (v === "yes" && was !== "yes") pageview();
    status();
  }
  function status() {
    document.querySelectorAll("[data-consent-status]").forEach(function (el) {
      el.textContent = !enabled ? T("Analytics is switched off on this site. Nothing is counted.", "本站未开启访问统计，不会统计任何内容。")
        : consent() === "yes" ? T("You allowed anonymous counting.", "你已允许匿名统计。")
        : consent() === "no" ? T("You declined. Nothing is counted.", "你已拒绝，不会统计任何内容。")
        : T("You have not chosen yet. Nothing is counted until you allow it.", "你尚未选择。在你允许之前不会统计任何内容。");
    });
  }

  /* ---------- built-in events ---------- */
  function linkPage(a) { var h = a.getAttribute("href") || ""; return /^[a-z0-9-]+\.html/.test(h) ? h.split(/[?#]/)[0] : ""; }
  var SCOPES = ".rCard, .tCard, .sfItem, .sbBody, .kitRel, .pvRel, #rlPrev, #hPopular, #hProblems, .meShelf, .pathStep, .paths, .r3Card, .r3SfItem, .r3TplCol, .r3Map, #rDemos";
  function wire() {
    document.addEventListener("click", function (e) {
      var c = e.target.closest("[data-consent]");
      if (c) { choose(c.getAttribute("data-consent")); return; }
      if (enabled && e.target.closest("[data-consent-open]")) { e.preventDefault(); banner(true); var b = bar && bar.querySelector("button"); if (b) b.focus(); return; }
      var a = e.target.closest("a[href]");
      if (a && a.closest(SCOPES)) { var p = linkPage(a); if (p) track("launch", { tool: p.replace(/\.html$/, ""), from: page().replace(/\.html$/, "") }); }
    });
    /* searches: counted once typing pauses; the result count is read from the page */
    var timers = {};
    function watch(sel, countSel) {
      document.addEventListener("input", function (e) {
        if (!e.target.matches || !e.target.matches(sel)) return;
        clearTimeout(timers[sel]);
        var inp = e.target;
        timers[sel] = setTimeout(function () {
          var q = clean(inp.value); if (q.length < 2) return;
          var n = parseInt(((document.querySelector(countSel) || {}).textContent || "").replace(/[^0-9]/g, ""), 10);
          track(n === 0 ? "search-fail" : "search", { q: q, where: page().replace(/\.html$/, "") });
        }, 1500);
      });
    }
    watch("#rlSearch, #rlSearch2", "#rlCount b");
    watch(".sbSearch input", ".sbCount");
    /* resource impressions: how many cards the library showed, once per page view */
    var grid = document.getElementById("rlGrid");
    if (grid && "IntersectionObserver" in window) {
      var seen = false, io = new IntersectionObserver(function (es) {
        if (seen || !es.some(function (x) { return x.isIntersecting; })) return;
        seen = true; io.disconnect(); track("impressions", { n: grid.querySelectorAll(".rCard").length });
      });
      io.observe(grid);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    wire(); status(); banner(false); pageview();
    document.addEventListener("laoyu:lang", function () { if (bar && !bar.hidden) banner(true); status(); });
  });
  window.LAOYU_ANALYTICS = { enabled: function () { return enabled; }, consent: consent, open: function () { banner(true); } };
})();
