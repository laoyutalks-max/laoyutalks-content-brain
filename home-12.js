/* =========================================================
   LAOYUTALKS 12.0 — homepage layer (homepage only)
   1. Six-pillar explorer (#h12Pil): pick a pillar, see what it
      does, who it suits and where to start
   2. Automation showcase (#hAuto): workflows from workflows-data.js
   3. Manufacturing solutions showcase (#hSol)
   4. Journey strip: marks the step you are reading
   5. Light reveal on scroll (never with reduced motion)
   Text is [English, 中文]. Nothing here sends data anywhere.
   Without this file the page still works: the explorer and the
   showcases fall back to plain links in the HTML.
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA;
  if (!D || !D.resources) return;

  var root = document.documentElement;
  function mq(q) { return window.matchMedia ? window.matchMedia(q).matches : false; }
  var reduce = mq("(prefers-reduced-motion: reduce)");
  function zh() { return root.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function P(en, cn) { var I = window.LAOYU_I18N, s = T(en, cn); return I && I.plain ? I.plain(s) : s; }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var BY = {}; D.resources.forEach(function (r) { BY[r.id] = r; });
  function lvl(r) { return D.levels && D.levels[r.level] ? L(D.levels[r.level]) : ""; }
  var CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

  /* ---------- 1. Six-pillar explorer ---------- */
  var MORE = {
    ask: { u: [["OEE, yield and downtime questions", "OEE、良率与停机问题"], ["5 Why, 8D and CAPA guidance", "5 个为什么、8D 与 CAPA 指引"], ["Prompt Generator for your own AI tool", "为你的 AI 工具生成提示词"]],
      b: ["Best when you have a specific problem today.", "适合今天就有具体问题要解决时。"],
      l: [[["Open ASK LAOYU", "进入问老鱼"], "ai-lab.html"], [["Prompt Generator", "提示词生成器"], "ai-lab.html#pgen"], [["Ask a quick question below", "在下方快速提问"], "#ask"]] },
    res: { u: [["Calculators and trackers", "计算器与追踪表"], ["Templates, checklists and Excel downloads", "模板、清单与 Excel 下载"], ["Smart Resource Finder by problem area", "按问题领域的智能资源查找"]],
      b: ["Best when you need a working tool in minutes.", "适合几分钟内就需要一个可用工具时。"],
      l: [[["Browse resources", "浏览资源"], "resources.html"], [["Smart Resource Finder", "智能资源查找"], "resources.html#finder"], [["OEE Loss Calculator", "OEE 损失计算器"], "oee-loss-calculator.html"]] },
    auto: { u: [["Google Sheets, Apps Script and AppSheet", "Google 表格、Apps Script 与 AppSheet"], ["Excel, Office Scripts, VBA and Power Automate", "Excel、Office Scripts、VBA 与 Power Automate"], ["Workflow builder and ROI calculator", "流程设计器与 ROI 计算器"]],
      b: ["Best when the same task eats hours every week.", "适合同一个任务每周都要花好几个小时时。"],
      l: [[["Open the Automation Lab", "进入自动化实验室"], "automation.html"], [["Workflow library", "工作流程库"], "automation.html#library"], [["ROI calculator", "ROI 计算器"], "automation.html#roi"]] },
    learn: { u: [["Short guides: OEE, Pareto, five formulas", "简短指南：OEE、柏拉图、五个公式"], ["First steps with AI prompts at work", "在工作中使用 AI 提示词的第一步"], ["One-minute lessons in English and Chinese", "中英文一分钟短课程"]],
      b: ["Best when you want to build the skill yourself.", "适合想自己掌握这项技能时。"],
      l: [[["Open the learning centre", "进入学习中心"], "learn.html"], [["OEE in ten minutes", "十分钟看懂 OEE"], "learn.html#guide-oee-in-ten-minutes"], [["Your first automation", "你的第一个自动化"], "learn.html#guide-first-automation"]] },
    sol: { u: [["Production, workforce and quality", "生产、人力与质量"], ["Training and 6S audits", "培训与 6S 稽核"], ["Dashboards and first digital steps for SMEs", "看板与中小企业数字化第一步"]],
      b: ["Best when you want the whole approach for one area, not a single tool.", "适合需要某个领域的完整做法，而不只是一个工具时。"],
      l: [[["See all solutions", "查看全部解决方案"], "solutions.html"], [["Quality management", "质量管理"], "solutions.html#quality"], [["Case studies", "案例"], "case-studies.html"]] },
    com: { u: [["One-minute TikTok lessons", "一分钟 TikTok 短课程"], ["An email when new tools are added", "新工具上线时的邮件通知"], ["Share what worked on your line", "分享你产线上行之有效的做法"]],
      b: ["Best when you want to keep improving with others.", "适合想和大家一起持续改善时。"],
      l: [[["Visit the community", "进入社区"], "community.html"], [["Get new tools by email", "通过邮件获取新工具"], "#community"], [["Follow @laoyu.talks", "关注 @laoyu.talks"], "https://www.tiktok.com/@laoyu.talks"]] }
  };
  var pilOn = 0;
  function pillars() {
    var box = $("h12Pil"), PL = window.LAOYU_PILLARS;
    if (!box || !PL || !PL.list) return;
    var list = PL.list.filter(function (p) { return MORE[p.id]; });
    function svg(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (PL.ico[id] || "") + "</svg>"; }
    function link(x, main) {
      var ext = /^https?:/.test(x[1]);
      return '<a class="' + (main ? "btn pri" : "lk") + '" href="' + esc(x[1]) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(L(x[0])) + (ext ? " ↗" : main ? "" : " →") + "</a>";
    }
    function panel(p) {
      var m = MORE[p.id];
      return '<div class="h12PilHead"><span class="h12PilIco">' + svg(p.id) + '</span><span class="kicker">' + p.n + " · " + esc(p.k) + "</span></div>" +
        "<h3>" + esc(L(p.t)) + "</h3><p>" + esc(L(p.d)) + "</p>" +
        '<ul class="ticks">' + m.u.map(function (u) { return "<li>" + esc(L(u)) + "</li>"; }).join("") + "</ul>" +
        '<p class="h12Best">' + esc(L(m.b)) + "</p>" +
        '<div class="h12PilGo">' + link(m.l[0], true) + m.l.slice(1).map(function (x) { return link(x, false); }).join("") + "</div>";
    }
    function draw(focus) {
      var p = list[pilOn];
      box.innerHTML = '<div class="h12PilTabs" role="tablist" aria-label="' + esc(P("The six pillars", "六大板块")) + '">' + list.map(function (x, i) {
        var on = i === pilOn;
        return '<button type="button" role="tab" id="h12Tab-' + x.id + '" aria-controls="h12PilPanel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-pil="' + i + '">' +
          '<span class="num">' + x.n + "</span>" + svg(x.id) + "<span><b>" + esc(x.k) + "</b><small>" + esc(L(x.s)) + "</small></span></button>";
      }).join("") + "</div>" +
        '<div class="h12PilPanel" id="h12PilPanel" role="tabpanel" aria-labelledby="h12Tab-' + p.id + '" tabindex="0">' + panel(p) + "</div>";
      if (focus) { var b = $("h12Tab-" + p.id); if (b) b.focus(); }
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pil]"); if (!b) return;
      pilOn = +b.getAttribute("data-pil"); draw(true);
    });
    box.addEventListener("keydown", function (e) {
      if (!e.target.closest("[role=tab]")) return;
      var k = e.key, n = list.length, i = pilOn;
      if (k === "ArrowDown" || k === "ArrowRight") i = (i + 1) % n;
      else if (k === "ArrowUp" || k === "ArrowLeft") i = (i - 1 + n) % n;
      else if (k === "Home") i = 0;
      else if (k === "End") i = n - 1;
      else return;
      e.preventDefault(); pilOn = i; draw(true);
    });
    document.addEventListener("laoyu:lang", function () { draw(false); });
    draw(false);
    box.classList.add("on");
  }

  /* ---------- 2. Automation showcase ---------- */
  var AUTO = ["wf-production-report", "wf-downtime-qr", "wf-manpower", "wf-appsheet-6s", "wf-excel-combine", "wf-power-approval"];
  function autoShow() {
    var box = $("hAuto"); if (!box || !D.workflows) return;
    var W = {}; D.workflows.forEach(function (w) { W[w.id] = w; });
    box.innerHTML = AUTO.filter(function (id) { return W[id] && BY[id]; }).map(function (id) {
      var w = W[id], r = BY[id];
      var tools = w.tools.map(function (t) { return D.tools && D.tools[t] ? '<span class="chip">' + esc(L(D.tools[t])) + "</span>" : ""; }).join("");
      var flow = (w.flow || []).slice(0, 4).map(function (f) { return "<li>" + esc(L(f)) + "</li>"; }).join("");
      return '<a class="card h12Auto" href="' + esc(r.url) + '"><span class="chips">' + tools + "</span>" +
        "<h3>" + esc(L(w.title)) + '</h3><p class="h12Prob">' + esc(L(w.problem)) + "</p>" +
        (flow ? '<ol class="h12Flow" aria-label="' + esc(P("How it works", "流程")) + '">' + flow + "</ol>" : "") +
        '<span class="tMeta"><span>' + CLOCK + esc(L(r.setup)) + "</span><span>" + esc(lvl(r)) + "</span></span>" +
        '<span class="go">' + esc(T("View the workflow →", "查看工作流程 →")) + "</span></a>";
    }).join("");
  }

  /* ---------- 3. Manufacturing solutions showcase (same areas as solutions.html) ---------- */
  var SOL = [
    { id: "production", t: ["Production management", "生产管理"], d: ["See output, OEE and downtime every day, and act on the biggest loss first.", "每天看清产量、OEE 和停机，优先处理最大的损失。"], r: ["production-kpi-dashboard", "oee-loss-calculator"] },
    { id: "workforce", t: ["Workforce management", "人力管理"], d: ["Cover absences, balance skills and handle the hard conversations.", "应对缺勤、平衡技能，处理难谈的话题。"], r: ["manpower-gap-calculator", "skills-matrix"] },
    { id: "quality", t: ["Quality management", "质量管理"], d: ["Prove the root cause, answer customers with 8D and stop repeat issues.", "证明根本原因，用 8D 回复客户，杜绝重复问题。"], r: ["fishbone-5why", "8d-report"] },
    { id: "training", t: ["Training management", "培训管理"], d: ["Know who is qualified for which process and whose certificate expires next.", "清楚谁有资格做哪个工序，谁的证书快到期。"], r: ["training-matrix", "skills-matrix"] },
    { id: "6s", t: ["6S audit management", "6S 稽核管理"], d: ["Run audits on a phone, score them the same way and close every action.", "用手机做稽核，统一评分标准，关闭每一项行动。"], r: ["wf-appsheet-6s", "weekly-action-tracker"] },
    { id: "dashboards", t: ["Manufacturing dashboards", "制造业看板"], d: ["Turn the spreadsheet you already have into a daily view people trust.", "把你已有的表格变成大家信得过的每日看板。"], r: ["production-kpi-dashboard", "tool-excel-formula"] },
    { id: "sme", t: ["SME digital transformation", "中小企业数字化转型"], d: ["Start small with tools your team can maintain, and measure the time saved.", "从团队能自己维护的小工具开始，并衡量节省的时间。"], r: ["decision-matrix", "wf-sheets"] }
  ];
  function solShow() {
    var box = $("hSol"); if (!box) return;
    box.innerHTML = SOL.map(function (s, i) {
      var tools = s.r.filter(function (id) { return BY[id]; }).map(function (id) { return '<li><a href="' + esc(BY[id].url) + '">' + esc(L(BY[id].title)) + "</a></li>"; }).join("");
      return '<article class="card h12Sol"><span class="num">' + (i < 9 ? "0" : "") + (i + 1) + "</span>" +
        '<h3><a href="solutions.html#' + s.id + '">' + esc(L(s.t)) + "</a></h3><p>" + esc(L(s.d)) + "</p>" +
        (tools ? '<p class="h12Start">' + esc(T("Start with", "从这里开始")) + '</p><ul class="h12Tools">' + tools + "</ul>" : "") +
        '<a class="go" href="solutions.html#' + s.id + '" aria-label="' + esc(P("See the " + s.t[0].toLowerCase() + " solution", "查看" + s.t[1] + "方案")) + '">' + esc(T("See the solution →", "查看方案 →")) + "</a></article>";
    }).join("") +
      '<a class="card h12SolAll" href="solutions.html"><b>' + esc(T("All manufacturing solutions →", "全部制造业解决方案 →")) + "</b><span>" +
      esc(T("Each area runs from the problem to the tools, workflows and a case study.", "每个领域都从问题讲到工具、工作流程和案例。")) + "</span></a>";
  }

  /* ---------- 4. Journey strip: mark the step being read ---------- */
  function journey() {
    var nav = $("h12Journey"); if (!nav) return;
    var steps = [].slice.call(nav.querySelectorAll("a[href^='#']")).map(function (a) { return [a, $(a.getAttribute("href").slice(1))]; }).filter(function (x) { return x[1]; });
    if (!steps.length) return;
    var t = false, cur = null;
    function spy() {
      var y = window.innerHeight * .4, best = null;
      steps.forEach(function (x) { if (x[1].getBoundingClientRect().top <= y) best = x[0]; });
      if (best === cur) return; cur = best;
      steps.forEach(function (x) { x[0].classList.toggle("on", x[0] === best); if (x[0] === best) x[0].setAttribute("aria-current", "step"); else x[0].removeAttribute("aria-current"); });
    }
    window.addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; spy(); }); } }, { passive: true });
    spy();
  }

  /* ---------- 5. Reveal on scroll ---------- */
  function reveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".home5 > .sec .secHead, #h12Pil, #hProblems, #hAuto, #hSol, #hCases").forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("h12Rv"); io.observe(el); }
    });
  }

  function all() { autoShow(); solShow(); }
  function start() {
    pillars(); all(); journey(); reveal();
    document.addEventListener("laoyu:lang", all);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
