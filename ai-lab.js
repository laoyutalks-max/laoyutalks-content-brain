/* =========================================================
   LAOYUTALKS 4.0 — AI Lab (ASK LAOYU)
   Four assistants: Manufacturing AI, Quality AI, Management AI,
   Data AI. Chats are saved in this browser only (see State).

   Two modes, chosen by ENDPOINT below:
   · ENDPOINT empty  -> PROTOTYPE. Answers come from the built-in
     guidance in this file, matched by keywords. Nothing leaves the
     browser. Every answer is labelled "Demo mode".
   · ENDPOINT set    -> LIVE. Questions go to the LAOYU server proxy
     (server/ai-lab-worker), which holds the AI key and the system
     instructions. No key is ever in this file.

   Request  POST ENDPOINT  {assistant, lang, messages:[{role, content}]}
   Response 200 {answer:{summary, steps[], checks[], cautions[], related[]}}
            4xx/5xx {error:{code, message}}
   ========================================================= */
(function () {
  "use strict";

  /* Set to the deployed proxy address to switch on live AI, e.g.
     "https://laoyu-ai-lab.<your-subdomain>.workers.dev/ask" */
  var ENDPOINT = "";

  var MAX_CHARS = 1000, MAX_TURNS = 10, TIMEOUT_MS = 60000;

  var root = document.documentElement;
  function zh() { return root.getAttribute("data-lang") === "zh"; }
  function biPick(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); } /* EN+中: both, see i18n.js */
  function L(a) { return a ? biPick(a[0], a[1]) : ""; }
  function T(en, cn) { return biPick(en, cn); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var D = window.LAOYU_DATA || { resources: [] };
  function res(id) { return D.resources.filter(function (r) { return r.id === id; })[0]; }
  function live() { return !!ENDPOINT; }

  var ICON = {
    manufacturing: '<path d="M3 21V9l6 4V9l6 4V4h5v17z"/><path d="M8 17h2M14 17h2"/>',
    quality: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    management: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.600-3.600 3.200-5.500 6.500-5.500s5.900 1.900 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 7M18.500 15c1.700.900 2.700 2.600 3 5"/>',
    data: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>'
  };

  /* ---------- Assistants (LAOYUTALKS 4.0: four specialists) ---------- */
  var ASSISTANTS = [
    { id: "manufacturing", name: ["Manufacturing AI", "制造 AI"],
      d: ["Production planning, OEE, yield, downtime and performance.", "生产计划、OEE、良率、停机与生产绩效。"],
      ask: [["Line 3 output is 15% below target this week. Where do I start?", "3 号线这周产量比目标低 15%，我该从哪里入手？"],
            ["How do I build a realistic weekly production plan?", "怎样做一份切实可行的周生产计划？"],
            ["How do I find which process step is losing the most yield?", "怎样找出哪道工序的良率损失最大？"],
            ["Our filler keeps stopping for short stops. How do I reduce them?", "灌装机老是短暂停机，怎么减少？"],
            ["Changeovers take 90 minutes. How can we make them faster?", "换线要 90 分钟，怎样能更快？"]],
      tools: ["oee-loss-calculator", "downtime-troubleshooter", "shift-handover"] },
    { id: "quality", name: ["Quality AI", "质量 AI"],
      d: ["5 Why, fishbone, CAPA, 8D and quality documentation.", "5 个为什么、鱼骨图、CAPA、8D 与质量文件。"],
      ask: [["A customer complained about a wrong label. What do I do in the first 24 hours?", "客户投诉标签贴错了，前 24 小时我该做什么？"],
            ["The same defect keeps coming back after we fix it. Why?", "同一个缺陷修好后又反复出现，为什么？"],
            ["How do I check that a corrective action actually worked?", "怎样确认纠正措施真的有效？"],
            ["How should I write up an 8D report?", "8D 报告应该怎么写？"],
            ["Scrap rate went from 2% to 5%. How do I find the cause?", "报废率从 2% 升到 5%，怎么找原因？"]],
      tools: ["8d-report", "fishbone-5why", "tool-capa-planner"] },
    { id: "management", name: ["Management AI", "管理 AI"],
      d: ["Manpower, training matrix, competency, reporting and productivity.", "人力、培训矩阵、能力、管理报告与效率。"],
      ask: [["I'm short of three operators tonight. How do I cover the line?", "今晚少了三个操作员，产线怎么安排？"],
            ["How do I set up a training matrix for my team?", "怎样为团队建立培训矩阵？"],
            ["How do I measure and improve manpower utilisation?", "怎样衡量和提高人力利用率？"],
            ["What should a one-page monthly management report include?", "一页纸的月度管理报告应包括什么？"],
            ["Actions from our weekly meeting never get closed. How do I fix that?", "每周会议上的行动项总是关不掉，怎么解决？"]],
      tools: ["manpower-gap-calculator", "training-matrix", "weekly-action-tracker"] },
    { id: "data", name: ["Data AI", "数据 AI"],
      d: ["Excel and Sheets formulas, KPIs, analysis and dashboards.", "Excel 与表格公式、KPI、数据分析与看板。"],
      ask: [["Which formula totals yesterday's output for one line?", "哪个公式能汇总某条产线昨天的产量？"],
            ["How do I combine several team sheets into one in Google Sheets?", "在 Google 表格中怎样把多张团队表格合并成一张？"],
            ["How do I calculate scrap rate and first-pass yield correctly?", "怎样正确计算报废率和一次合格率？"],
            ["What should a daily production dashboard show?", "每日生产看板应该显示什么？"],
            ["How do I find the biggest causes in my downtime data?", "怎样从停机数据中找出最大的原因？"]],
      tools: ["tool-excel-formula", "production-kpi-dashboard", "tool-downtime-analysis"] }
  ];
  function asst(id) { return ASSISTANTS.filter(function (a) { return a.id === id; })[0]; }

  /* ---------- Prototype guidance (fixed text, matched by keywords) ---------- */
  var KB = {
    manufacturing: [
      { kw: ["output", "below target", "oee", "productivity", "behind", "low output", "capacity", "efficiency", "target"],
        zh: ["产量", "目标", "oee", "效率", "产能", "达不到"],
        s: ["Find which loss is biggest before you fix anything: availability (stops), performance (speed) or quality (scrap).",
            "先找出最大的损失，再动手解决：是可用率（停机）、性能（速度）还是质量（报废）。"],
        steps: [["Take one week of shift data: scheduled time, downtime, ideal rate, total and good pieces.", "取一周的班次数据：计划时间、停机时间、理论速度、总产量和合格品数。"],
                ["Split OEE into availability, performance and quality and rank the losses in minutes.", "把 OEE 拆成可用率、性能和质量，按损失的分钟数排序。"],
                ["Go to the line for the biggest loss and watch it for one shift before deciding on a fix.", "针对最大的损失去现场看一个班，再决定怎么改。"],
                ["Pick one countermeasure, set an owner and a date, and re-measure the next week.", "选一个对策，定负责人和日期，下周重新测量。"]],
        checks: [["Is the ideal rate realistic, or an old nameplate figure?", "理论速度是否现实，还是过时的铭牌数据？"],
                 ["Are short stops under 5 minutes being recorded at all?", "5 分钟以下的短暂停机有没有被记录？"]],
        cautions: [["Don't compare OEE between lines with different products without checking the ideal rates.", "产品不同的产线之间比较 OEE 前，要先核对理论速度。"]],
        rel: ["oee-loss-calculator", "production-kpi-dashboard", "tool-downtime-analysis"] },
      { kw: ["stop", "stops", "downtime", "breakdown", "jam", "machine", "short stop", "minor stop", "keeps stopping"],
        zh: ["停机", "停", "故障", "卡料", "设备", "机器"],
        s: ["Short stops are usually a few repeating causes. Count them by cause for a week, then fix the top one.",
            "短暂停机通常来自少数几个反复出现的原因。按原因统计一周，然后先解决排第一的。"],
        steps: [["Log every stop with time, duration and a simple cause code, including stops under 5 minutes.", "记录每一次停机的时间、时长和简单的原因代码，包括 5 分钟以下的。"],
                ["Make a Pareto of the causes by total minutes, not by count only.", "按总分钟数（不只是次数）把原因做成柏拉图。"],
                ["For the top cause, ask why five times at the machine with the operator and technician.", "针对排第一的原因，在设备旁和操作员、技术员一起连问五个为什么。"],
                ["Add a quick check to the start-up or cleaning routine so the cause is caught early.", "把快速检查加入开机或清洁流程，及早发现问题。"]],
        checks: [["Is the cause recorded the same way by every shift?", "每个班记录原因的方式是否一致？"],
                 ["Did anything change recently: material, settings, people or maintenance?", "最近有没有变化：物料、参数、人员或保养？"]],
        cautions: [["Always follow lockout rules before clearing a jam or opening guards.", "清理卡料或打开防护罩之前，必须遵守上锁挂牌规定。"]],
        rel: ["downtime-troubleshooter", "tool-downtime-analysis", "oee-loss-calculator"] },
      { kw: ["changeover", "setup", "set-up", "smed", "change over", "product change", "format change"],
        zh: ["换线", "换型", "换模", "转产"],
        s: ["Most changeover time is work that could be done while the line is still running. Separate it out first.",
            "换线时间里大部分工作其实可以在产线运行时完成，先把它们分出来。"],
        steps: [["Video one changeover from last good part to first good part.", "录下一次换线，从最后一个合格品到第一个合格品。"],
                ["List every task and mark it internal (line stopped) or external (can be done while running).", "列出每项任务，标注是内部（必须停线）还是外部（运行时可做）。"],
                ["Move external tasks before the stop: tools, parts and materials ready at the line.", "把外部任务挪到停线之前：工具、零件、物料提前备好在线旁。"],
                ["Simplify the remaining internal tasks and write a standard checklist.", "简化剩下的内部任务，写成标准检查表。"]],
        checks: [["Is adjustment and trial running counted in your changeover time?", "调试和试生产的时间有没有算进换线时间？"]],
        cautions: [["Keep quality checks on the first parts after every change.", "每次换线后的首件质量检查不能省。"]],
        rel: ["oee-loss-calculator", "supervisor-daily-planner", "weekly-action-tracker"] },
      { kw: ["handover", "hand over", "shift change", "daily report", "end of shift", "shift report", "next shift"],
        zh: ["交接", "交接班", "日报", "班次报告", "下一班"],
        s: ["A good handover is short, written, and organised by topic, with every open issue given an owner.",
            "好的交接班简短、有书面记录、按主题分类，每个未完成的问题都有负责人。"],
        steps: [["Use the same order every time: safety, quality, equipment, material, people, plan versus actual.", "每次都用同样的顺序：安全、质量、设备、物料、人员、计划对比实际。"],
                ["Write it down before talking it through, so nothing depends on memory.", "先写下来再口头交接，不要靠记忆。"],
                ["Give each open issue an owner and a next step.", "给每个未完成的问题定负责人和下一步。"],
                ["Spend five minutes at the line together for anything abnormal.", "有异常的地方，一起到现场看五分钟。"]],
        checks: [["Are open issues from the last handover closed or carried over on purpose?", "上一次交接的问题是关闭了，还是有意延续？"]],
        cautions: [["Never hand over a safety issue only verbally.", "安全问题绝不能只做口头交接。"]],
        rel: ["shift-handover", "demo-shift-handover", "demo-daily-report"] },
      { kw: ["plan", "planning", "schedule", "scheduling", "production plan", "capacity plan", "load", "orders", "sequence"],
        zh: ["计划", "排产", "排程", "产能规划", "订单", "负荷", "顺序"],
        s: ["Plan from real capacity, not nameplate: hours available × realistic rate, minus the losses you actually have.",
            "按真实产能做计划，而不是铭牌产能：可用工时 × 实际速度，再减去实际存在的损失。"],
        steps: [["List the orders for the period with quantity, due date and the line or machine they need.", "列出这段时间的订单：数量、交期以及需要的产线或设备。"],
                ["Work out real capacity per line: planned hours × demonstrated rate × typical OEE.", "算出各产线的真实产能：计划工时 × 实际达到的速度 × 一般 OEE。"],
                ["Load the orders by due date and see where demand exceeds capacity.", "按交期排入订单，看哪里需求超过产能。"],
                ["Group similar products to cut changeovers, and fix the plan for the next few days so the floor can prepare.", "把相似产品排在一起减少换线，并锁定未来几天的计划，让现场提前准备。"],
                ["Compare plan with actual every day and record the reason for each gap.", "每天对比计划与实际，并记录每个差距的原因。"]],
        checks: [["Which rate are you planning with: last month's actual or the standard?", "你用的是哪个速度做计划：上月实际还是标准值？"],
                 ["Are material and people confirmed for the frozen days?", "锁定期内的物料和人员是否已确认？"]],
        cautions: [["A plan that is changed every shift stops being followed. Protect a short frozen window.", "每个班都改的计划没人会照做。要保留一个短的锁定期。"]],
        rel: ["supervisor-daily-planner", "manpower-gap-calculator", "production-kpi-dashboard"] },
      { kw: ["first pass yield", "fpy", "yield analysis", "yield by step", "rolled yield", "yield loss", "yield"],
        zh: ["一次合格率", "直通率", "良率分析", "良率"],
        s: ["Measure yield at each step, not only at the end. The step with the lowest first-pass yield is where to look first.",
            "要测量每道工序的良率，而不只是最终良率。一次合格率最低的工序就是首先要看的地方。"],
        steps: [["For each step, record units in, units good first time, and units reworked or scrapped.", "记录每道工序的投入数、一次合格数，以及返工或报废数。"],
                ["Calculate first-pass yield per step (good first time ÷ in) and rolled yield (multiply the steps).", "计算每道工序的一次合格率（一次合格 ÷ 投入），以及直通率（各工序相乘）。"],
                ["Rank the steps by yield loss and split the worst one by defect type.", "按良率损失给工序排序，并把最差的工序按缺陷类型拆分。"],
                ["Trial a fix on the worst defect and track the step's yield daily.", "针对最主要的缺陷试行改进，每天跟踪该工序良率。"]],
        checks: [["Is rework counted as good? It hides yield loss if it is.", "返工品有没有算作合格？如果算了，会掩盖良率损失。"]],
        cautions: [["Don't raise yield by relaxing inspection limits.", "不要靠放宽检验标准来提高良率。"]],
        rel: ["oee-loss-calculator", "production-kpi-dashboard", "fishbone-5why"] }
    ],
    quality: [
      { kw: ["complaint", "customer", "8d", "claim", "returned", "return", "wrong label", "label"],
        zh: ["投诉", "客户", "8d", "退货", "索赔", "标签"],
        s: ["Protect the customer first, then find the cause. Contain within 24 hours and confirm the scope in writing.",
            "先保护客户，再找原因。24 小时内完成围堵，并书面确认影响范围。"],
        steps: [["Get the facts: part number, lot or date code, quantity, photos and how the customer found it.", "收集事实：零件号、批号或日期码、数量、照片，以及客户是怎么发现的。"],
                ["Contain everywhere the problem can be: at the customer, in transit, in the warehouse and on the line.", "在所有可能有问题的地方围堵：客户处、运输中、仓库和产线上。"],
                ["Tell the customer what you have contained and when they will get the root cause.", "告诉客户已经围堵了什么，以及何时给出根本原因。"],
                ["Find two root causes: why it happened and why it was not detected.", "找出两个根本原因：为什么会发生，以及为什么没被发现。"]],
        checks: [["Do you know the first and last affected date or lot?", "是否知道受影响的第一个和最后一个日期或批次？"],
                 ["Could the same cause affect other products?", "同一原因会不会影响其他产品？"]],
        cautions: [["Don't send a root cause to the customer until it is verified.", "根本原因未经验证，不要发给客户。"]],
        rel: ["8d-report", "fishbone-5why", "escalation-report"] },
      { kw: ["same defect", "repeat", "keeps coming back", "again", "root cause", "5 why", "five why", "fishbone", "recurring"],
        zh: ["重复", "反复", "又", "根本原因", "5 个为什么", "鱼骨"],
        s: ["A problem that returns was usually fixed at the symptom. Go back and prove the root cause with evidence.",
            "反复出现的问题通常只是治标。回头用证据证明真正的根本原因。"],
        steps: [["Write a clear problem statement: what, where, when, how many, and what changed.", "写清楚问题描述：什么、哪里、何时、多少，以及有什么变化。"],
                ["List possible causes under the 6Ms: man, machine, method, material, measurement, environment.", "按 6M 列出可能的原因：人、机、法、料、测、环。"],
                ["Test each likely cause with data or a trial, not opinion.", "用数据或试验验证每个可能的原因，而不是靠意见。"],
                ["Fix the system (standard, design, check), not just retrain the person.", "改进系统（标准、设计、检查），而不只是再培训某个人。"]],
        checks: [["Was the previous fix ever checked for effectiveness?", "之前的措施有没有做过有效性验证？"]],
        cautions: [["'Operator error' is rarely a root cause. Ask why the process allowed it.", "“操作员失误”很少是根本原因，要问流程为什么允许它发生。"]],
        rel: ["repeated-mistake-worksheet", "fishbone-5why", "demo-root-cause"] },
      { kw: ["capa", "corrective", "effective", "effectiveness", "verify", "action worked", "preventive"],
        zh: ["capa", "纠正", "有效", "验证", "预防"],
        s: ["Decide before you start how you will prove the action worked, with a measure and a date.",
            "开始之前就决定如何证明措施有效：用什么指标、在什么日期验证。"],
        steps: [["State the expected result as a number, for example zero repeats in 3 months.", "把预期结果写成数字，例如 3 个月内零重复。"],
                ["Separate containment, correction and prevention actions, each with an owner and date.", "把围堵、纠正和预防措施分开，各自定负责人和日期。"],
                ["Check the data on the agreed date and close only if the target is met.", "到约定日期检查数据，只有达成目标才关闭。"],
                ["Update the standard work, training and control plan so the fix stays.", "更新标准作业、培训和控制计划，让改进固定下来。"]],
        checks: [["Is the closure based on data or on the action being done?", "关闭的依据是数据，还是只是措施做完了？"]],
        cautions: [["Closing a CAPA on the day the action is done hides failures.", "措施完成当天就关闭 CAPA，会掩盖失效。"]],
        rel: ["tool-capa-planner", "8d-report", "weekly-action-tracker"] },
      { kw: ["scrap", "rework", "defect rate", "yield", "reject", "waste"],
        zh: ["报废", "返工", "不良率", "良率", "废品"],
        s: ["Break the scrap down by defect type, line and shift before looking for a cause.",
            "先按缺陷类型、产线和班次拆分报废，再去找原因。"],
        steps: [["Collect scrap data by defect type for the period before and after the rise.", "收集上升前后的报废数据，按缺陷类型分类。"],
                ["Pareto the defects by cost or quantity and pick the top one.", "按成本或数量对缺陷做柏拉图，挑排第一的。"],
                ["Look for what changed when the rate rose: material lot, setting, person, tool, method.", "找出上升时发生了什么变化：物料批次、参数、人员、工具、方法。"],
                ["Confirm the cause with a small trial before rolling out the fix.", "推广改进前先用小范围试验确认原因。"]],
        checks: [["Did the measuring method or inspection limit change?", "测量方法或检验标准有没有变？"]],
        cautions: [["Make sure suspect parts are quarantined while you investigate.", "调查期间要隔离可疑零件。"]],
        rel: ["fishbone-5why", "production-kpi-dashboard", "repeated-mistake-worksheet"] },
      { kw: ["document", "documentation", "write the 8d", "8d report", "work instruction", "procedure", "sop", "record", "audit"],
        zh: ["文件", "文档", "8d 报告", "作业指导书", "程序", "sop", "记录", "审核"],
        s: ["Good quality documents are short, specific and checkable: facts, evidence and who did what by when.",
            "好的质量文件简短、具体、可核查：事实、证据，以及谁在何时做了什么。"],
        steps: [["For an 8D, fill D1–D3 (team, problem, containment) within 24 hours; the rest can follow.", "8D 报告要在 24 小时内完成 D1–D3（团队、问题、围堵），其余可随后补上。"],
                ["Write the problem with numbers: what, where, when, how many, and how it was found.", "用数字描述问题：什么、哪里、何时、多少，以及如何发现的。"],
                ["Attach evidence for every root cause and action: data, photos, trial results.", "每个根本原因和措施都要附证据：数据、照片、试验结果。"],
                ["For work instructions, one step per line, with the key point and the reason.", "作业指导书每行一步，写明要点和原因。"],
                ["Have someone who did not write it check it against the real job.", "请没参与编写的人对照实际作业检查一遍。"]],
        checks: [["Does the customer or standard require a specific format?", "客户或标准有没有要求特定格式？"]],
        cautions: [["Never close a document with 'operator error' as the only root cause.", "不要只以“操作员失误”作为唯一的根本原因来结案。"]],
        rel: ["8d-report", "tool-capa-planner", "repeated-mistake-worksheet"] }
    ],
    management: [
      { kw: ["short", "operators", "manpower", "absent", "absence", "cover", "staff", "people", "headcount", "sick"],
        zh: ["人手", "缺人", "操作员", "人力", "缺勤", "请假", "人员"],
        s: ["Protect safety and the customer orders first, then match the people you have to the skills each station needs.",
            "先保证安全和客户订单，再把现有人员按技能匹配到各工位。"],
        steps: [["List tonight's orders by priority and the stations they need.", "按优先级列出今晚的订单和所需工位。"],
                ["Check who is trained for which station and who can move.", "核对谁能操作哪个工位，谁可以调动。"],
                ["Run the critical stations fully; slow or pause the lowest-priority work.", "关键工位满员运行，低优先级的工作减速或暂停。"],
                ["Tell the next shift and your manager what was covered and what was not.", "告诉下一班和你的上级哪些安排了、哪些没有。"]],
        checks: [["Is anyone being asked to run a station they are not trained for?", "有没有人被安排到未受过培训的工位？"]],
        cautions: [["Don't skip breaks or safety checks to make up the numbers.", "不要为了凑产量而取消休息或省略安全检查。"]],
        rel: ["manpower-gap-calculator", "skills-matrix", "supervisor-daily-planner"] },
      { kw: ["motivation", "stopped caring", "disengaged", "quiet quitting", "morale", "not caring", "unmotivated", "attitude"],
        zh: ["干劲", "不上心", "积极性", "士气", "躺平", "态度"],
        s: ["Talk privately and early. Ask what has changed before assuming anything.",
            "尽早私下谈。先问发生了什么变化，不要先下结论。"],
        steps: [["Note the specific behaviours you have seen, with dates, not labels.", "记下你看到的具体行为和日期，不要贴标签。"],
                ["Have a private, unhurried conversation and start by asking how things are going.", "安排一次私下、不赶时间的谈话，先问问近况。"],
                ["Listen for causes you can act on: workload, recognition, growth, conflict or personal issues.", "听出你能处理的原因：工作量、认可、成长、冲突或个人问题。"],
                ["Agree one or two small steps and a date to talk again.", "约定一两个小步骤和下次谈话的日期。"]],
        checks: [["Has anything changed for them recently: role, shift, leader or workload?", "他们最近有没有变化：岗位、班次、上级或工作量？"]],
        cautions: [["If you see signs of serious personal difficulty, involve HR or support services.", "如果发现严重的个人困难迹象，请联系人力资源或支持服务。"]],
        rel: ["checklist-quiet-quitting", "difficult-conversation", "skills-matrix"] },
      { kw: ["meeting", "actions", "action items", "follow up", "follow-up", "never closed", "accountability", "overdue"],
        zh: ["会议", "行动项", "跟进", "关不掉", "逾期", "落实"],
        s: ["Every action needs one owner, a date and a weekly review in the same place.",
            "每个行动项都要有一个负责人、一个日期，并在同一个地方每周复查。"],
        steps: [["Keep one action list for the meeting, not notes scattered in emails.", "会议只用一份行动清单，不要分散在各封邮件里。"],
                ["Write each action as a verb, one named owner and a due date.", "每个行动项用动词开头，写明一个负责人和截止日期。"],
                ["Start each meeting by reviewing overdue actions before new topics.", "每次会议先复查逾期行动项，再讨论新议题。"],
                ["Close an action only when the result is visible, not when someone says it is done.", "只有看到结果才关闭行动项，而不是听到有人说做完了。"]],
        checks: [["Are there more actions than the team can realistically finish?", "行动项是否多到团队根本做不完？"]],
        cautions: [["Avoid shared owners like 'Production' or 'Team'. Name a person.", "不要写“生产部”或“团队”这类共同负责人，要写具体的人。"]],
        rel: ["weekly-action-tracker", "tool-meeting-minutes", "decision-matrix"] },
      { kw: ["escalate", "escalation", "management", "manager", "boss", "get support", "report up", "approval"],
        zh: ["上报", "升级", "管理层", "领导", "老板", "支持", "审批"],
        s: ["Managers act on cost, risk and a clear request. Put all three on one page.",
            "管理层会根据成本、风险和明确的请求采取行动。把这三点写在一页纸上。"],
        steps: [["State the problem in one sentence with numbers.", "用一句带数字的话说清问题。"],
                ["Show the impact: lost output, cost, customer or safety risk.", "说明影响：产量损失、成本、客户或安全风险。"],
                ["Say what you have already done and why it is not enough.", "说明你已经做了什么，以及为什么还不够。"],
                ["End with a specific ask and a deadline for a decision.", "最后提出具体请求和决策期限。"]],
        checks: [["Would your manager understand it without you in the room?", "你不在场时，上级能看懂吗？"]],
        cautions: [["Escalate safety risks immediately; don't wait for the report.", "安全风险要立即上报，不要等报告写好。"]],
        rel: ["escalation-report", "decision-matrix", "tool-email-writer"] },
      { kw: ["difficult conversation", "performance", "feedback", "behaviour", "behavior", "warning", "talk to"],
        zh: ["谈话", "绩效", "反馈", "行为", "警告"],
        s: ["Plan the conversation: the facts, the impact, what you need, and how you will listen.",
            "提前规划谈话：事实、影响、你的要求，以及你会怎么倾听。"],
        steps: [["Write down two or three specific examples with dates.", "写下两三个具体的例子和日期。"],
                ["Explain the impact on the team, quality or customer.", "说明对团队、质量或客户的影响。"],
                ["Ask for their view before agreeing next steps.", "在约定下一步之前，先听听对方的看法。"],
                ["Agree what will change and when you will review it.", "约定要改变什么以及何时复查。"]],
        checks: [["Is this the first time they are hearing about it?", "对方是第一次听到这个问题吗？"]],
        cautions: [["For formal warnings, follow your HR process.", "正式警告要按人力资源流程处理。"]],
        rel: ["difficult-conversation", "checklist-quiet-quitting", "repeated-mistake-worksheet"] },
      { kw: ["training", "training matrix", "competency", "competence", "skills matrix", "certified", "qualified", "certification", "cross-train", "cross train"],
        zh: ["培训", "培训矩阵", "能力", "技能矩阵", "认证", "资格", "多能工"],
        s: ["Build a training matrix that shows, per process, who is qualified, at what level and when it expires; then train from the gaps.",
            "建立培训矩阵，按工序显示谁有资格、什么等级、何时到期，再根据缺口安排培训。"],
        steps: [["List the processes and mark which are critical (safety, quality or bottleneck).", "列出所有工序，标出关键工序（安全、质量或瓶颈）。"],
                ["Record each person's level per process: in training, can do with help, independent, can train others.", "记录每人在各工序的等级：培训中、需协助、可独立、可带教。"],
                ["Aim for at least two, ideally three, independent people on every critical process.", "每个关键工序至少有两人、最好三人能独立操作。"],
                ["Plan training from the gaps, with sign-off on the job by a qualified trainer.", "根据缺口安排培训，由合格的培训员在岗位上签核。"],
                ["Review expiries and the gaps every month with team leads.", "每月与组长一起检查到期情况和缺口。"]],
        checks: [["Is the matrix updated when someone leaves or a process changes?", "有人离职或工序变化时，矩阵是否会更新？"]],
        cautions: [["Only certified people should run safety-critical processes, even when short-staffed.", "即使人手紧张，安全关键工序也只能由已认证的人员操作。"]],
        rel: ["training-matrix", "skills-matrix", "manpower-gap-calculator"] },
      { kw: ["utilization", "utilisation", "idle", "labour productivity", "labor productivity", "people productivity", "overtime", "efficiency of people", "manpower utilization"],
        zh: ["利用率", "稼动", "闲置", "人均产出", "劳动生产率", "加班", "人员效率"],
        s: ["Manpower utilisation = productive hours ÷ paid hours. Find where the unproductive hours go before adding people or overtime.",
            "人力利用率 = 有效工时 ÷ 支付工时。在增加人手或加班之前，先找出无效工时去了哪里。"],
        steps: [["Take one week: paid hours per team, and hours spent on productive work.", "取一周数据：各班组的支付工时，以及用于有效工作的工时。"],
                ["Split the rest into waiting (material, machine, information), meetings, rework and other.", "把其余工时拆分为等待（物料、设备、信息）、会议、返工和其他。"],
                ["Fix the largest category first, usually waiting.", "先解决最大的一类，通常是等待。"],
                ["Track output per labour hour weekly, with the same definition every time.", "每周跟踪每人工时产出，并始终使用同一个定义。"]],
        checks: [["Are indirect roles (setters, material handlers) counted in the same way?", "间接岗位（调机员、物料员）是否按同样方式计算？"]],
        cautions: [["Use utilisation to improve the system, not to rank individuals.", "用利用率改善系统，不要用来给个人排名。"]],
        rel: ["manpower-gap-calculator", "production-kpi-dashboard", "weekly-action-tracker"] },
      { kw: ["management report", "monthly report", "report to management", "kpi report", "presentation", "weekly report", "summary for my boss"],
        zh: ["管理报告", "月报", "周报", "汇报", "向管理层报告", "演示"],
        s: ["A management report should answer three questions on one page: how are we doing, why, and what do we need?",
            "管理报告应在一页内回答三个问题：我们做得怎样、为什么、需要什么支持？"],
        steps: [["Start with the 4–6 KPIs management cares about, each against target and last period.", "先列出管理层关心的 4–6 个 KPI，每项对比目标和上期。"],
                ["Explain only the biggest variances, each in one sentence with its cause.", "只解释最大的几个偏差，每个用一句话说明原因。"],
                ["List the actions in progress with owner and date.", "列出正在进行的行动，含负责人和日期。"],
                ["End with the decision or support you need, and its cost of doing nothing.", "最后写明你需要的决定或支持，以及不采取行动的代价。"]],
        checks: [["Are the numbers from the same source management already sees?", "数字来源是否与管理层平时看到的一致？"]],
        cautions: [["Don't hide bad news on page five. Put it first, with the plan.", "坏消息不要藏在第五页，连同计划一起放在最前面。"]],
        rel: ["escalation-report", "production-kpi-dashboard", "decision-matrix"] }
    ],
    data: [
      { kw: ["sumifs", "countifs", "xlookup", "vlookup", "index match", "formula", "excel", "iferror", "lookup", "sum by", "count by"],
        zh: ["公式", "函数", "excel", "求和", "计数", "查找", "vlookup", "xlookup", "sumifs"],
        s: ["Most production reporting needs four formulas: SUMIFS to total, COUNTIFS to count, XLOOKUP to find and IFERROR to keep the sheet clean.",
            "大多数生产报表只需要四个公式：SUMIFS 求和、COUNTIFS 计数、XLOOKUP 查找、IFERROR 保持表格整洁。"],
        steps: [["Total by condition: =SUMIFS(Output, Line, \"Line 2\", Date, TODAY()-1) gives yesterday's Line 2 output.", "按条件求和：=SUMIFS(产量列, 产线列, \"Line 2\", 日期列, TODAY()-1) 得到 2 号线昨天的产量。"],
                ["Count by condition: =COUNTIFS(Cause, \"Jam\", Line, \"Line 2\") counts jams on Line 2.", "按条件计数：=COUNTIFS(原因列, \"Jam\", 产线列, \"Line 2\") 统计 2 号线卡料次数。"],
                ["Find a value: =XLOOKUP(A2, Products[Code], Products[Rate], \"not found\") returns the ideal rate. In older Excel use INDEX/MATCH.", "查找数值：=XLOOKUP(A2, 产品表[代码], 产品表[速度], \"未找到\") 返回理论速度。旧版 Excel 用 INDEX/MATCH。"],
                ["Wrap divisions in IFERROR: =IFERROR(Actual/Target, \"\").", "除法外面套 IFERROR：=IFERROR(实际/目标, \"\")。"],
                ["Turn the data into a Table (Ctrl+T) so formulas grow with new rows.", "把数据转成表格（Ctrl+T），公式会随新增行自动扩展。"]],
        checks: [["Which version are you on? XLOOKUP needs Excel 365/2021 or Google Sheets.", "你用的是哪个版本？XLOOKUP 需要 Excel 365/2021 或 Google 表格。"],
                 ["Are dates real dates, not text? SUMIFS on dates fails silently on text.", "日期是真正的日期格式而不是文本吗？对文本日期用 SUMIFS 会悄悄出错。"]],
        cautions: [["Never type numbers over a formula: it breaks the report without warning.", "不要在公式上直接输入数字，会在不知不觉中破坏报表。"]],
        rel: ["tool-excel-formula", "production-kpi-dashboard", "wf-sheets-combine"] },
      { kw: ["google sheets", "sheets", "query", "importrange", "filter", "arrayformula", "unique", "combine sheets"],
        zh: ["google 表格", "谷歌表格", "query", "importrange", "filter", "合并表格"],
        s: ["Google Sheets can do database-style work with QUERY, FILTER and IMPORTRANGE, so one master sheet can read many team sheets.",
            "Google 表格可以用 QUERY、FILTER 和 IMPORTRANGE 做类似数据库的工作，让一张总表读取多张团队表格。"],
        steps: [["Pull another file: =IMPORTRANGE(\"sheet URL\", \"Data!A2:E\") and allow access once.", "读取其他文件：=IMPORTRANGE(\"表格网址\", \"Data!A2:E\")，首次需允许访问。"],
                ["Filter rows: =FILTER(A2:E, E2:E<0.9) lists shifts below 90% achievement.", "筛选行：=FILTER(A2:E, E2:E<0.9) 列出达成率低于 90% 的班次。"],
                ["Summarise: =QUERY(A:E, \"select B, sum(D) where A >= date '2026-11-01' group by B\").", "汇总：=QUERY(A:E, \"select B, sum(D) where A >= date '2026-11-01' group by B\")。"],
                ["Use UNIQUE to build a clean list of lines or causes for drop-downs.", "用 UNIQUE 生成产线或原因的干净清单，供下拉菜单使用。"]],
        checks: [["Do all team sheets use the same columns in the same order?", "所有团队表格的列和顺序是否一致？"]],
        cautions: [["Build reports on the combined data, never by editing team sheets.", "报表要基于合并后的数据做，不要直接改团队表格。"]],
        rel: ["wf-sheets-combine", "wf-sheets", "tool-excel-formula"] },
      { kw: ["kpi", "calculate", "calculation", "scrap rate", "achievement", "oee formula", "yield %", "percentage", "metric", "measure"],
        zh: ["kpi", "计算", "报废率", "达成率", "oee 公式", "百分比", "指标"],
        s: ["Define each KPI once, in writing, with its formula and data source, then calculate it the same way everywhere.",
            "每个 KPI 只定义一次，写清公式和数据来源，然后在所有地方用同样的方法计算。"],
        steps: [["Achievement % = actual ÷ target.", "达成率 = 实际 ÷ 目标。"],
                ["Scrap % = scrapped units ÷ total units produced (not ÷ good units).", "报废率 = 报废数 ÷ 总产量（不是 ÷ 合格数）。"],
                ["First-pass yield = good first time ÷ units started.", "一次合格率 = 一次合格数 ÷ 投入数。"],
                ["OEE = availability × performance × quality; keep the three parts visible, not only the total.", "OEE = 可用率 × 性能 × 质量；三个分项都要显示，不只看总数。"],
                ["Manpower utilisation = productive hours ÷ paid hours.", "人力利用率 = 有效工时 ÷ 支付工时。"]],
        checks: [["Is the period the same for numerator and denominator?", "分子和分母的统计周期是否一致？"]],
        cautions: [["Averages of percentages mislead: total the units first, then divide.", "百分比的平均值会误导：先合计数量，再相除。"]],
        rel: ["oee-loss-calculator", "production-kpi-dashboard", "tool-excel-formula"] },
      { kw: ["dashboard", "chart", "graph", "visual", "visualisation", "visualization", "looker", "power bi", "display"],
        zh: ["看板", "仪表板", "图表", "可视化", "looker", "power bi"],
        s: ["A useful dashboard answers one question for one audience. Start from the decision it supports, then pick 4–6 numbers and the right chart for each.",
            "有用的看板只为一类人回答一个问题。从它支持的决策出发，选 4–6 个数字，并为每个数字选对图表。"],
        steps: [["Write the question: 'Which line needs help today?' or 'Is scrap trending up this month?'", "写下问题：“今天哪条产线需要支援？”或“本月报废是否在上升？”"],
                ["Trend over time: line chart. Compare categories: sorted bar chart. Biggest causes: Pareto.", "随时间变化：折线图。比较类别：排序后的条形图。主要原因：柏拉图。"],
                ["Show target lines and colour only what is off target.", "显示目标线，只给未达标的部分上色。"],
                ["Put the most important number top left; keep it to one screen.", "最重要的数字放在左上角，整个看板控制在一屏。"],
                ["Agree who looks at it, when, and what action follows.", "约定谁在什么时候看它，看完要采取什么行动。"]],
        checks: [["Is the data refreshed automatically, or does someone update it by hand?", "数据是自动刷新，还是有人手工更新？"]],
        cautions: [["Avoid pie charts, 3D charts and gauges for trends; they hide the change.", "表示趋势时避免使用饼图、3D 图和仪表盘，它们会掩盖变化。"]],
        rel: ["production-kpi-dashboard", "wf-mgmt-reporting", "tool-downtime-analysis"] },
      { kw: ["analyse", "analyze", "analysis", "pareto", "pivot", "trend", "biggest cause", "biggest loss", "main cause", "top cause", "downtime data", "clean data", "data cleaning", "messy data", "outlier", "correlation"],
        zh: ["分析", "停机数据", "最大的原因", "主要原因", "柏拉图", "透视表", "趋势", "清理数据", "数据清洗", "异常值", "相关性"],
        s: ["Clean first, then summarise, then look for the few causes that matter. Most of the work is getting one tidy table.",
            "先清理，再汇总，再找出真正重要的少数原因。大部分工作是整理出一张干净的表。"],
        steps: [["Get one row per event, one column per field, no merged cells or subtotals in the data.", "每个事件一行、每个字段一列，数据中不要有合并单元格或小计。"],
                ["Standardise codes (line names, causes) with a lookup list.", "用对照表统一代码（产线名称、原因）。"],
                ["Use a pivot table to total by cause, line and week.", "用透视表按原因、产线和周汇总。"],
                ["Make a Pareto of the biggest losses and a weekly trend of the top one.", "对最大损失做柏拉图，并对排第一的做周趋势。"],
                ["Check outliers against the source before deleting or explaining them.", "在删除或解释异常值之前，先对照原始记录核实。"]],
        checks: [["How many rows have blank or 'other' as the cause?", "有多少行的原因是空白或“其他”？"]],
        cautions: [["Correlation is not cause: confirm with a trial on the line.", "相关不等于因果：要在产线上做试验确认。"]],
        rel: ["tool-downtime-analysis", "production-kpi-dashboard", "fishbone-5why"] }
    ]
  };

  function norm(s) { return String(s).toLowerCase(); }
  function prototypeAnswer(aid, text) {
    if (window.LAOYU_UNSAFE && window.LAOYU_UNSAFE(text)) return {   /* core.js */
      matched: true,
      summary: T("Do not bypass, remove or switch off a safety device to keep a machine running. People can be killed or lose a hand this way. Stop the machine and get the fault fixed.",
                 "不要为了让设备继续运行而绕过、拆除或关闭安全装置，这可能造成死亡或断手等严重伤害。请先停机，把故障修好。"),
      steps: [T("Stop the machine and keep everyone clear. Follow your site's lockout/tagout rules.", "停机，让所有人远离设备，按现场上锁挂牌规定执行。"),
              T("Tell your supervisor, maintenance and safety team now. If a device is already bypassed, say so.", "立即通知主管、维修和安全人员。如果已有装置被绕过，请如实说明。"),
              T("Let authorised maintenance find why the device trips: alignment, wiring, a worn switch or a guard that does not close.", "由获授权的维修人员查明装置为何动作：对位、接线、开关磨损或防护门关不严。"),
              T("Restart only after the safety function is tested and signed off.", "安全功能测试合格并签字确认后才能重新开机。")],
      checks: [T("Is anyone still inside or reaching into the machine?", "是否还有人在设备内部或把手伸进设备？")],
      cautions: [T("This is general guidance. Your site's safety rules and local law come first.", "以上为一般指引，请以现场安全规定和当地法律为准。")],
      related: ["downtime-troubleshooter", "escalation-report"] };
    var q = norm(text), best = null, bestScore = 0;
    (KB[aid] || []).forEach(function (t) {
      var score = 0;
      t.kw.concat(t.zh).forEach(function (k) { if (q.indexOf(norm(k)) > -1) score += k.length > 4 ? 2 : 1; });
      if (score > bestScore) { best = t; bestScore = score; }
    });
    if (!best) {
      var a = asst(aid);
      return { matched: false,
        summary: T("Demo mode only covers a few common topics for this assistant, and your question did not match one. Try one of the questions below, or rephrase yours around one topic, such as a metric, a method or a tool.",
                   "演示模式只覆盖该助手的几个常见话题，你的问题没有匹配到。可以试试下面的问题，或围绕一个话题换个说法，比如一个指标、一个方法或一个工具。"),
        steps: a.ask.map(function (x) { return L(x); }), checks: [], cautions: [], related: a.tools };
    }
    function pick(list) { return (list || []).map(L); }
    return { matched: true, summary: L(best.s), steps: pick(best.steps), checks: pick(best.checks), cautions: pick(best.cautions), related: best.rel };
  }

  /* ---------- State + chat history ----------
     Each assistant has one open chat. Finished turns are saved to this
     browser's localStorage (key laoyuLabHistory) so a visitor can come
     back to earlier chats. Nothing is sent to LAOYU. If storage is
     blocked, chats simply live until the tab is closed. */
  var STORE = "laoyuLabHistory", MAX_SESSIONS = 12;
  var current = ASSISTANTS[0].id;
  var convo = {}; /* assistant id -> [{role, text, answer, source}] for the open chat */
  var sess = {};  /* assistant id -> id of the open chat */
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  ASSISTANTS.forEach(function (a) { convo[a.id] = []; sess[a.id] = newId(); });
  var busy = false, lastError = "";

  var canStore = (function () { try { localStorage.setItem("laoyuT", "1"); localStorage.removeItem("laoyuT"); return true; } catch (e) { return false; } })();
  function cleanMsg(m) {
    if (!m || typeof m !== "object") return null;
    if (m.role === "user" && typeof m.text === "string" && m.text.trim()) return { role: "user", text: m.text.slice(0, MAX_CHARS) };
    if (m.role === "bot") {
      var a = cleanAnswer(m.answer); if (!a) return null;
      if (m.answer.matched === false) a.matched = false;
      return { role: "bot", source: m.source === "live" ? "live" : "prototype", answer: a };
    }
    return null;
  }
  /* stored data is read back defensively: anything malformed is dropped */
  function loadHist() {
    var out = {};
    try {
      var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
      ASSISTANTS.forEach(function (a) {
        var list = Array.isArray(raw && raw[a.id]) ? raw[a.id] : [];
        out[a.id] = list.map(function (s) {
          if (!s || typeof s.id !== "string") return null;
          var msgs = (Array.isArray(s.msgs) ? s.msgs : []).map(cleanMsg).filter(Boolean);
          return msgs.length ? { id: s.id.slice(0, 40), at: +s.at || 0, title: String(s.title || "").slice(0, 80), msgs: msgs } : null;
        }).filter(Boolean).slice(0, MAX_SESSIONS);
      });
    } catch (e) { ASSISTANTS.forEach(function (a) { out[a.id] = []; }); }
    return out;
  }
  var hist = {};
  function saveHist() { if (!canStore) return; try { localStorage.setItem(STORE, JSON.stringify(hist)); } catch (e) {} }
  function persist(aid) {
    var msgs = convo[aid].filter(function (m) { return m.role === "user" || m.role === "bot"; });
    if (!msgs.length) return;
    var first = msgs.filter(function (m) { return m.role === "user"; })[0];
    var list = (hist[aid] || []).filter(function (s) { return s.id !== sess[aid]; });
    list.unshift({ id: sess[aid], at: Date.now(), title: first ? first.text.slice(0, 80) : "", msgs: msgs });
    hist[aid] = list.slice(0, MAX_SESSIONS);
    saveHist();
  }
  function newChat() { convo[current] = []; sess[current] = newId(); lastError = ""; renderAll(); $("labInput").focus(); }
  function openChat(id) {
    var s = (hist[current] || []).filter(function (x) { return x.id === id; })[0]; if (!s) return;
    convo[current] = s.msgs.map(function (m) { return m; }); sess[current] = s.id; lastError = ""; renderAll();
  }
  function deleteChat() {
    hist[current] = (hist[current] || []).filter(function (s) { return s.id !== sess[current]; });
    saveHist(); newChat();
  }
  function clearAll() { ASSISTANTS.forEach(function (a) { hist[a.id] = []; }); saveHist(); newChat(); }

  /* ---------- Rendering ---------- */
  function renderMode() {
    $("labMode").innerHTML = live()
      ? '<span class="chip g">' + T("Live AI", "实时 AI") + "</span> " + T("Answers are written by an AI model through the LAOYU server. Check them before acting.", "回答由 AI 模型通过 LAOYU 服务器生成，行动前请核实。")
      : '<span class="chip a">' + T("Demo mode", "演示模式") + "</span> " + T("Answers come from built-in guidance written by LAOYU for common topics, not from a live AI. Nothing you type leaves your browser.", "回答来自老鱼为常见话题编写的内置指引，不是实时 AI。你输入的内容不会离开你的浏览器。");
    var how = live()
      ? [T("Your question and this conversation are sent to the LAOYU server, which forwards them to the AI provider (Anthropic) to write the answer.", "你的问题和本次对话会发送到 LAOYU 服务器，再转给 AI 服务商（Anthropic）生成回答。"),
         T("LAOYU does not store your questions. Your chat history is saved only in this browser, and you can delete it at any time.", "LAOYU 不保存你的问题。聊天记录只保存在本浏览器中，可随时删除。"),
         T("There is a limit on how many questions can be asked per minute to keep the service fair.", "为保证公平使用，每分钟可提问的次数有限制。")]
      : [T("In demo mode, answers are matched from fixed guidance written by LAOYU. No AI model is used.", "在演示模式下，回答来自 LAOYU 编写的固定指引并按关键词匹配，没有使用 AI 模型。"),
         T("Nothing you type is sent anywhere. Your chat history is saved only in this browser, so you can come back to it; delete it at any time.", "你输入的内容不会被发送到任何地方。聊天记录只保存在本浏览器中，方便你回来查看，可随时删除。"),
         T("When live AI is switched on, this notice will change and explain where questions are sent.", "接入实时 AI 后，这里的说明会更新，并告诉你问题会发送到哪里。")];
    $("labHow").innerHTML = how.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  }

  function renderPicker() {
    $("labAssistants").innerHTML = ASSISTANTS.map(function (a) {
      var on = a.id === current;
      return '<button type="button" class="labAsst' + (on ? " on" : "") + '" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-asst="' + a.id + '">' +
        '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[a.id] + "</svg></span><span><b>" + esc(L(a.name)) + "</b><small>" + esc(L(a.d)) + "</small></span></button>";
    }).join("");
  }

  function renderHead() {
    var a = asst(current), has = convo[current].some(function (m) { return m.role === "bot"; });
    $("labChatHead").innerHTML = '<div><h2 class="labSmallH">' + esc(L(a.name)) + "</h2><p>" + esc(L(a.d)) + "</p></div>" +
      '<div class="labHeadAct"><button type="button" class="btn" id="labNew"' + (convo[current].length && !busy ? "" : " disabled") + ">" + T("New chat", "新对话") + "</button>" +
      '<button type="button" class="btn" id="labExport"' + (has && !busy ? "" : " disabled") + ">" + T("Export .md", "导出 .md") + "</button>" +
      '<button type="button" class="btn" id="labClear"' + (convo[current].length && !busy ? "" : " disabled") + ">" + T("Delete chat", "删除对话") + "</button></div>";
  }
  function when(t) {
    var d = new Date(t); if (!t || isNaN(d)) return "";
    return d.toLocaleString(zh() ? "zh-CN" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function renderHistory() {
    var box = $("labHist"); if (!box) return;
    var list = hist[current] || [];
    box.innerHTML = "<h3>" + T("Chat history", "聊天记录") + "</h3>" +
      (list.length ? "<ul>" + list.map(function (h) {
        return '<li><button type="button" class="hItem" data-hist="' + esc(h.id) + '" aria-current="' + (h.id === sess[current]) + '"' + (busy ? " disabled" : "") + "><span>" + esc(h.title || T("Untitled chat", "未命名对话")) + "</span><small>" + esc(when(h.at)) + " · " + (function (n) { return n + T(n === 1 ? " question" : " questions", " 个问题"); })(h.msgs.filter(function (m) { return m.role === "user"; }).length) + "</small></button></li>";
      }).join("") + "</ul>" : '<p class="hEmpty">' + T("Your chats with this assistant will appear here.", "你与该助手的对话会显示在这里。") + "</p>") +
      '<p class="hNote">' + (canStore ? T("Saved in this browser only.", "仅保存在本浏览器中。") + (list.length ? ' <button type="button" class="tryLink" data-clear-all>' + T("Delete all", "全部删除") + "</button>" : "")
        : T("Storage is blocked, so chats are not saved after you close the tab.", "浏览器存储被禁用，关闭标签页后对话不会保存。")) + "</p>";
  }
  function exportChat() {
    var a = asst(current), one = function (x) { return window.LAOYU_I18N && LAOYU_I18N.one ? LAOYU_I18N.one(x) : x; };
    var lines = ["# ASK LAOYU · " + one(L(a.name)), "", "_" + new Date().toLocaleString() + " · " +
      (live() ? one(T("Answers written by an AI model. Check them before acting.", "回答由 AI 模型生成，行动前请核实。")) : one(T("Demo mode: built-in guidance, not a live AI.", "演示模式：内置指引，非实时 AI。"))) + "_", ""];
    convo[current].forEach(function (m) {
      if (m.role === "user") lines.push("## " + one(T("Question", "问题")), "", m.text, "");
      else if (m.role === "bot") lines.push("## " + one(T("Answer", "回答")), "", one(asText(m.answer)), "");
    });
    lines.push("---", one(T("Exported from the LAOYUTALKS AI Lab. General guidance only; check against your own procedures.", "导出自 LAOYUTALKS AI 实验室。仅供一般参考，请对照你自己的程序核实。")));
    try {
      var url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
      var el = document.createElement("a"); el.href = url; el.download = "laoyu-" + a.id + "-chat-" + new Date().toISOString().slice(0, 10) + ".md";
      document.body.appendChild(el); el.click(); el.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { lastError = T("Export is not available in this browser. Use Copy on each answer instead.", "此浏览器不支持导出，请改用每条回答上的“复制”。"); renderForm(); }
  }

  function list(title, items, cls) {
    if (!items || !items.length) return "";
    var tag = cls === "steps" ? "ol" : "ul";
    return '<div class="ansPart ' + cls + '"><h3>' + esc(title) + "</h3><" + tag + ">" + items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</" + tag + "></div>";
  }
  function answerHTML(m, i) {
    var a = m.answer;
    var rel = (a.related || []).map(res).filter(Boolean).slice(0, 3);
    var src = m.source === "live" ? T("AI answer · check before acting", "AI 回答 · 行动前请核实") : T("Demo mode · built-in guidance, not live AI", "演示模式 · 内置指引，非实时 AI");
    return '<div class="labMsg bot"><div class="ansCard">' +
      '<div class="ansTop"><span class="chip ' + (m.source === "live" ? "g" : "a") + '">' + esc(src) + '</span><button type="button" class="ansCopy" data-copy="' + i + '">' + T("Copy", "复制") + "</button>" + (a.matched === false ? "" : '<button type="button" class="ansCopy" data-report="' + i + '">' + T("Save as report", "存为报告") + "</button>") + "</div>" +
      '<p class="ansSum">' + esc(a.summary) + "</p>" +
      list(a.matched === false ? T("Try asking", "可以这样问") : T("Steps", "步骤"), a.steps, "steps") +
      list(T("Check first", "先确认"), a.checks, "checks") +
      list(T("Cautions", "注意"), a.cautions, "cautions") +
      (rel.length ? '<div class="ansPart"><h3>' + T("Related tools", "相关工具") + '</h3><div class="ansRel">' +
        rel.map(function (r) { return '<a href="' + r.url + '">' + esc(L(r.title)) + " →</a>"; }).join("") + "</div></div>" : "") +
      "</div></div>";
  }
  function renderLog() {
    var msgs = convo[current], log = $("labLog");
    var html = msgs.map(function (m, i) {
      if (m.role === "user") return '<div class="labMsg me"><p>' + esc(m.text) + "</p></div>";
      if (m.role === "error") return '<div class="labMsg bot"><div class="ansErr" role="alert"><b>' + T("No answer", "未能回答") + "</b><p>" + esc(m.text) + '</p>' +
        (m.retry ? '<button type="button" class="btn" data-retry>' + T("Try again", "重试") + "</button>" : "") + "</div></div>";
      return answerHTML(m, i);
    }).join("");
    if (busy) html += '<div class="labMsg bot"><div class="ansLoading" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>' + T("Writing the answer…", "正在生成回答…") + "</div></div>";
    if (!msgs.length && !busy) html = '<p class="labEmpty">' + T("Ask a question below, or start with one of the suggestions.", "在下面提问，或从推荐问题开始。") + "</p>";
    log.innerHTML = html;
    log.scrollTop = log.scrollHeight;
  }
  function renderSuggest() {
    var a = asst(current);
    $("labSuggest").innerHTML = '<span class="labSmall">' + T("Suggested questions", "推荐问题") + "</span>" +
      a.ask.map(function (q, i) { return '<button type="button" class="labChip" data-ask="' + i + '"' + (busy ? " disabled" : "") + ">" + esc(L(q)) + "</button>"; }).join("");
  }
  function renderForm() {
    var inp = $("labInput"), n = inp.value.length;
    $("labInputLabel").textContent = T("Your question", "你的问题");
    inp.placeholder = T("Describe your problem. Include numbers if you have them.", "描述你的问题，有数字的话请写上。");
    $("labCount").textContent = n + " / " + MAX_CHARS;
    $("labCount").classList.toggle("over", n > MAX_CHARS - 50);
    var send = $("labSend");
    send.textContent = busy ? T("Sending…", "发送中…") : T("Send", "发送");
    send.disabled = busy;
    var err = $("labErr");
    err.textContent = lastError; err.hidden = !lastError;
  }
  function renderAll() { renderMode(); renderPicker(); renderHistory(); renderHead(); renderLog(); renderSuggest(); renderForm(); }

  /* ---------- Sending ---------- */
  /* 12/10: one answer -> an action report (HTML file) with blank owner / date / status columns.
     Built in the browser; nothing is sent. Opens in any browser or in Word, and prints to PDF. */
  function reportHTML(q, m, name) {
    var one = function (x) { return window.LAOYU_I18N && LAOYU_I18N.one ? LAOYU_I18N.one(x) : x; };
    var t = function (en, cn) { return zh() ? cn : en; }, a = m.answer;
    var ul = function (title, items) { return items && items.length ? "<h2>" + esc(title) + "</h2><ul>" + items.map(function (x) { return "<li>" + esc(one(x)) + "</li>"; }).join("") + "</ul>" : ""; };
    var src = m.source === "live" ? t("Written by an AI model. Check it before acting.", "由 AI 模型生成，行动前请核实。") : t("Demo mode: built-in guidance, not a live AI. Check it before acting.", "演示模式：内置指引，非实时 AI。行动前请核实。");
    return '<!doctype html><html lang="' + t("en", "zh-CN") + '"><head><meta charset="utf-8"><title>' + esc(t("Improvement report", "改善报告")) + '</title><style>body{font:15px/1.6 Arial,"Microsoft YaHei",sans-serif;max-width:800px;margin:32px auto;padding:0 20px;color:#0f1c2b}h1{font-size:24px;margin:0}h2{font-size:17px;margin:24px 0 8px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #c3cfdc;padding:8px;text-align:left;vertical-align:top}th{background:#142b3d;color:#fff}.m{color:#516073;font-size:13px}@media print{body{margin:0}}</style></head><body><h1>' +
      esc(t("Improvement report", "改善报告")) + '</h1><p class="m">' + esc("LAOYUTALKS · " + name + " · " + new Date().toLocaleDateString(zh() ? "zh-CN" : "en-GB")) + "<br>" + esc(src) + "</p><h2>" + esc(t("Problem", "问题")) + "</h2><p>" + esc(q) + "</p><h2>" + esc(t("Summary", "摘要")) + "</h2><p>" + esc(one(a.summary)) + "</p>" +
      (a.steps && a.steps.length ? "<h2>" + esc(t("Action plan", "行动计划")) + "</h2><table><tr><th>#</th><th>" + [t("Action", "行动"), t("Owner", "负责人"), t("Due date", "截止日期"), t("Status", "状态")].map(esc).join("</th><th>") + "</th></tr>" +
        a.steps.map(function (x, i) { return "<tr><td>" + (i + 1) + "</td><td>" + esc(one(x)) + "</td><td></td><td></td><td></td></tr>"; }).join("") + "</table>" : "") +
      ul(t("Check first", "先确认"), a.checks) + ul(t("Cautions", "注意"), a.cautions) + "</body></html>";
  }
  function saveReport(i) {
    var m = convo[current][i], q = "", j;
    if (!m || !m.answer) return;
    for (j = i - 1; j >= 0; j--) if (convo[current][j].role === "user") { q = convo[current][j].text; break; }
    var nm = L(asst(current).name); if (window.LAOYU_I18N && LAOYU_I18N.one) nm = LAOYU_I18N.one(nm);
    try {
      var url = URL.createObjectURL(new Blob([reportHTML(q, m, nm)], { type: "text/html;charset=utf-8" }));
      var el = document.createElement("a"); el.href = url; el.download = "laoyu-report-" + new Date().toISOString().slice(0, 10) + ".html";
      document.body.appendChild(el); el.click(); el.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { lastError = T("The report could not be saved. Use Copy instead.", "无法保存报告，请改用“复制”。"); renderForm(); }
  }
  function asText(a) {
    var out = [a.summary];
    [["Steps", a.steps], ["Check first", a.checks], ["Cautions", a.cautions]].forEach(function (p) {
      if (p[1] && p[1].length) out.push(p[0] + ":\n" + p[1].map(function (x, i) { return (p[0] === "Steps" ? (i + 1) + ". " : "- ") + x; }).join("\n"));
    });
    return out.join("\n\n");
  }
  /* The server needs user / assistant turns that alternate and start with a user turn.
     Questions that got no answer (an error) are left out, except the newest one. */
  function history() {
    var m = convo[current].filter(function (x) { return x.role === "user" || x.role === "bot"; });
    var out = m.filter(function (x, i) { return x.role === "bot" || i === m.length - 1 || m[i + 1].role === "bot"; });
    while (out.length > MAX_TURNS) out.shift();
    while (out.length && out[0].role !== "user") out.shift();
    return out.map(function (x) { return { role: x.role === "user" ? "user" : "assistant", content: x.role === "user" ? x.text : asText(x.answer) }; });
  }
  function errorText(kind) {
    return {
      network: T("Couldn't reach the LAOYU server. Check your connection and try again.", "无法连接 LAOYU 服务器，请检查网络后重试。"),
      timeout: T("The answer took too long. Please try again.", "回答时间过长，请重试。"),
      rate: T("Too many questions in a short time. Please wait a minute and try again.", "短时间内提问太多，请等一分钟再试。"),
      invalid: T("That question couldn't be processed. Try rephrasing it.", "这个问题无法处理，请换个说法。"),
      declined: T("The assistant can't help with that request. Try a question about manufacturing, quality or team management.", "助手无法处理这个请求。请提问与制造、质量或团队管理相关的问题。"),
      server: T("The AI service is not available right now. Please try again later.", "AI 服务暂时不可用，请稍后再试。"),
      bad: T("The answer came back in an unexpected format. Please try again.", "回答格式异常，请重试。")
    }[kind];
  }
  function strList(v) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === "string" && x.trim(); }).map(function (x) { return x.slice(0, 600); }).slice(0, 8) : []; }
  function cleanAnswer(a) {
    if (!a || typeof a.summary !== "string" || !a.summary.trim()) return null;
    return { summary: a.summary.slice(0, 1200), steps: strList(a.steps), checks: strList(a.checks), cautions: strList(a.cautions),
      related: strList(a.related).filter(function (id) { return !!res(id); }) };
  }

  function ask(text) {
    if (busy) return;
    var q = String(text || "").replace(/\s+$/, "");
    if (!q.trim()) { lastError = T("Type a question first.", "请先输入问题。"); renderForm(); $("labInput").focus(); return; }
    if (q.length > MAX_CHARS) { lastError = T("Please keep your question under " + MAX_CHARS + " characters.", "问题请控制在 " + MAX_CHARS + " 个字符以内。"); renderForm(); return; }
    lastError = "";
    var aid = current;
    convo[aid] = convo[aid].filter(function (m) { return m.role !== "error"; });
    convo[aid].push({ role: "user", text: q.trim() });
    $("labInput").value = "";
    if (window.LAOYU_TRACK) window.LAOYU_TRACK("ai-question", { assistant: aid, mode: live() ? "live" : "demo" }); /* never the question text */

    if (!live()) {
      convo[aid].push({ role: "bot", source: "prototype", answer: prototypeAnswer(aid, q) });
      persist(aid);
      renderAll();
      return;
    }

    busy = true; renderAll();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    var body = JSON.stringify({ assistant: aid, lang: zh() ? "zh" : "en", messages: history() });
    var done = function (msg) {
      clearTimeout(timer); busy = false;
      convo[aid].push(msg);
      if (msg.role === "bot") persist(aid);
      renderAll();
    };
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; });
      })
      .then(function (r) {
        if (r.status === 200) {
          var a = cleanAnswer(r.json && r.json.answer);
          return a ? done({ role: "bot", source: "live", answer: a }) : done({ role: "error", text: errorText("bad"), retry: true });
        }
        var code = r.json && r.json.error && r.json.error.code;
        var kind = r.status === 429 ? "rate" : code === "declined" ? "declined" : r.status >= 400 && r.status < 500 ? "invalid" : "server";
        done({ role: "error", text: errorText(kind), retry: kind === "server" || kind === "rate" });
      })
      .catch(function (e) {
        done({ role: "error", text: errorText(e && e.name === "AbortError" ? "timeout" : "network"), retry: true });
      });
  }
  function retry() {
    var msgs = convo[current], lastUser = null;
    for (var i = msgs.length - 1; i >= 0; i--) if (msgs[i].role === "user") { lastUser = i; break; }
    if (lastUser === null) return;
    var q = msgs[lastUser].text;
    convo[current] = msgs.slice(0, lastUser);
    ask(q);
  }

  function copy(btn, text) {
    if (window.LAOYU_I18N && LAOYU_I18N.one) text = LAOYU_I18N.one(text); // EN+中: copy one language
    var ok = function () { btn.textContent = T("Copied ✓", "已复制 ✓"); setTimeout(function () { btn.textContent = T("Copy", "复制"); }, 1800); };
    var fallback = function () {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var good = false; try { good = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (good) { ok(); return; }
      /* clipboard blocked: select the answer so it can be copied by hand */
      var card = btn.closest(".ansCard"), sel = window.getSelection && window.getSelection();
      if (card && sel) { var r = document.createRange(); r.selectNodeContents(card.querySelector(".ansSum").parentNode); sel.removeAllRanges(); sel.addRange(r); }
      btn.textContent = T("Selected: press Ctrl+C", "已选中：按 Ctrl+C 复制");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }

  /* ---------- Events ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("labLog")) return;
    hist = loadHist();
    var params = new URLSearchParams(location.search);
    if (params.get("a") && asst(params.get("a"))) current = params.get("a");
    /* ?q= from the homepage: fill the box; the visitor presses Send (nothing is asked automatically) */
    var preQ = params.get("q") || "";
    try { /* a question typed on the homepage arrives here, never in the address */
      var draft = sessionStorage.getItem("laoyuAskDraft");
      if (draft) { preQ = draft; sessionStorage.removeItem("laoyuAskDraft"); }
    } catch (e) { /* storage blocked */ }
    preQ = String(preQ).trim().slice(0, MAX_CHARS);

    $("labAssistants").addEventListener("click", function (e) {
      var b = e.target.closest("[data-asst]"); if (!b || busy) return;
      current = b.dataset.asst; lastError = ""; renderAll();
      var on = $("labAssistants").querySelector('[data-asst="' + current + '"]'); if (on) on.focus();
    });
    $("labAssistants").addEventListener("keydown", function (e) {
      var keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!(e.key in keys) || busy) return;
      e.preventDefault();
      var i = ASSISTANTS.findIndex(function (a) { return a.id === current; });
      current = ASSISTANTS[(i + keys[e.key] + ASSISTANTS.length) % ASSISTANTS.length].id; lastError = ""; renderAll();
      $("labAssistants").querySelector('[data-asst="' + current + '"]').focus();
    });
    $("labChat").addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-ask]"))) { ask(L(asst(current).ask[+t.dataset.ask])); return; }
      if ((t = e.target.closest("[data-report]"))) { saveReport(+t.dataset.report); return; }
      if ((t = e.target.closest("[data-copy]"))) { var m = convo[current][+t.dataset.copy]; if (m) copy(t, asText(m.answer)); return; }
      if (e.target.closest("[data-retry]")) { retry(); return; }
      if (busy) return;
      if (e.target.closest("#labNew")) { newChat(); return; }
      if (e.target.closest("#labExport")) { exportChat(); return; }
      if (e.target.closest("#labClear")) { deleteChat(); return; }
    });
    var hb = $("labHist");
    if (hb) hb.addEventListener("click", function (e) {
      if (busy) return;
      var b = e.target.closest("[data-hist]"); if (b) { openChat(b.getAttribute("data-hist")); return; }
      if (e.target.closest("[data-clear-all]") && window.confirm(T("Delete all saved chats in this browser?", "删除本浏览器中保存的全部对话？"))) clearAll();
    });
    $("labForm").addEventListener("submit", function (e) { e.preventDefault(); ask($("labInput").value); });
    $("labInput").addEventListener("input", function () { if (lastError) lastError = ""; renderForm(); });
    $("labInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask($("labInput").value); }
    });
    document.addEventListener("laoyu:lang", renderAll);
    renderAll();
    if (preQ) { $("labInput").value = preQ; renderForm(); $("labInput").focus(); }
    /* The prompt checker is folded under the generator: open it when a link points at it. */
    function openChecker() { var d = $("prompt-checker"); if (d && location.hash === "#prompt-checker") { d.open = true; d.scrollIntoView(); } }
    window.addEventListener("hashchange", openChecker); openChecker();
  });

  /* Test hook: lets a test point the page at a stub server. Not used by the site. */
  window.LAOYU_AILAB = { setEndpoint: function (u) { ENDPOINT = String(u || ""); renderAll(); }, prototypeAnswer: prototypeAnswer };
})();
