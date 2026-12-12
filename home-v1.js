/* =========================================================
   LAOYUTALKS homepage v1 — interaction layer (homepage only)
   1. Hero problem finder: live matches as you type
   2. Hero scene: pointer depth (fine pointers, motion allowed)
   3. Section rail: "on this page" navigation with scroll spy
   4. Problems: inline recommendations instead of leaving the page
   5. Popular tools: category tabs
   6. ASK LAOYU: related free tools while you type
   All matching is local keyword matching (smart-finder.js), not AI.
   Every block is progressive: without this file the page still
   works (the finder form submits to resources.html?find=…, the
   problem tiles are links).
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA, F = window.LAOYU_FINDER;
  if (!D || !D.resources) return;

  var root = document.documentElement;
  function mq(q) { return window.matchMedia ? window.matchMedia(q).matches : false; }
  var reduce = mq("(prefers-reduced-motion: reduce)");
  function zh() { return root.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function res(id) { return D.resources.filter(function (x) { return x.id === id; })[0]; }
  function typeName(r) { return D.types && D.types[r.type] ? L(D.types[r.type]) : ""; }
  function catName(r) { return D.cats3 && D.cats3[r.cat3] ? L(D.cats3[r.cat3].t) : ""; }

  var ASSIST = {
    manufacturing: ["Manufacturing assistant", "制造助手"], quality: ["Quality assistant", "质量助手"],
    management: ["Management assistant", "管理助手"], data: ["Data assistant", "数据助手"]
  };
  /* Questions typed here go to the AI Lab through sessionStorage (same as home3.js), never the address */
  function askLink(q, a) {
    return '<a class="hvAskGo" href="ai-lab.html?a=' + encodeURIComponent(a || "manufacturing") + '" data-hv-ask="' + esc(q) + '">' +
      esc(T("Ask the " + ASSIST[a || "manufacturing"][0].toLowerCase() + " →", "问" + ASSIST[a || "manufacturing"][1] + " →")) + "</a>";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-hv-ask]");
    if (!a) return;
    try { sessionStorage.setItem("laoyuAskDraft", a.getAttribute("data-hv-ask").slice(0, 1000)); } catch (x) { /* storage blocked: AI Lab opens empty */ }
  });

  function miniCard(it) {
    var r = res(it.id); if (!r) return "";
    /* 12.0: a reason in words when the finder knows the need, otherwise the matched words */
    var rs = F && F.reason ? F.reason(it) : null;
    var why = rs ? '<small class="hvWhy">' + esc(L(rs)) + "</small>" :
      it.why && it.why.length ? '<small class="hvWhy">' + esc(T("Matches: ", "匹配：")) + esc(it.why.slice(0, 2).join(", ")) + "</small>" : "";
    var meta = '<small class="hvMeta">' + esc([D.levels && D.levels[r.level] ? L(D.levels[r.level]) : "", r.setup ? L(r.setup) : ""].filter(Boolean).join(" · ")) + "</small>";
    return '<li><a class="hvMini" href="' + esc(r.url) + '"><span class="hvMiniTop"><span class="chip">' + esc(typeName(r)) + "</span>" +
      (catName(r) ? '<span class="hvCat">' + esc(catName(r)) + "</span>" : "") + "</span><b>" + esc(L(r.title)) + "</b><em>" + esc(L(r.problem)) + "</em>" + why + meta + "</a></li>";
  }

  /* ---------- 1. Hero problem finder ---------- */
  var TRY = [["downtime is too high", "停机太多"], ["the same defect keeps coming back", "同样的缺陷反复出现"], ["short of operators", "人手不够"], ["daily report takes too long", "日报太花时间"]];
  function finder() {
    var form = $("hvFind"), inp = $("hvFindIn"), out = $("hvFindOut");
    if (!form || !inp || !out || !F) return;
    var timer = 0, last = "";
    function place() { inp.placeholder = T("e.g. downtime is too high", "例如：停机太多"); form.setAttribute("aria-label", T("Find a tool for your problem", "为你的问题查找工具")); }
    function tryChips() {
      return '<p class="hvTry"><span>' + esc(T("Try:", "试试：")) + "</span>" + TRY.map(function (t) {
        return '<button type="button" class="hvChip" data-hv-try="' + esc(L(t)) + '">' + esc(L(t)) + "</button>";
      }).join("") + "</p>";
    }
    function render(q) {
      q = (q || "").trim(); last = q;
      if (!q) { out.innerHTML = ""; out.hidden = true; inp.setAttribute("aria-expanded", "false"); return; }
      var r = F.recommend(q), items = r.items.slice(0, 4);
      var html;
      if (!items.length) {
        html = '<p class="hvEmpty">' + esc(T("No direct match yet. Try other words, or ask LAOYU in your own words.", "暂时没有直接匹配。换个说法试试，或者直接问老鱼。")) + "</p>" + tryChips() +
          '<p class="hvFoot">' + askLink(q, "manufacturing") + "</p>";
      } else {
        var lab = r.intents.length && F.label(r.intents[0]) ? L(F.label(r.intents[0])) : "";
        html = (lab ? '<p class="hvFor">' + esc(T("Best matches for ", "最匹配：")) + "<b>" + esc(lab) + "</b></p>" : "") +
          '<ul class="hvMiniList">' + items.map(miniCard).join("") + "</ul>" +
          '<p class="hvFoot"><a href="resources.html?find=' + encodeURIComponent(q) + '">' + esc(T("See all matches in Resources →", "在资源库查看全部匹配 →")) + "</a>" +
          (r.assistant ? askLink(q, r.assistant) : "") + "</p>";
      }
      out.innerHTML = html; out.hidden = false; inp.setAttribute("aria-expanded", "true");
    }
    inp.setAttribute("aria-expanded", "false");
    inp.addEventListener("input", function () { clearTimeout(timer); var v = inp.value; timer = setTimeout(function () { render(v); }, 160); });
    inp.addEventListener("focus", function () { if (!inp.value.trim() && out.hidden) { out.innerHTML = tryChips(); out.hidden = false; } });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { inp.value = ""; render(""); }
      if (e.key === "ArrowDown") { var f = out.querySelector("a, button"); if (f) { e.preventDefault(); f.focus(); } }
    });
    out.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Escape") return;
      var list = [].slice.call(out.querySelectorAll("a, button")), i = list.indexOf(document.activeElement);
      e.preventDefault();
      if (e.key === "Escape") { inp.focus(); return; }
      var n = e.key === "ArrowDown" ? i + 1 : i - 1;
      if (n < 0) inp.focus(); else if (list[n]) list[n].focus();
    });
    out.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hv-try]"); if (!b) return;
      inp.value = b.getAttribute("data-hv-try"); render(inp.value); inp.focus();
    });
    form.addEventListener("submit", function (e) {
      var v = inp.value.trim();
      if (!v) { e.preventDefault(); inp.focus(); out.innerHTML = tryChips(); out.hidden = false; }
      /* otherwise the form opens resources.html?find=… (the full finder) */
    });
    /* close the tray when focus and pointer leave the finder */
    document.addEventListener("pointerdown", function (e) { if (!form.contains(e.target) && !inp.value.trim()) { out.hidden = true; } });
    document.addEventListener("laoyu:lang", function () { place(); if (!out.hidden) { if (last) render(last); else out.innerHTML = tryChips(); } });
    place();
    /* "Describe my problem" buttons elsewhere jump back here and focus the box */
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-hv-focus]"); if (!a) return;
      e.preventDefault();
      form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setTimeout(function () { inp.focus({ preventScroll: true }); }, reduce ? 0 : 450);
    });
  }

  /* ---------- 2. Hero scene depth ---------- */
  function depth() {
    var hero = document.querySelector(".h5Hero"); if (!hero || reduce || !mq("(hover: hover) and (pointer: fine)")) return;
    var raf = 0, x = 0, y = 0;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        hero.style.setProperty("--hvX", x.toFixed(3)); hero.style.setProperty("--hvY", y.toFixed(3));
      });
    });
    hero.addEventListener("pointerleave", function () { hero.style.setProperty("--hvX", 0); hero.style.setProperty("--hvY", 0); });
  }

  /* ---------- 3. Section rail ---------- */
  var RAIL = [
    ["ecosystem", ["Six pillars", "六大板块"]], ["problems", ["Problems", "问题"]], ["popular", ["Resources", "资源"]],
    ["automate", ["Automation", "自动化"]], ["solutions", ["Solutions", "解决方案"]], ["cases", ["Case studies", "案例"]],
    ["ask", ["ASK LAOYU", "问老鱼"]], ["areas", ["Manufacturing × AI", "制造 × AI"]],
    ["learn", ["Learn", "学习"]], ["story", ["About LAOYU", "关于老鱼"]], ["community", ["Community", "社区"]]
  ];
  function rail() {
    var secs = RAIL.filter(function (x) { return $(x[0]); });
    if (secs.length < 3) return;
    var nav = document.createElement("nav");
    nav.className = "hvRail"; nav.id = "hvRail";
    function draw() {
      nav.setAttribute("aria-label", T("On this page", "本页内容"));
      nav.innerHTML = "<ol>" + secs.map(function (x) {
        return '<li><a href="#' + x[0] + '" data-hv-sec="' + x[0] + '"><i aria-hidden="true"></i><span>' + esc(L(x[1])) + "</span></a></li>";
      }).join("") + "</ol>";
    }
    draw();
    document.body.appendChild(nav);
    var current = "";
    function mark(id) {
      if (id === current) return; current = id;
      [].forEach.call(nav.querySelectorAll("a"), function (a) {
        var on = a.getAttribute("data-hv-sec") === id;
        a.classList.toggle("on", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    var hero = document.querySelector(".h5Hero"), cta = $("start");
    function onScroll() {
      var y = window.innerHeight * .35, best = "";
      secs.forEach(function (x) { var r = $(x[0]).getBoundingClientRect(); if (r.top <= y && r.bottom > 0) best = x[0]; });
      mark(best);
      var hb = hero ? hero.getBoundingClientRect().bottom : 0, ct = cta ? cta.getBoundingClientRect().top : 1e9;
      nav.classList.toggle("show", hb < window.innerHeight * .4 && ct > window.innerHeight * .6);
    }
    var t = false;
    window.addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; onScroll(); }); } }, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("laoyu:lang", function () { draw(); current = ""; onScroll(); });
    onScroll();
  }

  /* ---------- 4. Problems: inline recommendations ---------- */
  var openTile = -1;
  function problems() {
    var box = $("hProblems"), panel = $("hvProbPanel");
    if (!box || !panel || !F) return;
    function tiles() { return [].slice.call(box.querySelectorAll("a.prob")); }
    function query(a) { try { return new URL(a.getAttribute("href"), location.href).searchParams.get("find") || ""; } catch (e) { return ""; } }
    function area(a) { try { return new URL(a.getAttribute("href"), location.href).searchParams.get("problem") || ""; } catch (e) { return ""; } }
    function prep() {
      tiles().forEach(function (a, i) {
        a.setAttribute("role", "button");
        a.setAttribute("aria-controls", "hvProbPanel");
        a.setAttribute("aria-expanded", i === openTile ? "true" : "false");
        a.classList.toggle("on", i === openTile);
        var go = a.querySelector(".go"); if (go) go.textContent = i === openTile ? T("Hide tools ↑", "收起工具 ↑") : T("Show tools ↓", "查看工具 ↓");
      });
    }
    function show(i, focus) {
      var a = tiles()[i]; if (!a) return;
      openTile = i; prep();
      var pid = area(a), q = query(a), r = pid && F.byProblem ? F.byProblem(pid) : F.recommend(q), items = r.items.slice(0, 3);
      var title = pid && a.querySelector("h3") ? a.querySelector("h3").textContent : a.querySelector("p") ? a.querySelector("p").textContent : q;
      if (pid && !q) q = title;
      panel.innerHTML = '<div class="hvPanelHead"><div><span class="kicker">' + esc(T("Recommended for", "推荐用于")) + "</span><h3>" + esc(title) + "</h3></div>" +
        '<button type="button" class="hvClose" data-hv-close aria-label="' + esc(T("Close recommendations", "关闭推荐")) + '">×</button></div>' +
        '<ul class="hvMiniList">' + items.map(miniCard).join("") + "</ul>" +
        '<p class="hvFoot"><a href="' + esc(a.getAttribute("href")) + '">' + esc(T("Open the full finder →", "打开完整查找器 →")) + "</a>" + (r.assistant ? askLink(q, r.assistant) : "") + "</p>";
      panel.hidden = false;
      if (focus) panel.focus({ preventScroll: true });
      var pr = panel.getBoundingClientRect();
      if (pr.bottom > window.innerHeight) panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
    function hide(focusTile) {
      var a = tiles()[openTile]; openTile = -1; panel.hidden = true; panel.innerHTML = ""; prep();
      if (focusTile && a) a.focus();
    }
    box.addEventListener("click", function (e) {
      var a = e.target.closest("a.prob"); if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; /* new tab: keep the link */
      e.preventDefault();
      var i = tiles().indexOf(a);
      if (i === openTile) hide(false); else show(i, false);
    });
    box.addEventListener("keydown", function (e) {
      if (e.key !== " ") return;
      var a = e.target.closest("a.prob"); if (!a) return;
      e.preventDefault(); a.click();
    });
    panel.addEventListener("click", function (e) { if (e.target.closest("[data-hv-close]")) hide(true); });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(true); });
    /* home3.js redraws the tiles when the language changes */
    document.addEventListener("laoyu:lang", function () { var i = openTile; prep(); if (i > -1) show(i, false); });
    prep();
  }

  /* ---------- 5. Popular tools: category tabs ---------- */
  var POP_ALL = ["oee-loss-calculator", "8d-report", "manpower-gap-calculator", "shift-handover", "tool-excel-formula", "training-matrix"];
  var TABS = [
    ["all", ["Starter picks", "入门推荐"], null],
    ["production", ["Manufacturing", "制造"], ["production"]],
    ["quality", ["Quality", "质量"], ["quality"]],
    ["people", ["Management", "管理"], ["manpower"]],
    ["work", ["Productivity", "效率"], ["productivity", "excel", "analytics", "prompts"]],
    ["auto", ["Automation", "自动化"], ["automation"]]
  ];
  var popTab = "all";
  var CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  function toolCard(r) {
    var go = r.type === "workflow" ? T("View workflow →", "查看工作流程 →") : r.type === "demo" ? T("Try demo →", "试用演示 →") : T("Launch →", "打开 →");
    return '<a class="card tCard" href="' + esc(r.url) + '"><span class="chips"><span class="chip">' + esc(catName(r)) + "</span>" +
      (D.levels && D.levels[r.level] ? '<span class="chip lv">' + esc(L(D.levels[r.level])) + "</span>" : "") + "</span>" +
      "<h3>" + esc(L(r.title)) + "</h3><p>" + esc(L(r.desc)) + "</p>" +
      '<span class="tMeta"><span>' + CLOCK + esc(L(r.setup)) + '</span><span class="chip free">' + esc(T("Free", "免费")) + "</span></span>" +
      '<span class="tFoot"><span class="kicker">' + esc(typeName(r)) + '</span><span class="go">' + go + "</span></span></a>";
  }
  function popList(tab) {
    if (tab[0] === "all") return POP_ALL.map(res).filter(Boolean);
    var pref = (D.featured || []).concat(D.starters || [], POP_ALL);
    return D.resources.filter(function (r) { return tab[2].indexOf(r.cat3) > -1; })
      .sort(function (a, b) {
        var ia = pref.indexOf(a.id), ib = pref.indexOf(b.id);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      }).slice(0, 6);
  }
  function popular() {
    var bar = $("hvPopTabs"), grid = $("hPopular"); if (!bar || !grid) return;
    function drawTabs() {
      bar.setAttribute("aria-label", T("Tool categories", "工具类别"));
      bar.innerHTML = TABS.map(function (t) {
        var n = popList(t).length; if (!n) return "";
        var on = t[0] === popTab;
        return '<button type="button" role="tab" id="hvTab-' + t[0] + '" aria-controls="hPopular" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-hv-tab="' + t[0] + '">' +
          esc(L(t[1])) + (t[2] ? " <small>" + D.resources.filter(function (r) { return t[2].indexOf(r.cat3) > -1; }).length + "</small>" : "") + "</button>";
      }).join("");
      bar.hidden = false;
    }
    function drawGrid() {
      var t = TABS.filter(function (x) { return x[0] === popTab; })[0] || TABS[0];
      grid.setAttribute("aria-labelledby", "hvTab-" + t[0]);
      var list = popList(t), html = list.map(toolCard).join("");
      /* odd count in a two-column grid: finish the row with a link to the whole category */
      if (t[2] && list.length % 2) {
        var n = D.resources.filter(function (r) { return t[2].indexOf(r.cat3) > -1; }).length;
        html += '<a class="card hvMore" href="resources.html#c-' + t[2][0] + '"><b>' + esc(T("See all " + n + " " + L(t[1]).toLowerCase() + " tools →", "查看全部 " + n + " 个" + L(t[1]) + "工具 →")) + "</b><span>" +
          esc(T("Filter, compare and open them in the Resources library.", "在资源库中筛选、比较并打开。")) + "</span></a>";
      }
      grid.innerHTML = html;
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hv-tab]"); if (!b) return;
      popTab = b.getAttribute("data-hv-tab"); drawTabs(); drawGrid();
      var nb = $("hvTab-" + popTab); if (nb) nb.focus();
    });
    bar.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
      var list = [].slice.call(bar.querySelectorAll("[role=tab]")), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length;
      list[n].click();
    });
    /* home3.js redraws the "Popular" set on language change; keep the chosen tab */
    document.addEventListener("laoyu:lang", function () { drawTabs(); if (popTab !== "all") drawGrid(); });
    drawTabs();
  }

  /* ---------- 6. ASK LAOYU: related tools while typing ---------- */
  function askRelated() {
    var inp = $("hAskIn"), box = $("hvAskRel"); if (!inp || !box || !F) return;
    var timer = 0;
    function draw() {
      var q = inp.value.trim(), items = q.length > 2 ? F.recommend(q).items.slice(0, 3) : [];
      if (!items.length) { box.hidden = true; box.innerHTML = ""; return; }
      box.innerHTML = "<span>" + esc(T("Related free tools:", "相关免费工具：")) + "</span>" + items.map(function (it) {
        var r = res(it.id); return r ? '<a href="' + esc(r.url) + '">' + esc(L(r.title)) + "</a>" : "";
      }).join("");
      box.hidden = false;
    }
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(draw, 200); });
    document.addEventListener("laoyu:lang", draw);
  }

  function start() { finder(); depth(); rail(); problems(); popular(); askRelated(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
