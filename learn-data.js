/* =========================================================
   LAOYUTALKS 4.0 — learning content (learn.html, homepage)
   Two kinds of item:
   · video: a real video on @laoyu.talks (TikTok). The date is
     read from the video id, so "latest" needs no upkeep.
   · guide: a short written guide shown on learn.html#guide-<id>.
   Text is [English, 中文]. Add an item = add one object.
   ========================================================= */
(function () {
  var cats = {
    aimfg:      { t: ["AI for Manufacturing", "制造业 AI"], ico: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 10h4v4h-4z"/>' },
    mfg:        { t: ["Manufacturing Fundamentals", "制造基础"], ico: '<path d="M3 21V9l6 4V9l6 4V4h5v17z"/><path d="M8 17h2M14 17h2"/>' },
    data:       { t: ["Data Analytics", "数据分析"], ico: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>' },
    excel:      { t: ["Excel & Google Sheets", "Excel 与 Google 表格"], ico: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>' },
    automation: { t: ["Automation", "自动化"], ico: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h4a3 3 0 0 1 3 3V15"/>' },
    mgmt:       { t: ["Management & Leadership", "管理与领导力"], ico: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 15c1.7.9 2.7 2.6 3 5"/>' },
    dx:         { t: ["Digital Transformation", "数字化转型"], ico: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>' }
  };
  var V = ["1 min video", "1 分钟视频"];
  /* [TikTok id, title, category, related resource id or ""] */
  var videos = [
    ["7712119321278827797", ["Reports nobody reads. Why?", "没人看的报告，为什么还在做？"], "mgmt", "report-audit"],
    ["7713288390057168149", ["BOM says 100 L. You used 110 L. Why?", "BOM 写 100 升，实际用了 110 升，为什么？"], "mfg", "material-loss-calculator"],
    ["7699481900641029397", ["What if AI could do more than answer questions?", "如果 AI 不只是回答问题？"], "aimfg", "wf-ai-email"],
    ["7697773201727737108", ["Still spending hours turning lab data into reports?", "还在花几个小时把实验数据做成报告？"], "automation", "wf-production-report"],
    ["7697574703711653140", ["Your production line is running. But is it productive?", "生产线在运转，但真的有效率吗？"], "mfg", "oee-loss-calculator"],
    ["7697970844294991124", ["You can have ten dashboards and still miss the real problem", "十个仪表板，也可能错过真正的问题"], "data", "production-kpi-dashboard"],
    ["7697787843640429844", ["Three samples, three records, too many checks", "三个样品、三份记录、太多检查"], "automation", "wf-doc-generation"],
    ["7700187298062781716", ["Same mistake again?", "又犯同样的错误？"], "mfg", "repeated-mistake-worksheet"],
    ["7681167224157179157", ["Your best employee still works… but no longer cares?", "最好的员工还在工作，却已不在乎？"], "mgmt", "checklist-quiet-quitting"],
    ["7682751500170513684", ["Your best employee suddenly stopped giving ideas", "最好的员工突然不再提想法"], "mgmt", "difficult-conversation"],
    ["7699102838835711253", ["A department can be busy every day and still fail its business objectives", "部门每天都很忙，却仍可能达不成业务目标"], "mgmt", "weekly-action-tracker"],
    ["7698852824586669333", ["Your best employee may not be your best leader", "最好的员工不一定是最好的领导"], "mgmt", "skills-matrix"],
    ["7697988772431957254", ["A good team makes work easier", "好团队让工作更轻松"], "mgmt", ""],
    ["7693410922819325204", ["The higher you go, the fewer people you can talk to honestly", "职位越高，能坦诚交流的人越少"], "mgmt", ""],
    ["7698310964525026580", ["Success isn't only how hard you work, but how deeply you think", "成功不只看多努力，更看想得多深"], "mgmt", "decision-matrix"],
    ["7698229823495294229", ["If your position disappeared tomorrow, what skills would you take with you?", "如果你的职位明天消失，你能带走哪些能力？"], "dx", ""],
    ["7698899592061996308", ["Doing what you're unwilling to do is called change", "去做你不愿做的事，才叫改变"], "dx", ""],
    ["7683467041931562261", ["Stop overthinking what people think of you", "别再过度在意别人怎么看你"], "mgmt", ""],
    ["7686723112175553812", ["You can't control everything, only your response", "无法掌控一切，但能掌控你的反应"], "mgmt", ""]
  ];
  /* TikTok ids carry their upload time in the top 32 bits */
  function vidDate(id) { var d = new Date(Math.floor(Number(id) / 4294967296) * 1000); return isNaN(d) ? "2026-01-01" : d.toISOString().slice(0, 10); }

  var guides = [
    { id: "ai-first-week", cat: "aimfg", level: "beginner", time: ["8 min read", "阅读 8 分钟"], date: "2026-12-04",
      title: ["Using AI at work safely: your first week", "安全地在工作中使用 AI：第一周"],
      desc: ["Five small, low-risk ways to start using an AI assistant in a manufacturing job, and the rules that keep you out of trouble.", "在制造业岗位上开始使用 AI 助手的五个小而低风险的方法，以及让你避免麻烦的规则。"],
      intro: ["The fastest way to learn AI is to give it the writing and thinking chores you already do every week, with no confidential data. Start small and check every answer.", "学 AI 最快的方法，是把你每周都要做的写作和思考类杂事交给它，且不涉及机密数据。从小处开始，每个回答都要核对。"],
      steps: [["Day 1: ask it to turn your rough meeting notes into decisions and actions, with owners and dates.", "第 1 天：让它把粗略的会议笔记整理成决定和行动，含负责人和日期。"],
              ["Day 2: paste a long email you received and ask for the three points that need a reply.", "第 2 天：粘贴一封收到的长邮件，让它找出需要回复的三个要点。"],
              ["Day 3: describe a problem in your own words and ask it to write a clear problem statement (what, where, when, how much).", "第 3 天：用自己的话描述一个问题，让它写出清晰的问题描述（什么、哪里、何时、多少）。"],
              ["Day 4: ask for the Excel or Sheets formula for a calculation you do by hand.", "第 4 天：把你手工做的一项计算交给它，要它给出 Excel 或表格公式。"],
              ["Day 5: ask it to check your draft procedure for missing steps. Compare with the real job before changing anything.", "第 5 天：让它检查你的作业程序草稿有没有漏掉步骤。改动前先与实际作业核对。"]],
      tip: ["Rule of thumb: never paste customer names, prices, drawings or personal data. Replace them with neutral words like 'Customer A'.", "经验法则：不要粘贴客户名称、价格、图纸或个人数据，用“客户 A”这类中性词代替。"],
      tools: ["ai-prompt-pack", "tool-meeting-minutes", "tool-excel-formula"] },
    { id: "prompts-that-work", cat: "aimfg", level: "intermediate", time: ["10 min read", "阅读 10 分钟"], date: "2026-12-04",
      title: ["Prompts that give usable answers", "写出能得到可用回答的提示词"],
      desc: ["A four-part prompt structure for shop-floor questions: role, facts, task and format.", "适用于车间问题的四段式提示词：角色、事实、任务和格式。"],
      intro: ["Vague questions get generic answers. A good prompt gives the AI the same facts you would give a colleague, and says what the answer should look like.", "模糊的问题只能得到泛泛的回答。好的提示词会像对同事一样给出事实，并说明回答应该是什么样子。"],
      steps: [["Role: say who the answer is for. 'Act as an experienced production supervisor.'", "角色：说明回答是给谁的。“请以一位经验丰富的生产主管的身份回答。”"],
              ["Facts: give numbers, the process and what changed. 'Line 3, filler, short stops rose from 20 to 45 per shift since Monday.'", "事实：给出数字、工序和变化。“3 号线灌装机，从周一起每班短暂停机从 20 次升到 45 次。”"],
              ["Task: ask for one clear thing. 'List the five most likely causes and how to check each in under ten minutes.'", "任务：只提一个明确的要求。“列出五个最可能的原因，以及每个原因如何在十分钟内核实。”"],
              ["Format: say how you want it. 'A table with cause, check and who does it.'", "格式：说明你想要的形式。“用表格列出原因、检查方法和执行人。”"],
              ["Follow up: ask 'What information would change your answer?' to find the gaps.", "追问：问一句“哪些信息会改变你的回答？”来找出缺口。"]],
      tip: ["Save prompts that work in a shared document, so the whole team uses the same good version.", "把好用的提示词保存在共享文档里，让整个团队使用同一个好版本。"],
      tools: ["ai-prompt-pack", "demo-root-cause"] },
    { id: "oee-in-ten-minutes", cat: "mfg", level: "beginner", time: ["10 min read", "阅读 10 分钟"], date: "2026-12-04",
      title: ["OEE explained in ten minutes", "十分钟读懂 OEE"],
      desc: ["What availability, performance and quality mean, how to calculate OEE, and how to use it to find your biggest loss.", "可用率、性能和质量是什么意思，如何计算 OEE，以及如何用它找到最大的损失。"],
      intro: ["OEE (Overall Equipment Effectiveness) compares what a line made with what it could have made in the planned time. Its value is not the score but the split into three losses.", "OEE（设备综合效率）把产线实际产出与计划时间内可能的产出进行比较。它的价值不在分数，而在于拆分出的三种损失。"],
      steps: [["Availability = run time ÷ planned production time. It shows time lost to stops and changeovers.", "可用率 = 运行时间 ÷ 计划生产时间，反映停机和换线损失的时间。"],
              ["Performance = (ideal cycle time × total count) ÷ run time. It shows speed losses and short stops.", "性能 = （理论节拍 × 总产量）÷ 运行时间，反映速度损失和短暂停机。"],
              ["Quality = good count ÷ total count. It shows scrap and rework.", "质量 = 合格品数 ÷ 总产量，反映报废和返工。"],
              ["OEE = availability × performance × quality. Convert each loss into minutes to compare them fairly.", "OEE = 可用率 × 性能 × 质量。把每项损失换算成分钟，才能公平比较。"],
              ["Work on the largest loss in minutes first, then re-measure the next week.", "先解决分钟数最大的损失，下周再重新测量。"]],
      tip: ["Use a realistic ideal cycle time. An old nameplate speed makes performance look worse than it is.", "理论节拍要现实。过时的铭牌速度会让性能看起来比实际更差。"],
      tools: ["oee-loss-calculator", "production-kpi-dashboard"] },
    { id: "pareto-in-sheets", cat: "data", level: "intermediate", time: ["15 min read", "阅读 15 分钟"], date: "2026-12-04",
      title: ["Rank your losses with a Pareto in Sheets", "在表格中用柏拉图给损失排序"],
      desc: ["Turn a downtime log into a Pareto chart that shows which few causes cost the most minutes.", "把停机记录变成柏拉图，看清哪几个原因损失的时间最多。"],
      intro: ["Most losses come from a few causes. A Pareto chart ranks causes by total minutes and shows the running total, so you can see where to focus.", "大部分损失来自少数几个原因。柏拉图按总分钟数给原因排序并显示累计比例，让你看清该聚焦哪里。"],
      steps: [["Keep one row per stop: date, line, cause code, minutes. Use a fixed list of cause codes (data validation).", "每次停机一行：日期、产线、原因代码、分钟数。原因代码用固定清单（数据验证）。"],
              ["Build a summary with =QUERY(A:D, \"select C, sum(D) where C is not null group by C order by sum(D) desc\").", "用 =QUERY(A:D, \"select C, sum(D) where C is not null group by C order by sum(D) desc\") 做汇总。"],
              ["Add a running-percentage column: each cause's cumulative minutes ÷ total minutes.", "增加累计百分比列：每个原因的累计分钟数 ÷ 总分钟数。"],
              ["Insert a combo chart: columns for minutes, a line for the cumulative %.", "插入组合图：柱形表示分钟数，折线表示累计百分比。"],
              ["Pick the top one or two causes and start a focused improvement.", "挑出排名前一两位的原因，开展专项改善。"]],
      tip: ["Rank by minutes, not by count. Twenty short stops can cost more than one long breakdown.", "按分钟排序，不要按次数。二十次短暂停机的损失可能超过一次长时间故障。"],
      tools: ["tool-downtime-analysis", "production-kpi-dashboard", "wf-sheets-combine"] },
    { id: "five-formulas", cat: "excel", level: "beginner", time: ["12 min read", "阅读 12 分钟"], date: "2026-12-04",
      title: ["Five formulas every production supervisor needs", "生产主管必会的五个公式"],
      desc: ["SUMIFS, COUNTIFS, XLOOKUP, IFERROR and FILTER, with a production example for each.", "SUMIFS、COUNTIFS、XLOOKUP、IFERROR 和 FILTER，每个都配一个生产示例。"],
      intro: ["These five formulas cover most daily reporting. They work in Excel 365 and Google Sheets.", "这五个公式能覆盖大部分日常报表需求，在 Excel 365 和 Google 表格中都能使用。"],
      steps: [["SUMIFS: total by condition. =SUMIFS(D:D, B:B, \"Line 2\", A:A, TODAY()-1) gives yesterday's Line 2 output.", "SUMIFS：按条件求和。=SUMIFS(D:D, B:B, \"Line 2\", A:A, TODAY()-1) 得到 2 号线昨天的产量。"],
              ["COUNTIFS: count by condition. =COUNTIFS(C:C, \"Jam\", B:B, \"Line 2\") counts jams on Line 2.", "COUNTIFS：按条件计数。=COUNTIFS(C:C, \"Jam\", B:B, \"Line 2\") 统计 2 号线卡料次数。"],
              ["XLOOKUP: find a value. =XLOOKUP(F2, Products!A:A, Products!C:C) returns the ideal rate for a product.", "XLOOKUP：查找数值。=XLOOKUP(F2, Products!A:A, Products!C:C) 返回某产品的理论速度。"],
              ["IFERROR: hide errors. =IFERROR(D2/E2, \"\") avoids #DIV/0! when the target is empty.", "IFERROR：隐藏错误。=IFERROR(D2/E2, \"\") 在目标为空时避免出现 #DIV/0!。"],
              ["FILTER: list matching rows. =FILTER(A:E, E:E<0.9) lists every shift below 90% achievement.", "FILTER：列出符合条件的行。=FILTER(A:E, E:E<0.9) 列出所有达成率低于 90% 的班次。"]],
      tip: ["Stuck on a formula? Describe it in words to the Data AI in the AI Lab, or use the Excel Formula Assistant.", "公式写不出来？用文字向 AI 实验室的数据 AI 描述，或使用 Excel 公式助手。"],
      tools: ["tool-excel-formula", "production-kpi-dashboard"] },
    { id: "first-automation", cat: "automation", level: "beginner", time: ["15 min read", "阅读 15 分钟"], date: "2026-12-04",
      title: ["Your first automation: from manual task to working flow", "你的第一个自动化：从手工任务到可运行的流程"],
      desc: ["How to pick the right first task, map it, build the smallest version and prove it works.", "如何挑选合适的第一个任务、梳理流程、搭建最小版本并证明它可行。"],
      intro: ["A good first automation is boring: frequent, rule-based and annoying. It should take a few hours to build, not weeks.", "好的第一个自动化往往很“无聊”：频繁、有规则、让人厌烦。搭建应该只需几个小时，而不是几周。"],
      steps: [["List tasks you repeat every day or week. Mark the ones that follow clear rules and use data already in a file.", "列出每天或每周重复的任务，标出那些规则明确、数据已在文件里的任务。"],
              ["Map the task as trigger, input, process, decision and output. The Workflow Builder in the Automation Lab helps.", "把任务梳理成触发、输入、处理、判断和输出。自动化实验室的流程设计器可以帮忙。"],
              ["Estimate the time saved with the ROI calculator before you build.", "动手前用 ROI 计算器估算可节省的时间。"],
              ["Build the smallest version on a copy of the data, using a library workflow as a starting point.", "以资源库中的工作流程为起点，在数据副本上搭建最小版本。"],
              ["Run it next to the manual way for two weeks, name an owner, then switch.", "与手工方式并行两周，指定负责人，再正式切换。"]],
      tip: ["If people still argue about the rule, automate later. Automation makes a fuzzy process fail faster.", "如果大家对规则还有争议，就晚点再自动化。自动化只会让模糊的流程更快出错。"],
      tools: ["wf-sheets", "wf-forms-checklist", "wf-make-alerts"] },
    { id: "daily-meeting", cat: "mgmt", level: "beginner", time: ["8 min read", "阅读 8 分钟"], date: "2026-12-04",
      title: ["Running a 15-minute daily production meeting", "开好 15 分钟的每日生产会议"],
      desc: ["A fixed agenda, the right numbers and a simple action list, so the meeting ends with decisions instead of stories.", "固定议程、正确的数据和简单的行动清单，让会议以决定而不是故事收尾。"],
      intro: ["A daily meeting is worth its time only if it ends with owned actions on the biggest problems. Keep it short, standing and at the same time every day.", "每日会议只有在针对最大问题产生有负责人的行动时才有价值。保持简短、站立进行、每天同一时间。"],
      steps: [["Safety first: any incident or near miss in the last 24 hours.", "安全优先：过去 24 小时内的事故或险兆。"],
              ["Yesterday versus plan: output, scrap and downtime per line, from one standard report.", "昨天对比计划：用一份标准报告看各产线的产量、报废和停机。"],
              ["The top loss: one problem, its owner and the next step. Detailed solving happens after the meeting.", "最大损失：一个问题、负责人和下一步。详细分析在会后进行。"],
              ["Today: people, material and priorities.", "今天：人员、物料和优先事项。"],
              ["Read back the actions with owners and dates before everyone leaves.", "散会前把行动、负责人和日期复述一遍。"]],
      tip: ["Review open actions from previous days first. If they never close, the meeting is just a report.", "先回顾前几天未关闭的行动。如果行动从不关闭，会议就只是在汇报。"],
      tools: ["supervisor-daily-planner", "weekly-action-tracker", "demo-daily-report"] },
    { id: "sme-digital-start", cat: "dx", level: "beginner", time: ["10 min read", "阅读 10 分钟"], date: "2026-12-04",
      title: ["Digital transformation for SMEs: start with one process", "中小企业数字化转型：从一个流程开始"],
      desc: ["Why big-bang projects stall, and a practical sequence for small and mid-sized plants: paper, sheet, app, automation.", "为什么大规模项目容易停滞，以及适合中小工厂的实用顺序：纸张、表格、应用、自动化。"],
      intro: ["You do not need an ERP project to start. Most plants gain more from digitising one painful, frequent process well than from buying a large system.", "开始数字化不需要先上 ERP 项目。对大多数工厂来说，把一个痛点明显、发生频繁的流程做好数字化，比购买大型系统收获更大。"],
      steps: [["Pick one process that is frequent, visible and painful: daily reporting, audits or maintenance requests.", "选一个频繁、可见、痛点明显的流程：日报、稽核或维修申请。"],
              ["Stage 1 – standardise the paper form so everyone records the same things.", "第 1 阶段：统一纸质表单，让大家记录同样的内容。"],
              ["Stage 2 – move it to a shared sheet or form, so data is captured once.", "第 2 阶段：转到共享表格或表单，让数据只采集一次。"],
              ["Stage 3 – add a dashboard and simple alerts once the data is trusted.", "第 3 阶段：数据可信后，加上看板和简单提醒。"],
              ["Stage 4 – only then consider an app or a larger system, with clear requirements from stages 1–3.", "第 4 阶段：之后再考虑应用或更大的系统，并以前三阶段的经验写清需求。"]],
      tip: ["Measure the 'before' for two weeks. Without a baseline you cannot show what the change achieved.", "先用两周测量“改善前”。没有基线，就无法说明改变带来了什么。"],
      tools: ["wf-appsheet-6s", "production-kpi-dashboard", "decision-matrix"] }
  ];

  var items = videos.map(function (v) {
    return { kind: "video", id: "v" + v[0], vid: v[0], cat: v[2], level: "beginner", time: V, date: vidDate(v[0]), title: v[1], tool: v[3],
             url: "https://www.tiktok.com/@laoyu.talks/video/" + v[0] };
  }).concat(guides.map(function (g) { g.kind = "guide"; g.url = "learn.html#guide-" + g.id; return g; }));
  items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });

  window.LAOYU_LEARN = { cats: cats, items: items, guides: guides };
})();
