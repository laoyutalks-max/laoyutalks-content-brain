/* =========================================================
   LAOYUTALKS 4.0 — Smart Resource Finder
   Turns a plain-language need ("I want to improve manpower
   utilisation") into a ranked list of tools, workflows, an
   assistant and a guide.

   Engine: local keyword matching, in the browser. Nothing is
   sent anywhere. It is modular on purpose:
     LAOYU_FINDER.recommend(text)        -> result (sync, local)
     LAOYU_FINDER.setAdapter(fn)         -> fn(text, localResult)
        returns a Promise of a result in the same shape, e.g.
        from a future AI endpoint. If it fails or is slow, the
        local result is used.
     LAOYU_FINDER.ask(text)              -> Promise of a result
   Result: { intents:[id], items:[{id, score, why:[words], via:[intent ids]}],
             assistant:"data"|..., guide:"<guide id>"|null,
             source:"local"|"ai" }
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA || { resources: [] };

  /* Intents: words people use for a need, and what LAOYU recommends for it, best first.
     English and Chinese words; matching ignores case. */
  var INTENTS = [
    { id: "manpower", label: ["manpower planning", "人力规划"], w: ["manpower", "utilisation", "utilization", "headcount", "absence", "absent", "short of", "staffing", "workforce", "allocation", "labour", "labor", "overtime", "人力", "利用率", "缺勤", "人员", "排班", "加班"],
      rec: ["manpower-gap-calculator", "skills-matrix", "training-matrix", "supervisor-daily-planner", "wf-manpower", "production-kpi-dashboard"], ask: "management", guide: "daily-meeting" },
    { id: "training", label: ["skills and training", "技能与培训"], w: ["training", "skill", "skills", "competency", "competence", "certif", "qualified", "onboarding", "new operator", "培训", "技能", "能力", "认证", "资格", "新员工"],
      rec: ["training-matrix", "skills-matrix", "repeated-mistake-worksheet", "manpower-gap-calculator"], ask: "management", guide: null },
    { id: "oee", label: ["output and efficiency", "产量与效率"], w: ["oee", "output", "productivity", "efficiency", "capacity", "performance", "below target", "behind plan", "产量", "效率", "产能", "绩效", "达不到"],
      rec: ["oee-loss-calculator", "production-kpi-dashboard", "tool-downtime-analysis", "demo-daily-report", "supervisor-daily-planner"], ask: "manufacturing", guide: "oee-in-ten-minutes" },
    { id: "material", label: ["material loss and cost", "物料损耗与成本"], w: ["material", "bom", "waste", "consumption", "overfill", "物料", "用料", "损耗", "超耗", "浪费", "成本"],
      rec: ["material-loss-calculator", "oee-loss-calculator", "fishbone-5why"], ask: "manufacturing", guide: null },
    { id: "inventory", label: ["inventory and stock", "库存与备料"], w: ["inventory", "stock", "stockout", "out of stock", "shortage", "warehouse", "store room", "fifo", "kitting", "line side", "库存", "缺料", "仓库", "备料", "先进先出", "物料短缺"],
      rec: ["material-loss-calculator", "wf-sheets-combine", "production-kpi-dashboard", "wf-forms-checklist", "weekly-action-tracker"], ask: "data", guide: null },
    { id: "reports", label: ["too many reports", "报告太多"], w: ["too many reports", "reports", "paperwork", "admin work", "nobody reads", "报告太多", "没人看", "文书"],
      rec: ["report-audit", "demo-daily-report", "wf-production-report"], ask: "management", guide: null },
    { id: "downtime", label: ["downtime and breakdowns", "停机与故障"], w: ["downtime", "breakdown", "stops", "stoppage", "machine", "maintenance", "jam", "停机", "故障", "设备", "维修", "卡料"],
      rec: ["downtime-troubleshooter", "tool-downtime-analysis", "oee-loss-calculator", "wf-downtime-qr", "wf-make-ai-triage"], ask: "manufacturing", guide: "pareto-in-sheets" },
    { id: "schedule", label: ["planning and scheduling", "计划与排程"], w: ["schedule", "scheduling", "planning", "plan", "orders", "sequence", "排产", "计划", "排程", "订单"],
      rec: ["supervisor-daily-planner", "manpower-gap-calculator", "oee-loss-calculator", "production-kpi-dashboard", "wf-manpower", "weekly-action-tracker"], ask: "manufacturing", guide: "daily-meeting" },
    { id: "quality", label: ["quality and defects", "质量与缺陷"], w: ["quality", "defect", "scrap", "rework", "complaint", "customer", "8d", "capa", "corrective", "yield", "质量", "缺陷", "报废", "返工", "投诉", "客户", "纠正", "良率"],
      rec: ["demo-root-cause", "tool-capa-planner", "fishbone-5why", "repeated-mistake-worksheet", "8d-report"], ask: "quality", guide: null },
    { id: "rootcause", label: ["root cause analysis", "根本原因分析"], w: ["root cause", "5 why", "five why", "fishbone", "repeat", "again", "recurring", "mistake", "根本原因", "5 个为什么", "鱼骨", "重复", "又", "错误"],
      rec: ["demo-root-cause", "fishbone-5why", "repeated-mistake-worksheet", "8d-report", "wf-ai-rca"], ask: "quality", guide: null },
    { id: "handover", label: ["shift handover and daily reporting", "交接班与日报"], w: ["handover", "hand over", "shift", "daily report", "end of shift", "交接", "班次", "日报"],
      rec: ["shift-handover", "demo-shift-handover", "demo-daily-report", "wf-production-report"], ask: "manufacturing", guide: "daily-meeting" },
    { id: "report", label: ["reporting and dashboards", "报告与看板"], w: ["report", "reporting", "dashboard", "visualise", "visualize", "visual management", "kpi", "chart", "management report", "monthly", "weekly report", "报告", "报表", "看板", "汇报", "月报", "周报"],
      rec: ["production-kpi-dashboard", "demo-daily-report", "wf-production-report", "wf-mgmt-reporting", "escalation-report"], ask: "data", guide: "pareto-in-sheets" },
    { id: "excel", label: ["Excel and Google Sheets", "Excel 与 Google 表格"], w: ["excel", "sheets", "spreadsheet", "formula", "vlookup", "xlookup", "sumifs", "pivot", "表格", "公式", "函数", "透视"],
      rec: ["tool-excel-formula", "production-kpi-dashboard", "wf-sheets-combine", "wf-sheets"], ask: "data", guide: "five-formulas" },
    { id: "automate", label: ["automation", "自动化"], w: ["automate", "automation", "automatic", "repetitive", "manual", "copy paste", "reminder", "alert", "workflow", "apps script", "appsheet", "make.com", "自动化", "自动", "重复", "手工", "提醒", "流程"],
      rec: ["wf-production-report", "wf-sheets", "wf-due-alerts", "wf-make-alerts", "wf-forms-checklist", "wf-request-approval"], ask: "data", guide: "first-automation" },
    { id: "meeting", label: ["meetings and follow-up", "会议与跟进"], w: ["meeting", "minutes", "action", "follow up", "follow-up", "tracker", "accountability", "会议", "纪要", "行动", "跟进"],
      rec: ["weekly-action-tracker", "tool-meeting-minutes", "wf-meeting-actions", "supervisor-daily-planner"], ask: "management", guide: "daily-meeting" },
    { id: "people", label: ["leading people", "团队管理"], w: ["motivation", "morale", "engagement", "quiet quitting", "difficult conversation", "feedback", "behaviour", "behavior", "team", "干劲", "士气", "投入", "谈话", "反馈", "团队"],
      rec: ["checklist-quiet-quitting", "difficult-conversation", "skills-matrix", "weekly-action-tracker"], ask: "management", guide: null },
    { id: "escalate", label: ["escalation and decisions", "上报与决策"], w: ["escalate", "escalation", "budget", "approval", "decision", "convince", "management support", "上报", "预算", "审批", "决策", "说服"],
      rec: ["escalation-report", "decision-matrix", "wf-request-approval"], ask: "management", guide: null },
    { id: "admin", label: ["administrative workload", "行政事务负担"], w: ["admin", "administrative", "administration", "paperwork", "workload", "busywork", "documentation", "document", "too many emails", "行政", "文书", "工作量", "文档", "杂事"],
      rec: ["tool-email-writer", "tool-meeting-minutes", "wf-inbox-templates", "wf-doc-generation", "wf-sheets", "ai-prompt-pack"], ask: "management", guide: "first-automation" },
    { id: "ai", label: ["using AI at work", "在工作中使用 AI"], w: ["ai", "chatgpt", "prompt", "copilot", "gemini", "claude", "人工智能", "提示词"],
      rec: ["ai-prompt-pack", "demo-root-cause", "demo-daily-report", "wf-ai-email", "tool-email-writer"], ask: "data", guide: "prompts-that-work" },
    { id: "email", label: ["writing emails", "写邮件"], w: ["email", "e-mail", "write", "letter", "message", "邮件", "写信"],
      rec: ["tool-email-writer", "wf-inbox-templates", "wf-ai-email"], ask: "management", guide: "ai-first-week" },
    { id: "digital", label: ["digitalisation and audits", "数字化与稽核"], w: ["digital", "digitalise", "digitalize", "digitise", "paperless", "paper", "transformation", "audit", "6s", "5s", "数字化", "无纸化", "纸质", "转型", "稽核", "6s", "5s"],
      rec: ["wf-appsheet-6s", "wf-forms-checklist", "wf-appsheet", "production-kpi-dashboard"], ask: "data", guide: "sme-digital-start" }
  ];

  function res(id) { return D.resources.filter(function (r) { return r.id === id; })[0]; }
  function norm(s) { return String(s || "").toLowerCase(); }
  function has(q, w) {
    /* short latin words must match whole words ("ai" should not match "maintain") */
    if (/^[a-z0-9 ]{1,3}$/.test(w)) return new RegExp("(^|[^a-z])" + w.replace(/ /g, "\\s") + "([^a-z]|$)").test(q);
    return q.indexOf(w) > -1;
  }

  /* filler words skipped by the plain text match, so "we keep running out" doesn't match "Keep the team sheets" */
  var STOP = ["keep", "keeps", "have", "with", "want", "need", "more", "very", "they", "them", "this", "that", "from", "what", "when", "where", "which", "about", "into", "just", "also", "some", "every", "always", "still", "much", "many", "help", "good", "better", "would", "could", "should", "being", "been", "there", "their", "your", "ours"];
  function recommend(text) {
    var S = window.LAOYU_SPELL, q = norm(text).replace(/\s+/g, " ").trim();
    if (S) {
      q = S.alias(q);
      /* nothing recognised as typed: try again with likely spelling mistakes corrected */
      if (!INTENTS.some(function (it) { return it.w.some(function (w) { return has(q, norm(w)); }); }))
        q = S.fix(q, INTENTS.reduce(function (a, it) { return a.concat(it.w); }, []));
    }
    var out = { intents: [], items: [], assistant: null, guide: null, source: "local" };
    if (!q) return out;
    var scores = {}, why = {}, via = {}, best = null, bestScore = 0;
    INTENTS.forEach(function (it) {
      var hit = it.w.filter(function (w) { return has(q, norm(w)); });
      if (!hit.length) return;
      var s = hit.reduce(function (a, w) { return a + (w.length > 5 ? 2 : 1); }, 0);
      out.intents.push(it.id);
      if (s > bestScore) { best = it; bestScore = s; }
      it.rec.forEach(function (id, i) {
        if (!res(id)) return;
        scores[id] = (scores[id] || 0) + s * (10 - i);
        via[id] = (via[id] || []).concat(it.id);
        why[id] = (why[id] || []).concat(hit.filter(function (w) { return (why[id] || []).indexOf(w) < 0; }));
      });
    });
    /* plain text match on titles and problems, for needs no intent covers */
    var words = q.split(/[\s,.;:!?，。；：！？]+/).filter(function (w) { return (w.length > 3 && STOP.indexOf(w) < 0) || /[一-鿿]{2,}/.test(w); });
    D.resources.forEach(function (r) {
      var hay = norm([r.title, r.problem, r.desc].map(function (a) { return a ? a.join(" ") : ""; }).join(" "));
      var hit = words.filter(function (w) { return hay.indexOf(w) > -1; });
      if (!hit.length) return;
      scores[r.id] = (scores[r.id] || 0) + hit.length * 4;
      why[r.id] = (why[r.id] || []).concat(hit.filter(function (w) { return (why[r.id] || []).indexOf(w) < 0; }));
    });
    /* quick tools lead the quality list; someone who asks for an 8D by name still gets it first */
    if (has(q, "8d") && scores["8d-report"]) scores["8d-report"] += 1000;
    out.items = Object.keys(scores).map(function (id) { return { id: id, score: scores[id], why: why[id].slice(0, 3), via: via[id] || [] }; })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, 6);
    if (best) { out.assistant = best.ask; out.guide = best.guide; }
    return out;
  }

  var adapter = null, TIMEOUT = 8000;
  function ask(text) {
    var local = recommend(text);
    if (!adapter) return Promise.resolve(local);
    return Promise.race([
      Promise.resolve().then(function () { return adapter(text, local); }),
      new Promise(function (r) { setTimeout(function () { r(null); }, TIMEOUT); })
    ]).then(function (r) {
      if (!r || !Array.isArray(r.items)) return local;
      r.items = r.items.filter(function (x) { return x && res(x.id); }).slice(0, 6);
      if (!r.items.length) return local;
      r.source = "ai"; return r;
    }, function () { return local; });
  }

  function intent(id) { return INTENTS.filter(function (x) { return x.id === id; })[0]; }
  function label(id) { var it = intent(id); return it ? it.label : null; }

  /* ---------- 12.0: Finder 2.0 ----------
     The goal behind each need, used to say why its tools were picked: [English, 中文].
     Written as the goal, not as what each tool does, so it holds for every tool in the set. */
  var WHY = {
    manpower: ["match people and skills to today's work", "把今天的工作与人员和技能对上"],
    training: ["see who is qualified for what and close the gaps", "看清谁能做什么，并补上缺口"],
    oee: ["see where output is lost and which loss to tackle first", "看清产量损失在哪里、先解决哪一项"],
    material: ["control material use and what it costs", "控制用料及其成本"],
    inventory: ["control material use and spot shortages early", "控制用料，及早发现短缺"],
    reports: ["keep only the reports people actually use", "只保留真正有人用的报告"],
    downtime: ["cut stops by fixing the causes that cost the most time", "解决损失时间最多的原因，减少停机"],
    schedule: ["plan the day around people, machines and orders", "围绕人员、设备和订单安排当天计划"],
    quality: ["contain a defect and fix it for good", "围堵缺陷并彻底解决"],
    rootcause: ["find the real cause before anyone acts", "在行动前找到真正的原因"],
    handover: ["hand over every shift completely and quickly", "让每次交接班完整又快速"],
    report: ["turn raw numbers into reports people act on", "把原始数据变成大家会据此行动的报告"],
    excel: ["get the formula or sheet layout right", "用对公式和表格结构"],
    automate: ["take repeated manual work off your hands", "把重复的手工工作交给自动化"],
    meeting: ["turn meetings into owners, dates and follow-up", "把会议变成负责人、日期和跟进"],
    people: ["handle hard conversations and team issues", "处理困难的谈话和团队问题"],
    escalate: ["set out the case so a decision gets made", "把情况讲清楚，让决定得以做出"],
    admin: ["cut routine writing and paperwork", "减少例行的写作和文书工作"],
    ai: ["use AI on the task safely and practically", "安全、实用地用 AI 处理这项工作"],
    email: ["write clear emails faster", "更快地写出清晰的邮件"],
    digital: ["replace paper checks and audits with simple digital forms", "用简单的数字表单取代纸质点检和稽核"]
  };

  /* The eight problem areas people pick from. Each one runs the intents it names, best first. */
  var PROBLEMS = [
    { id: "efficiency", t: ["Production efficiency", "生产效率"], d: ["Output behind plan, losses nobody can size", "产量落后计划，损失说不清有多大"], in: ["oee", "schedule"],
      ico: '<path d="M4 19h16"/><path d="M6 16V9M11 16V5M16 16v-4"/><path d="m15 7 3-3 3 3"/>' },
    { id: "manpower", t: ["Manpower planning", "人力规划"], d: ["Short of people, or the wrong skills on the line", "人手不够，或产线上技能不匹配"], in: ["manpower", "schedule"],
      ico: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14.5c3 0 6 1.5 6 4.5"/>' },
    { id: "downtime", t: ["OEE and downtime", "OEE 与停机"], d: ["Stops eat into output and the causes repeat", "停机吞掉产量，原因反复出现"], in: ["downtime", "oee"],
      ico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
    { id: "quality", t: ["Quality and root cause", "质量与根本原因"], d: ["The same defect or complaint keeps coming back", "同样的缺陷或投诉反复出现"], in: ["quality", "rootcause"],
      ico: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>' },
    { id: "training", t: ["Training and competency", "培训与能力"], d: ["Not sure who is qualified for which job", "不清楚谁有资格做哪项工作"], in: ["training", "people"],
      ico: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5"/>' },
    { id: "audit", t: ["6S and audit", "6S 与稽核"], d: ["Paper audits, findings that never close", "纸质稽核，问题总是关不掉"], in: ["digital"],
      ico: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M8.5 12l2 2 4-4M8.5 17h7"/>' },
    { id: "inventory", t: ["Inventory and material", "库存与物料"], d: ["Shortages, overuse and stock records that disagree", "缺料、超耗，库存记录对不上"], in: ["inventory", "material"],
      ico: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>' },
    { id: "reporting", t: ["Reporting and productivity", "报告与工作效率"], d: ["Reports, handovers and admin take too long", "报告、交接和行政工作太花时间"], in: ["report", "reports", "handover", "admin", "meeting", "automate"],
      ico: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>' }
  ];
  function problem(id) { return PROBLEMS.filter(function (p) { return p.id === id; })[0] || null; }

  /* LAOYUTALKS 12.0 Phase 4: the Automation Library workflows for each problem area, best first.
     Hand-picked from workflows-data.js; one list used by automation.html and solutions.html. */
  var AREA_WF = {
    efficiency: ["wf-production-report", "wf-downtime-qr", "wf-excel-summary", "wf-sheets-combine", "wf-excel-combine", "wf-mgmt-reporting"],
    manpower: ["wf-manpower", "wf-due-alerts", "wf-request-approval", "wf-power-approval"],
    downtime: ["wf-downtime-qr", "wf-make-ai-triage", "wf-appsheet", "wf-make-alerts", "wf-production-report"],
    quality: ["wf-ai-rca", "wf-forms-checklist", "wf-make-alerts", "wf-doc-generation"],
    training: ["wf-due-alerts", "wf-manpower", "wf-doc-generation"],
    audit: ["wf-appsheet-6s", "wf-forms-checklist", "wf-sheets", "wf-meeting-actions"],
    inventory: ["wf-sheets-combine", "wf-forms-checklist", "wf-make-alerts", "wf-request-approval"],
    reporting: ["wf-production-report", "wf-mgmt-reporting", "wf-excel-summary", "wf-excel-pdf", "wf-sheets-combine", "wf-excel-combine", "wf-meeting-actions", "wf-ai-email", "wf-inbox-templates"]
  };
  function workflows(id) {
    var W = D && D.workflows ? D.workflows : [];
    return (AREA_WF[id] || []).filter(function (x) { return W.some(function (w) { return w.id === x; }); });
  }

  /* Recommendations for one problem area: each intent's list, interleaved so every intent is represented */
  function byProblem(id) {
    var p = problem(id), out = { intents: [], items: [], assistant: null, guide: null, source: "local", problem: id };
    if (!p) return out;
    var its = p.in.map(intent).filter(Boolean), seen = {}, longest = 0;
    out.intents = its.map(function (it) { return it.id; });
    its.forEach(function (it) { longest = Math.max(longest, it.rec.length); });
    for (var i = 0; i < longest; i++) its.forEach(function (it) {
      var rid = it.rec[i];
      if (!rid || !res(rid)) return;
      if (seen[rid]) { if (seen[rid].via.indexOf(it.id) < 0) seen[rid].via.push(it.id); return; }
      seen[rid] = { id: rid, score: 100 - out.items.length, why: [], via: [it.id] };
      out.items.push(seen[rid]);
    });
    out.items = out.items.slice(0, 6);
    if (its[0]) { out.assistant = its[0].ask; out.guide = its[0].guide || (its[1] && its[1].guide) || null; }
    return out;
  }

  /* One sentence on why an item was recommended, [English, 中文]; null when only its description matched */
  function reason(item) {
    var it = item && item.via && item.via.length ? intent(item.via[0]) : null, w = it && WHY[it.id];
    if (!w) return null;
    return ["Picked for " + it.label[0] + ", to help you " + w[0] + ".", "针对" + it.label[1] + "推荐，帮助你" + w[1] + "。"];
  }

  /* Related resources: the resource's own "related" list first, then tools recommended for the same needs */
  function related(id, n, skip) {
    var r = res(id), score = {}, order = [];
    skip = (skip || []).concat(id);
    function add(x, s) { if (skip.indexOf(x) > -1 || !res(x)) return; if (!(x in score)) { score[x] = 0; order.push(x); } score[x] += s; }
    if (r && r.related) r.related.forEach(function (x) { add(x, 50); });
    INTENTS.forEach(function (it) {
      var at = it.rec.indexOf(id); if (at < 0) return;
      it.rec.forEach(function (x, i) { add(x, Math.max(1, 10 - Math.abs(i - at))); });
    });
    var first = {}; order.forEach(function (x, i) { first[x] = i; });
    return order.slice().sort(function (a, b) { return score[b] - score[a] || first[a] - first[b]; }).slice(0, n || 3);
  }

  window.LAOYU_FINDER = { recommend: recommend, ask: ask, label: label, setAdapter: function (fn) { adapter = typeof fn === "function" ? fn : null; }, intents: INTENTS,
    problems: PROBLEMS, problem: problem, byProblem: byProblem, workflows: workflows, reason: reason, related: related };
})();
