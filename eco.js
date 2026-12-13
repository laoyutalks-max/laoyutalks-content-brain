/* =========================================================
   LAOYUTALKS 12/10 — ecosystem layer
   · [data-eco-grid]           the six pillars as cards
   · [data-eco-strip="<id>"]   "Keep going" strip: the other pillars
   · #pgen                     ASK LAOYU Prompt Generator
   Text is [English, 中文]. Nothing here calls a server: the
   Prompt Generator only builds text for the visitor to copy.
   ========================================================= */
(function () {
  "use strict";
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function P(en, cn) { var I = window.LAOYU_I18N, s = T(en, cn); return I && I.plain ? I.plain(s) : s; } /* plain text: options, placeholders */
  function L(a) { return T(a[0], a[1]); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }

  /* ---------- The six pillars (one source for grid and strip) ---------- */
  var ICO = {
    ask: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    res: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    auto: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h4a3 3 0 0 1 3 3V15"/>',
    learn: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5"/>',
    sol: '<path d="M3 21V10l5 3V10l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
    com: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14.5c3 0 6 1.5 6 4.5"/>'
  };
  var PILLARS = [
    { id: "ask", n: "01", k: "ASK LAOYU", url: "ai-lab.html",
      t: ["Workplace assistant", "职场助手"],
      d: ["Describe a problem and get structured guidance, or build a ready prompt for your own AI tool.", "描述问题，得到有条理的指引；或者为你自己的 AI 工具生成现成的提示词。"],
      s: ["Ask and get a prompt", "提问与生成提示词"] },
    { id: "res", n: "02", k: "RESOURCES HUB", url: "resources.html",
      t: ["Free tools and templates", "免费工具与模板"],
      d: ["Calculators, templates, trackers and prompt packs, searchable by problem.", "计算器、模板、追踪表和提示词包，可按问题搜索。"],
      s: ["Calculators and templates", "计算器与模板"] },
    { id: "auto", n: "03", k: "AUTOMATION LAB", url: "automation.html",
      t: ["Automate repetitive work", "把重复工作自动化"],
      d: ["Google Sheets, AppSheet and Make workflows with step-by-step guides and an ROI estimate.", "Google 表格、AppSheet 和 Make 工作流，附分步指南和 ROI 估算。"],
      s: ["Workflows and guides", "工作流与指南"] },
    { id: "learn", n: "04", k: "LEARNING CENTRE", url: "learn.html",
      t: ["Learn practical AI", "学习实用 AI"],
      d: ["Short guides and videos, from first AI prompt to digital manufacturing, in English and Chinese.", "从第一条 AI 提示词到数字化制造的简短指南和视频，中英文都有。"],
      s: ["Guides and videos", "指南与视频"] },
    { id: "sol", n: "05", k: "INDUSTRY SOLUTIONS", url: "solutions.html",
      t: ["Solutions by area", "按领域的解决方案"],
      d: ["Production, workforce, quality, training, 6S audits, dashboards and SME digital transformation.", "生产、人力、质量、培训、6S 稽核、看板和中小企业数字化转型。"],
      s: ["Production to 6S", "从生产到 6S"] },
    { id: "com", n: "06", k: "COMMUNITY", url: "community.html",
      t: ["Learn together", "一起学习"],
      d: ["TikTok lessons, email updates and a place to share what worked on your line.", "TikTok 短课程、邮件更新，以及分享你产线成功经验的地方。"],
      s: ["TikTok and updates", "TikTok 与更新"] }
  ];
  function svg(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[id] + "</svg>"; }
  /* 12.0: the homepage pillar explorer (home-12.js) reads the same six pillars */
  window.LAOYU_PILLARS = { list: PILLARS, ico: ICO };

  function grids() {
    document.querySelectorAll("[data-eco-grid]").forEach(function (box) {
      var here = box.getAttribute("data-eco-grid");
      box.innerHTML = PILLARS.map(function (p) {
        return '<a class="ecoCard" href="' + p.url + '"' + (p.id === here ? ' aria-current="page"' : "") + ">" +
          '<span class="ecoTop"><span class="ecoIco">' + svg(p.id) + '</span><span class="num">' + p.n + "</span></span>" +
          '<span class="kicker">' + p.k + "</span><h3>" + esc(L(p.t)) + "</h3><p>" + esc(L(p.d)) + "</p>" +
          '<span class="go">' + esc(T("Open →", "进入 →")) + "</span></a>";
      }).join("");
    });
  }

  function strips() {
    document.querySelectorAll("[data-eco-strip]").forEach(function (box) {
      var here = box.getAttribute("data-eco-strip");
      box.innerHTML = '<div class="wrap"><h2>' + esc(T("Keep going in the LAOYU ecosystem", "在老鱼生态中继续前进")) + "</h2>" +
        '<p class="sub">' + esc(T("Each pillar picks up where this one stops.", "每个板块都能接着这里继续。")) + ' <a href="explore.html">' + esc(T("How it fits together →", "看整体如何衔接 →")) + "</a></p>" +
        '<nav class="ecoStripRow" aria-label="' + esc(P("Other LAOYU pillars", "老鱼的其他板块")) + '">' +
        PILLARS.filter(function (p) { return p.id !== here; }).map(function (p) {
          return '<a href="' + p.url + '"><span class="k">' + p.n + " · " + p.k + "</span><b>" + esc(L(p.t)) + '</b><span class="d">' + esc(L(p.s)) + "</span></a>";
        }).join("") + "</nav></div>";
    });
  }

  /* ---------- ASK LAOYU · Prompt Generator ----------
     Builds a structured prompt (role, context, facts, task, format,
     rules) in English or Chinese. It never sends anything. */
  var R = {
    fish: [["Fishbone + 5-Why Builder", "鱼骨图 + 5 个为什么"], "fishbone-5why.html"],
    rca: [["AI Root Cause Assistant (demo)", "AI 根本原因助手（演示）"], "demo-root-cause.html"],
    d8: [["8D Report Builder", "8D 报告生成器"], "8d-report.html"],
    capa: [["CAPA Action Planner", "CAPA 措施计划"], "tool-capa-planner.html"],
    daily: [["AI Daily Production Report (demo)", "AI 每日生产报告（演示）"], "demo-daily-report.html"],
    kpi: [["Production KPI Dashboard", "生产 KPI 仪表板"], "production-kpi-dashboard.html"],
    dta: [["Downtime Analysis Assistant", "停机分析助手"], "tool-downtime-analysis.html"],
    dts: [["Downtime Troubleshooter", "停机排查工具"], "downtime-troubleshooter.html"],
    oee: [["OEE Loss Calculator", "OEE 损失计算器"], "oee-loss-calculator.html"],
    gap: [["Manpower Gap Calculator", "人力缺口计算器"], "manpower-gap-calculator.html"],
    skill: [["Team Skills Matrix", "团队技能矩阵"], "skills-matrix.html"],
    train: [["Training Matrix", "培训矩阵"], "training-matrix.html"],
    mail: [["Email Writing Assistant", "邮件写作助手"], "tool-email-writer.html"],
    esc: [["Escalation Report Builder", "升级报告生成器"], "escalation-report.html"],
    xl: [["Excel Formula Assistant", "Excel 公式助手"], "tool-excel-formula.html"],
    mins: [["Meeting Minutes Generator", "会议纪要生成器"], "tool-meeting-minutes.html"],
    act: [["Weekly Action Tracker", "每周行动追踪表"], "weekly-action-tracker.html"],
    adv: [["Automation Advisor", "自动化顾问"], "automation.html#advisor"],
    roi: [["Automation ROI Calculator", "自动化 ROI 计算器"], "automation.html#roi"],
    rep: [["Repeated Mistake Worksheet", "重复错误改善工作表"], "repeated-mistake-worksheet.html"],
    pack: [["AI Prompt Pack", "AI 提示词包"], "ai-prompt-pack.html"]
  };
  var TASKS = [
    { id: "rootcause", t: ["Find the root cause of a problem", "找出问题的根本原因"],
      ai: ["a continuous-improvement engineer who uses 5 Why and fishbone analysis", "一位擅长 5 个为什么和鱼骨图分析的持续改善工程师"],
      ask: ["Help me find the most likely root causes. Walk through 5 Why for the top candidates and tell me which facts to check on the floor to confirm or rule out each one.", "帮我找出最可能的根本原因。对主要候选原因做 5 个为什么分析，并告诉我需要到现场核实哪些事实，来确认或排除每个原因。"],
      fmt: ["1) Problem statement in one line. 2) Fishbone by 6M. 3) 5 Why for the top 2 causes. 4) Checks to do on the floor. 5) Containment while we investigate.", "1）一句话问题陈述。2）按 6M 列出鱼骨图。3）对前 2 个原因做 5 个为什么。4）需要到现场做的核查。5）调查期间的临时围堵措施。"],
      tools: ["fish", "rca", "d8"] },
    { id: "complaint", t: ["Answer a customer complaint (8D)", "回复客户投诉（8D）"],
      ai: ["a quality manager experienced in 8D customer responses", "一位熟悉 8D 客户回复的质量经理"],
      ask: ["Draft an 8D response outline I can complete with my team.", "起草一份 8D 回复大纲，我会和团队一起补充完整。"],
      fmt: ["D1 to D8 headings, with what to write under each and which evidence the customer will expect. Mark anything I still need to confirm.", "D1 到 D8 的标题，每一步写什么，以及客户会期待看到的证据。把我还需要确认的内容标出来。"],
      tools: ["d8", "capa", "fish"] },
    { id: "daily", t: ["Write a daily production report", "写每日生产报告"],
      ai: ["a production manager who writes short, factual daily reports", "一位擅长写简短、基于事实日报的生产经理"],
      ask: ["Turn my notes into a clear daily production report for management.", "把我的记录整理成一份给管理层看的清晰每日生产报告。"],
      fmt: ["Headline in one line, then Output vs plan, Quality, Downtime, People, Top 3 issues with owner and due date, Help needed. Under 200 words.", "先用一句话总结，再写产量对比计划、质量、停机、人员、前 3 大问题（含负责人和期限）、需要的支持。200 字以内。"],
      tools: ["daily", "kpi", "act"] },
    { id: "downtime", t: ["Analyse downtime", "分析停机"],
      ai: ["a maintenance and reliability engineer", "一位设备维护与可靠性工程师"],
      ask: ["Analyse the downtime, find the biggest losses and suggest what to fix first.", "分析停机数据，找出最大的损失，并建议先解决哪一项。"],
      fmt: ["Pareto of reasons by minutes, the top 3 losses with likely causes, quick wins this week and longer-term fixes. Safety first: never suggest bypassing guards or lockout.", "按分钟数排列停机原因柏拉图，前 3 大损失及可能原因，本周可做的速赢措施和长期改善。安全第一：不要建议绕过防护或上锁挂牌。"],
      tools: ["dta", "dts", "oee"] },
    { id: "manpower", t: ["Plan manpower for a shift", "安排班次人力"],
      ai: ["an experienced production supervisor who plans manpower and cross-training", "一位擅长人力安排和多能工培养的资深生产主管"],
      ask: ["Help me cover the gaps for this shift and reduce the risk next time.", "帮我补上这个班次的人力缺口，并降低下次再出现的风险。"],
      fmt: ["Gap by station, who to move and why, what to stop or slow down if we cannot cover, and 2 cross-training actions for next month.", "按工位列出缺口、调谁以及原因、无法补位时暂停或减产什么，以及下个月 2 项多能工培训行动。"],
      tools: ["gap", "skill", "train"] },
    { id: "training", t: ["Build a training plan", "制定培训计划"],
      ai: ["a training coordinator for a manufacturing site", "一位制造工厂的培训协调员"],
      ask: ["Build a practical training plan that closes the skill gaps described below.", "制定一份实用的培训计划，补上下面描述的技能缺口。"],
      fmt: ["Table: skill, who needs it, trainer, method (on-the-job, classroom, video), sign-off criteria, target date. Then the order to do it in and why.", "表格：技能、需要的人、培训人、方式（在岗、课堂、视频）、合格标准、目标日期。然后说明执行顺序和原因。"],
      tools: ["train", "skill", "rep"] },
    { id: "email", t: ["Write a difficult email or escalation", "写一封难写的邮件或上报"],
      ai: ["a calm, clear operations manager", "一位冷静、表达清晰的运营经理"],
      ask: ["Write the email. Be factual and polite, state the impact, and make the request specific.", "写这封邮件。基于事实、礼貌，说明影响，请求要具体。"],
      fmt: ["Subject line, then no more than 150 words: situation, impact, what I need, by when. Give one firmer and one softer version.", "先写主题，正文不超过 150 字：情况、影响、我需要什么、截止时间。给出一个语气较坚定和一个较温和的版本。"],
      tools: ["mail", "esc"] },
    { id: "excel", t: ["Get an Excel or Google Sheets formula", "获取 Excel 或 Google 表格公式"],
      ai: ["an Excel and Google Sheets expert who explains formulas simply", "一位能把公式讲简单的 Excel 和 Google 表格专家"],
      ask: ["Give me the formula for what I describe, using the columns I list.", "根据我的描述和列出的列，给我对应的公式。"],
      fmt: ["The formula, a one-line explanation of each part, and one common mistake to avoid. Give both Excel and Google Sheets versions if they differ.", "公式本身、每部分的一句话解释，以及一个要避免的常见错误。如果 Excel 和 Google 表格写法不同，两个都给。"],
      tools: ["xl"] },
    { id: "minutes", t: ["Turn meeting notes into actions", "把会议记录整理成行动项"],
      ai: ["a meeting facilitator who turns notes into decisions and actions", "一位擅长把记录整理成决定和行动的会议主持人"],
      ask: ["Turn my notes into minutes.", "把我的记录整理成会议纪要。"],
      fmt: ["Decisions, actions (what, owner, due date), open questions. Flag any action with no owner or date.", "决定、行动项（内容、负责人、期限）、未决问题。标出没有负责人或期限的行动项。"],
      tools: ["mins", "act"] },
    { id: "automate", t: ["Plan an automation for a repetitive task", "规划一个重复任务的自动化"],
      ai: ["a practical digital-transformation consultant for small manufacturers", "一位面向中小制造企业的务实数字化转型顾问"],
      ask: ["Suggest the simplest way to automate this task with tools a small team can maintain (Google Sheets, Apps Script, AppSheet, Make, Excel).", "用小团队能自己维护的工具（Google 表格、Apps Script、AppSheet、Make、Excel），建议最简单的自动化方式。"],
      fmt: ["Current steps, the step to automate first, the tool and why, a step-by-step build outline, risks, and how to measure time saved.", "现有步骤、最先自动化的一步、使用的工具及原因、分步搭建大纲、风险，以及如何衡量节省的时间。"],
      tools: ["adv", "roi"] }
  ];
  var RULES = [
    "Do not invent numbers, names or facts. If important information is missing, list your questions first and stop.",
    "Keep it practical for a shop floor: short sentences, clear owners, nothing that needs a big budget unless I ask.",
    "Never suggest anything that bypasses safety rules, guards or lockout."
  ];
  var RULES_ZH = [
    "不要编造数字、人名或事实。如果缺少重要信息，先列出你的问题，然后停下。",
    "要适合车间实际：句子简短、责任人明确，除非我要求，不要提需要大笔预算的方案。",
    "绝不建议任何绕过安全规定、防护装置或上锁挂牌的做法。"
  ];

  var pg = { task: "rootcause", out: "", err: "", warn: false };
  var ERR = { empty: ["Describe the situation in a sentence or two first.", "请先用一两句话描述情况。"], short: ["Add a little more detail: what happened, where and since when.", "再多写一点：发生了什么、在哪里、从什么时候开始。"] };
  var WARN = ["Check before you paste: this looks like it may contain an email, phone number or confidential detail. Remove names and internal data first.", "粘贴前请检查：内容中可能有邮箱、电话号码或机密信息。请先删除人名和内部数据。"];

  function taskById(id) { return TASKS.filter(function (t) { return t.id === id; })[0] || TASKS[0]; }

  function build(v) {
    var t = taskById(v.task), en = v.lang !== "zh", lines = [];
    var role = v.role.replace(/[。.]+$/, "");
    if (en) {
      lines.push("You are " + t.ai[0] + ".", "", "## Context", (role ? "I am a " + role + ". " : "") + v.sit, "", "## Facts and data", v.facts || "(None yet. Ask me for the data you need before answering.)",
        "", "## Task", t.ask[0], "", "## Output format", t.fmt[0], "", "## Rules");
      RULES.forEach(function (r) { lines.push("- " + r); });
    } else {
      lines.push("你是" + t.ai[1] + "。", "", "## 背景", (role ? "我是" + role + "。" : "") + v.sit, "", "## 事实和数据", v.facts || "（暂无。回答前先问我你需要哪些数据。）",
        "", "## 任务", t.ask[1], "", "## 输出格式", t.fmt[1], "", "## 规则");
      RULES_ZH.forEach(function (r) { lines.push("- " + r); });
      lines.push("- 请用中文回答。");
    }
    return lines.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* things people should not paste into a public AI tool */
  function sensitive(s) {
    return /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s) || /(\+?\d[\d\s-]{7,}\d)/.test(s) || /\b(confidential|internal only|password|salary)\b|机密|内部资料|密码|工资/i.test(s);
  }

  function pgenUI() {
    var box = $("pgen"); if (!box) return;
    var keep = {};
    ["pgTask", "pgRole", "pgSit", "pgFacts", "pgLang"].forEach(function (id) { var el = $(id); if (el) keep[id] = el.value; });
    var task = keep.pgTask || pg.task, t = taskById(task);
    var lang = keep.pgLang || (zh() ? "zh" : "en");
    box.innerHTML =
      '<form class="pgenForm" id="pgForm" novalidate>' +
        "<label>" + esc(T("What do you need?", "你需要做什么？")) + '<select id="pgTask">' +
          TASKS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === task ? " selected" : "") + ">" + esc(P(x.t[0], x.t[1])) + "</option>"; }).join("") + "</select></label>" +
        '<div class="pgenRow">' +
          "<label>" + esc(T("Your role", "你的岗位")) + " <small>" + esc(T("optional", "选填")) + '</small><input id="pgRole" maxlength="80" autocomplete="off" placeholder="' + esc(P("e.g. production supervisor", "例如：生产主管")) + '" value="' + esc(keep.pgRole || "") + '"></label>' +
          "<label>" + esc(T("Answer language", "回答语言")) + '<select id="pgLang"><option value="en"' + (lang === "en" ? " selected" : "") + '>English</option><option value="zh"' + (lang === "zh" ? " selected" : "") + ">中文</option></select></label>" +
        "</div>" +
        "<label>" + esc(T("The situation", "情况描述")) + " <small>" + esc(T("required · what happened, where, since when", "必填 · 发生了什么、在哪里、从什么时候开始")) + "</small>" +
          '<textarea id="pgSit" maxlength="1200" rows="3" aria-describedby="pgErr">' + esc(keep.pgSit || "") + "</textarea></label>" +
        "<label>" + esc(T("Facts and data", "事实和数据")) + " <small>" + esc(T("optional · numbers, times, what you already checked", "选填 · 数字、时间、已经检查过的内容")) + "</small>" +
          '<textarea id="pgFacts" maxlength="2000" rows="3">' + esc(keep.pgFacts || "") + "</textarea></label>" +
        '<p class="subMsg err" id="pgErr" role="alert"' + (pg.err ? "" : " hidden") + ">" + (pg.err ? esc(L(ERR[pg.err])) : "") + "</p>" +
        '<button class="btn pri" type="submit">' + esc(T("Build my prompt", "生成提示词")) + "</button>" +
      "</form>" +
      '<div class="pgenOut">' +
        (pg.warn ? '<p class="pgenWarn" role="status">' + esc(L(WARN)) + "</p>" : "") +
        '<pre id="pgOut" tabindex="0" aria-live="polite" aria-label="' + esc(P("Your prompt", "你的提示词")) + '"' + (pg.out ? "" : ' class="empty"') + ">" +
          esc(pg.out || P("Your prompt appears here. Fill in the situation and press Build my prompt.", "提示词会显示在这里。填写情况描述后，点“生成提示词”。")) + "</pre>" +
        '<div class="pgenBar"><button class="btn" type="button" id="pgCopy"' + (pg.out ? "" : " disabled") + ">" + esc(T("Copy prompt", "复制提示词")) + "</button>" +
          '<span class="fine" id="pgCopied" role="status"></span></div>' +
        '<p class="fine">' + esc(T("Paste it into the AI tool you already use:", "粘贴到你正在使用的 AI 工具：")) +
          ' <a class="lk" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a> · <a class="lk" href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude ↗</a> · <a class="lk" href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">Gemini ↗</a></p>' +
        '<div class="pgenRec"><h3>' + esc(T("Free LAOYU tools for this", "适合这个任务的老鱼免费工具")) + "</h3><ul>" +
          t.tools.map(function (k) { return '<li><a href="' + R[k][1] + '">' + esc(L(R[k][0])) + " →</a></li>"; }).join("") + "</ul></div>" +
      "</div>";
  }

  function pgenBind() {
    var box = $("pgen"); if (!box) return;
    box.addEventListener("change", function (e) {
      if (e.target.id === "pgTask") { pg.task = e.target.value; pgenUI(); var s = $("pgTask"); if (s) s.focus(); }
    });
    box.addEventListener("input", function (e) {
      if (e.target.id === "pgSit" && pg.err) { pg.err = ""; var er = $("pgErr"); if (er) er.hidden = true; }
    });
    box.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { task: $("pgTask").value, role: $("pgRole").value.trim(), sit: $("pgSit").value.trim(), facts: $("pgFacts").value.trim(), lang: $("pgLang").value };
      pg.task = v.task;
      if (!v.sit) { pg.err = "empty"; pg.out = ""; pg.warn = false; pgenUI(); $("pgSit").focus(); return; }
      if (v.sit.replace(/\s/g, "").length < 8) { pg.err = "short"; pg.out = ""; pg.warn = false; pgenUI(); $("pgSit").focus(); return; }
      pg.err = "";
      pg.warn = sensitive(v.sit + " " + v.facts + " " + v.role);
      pg.out = build(v);
      pgenUI();
      var o = $("pgOut"); if (o) o.focus();
      if (window.LAOYU_TRACK) window.LAOYU_TRACK("prompt_built", { task: v.task });
    });
    box.addEventListener("click", function (e) {
      if (!e.target.closest("#pgCopy") || !pg.out) return;
      var done = function (ok) { var c = $("pgCopied"); if (c) c.textContent = ok ? T("Copied.", "已复制。") : T("Couldn't copy. Select the text and copy it by hand.", "无法复制，请手动选中文本复制。"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pg.out).then(function () { done(true); }, function () { done(fallback()); });
      else done(fallback());
    });
  }
  function fallback() {
    var ta = document.createElement("textarea"), ok = false;
    ta.value = pg.out; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }

  function all() { grids(); strips(); pgenUI(); }
  document.addEventListener("DOMContentLoaded", function () { all(); pgenBind(); });
  document.addEventListener("laoyu:lang", all);
  window.LAOYU_ECO = { pillars: PILLARS, build: build };
})();
