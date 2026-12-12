/* =========================================================
   LAOYUTALKS 12.0 — Phase 5: Manufacturing Solutions Hub (solutions.html)
   Adds to the seven static area cards (they stay as written, for search
   engines and for visitors without JavaScript):
   · a three-step path per area: Start → Automate → Improve
   · matching Automation Library workflows (from smart-finder.js)
   · links to the Resources finder and the Automation Library for the area
   · "Which area am I in?": three questions, fixed rules, in this browser
   · the area bar at the top shows where you are
   "Improve" names what to measure. It sets no targets and promises no results.
   Needs resources-data.js and workflows-data.js; smart-finder.js is optional.
   Nothing is stored or sent.
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA;
  if (!D || !D.resources) return;
  var F = window.LAOYU_FINDER && window.LAOYU_FINDER.workflows ? window.LAOYU_FINDER : null;

  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function res(id) { return D.resources.filter(function (r) { return r.id === id; })[0] || null; }
  function wf(id) { return (D.workflows || []).filter(function (w) { return w.id === id; })[0] || null; }

  /* One entry per area card. problem = the Smart Finder problem area (null: no single one).
     wf = workflows to show when smart-finder.js is missing. */
  var AREAS = {
    production: { problem: "efficiency", start: "oee-loss-calculator", wf: ["wf-production-report", "wf-downtime-qr"],
      act: ["Put in one week of output and stops for one line, and find the biggest loss.", "填入一条产线一周的产量和停机数据，找出最大的损失。"],
      measure: [["Output against plan, per line and shift", "按产线和班次的实际产量与计划对比"], ["Downtime minutes by cause", "按原因统计的停机分钟数"], ["Scrap rate", "报废率"], ["OEE: availability, performance and quality", "OEE：可用率、性能和质量"]] },
    workforce: { problem: "manpower", start: "manpower-gap-calculator", wf: ["wf-manpower", "wf-request-approval"],
      act: ["Work out the people you need per shift against the people you have.", "算出每个班次需要的人数和实际人数的差距。"],
      measure: [["Planned and actual headcount per shift", "每班计划人数与实际人数"], ["Absence rate", "缺勤率"], ["People able to run each key job", "能操作每个关键岗位的人数"], ["Overtime hours", "加班工时"]] },
    quality: { problem: "quality", start: "fishbone-5why", wf: ["wf-ai-rca", "wf-forms-checklist"],
      act: ["Take one repeat defect and work it back to a cause you can prove.", "选一个反复出现的缺陷，追溯到能被证明的原因。"],
      measure: [["Defect and scrap rate by type", "按类型统计的缺陷率和报废率"], ["Issues that come back after being closed", "关闭后又再次出现的问题"], ["Customer complaints", "客户投诉"], ["Days to close a corrective action", "关闭纠正措施所需的天数"]] },
    training: { problem: "training", start: "training-matrix", wf: ["wf-due-alerts", "wf-doc-generation"],
      act: ["List who is qualified for each process, and mark the gaps.", "列出每个工序有谁具备资格，并标出缺口。"],
      measure: [["Key jobs with at least one qualified backup", "至少有一名合格后备人员的关键岗位"], ["Certificates that expire in the next 30 days", "未来 30 天内到期的证书"], ["Time for a new starter to qualify", "新员工取得资格所需的时间"]] },
    "6s": { problem: "audit", start: "weekly-action-tracker", wf: ["wf-appsheet-6s", "wf-forms-checklist"],
      act: ["Put every open audit finding in one list, with an owner and a due date.", "把所有未关闭的稽核发现放进一个清单，写明负责人和期限。"],
      measure: [["Audit score by area over time", "各区域稽核得分的变化"], ["Open findings and how old they are", "未关闭的发现及其已存在的天数"], ["Findings closed by their due date", "按期关闭的发现"], ["Findings that come back", "再次出现的发现"]] },
    dashboards: { problem: "reporting", start: "production-kpi-dashboard", wf: ["wf-sheets-combine", "wf-mgmt-reporting"],
      act: ["Load your own numbers into the dashboard template instead of building one from scratch.", "把你自己的数据放进看板模板，而不是从零开始做。"],
      measure: [["Hours spent building reports each week", "每周花在做报告上的小时数"], ["Time from shift end to a finished report", "从下班到报告完成的时间"], ["Copies of the same numbers kept in different files", "同一份数据在不同文件中的副本数量"]] },
    sme: { problem: null, start: "decision-matrix", wf: ["wf-forms-checklist", "wf-sheets", "wf-excel-combine", "wf-power-approval", "wf-inbox-templates"],
      act: ["Score your candidate projects and start with the one that is quickest to finish.", "给候选项目打分，从最快能完成的那个开始。"],
      measure: [["Hours of manual copying each week, before and after", "改善前后每周手工抄录的小时数"], ["Paper forms still in use", "仍在使用的纸质表单数量"], ["Workflows your team runs without outside help", "团队无需外部帮助就能运行的工作流程"]] }
  };
  var ORDER = ["production", "workforce", "quality", "training", "6s", "dashboards", "sme"];
  var TITLE = { production: ["Production management", "生产管理"], workforce: ["Workforce management", "人力管理"], quality: ["Quality management", "质量管理"],
    training: ["Training management", "培训管理"], "6s": ["6S audit management", "6S 稽核管理"], dashboards: ["Manufacturing dashboards", "制造业看板"], sme: ["SME digital transformation", "中小企业数字化转型"] };

  function areaWf(key) {
    var a = AREAS[key], list = a.problem && F ? F.workflows(a.problem) : [];
    if (!list.length) list = a.wf;
    return list.filter(wf);
  }

  /* ---------- the path under each card ---------- */
  function autoCard(w) {
    return '<a href="automation.html#' + w.id + '"><b>' + esc(L(w.title)) + '</b><span class="chips">' +
      w.tools.slice(0, 3).map(function (t) { return '<span class="chip">' + esc(L(D.tools[t])) + "</span>"; }).join("") +
      '<span class="chip g">' + esc(L(D.levels[w.level])) + "</span>" +
      (w.time ? '<span class="chip">⏱ ' + esc(L(w.time)) + "</span>" : "") + "</span></a>";
  }
  function more(key) {
    var a = AREAS[key], s = res(a.start), ws = areaWf(key);
    var finder = a.problem ? "resources.html?problem=" + a.problem + "#finder" : "resources.html#finder";
    var lib = a.problem ? "automation.html?problem=" + a.problem + "#library" : "automation.html#library";
    return '<div class="solMore" data-sol-more="' + key + '">' +
      '<ol class="solRoad" aria-label="' + esc(T("Path for this area", "这个领域的改善路径")) + '">' +
        "<li><h4>" + T("Start", "开始") + "</h4><p>" + esc(L(a.act)) + "</p>" +
          (s ? '<p><a href="' + esc(s.url) + '">' + esc(L(s.title)) + " →</a></p>" : "") + "</li>" +
        "<li><h4>" + T("Automate", "自动化") + "</h4>" +
          (ws.length ? '<div class="solAuto">' + ws.slice(0, 2).map(function (id) { return autoCard(wf(id)); }).join("") + "</div>" +
            (ws.length > 2 ? '<p><a href="' + lib + '">' + (a.problem ? T("All " + ws.length + " automations for this area →", "这个领域的全部 " + ws.length + " 个自动化方案 →") : T("Browse all automations →", "浏览全部自动化方案 →")) + "</a></p>" : "")
          : '<p><a href="automation.html#library">' + T("Browse the Automation Library →", "浏览自动化资源库 →") + "</a></p>") + "</li>" +
        "<li><h4>" + T("Improve", "改善") + "</h4><p class=\"muted\">" + T("What to measure, before and after:", "改善前后要衡量的指标：") + "</p><ul>" +
          a.measure.map(function (m) { return "<li>" + esc(L(m)) + "</li>"; }).join("") + "</ul></li>" +
      "</ol>" +
      '<p class="solLinks"><a href="' + finder + '">' + T("All tools for this problem →", "这个问题的全部工具 →") + "</a>" +
        '<a href="' + lib + '">' + T("All automations →", "全部自动化方案 →") + "</a></p>" +
      "</div>";
  }
  function paths() {
    ORDER.forEach(function (key) {
      var art = document.getElementById(key); if (!art) return;
      var old = art.querySelector("[data-sol-more]");
      var box = document.createElement("div"); box.innerHTML = more(key);
      if (old) art.replaceChild(box.firstChild, old); else art.appendChild(box.firstChild);
    });
  }

  /* ---------- "Which area am I in?" ---------- */
  var SUITE = {
    google: ["forms", "sheets", "script", "appsheet", "docs", "looker"],
    ms: ["excel", "officescript", "vba", "powerautomate", "msforms"],
    excel: ["excel", "officescript", "vba"],
    paper: ["forms", "appsheet", "qr", "msforms"]
  };
  var MS_ONLY = SUITE.ms, G_ONLY = SUITE.google;
  function fitsTools(w, use) {
    if (!use) return true;
    var has = function (list) { return w.tools.some(function (t) { return list.indexOf(t) > -1; }); };
    if (use === "google") return !has(MS_ONLY);
    if (use === "ms") return !has(G_ONLY);
    if (use === "excel") return !has(G_ONLY) && !has(["powerautomate", "msforms"]);
    if (use === "paper") return has(SUITE.paper); /* start by capturing the data digitally */
    return true;
  }
  var RANK = { quick: 0, hours: 1, long: 2 };
  function fitsTime(w, time) { return !time || RANK[w.tb || "hours"] <= RANK[time]; }

  function quickest(list) { return list.slice().sort(function (a, b) { return RANK[a.tb || "hours"] - RANK[b.tb || "hours"]; })[0] || null; }
  function pick(area, use, time) {
    var ws = areaWf(area).map(wf).filter(Boolean), note = null, best, mine;
    best = ws.filter(function (w) { return fitsTools(w, use) && fitsTime(w, time); })[0] || null;
    if (!best && use && (mine = ws.filter(function (w) { return fitsTools(w, use); })).length) {
      best = quickest(mine);
      note = T("Nothing here fits the time you have, so this is the quickest one for your tools.", "这里没有符合你可用时间的方案，这是适合你现有工具中最快的一个。");
    }
    if (!best) {
      best = ws.filter(function (w) { return fitsTime(w, time); })[0] || quickest(ws);
      if (best && use) note = T("None of these uses only the tools you named. This one uses " + best.tools.map(function (t) { return L(D.tools[t]); }).join(", ") + ".",
        "这里没有只用你所说工具的方案。这个方案使用 " + best.tools.map(function (t) { return L(D.tools[t]); }).join("、") + "。");
      if (best && time && !fitsTime(best, time)) note = (note ? note + " " : "") + T("It also takes longer than the time you have.", "它所需的时间也比你可用的时间长。");
    }
    return { w: best, note: note };
  }

  function val(name) { var c = document.querySelector('#solPick input[name="' + name + '"]:checked'); return c ? c.value : ""; }
  function answer(quiet) {
    var out = document.getElementById("solPickOut"), area = val("sp-pain");
    if (!AREAS[area]) {
      out.innerHTML = '<p class="err" role="alert">' + T("Pick what hurts most first.", "请先选出最让你头疼的问题。") + "</p>";
      var first = document.querySelector('#solPick input[name="sp-pain"]'); if (first && !quiet) first.focus();
      return;
    }
    var use = val("sp-use"), time = val("sp-time"), s = res(AREAS[area].start), p = pick(area, SUITE[use] ? use : "", RANK[time] != null ? time : "");
    out.innerHTML = '<span class="kicker">' + T("Rule-based suggestion", "规则匹配建议") + "</span>" +
      '<h3><a href="#' + area + '">' + esc(L(TITLE[area])) + " →</a></h3><ul>" +
      (s ? '<li>' + T("Start with ", "先用 ") + '<a href="' + esc(s.url) + '">' + esc(L(s.title)) + "</a>" + T(": ", "：") + esc(L(AREAS[area].act)) + "</li>" : "") +
      (p.w ? '<li>' + T("Then automate with ", "再用 ") + '<a href="automation.html#' + p.w.id + '">' + esc(L(p.w.title)) + "</a>" + T("", " 实现自动化") +
        T(" (", "（") + esc(L(p.w.time)) + T(", estimate).", "，估计）。") + (p.note ? " <small>" + esc(p.note) + "</small>" : "") + "</li>" : "") +
      "</ul>" +
      '<p class="fine">' + T("Matched by fixed rules from your three answers, in this browser. Nothing was sent.", "根据你的三个回答按固定规则匹配，在本浏览器内完成，没有发送任何内容。") + "</p>";
    out.setAttribute("tabindex", "-1"); if (!quiet) out.focus();
  }
  function reset() {
    [].forEach.call(document.querySelectorAll("#solPick input"), function (i) { i.checked = false; });
    document.getElementById("solPickOut").innerHTML = "";
    var first = document.querySelector('#solPick input[name="sp-pain"]'); if (first) first.focus();
  }

  /* ---------- the area bar shows where you are ---------- */
  function spy() {
    var nav = document.querySelector(".solNav"); if (!nav || !("IntersectionObserver" in window)) return;
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute("href") === "#" + x.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ORDER.forEach(function (k) { var el = document.getElementById(k); if (el) io.observe(el); });
  }

  function start() {
    paths(); spy();
    var box = document.getElementById("solPick");
    if (box) {
      box.hidden = false;
      document.getElementById("solPickForm").addEventListener("submit", function (e) { e.preventDefault(); answer(); });
      document.getElementById("solPickReset").addEventListener("click", reset);
    }
    document.addEventListener("laoyu:lang", function () {
      paths();
      var out = document.getElementById("solPickOut");
      if (out && out.innerHTML) { if (val("sp-pain")) answer(true); else out.innerHTML = ""; }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.LAOYU_SOLUTIONS = { pick: pick, areas: AREAS };
})();
