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
    { id: "reports", label: ["too many reports", "报告太多"], w: ["too many reports", "reports", "paperwork", "admin work", "nobody reads", "报告太多", "没人看", "文书"],
      rec: ["report-audit", "demo-daily-report", "wf-production-report"], ask: "management", guide: null },
    { id: "downtime", label: ["downtime and breakdowns", "停机与故障"], w: ["downtime", "breakdown", "stops", "stoppage", "machine", "maintenance", "jam", "停机", "故障", "设备", "维修", "卡料"],
      rec: ["downtime-troubleshooter", "tool-downtime-analysis", "oee-loss-calculator", "wf-downtime-qr", "wf-make-ai-triage"], ask: "manufacturing", guide: "pareto-in-sheets" },
    { id: "schedule", label: ["planning and scheduling", "计划与排程"], w: ["schedule", "scheduling", "planning", "plan", "orders", "sequence", "排产", "计划", "排程", "订单"],
      rec: ["supervisor-daily-planner", "manpower-gap-calculator", "oee-loss-calculator", "production-kpi-dashboard", "wf-manpower", "weekly-action-tracker"], ask: "manufacturing", guide: "daily-meeting" },
    { id: "quality", label: ["quality and defects", "质量与缺陷"], w: ["quality", "defect", "scrap", "rework", "complaint", "customer", "8d", "capa", "corrective", "yield", "质量", "缺陷", "报废", "返工", "投诉", "客户", "纠正", "良率"],
      rec: ["8d-report", "tool-capa-planner", "fishbone-5why", "demo-root-cause", "repeated-mistake-worksheet"], ask: "quality", guide: null },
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
    var words = q.split(/[\s,.;:!?，。；：！？]+/).filter(function (w) { return w.length > 3 || /[一-鿿]{2,}/.test(w); });
    D.resources.forEach(function (r) {
      var hay = norm([r.title, r.problem, r.desc].map(function (a) { return a ? a.join(" ") : ""; }).join(" "));
      var hit = words.filter(function (w) { return hay.indexOf(w) > -1; });
      if (!hit.length) return;
      scores[r.id] = (scores[r.id] || 0) + hit.length * 4;
      why[r.id] = (why[r.id] || []).concat(hit.filter(function (w) { return (why[r.id] || []).indexOf(w) < 0; }));
    });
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

  function label(id) { var it = INTENTS.filter(function (x) { return x.id === id; })[0]; return it ? it.label : null; }
  window.LAOYU_FINDER = { recommend: recommend, ask: ask, label: label, setAdapter: function (fn) { adapter = typeof fn === "function" ? fn : null; }, intents: INTENTS };
})();
