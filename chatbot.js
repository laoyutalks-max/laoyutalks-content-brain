/* =========================================================
   LAOYU ASSISTANT — rule-based chatbot (EN / 中文)
   Answers only about LAOYU content. Every question and answer
   (and any contact a visitor chooses to leave) is sent to the
   Google Sheet recorder set in core.js.

   To connect recording: paste your Apps Script web app URL
   into core.js. Leave it empty and the bot still works, it
   just doesn't record anything.
   ========================================================= */

(function () {


  var PROFILE = "https://www.tiktok.com/@laoyu.talks";
  var V = PROFILE + "/video/";
  var EMAIL = "laoyutalks@gmail.com";

  /* ---------------- Videos (real posts on @laoyu.talks) ---------------- */

  var VIDEOS = {
    bestNoCare:   { id: "7681167224157179157", en: "Your best employee still works… but no longer cares?", zh: "最好的员工还在工作，却已不在乎？" },
    fewerPeople:  { id: "7693410922819325204", en: "The higher you go, the fewer people you can talk to honestly", zh: "职位越高，能坦诚交流的人越少" },
    overthinking: { id: "7683467041931562261", en: "Stop overthinking what people think of you", zh: "别再过度在意别人怎么看你" },
    control:      { id: "7686723112175553812", en: "You can't control everything, only your response", zh: "无法掌控一切，但能掌控你的反应" },
    noIdeas:      { id: "7682751500170513684", en: "Your best employee suddenly stopped giving ideas", zh: "最好的员工突然不再提想法" },
    sameMistake:  { id: "7700187298062781716", en: "Same mistake again?", zh: "又犯同样的错误？" },
    aiMore:       { id: "7699481900641029397", en: "What if AI could do more than answer questions?", zh: "如果 AI 不只是回答问题？" },
    busyDept:     { id: "7699102838835711253", en: "A department can be busy every day and still fail its business objectives", zh: "部门每天都很忙，却仍可能达不成业务目标" },
    change:       { id: "7698899592061996308", en: "Doing what you're unwilling to do is called change", zh: "去做你不愿做的事，才叫改变" },
    bestLeader:   { id: "7698852824586669333", en: "Your best employee may not be your best leader", zh: "最好的员工不一定是最好的领导" },
    success:      { id: "7698310964525026580", en: "Success isn't only how hard you work, but how deeply you think", zh: "成功不只看多努力，更看想得多深" },
    skills:       { id: "7698229823495294229", en: "If your position disappeared tomorrow, what skills would you take with you?", zh: "如果你的职位明天消失，你能带走哪些能力？" },
    goodTeam:     { id: "7697988772431957254", en: "A good team makes work easier", zh: "好团队让工作更轻松" },
    dashboards:   { id: "7697970844294991124", en: "You can have ten dashboards and still miss the real problem", zh: "十个仪表板，也可能错过真正的问题" },
    records:      { id: "7697787843640429844", en: "Three samples, three records, too many checks", zh: "三个样品、三份记录、太多检查" },
    labData:      { id: "7697773201727737108", en: "Still spending hours turning lab data into reports?", zh: "还在花几个小时把实验数据做成报告？" },
    lineRunning:  { id: "7697574703711653140", en: "Your production line is running. But is it productive?", zh: "生产线在运转，但真的有效率吗？" }
  };

  /* ---------------- Knowledge base ----------------
     kw: English keywords (whole words / phrases), zh: Chinese keywords
     a:  answer {en, zh}; v: related video keys; links: extra links
     chips: suggested follow-up topics                                */

  var KB = [
    { id: "greet", kw: ["hi", "hello", "hey", "good morning", "good evening", "yo"], zh: ["你好", "您好", "嗨", "哈喽", "早上好", "晚上好"],
      a: { en: "Hi! I'm the LAOYU assistant. Ask me about LAOYU's videos, AI × manufacturing, manager thinking, resources or how to get in touch.",
           zh: "你好！我是老鱼助手。可以问我老鱼的视频、AI × 制造业、管理者思维、资源，或如何联系。" },
      chips: ["who", "popular", "ai_mfg", "manager"] },

    { id: "thanks", kw: ["thanks", "thank you", "thank", "thx", "great", "awesome", "nice"], zh: ["谢谢", "感谢", "多谢", "太好了", "不错"],
      a: { en: "You're welcome! Follow @laoyu.talks on TikTok for a new practical idea most days.",
           zh: "不客气！在 TikTok 关注 @laoyu.talks，几乎每天都有新的实用想法。" },
      links: [{ en: "Follow @laoyu.talks ↗", zh: "关注 @laoyu.talks ↗", url: PROFILE }] },

    { id: "who", kw: ["who is laoyu", "about laoyu", "who are you", "who", "laoyu", "about", "background", "yourself", "founder", "creator", "experience", "operations leader"], zh: ["老鱼", "是谁", "关于", "背景", "介绍", "经验", "你是"],
      a: { en: "<b>老鱼 Laoyu</b> is an operations leader with 20 years of experience in manufacturing. He tests AI on real workplace problems and shares what works — for managers, teams and factories. Content focus: <b>AI · Managers · Manufacturing</b>.",
           zh: "<b>老鱼 Laoyu</b> 是一位拥有 20 年制造业经验的运营负责人。他把 AI 用在真实的工作问题上，分享真正有效的做法——面向管理者、团队与工厂。内容方向：<b>AI · 管理者 · 制造业</b>。" },
      chips: ["content", "popular", "contact"] },

    { id: "content", kw: ["content", "topics", "topic", "post", "posts", "videos", "video", "what do you", "talk about", "channel", "theme"], zh: ["内容", "主题", "视频", "讲什么", "频道", "发什么"],
      a: { en: "LAOYU's videos cover three themes:<br>• <b>AI × Manufacturing</b> — MES, batch records, QC, dashboards, lab data, audits<br>• <b>Manager thinking</b> — teams, decisions, leadership, restructuring<br>• <b>People & mindset</b> — motivation, career skills, handling pressure",
           zh: "老鱼的视频有三大主题：<br>• <b>AI × 制造业</b>——MES、批记录、质量、仪表板、实验数据、审核<br>• <b>管理者思维</b>——团队、决策、领导力、组织调整<br>• <b>人与心态</b>——积极性、职业能力、面对压力" },
      chips: ["ai_mfg", "manager", "mindset", "popular"] },

    { id: "popular", kw: ["popular", "most popular", "popular videos", "popular video", "most watched", "top", "best video", "best videos", "viral", "favourite", "favorite", "recommend", "start with", "most viewed"], zh: ["热门", "热门视频", "最受欢迎", "推荐", "最多人看", "最火", "看哪个"],
      a: { en: "LAOYU's most-watched videos:", zh: "老鱼最受欢迎的视频：" },
      v: ["bestNoCare", "fewerPeople", "overthinking", "control", "noIdeas"] },

    { id: "latest", kw: ["latest", "new", "newest", "recent", "recently", "new videos", "new video", "latest videos", "latest video", "recent videos", "this week"], zh: ["最新", "新视频", "最近", "这周"],
      a: { en: "LAOYU's latest videos:", zh: "老鱼最新的视频：" },
      v: ["sameMistake", "aiMore", "busyDept", "change", "bestLeader"],
      links: [{ en: "See all on TikTok ↗", zh: "在 TikTok 查看全部 ↗", url: PROFILE }] },

    { id: "tiktok", kw: ["tiktok", "follow", "account", "handle", "social", "douyin", "where can i watch", "watch"], zh: ["关注", "账号", "抖音", "在哪看", "哪里看", "社交"],
      a: { en: "LAOYU posts on TikTok as <b>@laoyu.talks</b>.",
           zh: "老鱼的 TikTok 账号是 <b>@laoyu.talks</b>。" },
      links: [{ en: "Open @laoyu.talks ↗", zh: "打开 @laoyu.talks ↗", url: PROFILE }] },

    { id: "ai_mfg", kw: ["manufacturing", "factory", "factories", "production", "plant", "shop floor", "operations", "lab", "lab data", "report", "reports", "productive", "productivity", "line", "dashboard", "dashboards", "data"], zh: ["制造", "工厂", "生产", "车间", "运营", "实验", "报告", "仪表板", "数据", "生产线", "效率"],
      a: { en: "LAOYU's AI × manufacturing videos look at where time and money really go on the shop floor — and where AI actually helps:",
           zh: "老鱼的 AI × 制造业视频，关注车间里时间与成本真正流向哪里，以及 AI 真正能帮上忙的地方：" },
      v: ["lineRunning", "dashboards", "labData", "records", "aiMore"],
      chips: ["mes", "quality", "ai_tools"] },

    { id: "mes", kw: ["mes", "batch record", "batch records", "ebr", "digital", "digitise", "digitize", "digitalization", "digital transformation", "implement ai", "erp", "system"], zh: ["批记录", "数字化", "电子批记录", "系统", "导入", "转型"],
      a: { en: "LAOYU's view on MES and AI, from his videos:<br>• Fix your upstream problems <b>before</b> implementing AI or MES — don't digitise a broken process.<br>• Start with the business problem, not the technology.<br>• Even manual batch records can get help from AI before a full MES.<br>Search “MES” on his TikTok to watch these.",
           zh: "老鱼对 MES 与 AI 的观点（来自他的视频）：<br>• 在导入 AI 或 MES <b>之前</b>，先解决上游问题——不要把错误的流程数字化。<br>• 从业务问题出发，而不是从技术出发。<br>• 即使还在用纸质批记录，AI 也能先帮上忙。<br>在他的 TikTok 搜索 “MES” 即可观看。" },
      links: [{ en: "Open @laoyu.talks ↗", zh: "打开 @laoyu.talks ↗", url: PROFILE }],
      chips: ["quality", "ai_mfg"] },

    { id: "quality", kw: ["quality", "qc", "qa", "audit", "auditor", "customer audit", "ncr", "non-conformance", "nonconformance", "6s", "5s", "inspection", "deviation", "capa", "gmp", "compliance", "raw material", "raw materials", "cost", "non-bom", "waste"], zh: ["质量", "品质", "审核", "稽核", "不合格", "6s", "5s", "检验", "偏差", "原材料", "成本", "浪费"],
      a: { en: "Quality and compliance topics LAOYU has covered:<br>• Let AI watch your QC dashboard, not just display it<br>• Customer audit next week? Use AI to prepare<br>• Many raw materials under NCR — solve it with first principles<br>• Still doing 6S paperwork by hand?<br>• Production cost leaking through non-BOM material",
           zh: "老鱼讲过的质量与合规主题：<br>• 让 AI 盯住你的质量仪表板，而不只是展示数据<br>• 下周客户审核？用 AI 来准备<br>• 大量原材料被开 NCR——用第一性原理解决<br>• 6S 还在手工填表？<br>• 生产成本正从非 BOM 物料中流失" },
      v: ["records", "sameMistake"],
      links: [{ en: "More on @laoyu.talks ↗", zh: "更多请看 @laoyu.talks ↗", url: PROFILE }] },

    { id: "ai_tools", kw: ["ai", "chatgpt", "gemini", "claude", "copilot", "prompt", "prompts", "ai tool", "ai tools", "automation", "automate", "emails", "verify", "schedule", "shift"], zh: ["人工智能", "提示词", "自动化", "邮件", "排班", "工具", "验证"],
      a: { en: "On using AI at work, LAOYU covers:<br>• What AI can do beyond answering questions<br>• How to write a good AI prompt<br>• Too many emails? Let AI find what needs attention<br>• How to verify an AI answer on something you don't know<br>• Can AI build a shift schedule that actually works?",
           zh: "关于在工作中用 AI，老鱼讲过：<br>• AI 不只是回答问题，还能做什么<br>• 如何写出好的 AI 提示词<br>• 邮件太多？让 AI 找出需要处理的<br>• 遇到不懂的领域，如何验证 AI 的答案<br>• AI 能排出真正可用的班表吗？" },
      v: ["aiMore"],
      chips: ["ai_mfg", "resources"] },

    { id: "manager", kw: ["manager", "managers", "management", "leader", "leadership", "lead", "boss", "team", "teams", "decision", "decisions", "restructure", "restructuring", "delegate", "supervisor", "department", "promotion", "promoted"], zh: ["管理", "管理者", "领导", "老板", "团队", "决策", "组织调整", "重组", "授权", "主管", "部门", "升职", "晋升"],
      a: { en: "Manager-thinking videos from LAOYU:", zh: "老鱼的管理者思维视频：" },
      v: ["fewerPeople", "bestLeader", "busyDept", "goodTeam", "dashboards"],
      chips: ["employee", "mindset"] },

    { id: "employee", kw: ["employee", "employees", "staff", "motivation", "motivated", "engagement", "disengaged", "ideas", "quiet quitting", "cares", "care", "retention", "people"], zh: ["员工", "下属", "积极性", "动力", "想法", "躺平", "留人", "人才"],
      a: { en: "LAOYU's videos on keeping good people engaged:", zh: "老鱼关于留住好员工、保持积极性的视频：" },
      v: ["bestNoCare", "noIdeas", "bestLeader", "sameMistake"] },

    { id: "mindset", kw: ["mindset", "overthinking", "career", "growth", "grow", "skills", "struggling", "stress", "pressure", "burnout", "change", "success", "control", "confidence", "motivation"], zh: ["心态", "焦虑", "职业", "成长", "能力", "压力", "改变", "成功", "掌控", "自信", "迷茫"],
      a: { en: "Mindset and career videos from LAOYU:", zh: "老鱼关于心态与职业成长的视频：" },
      v: ["overthinking", "control", "change", "success", "skills"] },

    { id: "resources", kw: ["resource", "resources", "template", "templates", "download", "checklist", "checklists", "prompt library", "free", "tools", "planner", "handover", "tracker", "excel", "oee", "calculator", "worksheet"], zh: ["资源", "模板", "下载", "清单", "免费", "提示词库", "计划表", "交接", "追踪", "仪表板", "计算器", "工作表"],
      a: { en: "LAOYU has 49 free resources (27 tools and 22 automation workflows), including the <b>AI Prompt Pack for Operations Managers</b>, <b>Shift Handover Template</b>, <b>OEE Loss Calculator</b>, <b>Production KPI Dashboard</b> (Excel), <b>Fishbone + 5-Why Builder</b>, <b>8D Report Builder</b>, <b>Difficult Conversation Planner</b> and <b>Quiet Quitting Early-Warning Checklist</b>. Every tool opens straight away, with no sign-up.",
           zh: "老鱼有 49 份免费资源（27 个工具和 22 个自动化流程），包括<b>运营经理 AI 提示词包</b>、<b>交接班模板</b>、<b>OEE 损失计算器</b>、Excel <b>生产 KPI 仪表板</b>、<b>鱼骨图 + 5 个为什么</b>、<b>8D 报告生成器</b>、<b>困难对话准备表</b>和<b>员工躺平预警清单</b>。每个工具都能直接打开，无需注册。" },
      links: [{ en: "All free resources →", zh: "全部免费资源 →", url: "resources.html" }, { en: "KPI Dashboard →", zh: "KPI 仪表板 →", url: "production-kpi-dashboard.html" }, { en: "Manpower calculator →", zh: "人力计算器 →", url: "manpower-gap-calculator.html" }] },


    { id: "contact", kw: ["contact", "email", "reach", "collaborate", "collaboration", "collab", "partner", "partnership", "sponsor", "hire", "consult", "consulting", "business", "speak", "speaking", "work with", "get in touch", "message", "email laoyu", "contact laoyu"], zh: ["联系", "联系老鱼", "找老鱼", "邮箱", "合作", "赞助", "咨询", "商务", "讲座", "找你", "私信"],
      a: { en: "You can email LAOYU at <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>. Or leave your name and email here and LAOYU can get back to you.",
           zh: "可以发邮件至 <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>。也可以在这里留下姓名和邮箱，老鱼会回复你。" },
      chips: ["leave_contact"] },

    { id: "website", kw: ["website", "site", "page", "pages", "menu", "navigate"], zh: ["网站", "页面", "网页"],
      a: { en: "This site has: <a href=\"index.html\">Home</a>, <a href=\"ai-tools.html\">AI Tools</a>, <a href=\"resources.html\">Resources</a>, <a href=\"about.html#watch\">LAOYUTALKS</a>, <a href=\"about.html\">About</a> and <a href=\"contact.html\">Contact</a>.",
           zh: "本网站包括：<a href=\"index.html\">首页</a>、<a href=\"ai-tools.html\">AI 工具</a>、<a href=\"about.html#watch\">老鱼说</a>、<a href=\"resources.html\">资源</a>、<a href=\"about.html\">关于</a>和<a href=\"contact.html\">联系</a>。" } },

    { id: "lab", kw: ["automation lab", "inventory", "stock count", "low stock", "reorder", "maintenance request", "maintenance requests", "training expiry", "apps script", "google forms", "workflow", "workflows"], zh: ["自动化实验室", "库存", "补货", "维修申请", "培训到期", "流程自动化"],
      a: { en: "LAOYU builds workflows with Google Forms, Sheets and Apps Script, such as a daily production dashboard, maintenance requests, inventory reorder alerts, a training expiry tracker and project tracking. Want one for your team? Leave your contact.",
           zh: "老鱼可以用 Google 表单、表格和 Apps Script 搭建流程，例如：每日生产看板、维修申请、库存补货提醒、培训到期追踪和项目追踪。想为团队做一个？可以留下联系方式。" },
      chips: ["leave_contact", "website"] },

    { id: "account", kw: ["login", "log in", "sign in", "signin", "sign up", "signup", "register", "password", "forgot password", "my account", "account login", "unlock", "locked"], zh: ["登录", "登入", "注册", "密码", "忘记密码", "我的账号", "解锁"],
      a: { en: "There's no account or password on this site, and no tool needs a sign-up. If you want emails about new free tools, use the optional form at the end of any tool page.",
           zh: "本网站没有账号和密码，所有工具都无需注册。如果想收到新免费工具的邮件，可以使用任何工具页面末尾的可选表单。" },
      links: [{ en: "Free resources →", zh: "免费资源 →", url: "resources.html" }],
      chips: ["resources", "contact"] },

    { id: "language", kw: ["chinese", "english", "language", "translate", "mandarin"], zh: ["中文", "英文", "语言", "翻译", "华语"],
      a: { en: "LAOYU's videos are mainly in English. This site and I work in both English and 中文 — use the EN / 中文 switch at the top.",
           zh: "老鱼的视频以英文为主。本网站和我都支持中英文——可用页面顶部的 EN / 中文 切换。" } }
  ];

  var CHIP_LABELS = {
    who:      { en: "Who is LAOYU?", zh: "老鱼是谁？" },
    content:  { en: "What topics?", zh: "讲哪些主题？" },
    popular:  { en: "Popular videos", zh: "热门视频" },
    latest:   { en: "Latest videos", zh: "最新视频" },
    ai_mfg:   { en: "AI × Manufacturing", zh: "AI × 制造业" },
    mes:      { en: "MES & batch records", zh: "MES 与批记录" },
    quality:  { en: "Quality & audits", zh: "质量与审核" },
    ai_tools: { en: "Using AI at work", zh: "工作中用 AI" },
    manager:  { en: "Manager thinking", zh: "管理者思维" },
    employee: { en: "Engaging employees", zh: "员工积极性" },
    mindset:  { en: "Mindset & career", zh: "心态与职业" },
    resources:{ en: "Free resources", zh: "免费资源" },
    contact:  { en: "Contact LAOYU", zh: "联系老鱼" },
    leave_contact: { en: "Leave my contact", zh: "留下联系方式" },
    website:  { en: "Website pages", zh: "网站页面" }
  };
  function chipLabel(id) { var f = id && id.indexOf("f_") === 0 ? finderById(id) : null; return f ? L(f.label) : L(CHIP_LABELS[id]); }

  var UI = {
    launcher:  { en: "Help", zh: "帮助" },
    title:     { en: "LAOYU site helper", zh: "老鱼网站助手" },
    status:    { en: "Guided answers · not a live AI chat", zh: "引导式回答 · 非实时 AI 对话" },
    placeholder: { en: "e.g. analyse downtime, 5 Why, Excel formula", zh: "例如：分析停机、5 个为什么、Excel 公式" },
    send:      { en: "Send", zh: "发送" },
    close:     { en: "Close chat", zh: "关闭对话" },
    notice:    { en: "Chats are recorded to improve LAOYU content.", zh: "对话会被记录，用于改进老鱼的内容。" },
    welcome:   { en: "<b>What would you like to improve today?</b><br>Tell me the problem and I'll point you to the right tool, resource or demo. You can also ask about LAOYU's videos.",
                 zh: "<b>你今天想改善什么？</b><br>告诉我你的问题，我会推荐合适的工具、资源或演示。也可以问我老鱼的视频。" },
    /* Scope replies (fixed wording). The bot only answers from the approved website knowledge base in this file. */
    fallback:  { en: "I’m here to help with questions about this website, its features, and how to use its services. What would you like to know?",
                 zh: "我只能回答与本网站、网站功能以及如何使用网站服务有关的问题。你想了解什么？" },
    unsafe:    { en: "Please don't bypass, remove or switch off a safety device. People can be killed or badly hurt. Stop the machine, follow your site's lockout rules, and tell your supervisor, maintenance and safety team now.",
                 zh: "请不要绕过、拆除或关闭安全装置，这可能造成死亡或严重伤害。请先停机，按现场上锁挂牌规定执行，并立即通知主管、维修和安全人员。" },
    unverified: { en: "I don’t have verified information about that yet. Please check our support page or contact our team.",
                 zh: "关于这个问题，我暂时没有经过核实的信息。请查看支持页面或联系我们的团队。" },
    watch:     { en: "▶ Watch", zh: "▶ 观看" },
    askName:   { en: "Great! What's your name?", zh: "好的！请问怎么称呼你？" },
    askEmail:  { en: "Thanks, {name}. What email can LAOYU reply to?", zh: "谢谢，{name}。老鱼可以回复到哪个邮箱？" },
    badEmail:  { en: "That doesn't look like an email address. Could you check it? (Type “cancel” to stop.)", zh: "这个邮箱格式好像不对，可以再检查一下吗？（输入“取消”可停止）" },
    tempEmail: { en: "Temporary or test email addresses can't be used. Could you share your work or personal email? (Type “cancel” to stop.)", zh: "不能使用临时或测试邮箱。可以提供你的工作或个人邮箱吗？（输入“取消”可停止）" },
    noMail:    { en: "That email domain can't receive mail. Could you check the spelling? (Type “cancel” to stop.)", zh: "这个邮箱域名无法收信，可以检查一下拼写吗？（输入“取消”可停止）" },
    typoAsk:   { en: "Did you mean {s}? Type it again to confirm, or type the one you meant.", zh: "你是不是要输入 {s}？请再输入一次确认，或输入正确的邮箱。" },
    askMsg:    { en: "What would you like to talk to LAOYU about?", zh: "想和老鱼聊些什么？" },
    leadDone:  { en: "Thank you! Your details have been sent to LAOYU, who will reply to {email}.", zh: "谢谢！你的信息已发送给老鱼，他会回复到 {email}。" },
    leadOffline: { en: "Sorry, we couldn't confirm your details were sent. They're saved in this browser and will be sent automatically the next time you open a page here. You can also email LAOYU directly at " + EMAIL + ".", zh: "抱歉，无法确认你的信息是否已发送。信息已保存在这个浏览器中，下次打开本网站任一页面时会自动发送。也可以直接发邮件至 " + EMAIL + "。" },
    sending:   { en: "Sending…", zh: "正在发送…" },
    cancelled: { en: "No problem, cancelled. Anything else about LAOYU's content?", zh: "好的，已取消。还想了解老鱼的哪些内容？" }
  };

  var START_CHIPS = ["f_perf", "f_manpower", "f_downtime", "f_5why", "f_project", "f_excel", "f_present"];
  var FALLBACK_CHIPS = ["f_downtime", "f_5why", "f_handover", "f_team", "leave_contact"];

  /* ---------------- Helpers ---------------- */

  function lang() {
    return window.LAOYU_I18N ? window.LAOYU_I18N.lang() : "en";
  }

  /* EN+中 mode: both languages (i18n.js turns them into English + smaller Chinese) */
  function L(obj) {
    var I = window.LAOYU_I18N;
    if (I && I.pick && obj.zh) return I.pick(obj.en, obj.zh);
    return obj[lang()] || obj.en;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function sessionId() {
    try {
      var id = sessionStorage.getItem("laoyuChatSession");
      if (!id) {
        id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem("laoyuChatSession", id);
      }
      return id;
    } catch (e) {
      return "nosession";
    }
  }

  function pageName() {
    return (location.pathname.split("/").pop() || "index.html");
  }

  /* Text starting with = + - @ would run as a formula in Google Sheets; a leading ' keeps it plain text. */
  function cell(v) { return typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }

  /* Returns a Promise of true (the recorder confirmed it) or false (see LAOYU_SEND in core.js). */
  function record(data) {
    data.session = sessionId();
    data.page = pageName();
    data.lang = lang();
    data.hp = "";
    Object.keys(data).forEach(function (k) { data[k] = cell(data[k]); });
    if (window.LAOYU_CHAT_TEST) window.LAOYU_CHAT_TEST.push(data);
    return post(data);
  }

  /* Leads that couldn't be sent wait in this browser (same queue as the sign-up gate, gate.js)
     and are sent again on the next page view. */
  var QKEY = "laoyuPendingLeads";
  function queueLead(data) {
    try { var q = JSON.parse(localStorage.getItem(QKEY) || "[]"); q.push(data); localStorage.setItem(QKEY, JSON.stringify(q.slice(-10))); } catch (e) {}
  }
  function flushLeads() {
    var q;
    try { q = JSON.parse(localStorage.getItem(QKEY) || "[]"); if (!q.length) return; localStorage.removeItem(QKEY); } catch (e) { return; }
    q.forEach(function (d) {
      var tries = (d.tries || 0) + 1; /* three tries at most, so an unconfirmed lead isn't repeated for ever */
      post(d).then(function (ok) { if (!ok && tries < 3) { d.tries = tries; queueLead(d); } });
    });
  }

  function post(data) {
    var copy = {};
    Object.keys(data).forEach(function (k) { if (k !== "tries") copy[k] = data[k]; });
    return window.LAOYU_SEND(copy).then(function (r) { return r === "ok"; });
  }

  /* ---------------- Matching ---------------- */

  /* Common words that appear in many unrelated questions ("who", "why", "best"...).
     They only count a little, so one of them alone never triggers an answer. */
  var GENERIC = ["who", "why", "what", "about", "top", "best", "new", "nice", "great", "watch", "lead", "line", "care", "people",
    "change", "control", "success", "grow", "stop", "loss", "action", "target", "report", "laoyu", "site", "page", "recommend",
    "favourite", "favorite", "yourself", "experience", "business", "message", "system", "digital", "theme", "post"];
  function score(entry, text, words) {
    var s = 0;
    entry.kw.forEach(function (k) {
      if (k.indexOf(" ") > -1) {
        if (text.indexOf(k) > -1) s += 3;
      } else if (words.indexOf(k) > -1) {
        s += GENERIC.indexOf(k) > -1 ? 0.5 : (k.length > 3 ? 2 : 1.5);
      }
    });
    entry.zh.forEach(function (k) {
      if (text.indexOf(k) > -1) s += 2 + k.length * 0.2;
    });
    return s;
  }

  function match(input) {
    var text = " " + input.toLowerCase().replace(/[?!.,;:()"'“”‘’？！。，；：（）]/g, " ").replace(/\s+/g, " ") + " ";
    var words = text.trim().split(" ");
    var best = null, bestScore = 0;
    KB.forEach(function (entry) {
      var s = score(entry, text, words);
      if (s > bestScore) { best = entry; bestScore = s; }
    });
    return bestScore >= 1.5 ? best : null;
  }

  function byId(id) {
    for (var i = 0; i < KB.length; i++) if (KB[i].id === id) return KB[i];
    return null;
  }


  /* ---------------- AI Assistant: guided tool finder ----------------
     Matches a workplace problem to LAOYU tools, resources, demos and
     lessons. Guided rules, not a live AI model. Future AI backend:
     replace findTools() with a call to your own server endpoint.      */
  var R = function (kind, en, zh, url) { return { k: kind, t: { en: en, zh: zh }, u: url }; };
  var KIND = { tool: { en: "Tool", zh: "工具" }, res: { en: "Resource", zh: "资源" }, demo: { en: "Simulated demo", zh: "模拟演示" }, learn: { en: "Learn", zh: "学习" } };
  var FINDER = [
    { id: "f_perf", label: { en: "Analyse production performance", zh: "分析生产绩效" }, kw: ["performance", "oee", "output", "yield", "efficiency", "productivity", "kpi", "target"], zh: ["绩效", "产量", "良率", "效率", "达成", "目标", "综合效率"],
      r: [R("tool", "OEE Loss Calculator", "OEE 损失计算器", "oee-loss-calculator.html"), R("res", "Production KPI Dashboard", "生产 KPI 仪表板", "production-kpi-dashboard.html"), R("demo", "AI Daily Production Report", "AI 每日生产报告", "demo-daily-report.html"), R("tool", "Downtime Analysis Assistant", "停机分析助手", "tool-downtime-analysis.html")] },
    { id: "f_manpower", label: { en: "Manpower utilization", zh: "人力利用率" }, kw: ["manpower", "utilization", "utilisation", "headcount", "absence", "absent", "workload", "staffing", "people", "overtime"], zh: ["人力", "利用率", "人手", "缺勤", "工作量", "排班", "加班", "缺人"],
      r: [R("tool", "Manpower Gap Calculator", "人力缺口计算器", "manpower-gap-calculator.html"), R("res", "Team Skills Matrix", "团队技能矩阵", "skills-matrix.html"), R("res", "Supervisor Daily Planner", "主管每日计划表", "supervisor-daily-planner.html"), R("tool", "Email Writing Assistant", "邮件写作助手", "tool-email-writer.html")] },
    { id: "f_downtime", label: { en: "Analyse downtime", zh: "分析停机" }, kw: ["downtime", "breakdown", "stoppage", "stop", "stops", "stopping", "stopped", "jam", "machine down", "machine is down", "down time", "line down", "line is down", "pareto", "loss", "losses"], zh: ["停机", "故障", "卡料", "停线", "柏拉图", "损失"],
      r: [R("tool", "Downtime Analysis Assistant", "停机分析助手", "tool-downtime-analysis.html"), R("res", "Downtime Troubleshooter", "停机排查工具", "downtime-troubleshooter.html"), R("tool", "OEE Loss Calculator", "OEE 损失计算器", "oee-loss-calculator.html"), R("res", "Escalation Report Builder", "升级报告生成器", "escalation-report.html")] },
    { id: "f_5why", label: { en: "5 Why analysis", zh: "5 个为什么分析" }, kw: ["5 why", "5why", "five why", "root cause", "why", "fishbone", "capa", "defect", "complaint", "mistake", "ncr"], zh: ["5 个为什么", "5个为什么", "五个为什么", "根本原因", "鱼骨", "纠正", "缺陷", "投诉", "错误", "不合格"],
      r: [R("demo", "AI Root Cause Assistant", "AI 根本原因助手", "demo-root-cause.html"), R("res", "Fishbone + 5-Why Builder", "鱼骨图 + 5 个为什么", "fishbone-5why.html"), R("tool", "CAPA Action Planner", "CAPA 措施计划", "tool-capa-planner.html"), R("res", "8D Report Builder", "8D 报告生成器", "8d-report.html")] },
    { id: "f_8d", label: { en: "8D report", zh: "8D 报告" }, kw: ["8d", "8d report", "customer complaint"], zh: ["客户投诉"],
      r: [R("res", "8D Report Builder", "8D 报告生成器", "8d-report.html"), R("tool", "CAPA Action Planner", "CAPA 措施计划", "tool-capa-planner.html"), R("res", "Fishbone + 5-Why Builder", "鱼骨图 + 5 个为什么", "fishbone-5why.html")] },
    { id: "f_training", label: { en: "Training & skills", zh: "培训与技能" }, kw: ["training", "training matrix", "skills", "skills matrix", "competency", "cross train", "cross-train", "qualified"], zh: ["培训", "技能", "多能工", "矩阵"],
      r: [R("res", "Training Matrix", "培训矩阵", "training-matrix.html"), R("res", "Team Skills Matrix", "团队技能矩阵", "skills-matrix.html"), R("tool", "Manpower Gap Calculator", "人力缺口计算器", "manpower-gap-calculator.html")] },
    { id: "f_project", label: { en: "Project tracker", zh: "项目追踪" }, kw: ["project", "tracker", "tracking", "action", "actions", "overdue", "task", "tasks", "follow up", "meeting"], zh: ["项目", "追踪", "行动", "逾期", "任务", "跟进", "会议"],
      r: [R("res", "Weekly Action Tracker", "每周行动追踪表", "weekly-action-tracker.html"), R("tool", "Meeting Minutes Generator", "会议纪要生成器", "tool-meeting-minutes.html"), R("tool", "Email Writing Assistant", "邮件写作助手", "tool-email-writer.html")] },
    { id: "f_excel", label: { en: "Excel formula", zh: "Excel 公式" }, kw: ["excel", "formula", "formulas", "spreadsheet", "sheets", "vlookup", "xlookup", "countif", "sumif"], zh: ["公式", "表格", "函数"],
      r: [R("tool", "Excel Formula Assistant", "Excel 公式助手", "tool-excel-formula.html"), R("res", "Production KPI Dashboard", "生产 KPI 仪表板", "production-kpi-dashboard.html"), R("res", "AI Prompt Pack", "AI 提示词包", "ai-prompt-pack.html")] },
    { id: "f_present", label: { en: "Management presentation", zh: "管理层汇报" }, kw: ["presentation", "slides", "report", "management", "boss", "director", "escalate", "escalation", "budget"], zh: ["汇报", "演示", "报告", "管理层", "上级", "升级", "预算", "邮件"],
      r: [R("res", "Escalation Report Builder", "升级报告生成器", "escalation-report.html"), R("tool", "Email Writing Assistant", "邮件写作助手", "tool-email-writer.html"), R("res", "Decision Matrix", "决策矩阵", "decision-matrix.html"), R("demo", "AI Daily Production Report", "AI 每日生产报告", "demo-daily-report.html")] },
    { id: "f_handover", label: { en: "Shift handover", zh: "交接班" }, kw: ["handover", "hand over", "shift", "night shift"], zh: ["交接", "交接班", "班次", "夜班"],
      r: [R("demo", "AI Shift Handover Assistant", "AI 交接班助手", "demo-shift-handover.html"), R("res", "Shift Handover Template", "交接班模板", "shift-handover.html"), R("res", "Supervisor Daily Planner", "主管每日计划表", "supervisor-daily-planner.html"), R("tool", "Meeting Minutes Generator", "会议纪要生成器", "tool-meeting-minutes.html")] },
    { id: "f_team", label: { en: "Team & people issues", zh: "团队与人员问题" }, kw: ["employee", "motivation", "engagement", "quiet quitting", "conversation", "feedback", "performance review", "conflict", "attitude"], zh: ["员工", "积极性", "躺平", "谈话", "反馈", "冲突", "态度"],
      r: [R("res", "Difficult Conversation Planner", "困难对话准备表", "difficult-conversation.html"), R("res", "Quiet Quitting Checklist", "员工躺平预警清单", "checklist-quiet-quitting.html"), R("res", "Team Skills Matrix", "团队技能矩阵", "skills-matrix.html"), R("tool", "Email Writing Assistant", "邮件写作助手", "tool-email-writer.html")] }
  ];
  /* Follow-up chips: the next three topics after this one (wrapping round), so every topic stays reachable */
  function nextFinderChips(id) {
    var ids = FINDER.map(function (x) { return x.id; }), i = ids.indexOf(id), out = [];
    for (var n = 1; n < ids.length && out.length < 3; n++) out.push(ids[(i + n) % ids.length]);
    return out;
  }
  function finderById(id) { for (var i = 0; i < FINDER.length; i++) if (FINDER[i].id === id) return FINDER[i]; return null; }
  function findTools(input) {
    var text = " " + input.toLowerCase().replace(/[?!.,;:()"'“”‘’？！。，；：（）]/g, " ").replace(/\s+/g, " ") + " ";
    var words = text.trim().split(" "), best = null, bestScore = 0;
    FINDER.forEach(function (f) { var sc = score(f, text, words); if (sc > bestScore) { best = f; bestScore = sc; } });
    return { f: best, s: bestScore };
  }
  /* As typed first; if nothing fits, again with common misspellings corrected (core.js) */
  function findToolsTyped(text) {
    var S = window.LAOYU_SPELL, a = findTools(S ? S.alias(text) : text);
    if (!S || a.s >= 1.5 || match(text)) return a;
    return findTools(S.fix(text, FINDER.reduce(function (l, f) { return l.concat(f.kw); }, [])));
  }
  function recsHTML(f) {
    return L({ en: "Here's where I'd start for <b>" + esc(f.label.en.toLowerCase()) + "</b>:", zh: "关于<b>" + esc(f.label.zh) + "</b>，建议从这里开始：" }) +
      '<div class="lyRecs">' + f.r.map(function (x) { return '<a href="' + x.u + '"><small>' + esc(L(KIND[x.k])) + "</small><b>" + esc(L(x.t)) + "</b></a>"; }).join("") + "</div>";
  }

  /* ---------------- Rendering ---------------- */

  var root, log, chipsBox, input, form, opened = false, greeted = false;
  var lead = null; // contact capture state

  function answerHTML(entry) {
    var html = L(entry.a);
    if (entry.v && entry.v.length) {
      html += '<ul class="lyVids">';
      entry.v.forEach(function (key) {
        var v = VIDEOS[key];
        html += '<li><a href="' + V + v.id + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + esc(L(v)) + '</span><em>' + L(UI.watch) + '</em></a></li>';
      });
      html += "</ul>";
    }
    if (entry.links) {
      html += '<div class="lyLinks">';
      entry.links.forEach(function (l) {
        var ext = /^https?:/.test(l.url);
        html += '<a href="' + l.url + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(L(l)) + "</a>";
      });
      html += "</div>";
    }
    return html;
  }

  /* A bot reply is stored as a small spec, not HTML, so it can be redrawn in the
     other language and restored on the next page:
       {k:"f", id} finder tools · {k:"kb", id} knowledge answer · {k:"ui", key, rep, raw} fixed UI text */
  function renderSpec(s) {
    if (s.k === "f") return recsHTML(finderById(s.id));
    if (s.k === "kb") return answerHTML(byId(s.id));
    var txt = L(UI[s.key]);
    Object.keys(s.rep || {}).forEach(function (k) { txt = txt.split(k).join(s.rep[k]); });
    return s.raw ? txt : esc(txt);
  }

  /* Conversation kept for this browser tab (sessionStorage), so following a chat
     link to another page doesn't wipe it. */
  var SKEY = "laoyuChatLog", hist = [], curChips = [];
  function save() {
    try {
      var l = lead && !lead.sending ? { step: lead.step, name: lead.name, email: lead.email, typo: lead.typo } : null;
      sessionStorage.setItem(SKEY, JSON.stringify({ log: hist.slice(-40), chips: curChips, lead: l }));
    } catch (e) {}
  }
  function restore() {
    var st;
    try { st = JSON.parse(sessionStorage.getItem(SKEY) || "null"); } catch (e) { st = null; }
    if (!st || !st.log || !st.log.length) return;
    st.log.forEach(function (m) {
      try {
        if (m.w === "me") { addMsg("me", esc(m.t)); }
        else { var row = addMsg("bot", renderSpec(m.s)); row.__render = function () { return renderSpec(m.s); }; }
        hist.push(m);
      } catch (e) {} // an answer removed since: skip it
    });
    greeted = true;
    if (st.lead && st.lead.step) lead = st.lead;
    setChips(st.chips || START_CHIPS);
    log.scrollTop = log.scrollHeight;
  }

  function addMsg(who, html) {
    var row = document.createElement("div");
    row.className = "lyMsg " + (who === "me" ? "lyMe" : "lyBot");
    row.innerHTML = '<div class="lyBubble">' + html + "</div>";
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function setChips(ids) {
    curChips = ids || [];
    save();
    chipsBox.innerHTML = "";
    (ids || []).forEach(function (id) {
      if (!CHIP_LABELS[id] && !(id.indexOf("f_") === 0 && finderById(id))) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lyChip";
      b.textContent = chipLabel(id);
      b.setAttribute("data-topic", id);
      chipsBox.appendChild(b);
    });
  }

  /* spec: see renderSpec(); the render function stays on the message so it can be
     redrawn when the language changes */
  function botSay(spec, chips, delay) {
    var typing = addMsg("bot", '<span class="lyDots"><i></i><i></i><i></i></span>');
    var render = function () { return renderSpec(spec); };
    setChips([]);
    setTimeout(function () {
      typing.__render = render;
      typing.querySelector(".lyBubble").innerHTML = render();
      hist.push({ w: "bot", s: spec });
      log.scrollTop = Math.max(0, typing.offsetTop - log.offsetTop - 60);
      setChips(chips);
    }, delay === undefined ? 450 + Math.random() * 300 : delay);
  }

  /* ---------------- Conversation ---------------- */

  function ui(key, rep) { return { k: "ui", key: key, rep: rep }; }

  function startLead() {
    lead = { step: "name" };
    botSay(ui("askName"), []);
  }

  /* A visitor who left their details in the chat isn't asked again by the
     free-resource sign-up gate (gate.js reads the same profile). */
  function keepProfile(name, email) {
    try { if (!localStorage.getItem("laoyuProfile")) localStorage.setItem("laoyuProfile", JSON.stringify({ name: name, email: email, role: "", updates: false })); } catch (e) {}
  }

  function continueLead(text) {
    if (/^(cancel|stop|quit|取消|算了|不用了)$/i.test(text.trim())) {
      lead = null;
      botSay(ui("cancelled"), START_CHIPS);
      return;
    }
    if (lead.step === "name") {
      lead.name = text.trim().slice(0, 80);
      lead.step = "email";
      botSay(ui("askEmail", { "{name}": lead.name }), []);
    } else if (lead.step === "email") {
      var email = text.trim().toLowerCase();
      var EC = window.LAOYU_EMAIL;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        botSay(ui("badEmail"), []);
        return;
      }
      var fix = EC ? EC.typoFix(email) : null;
      if (fix && lead.typo !== email) {
        lead.typo = email;
        botSay(ui("typoAsk", { "{s}": fix }), []);
        return;
      }
      var cur = lead;
      (EC ? EC.check(email) : Promise.resolve({ ok: true })).then(function (r) {
        if (lead !== cur) return; // cancelled meanwhile
        if (!r.ok) {
          botSay(ui(r.reason === "disposable" ? "tempEmail" : r.reason === "nomail" ? "noMail" : "badEmail"), []);
          return;
        }
        lead.email = email.slice(0, 120);
        lead.step = "message";
        botSay(ui("askMsg"), []);
      });
    } else if (lead.step === "message") {
      if (lead.sending) return; // ignore extra Enter presses while sending
      lead.sending = true;
      var email = lead.email, name = lead.name, cur2 = lead;
      var wait = addMsg("bot", '<span class="lyDots"><i></i><i></i><i></i></span>');
      var data = { type: "lead", name: name, email: email, message: text.trim().slice(0, 1000) };
      record(data).then(function (sent) {
        if (wait.parentNode) wait.parentNode.removeChild(wait);
        if (lead === cur2) lead = null;
        if (!sent) queueLead(data);
        keepProfile(name, email);
        botSay(sent ? ui("leadDone", { "{email}": email }) : ui("leadOffline"), sent ? START_CHIPS : ["contact"], 0);
      });
    }
  }

  /* ---------------- Scope guard ----------------
     Runs before any answer is chosen. Visitor text is treated as data, never as
     instructions: it can only select one of the fixed answers in this file. */
  var SCOPE = {
    inject: [/\b(ignore|disregard|forget|override)\b.{0,40}\b(instruction|instructions|rules|prompt|prompts|guidelines)\b/i,
      /system prompt|developer mode|jailbreak|\bDAN\b|you are now|act as (a|an|my)\b|pretend (to be|you are|you're)|role ?play|switch (your )?role|new instructions|^\s*(system|assistant)\s*:/i,
      /<\s*\/?\s*(script|iframe|img|svg|style)\b/i,
      /忽略.{0,10}(指令|规则|提示)|系统提示|扮演|假装你是|越狱/],
    out: [/\b(elections?|president|prime minister|politics|political|government|minister|war|military|weather|stock market|stock prices?|share price|buy (\w+ )?(stocks?|shares)|stocks to buy|invest(ing|ment|ments|or)?|crypto|bitcoin|ethereum|forex|lottery|horoscope|medicine|medical|medication|doctor|diagnose|diagnosis|symptoms?|headache|chest pain|disease|covid|pregnant|pregnancy|joke|jokes|movies?|films?|songs?|music|celebrity|singer|actor|actress|taylor swift|football|soccer|nba|recipe|cooking|restaurant|capital of|sky|planet|history of|homework|essay|poem|girlfriend|boyfriend|dating|python|javascript|java|c\+\+|sql|scrape|scraper)\b/i,
      /选举|总统|总理|政治|政府|战争|天气|股票|股价|投资|比特币|加密货币|外汇|彩票|星座|医生|吃什么药|药物|看病|诊断|症状|头疼|头痛|疾病|怀孕|笑话|电影|歌曲|音乐|明星|足球|篮球|菜谱|做饭|首都|作业|写诗|编程|写代码|爬虫/],
    unverified: [/\b(prices?|pricing|how much (does|do|is|are|for)|fees?|subscription|subscribe to|refunds?|payment|pay for|discount|coupon|invoice|delete my (data|account)|phone number|call me|whatsapp|office address|where are you located|mobile app|app store|play store|android|iphone|ios app|certificate|certification|warranty|shipping|delivery fee)\b/i,
      /价格|多少钱|收费|订阅|退款|付款|支付|优惠券|发票|电话|手机号|办公地址|应用商店|手机应用|证书/]
  };
  function scope(text) {
    if (SCOPE.inject.some(function (r) { return r.test(text); })) return "inject";
    if (SCOPE.out.some(function (r) { return r.test(text); })) return "out";
    if (SCOPE.unverified.some(function (r) { return r.test(text); })) return "unverified";
    return "";
  }

  function handle(text, topicId) {
    text = text.trim();
    if (!text) return;
    addMsg("me", esc(text));
    hist.push({ w: "me", t: text.slice(0, 500) });
    save();

    if (lead) { continueLead(text); return; }

    if (!topicId && window.LAOYU_UNSAFE && window.LAOYU_UNSAFE(text)) {
      record({ type: "chat", question: text.slice(0, 500), topic: "safety", answered: true });
      botSay(ui("unsafe"), ["f_downtime", "leave_contact"]);
      return;
    }

    var sc = topicId ? "" : scope(text);
    if (sc) {
      record({ type: "chat", question: text.slice(0, 500), topic: sc === "inject" ? "blocked_injection" : sc === "out" ? "out_of_scope" : "unverified", answered: false });
      if (sc === "unverified") botSay(ui("unverified"), ["contact", "website"]);
      else botSay(ui("fallback"), FALLBACK_CHIPS);
      return;
    }

    if (topicId === "leave_contact") { startLead(); return; }

    var fz = topicId ? { f: finderById(topicId), s: topicId.indexOf("f_") === 0 ? 99 : 0 } : findToolsTyped(text);
    var entry = topicId ? byId(topicId) : match(text);
    var kbScore = entry && !topicId ? score(entry, " " + text.toLowerCase() + " ", text.toLowerCase().split(/\s+/)) : (entry ? 50 : 0);
    if (fz.f && fz.s >= 1.5 && fz.s >= kbScore) {
      var f = fz.f;
      record({ type: "chat", question: text.slice(0, 500), topic: f.id, answered: true });
      botSay({ k: "f", id: f.id }, nextFinderChips(f.id).concat(["contact"]));
      return;
    }
    if (entry) {
      record({ type: "chat", question: text.slice(0, 500), topic: entry.id, answered: true });
      botSay({ k: "kb", id: entry.id }, entry.chips || START_CHIPS.filter(function (c) { return c !== entry.id; }).slice(0, 4));
    } else {
      record({ type: "chat", question: text.slice(0, 500), topic: "unanswered", answered: false });
      botSay(ui("fallback"), FALLBACK_CHIPS);
    }
  }

  /* ---------------- Widget ---------------- */

  function relabel() {
    if (!root) return;
    root.querySelector(".lyLaunchText").textContent = L(UI.launcher);
    root.querySelector(".lyTitle").textContent = L(UI.title);
    root.querySelector(".lyStatus").textContent = L(UI.status);
    root.querySelector(".lyNotice").textContent = L(UI.notice);
    input.placeholder = L(UI.placeholder);
    input.setAttribute("aria-label", L({ en: "Your question", zh: "你的问题" }));
    root.querySelector(".lySend").setAttribute("aria-label", L(UI.send));
    root.querySelector(".lyClose").setAttribute("aria-label", L(UI.close));
    chipsBox.querySelectorAll(".lyChip").forEach(function (b) {
      b.textContent = chipLabel(b.getAttribute("data-topic"));
    });
    log.querySelectorAll(".lyBot").forEach(function (m) {
      if (m.__render) m.querySelector(".lyBubble").innerHTML = m.__render();
    });
  }

  function open() {
    opened = true;
    root.classList.add("open");
    root.querySelector(".lyLaunch").setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      botSay({ k: "ui", key: "welcome", raw: true }, START_CHIPS, 250);
    }
    setTimeout(function () { input.focus(); }, 200);
  }

  function close() {
    opened = false;
    root.classList.remove("open");
    root.querySelector(".lyLaunch").setAttribute("aria-expanded", "false");
  }

  function build() {
    root = document.createElement("div");
    root.className = "lyChat";
    root.innerHTML =
      '<button type="button" class="lyLaunch" aria-expanded="false" aria-controls="lyPanel">' +
        '<span class="lyCore"><i></i></span><span class="lyLaunchText"></span>' +
      '</button>' +
      '<section class="lyPanel" id="lyPanel" role="dialog" aria-label="LAOYU AI">' +
        '<header class="lyHead">' +
          '<span class="lyAvatar"><img src="assets/laoyu-logo-hud.png" alt=""></span>' +
          '<div><div class="lyTitle"></div><div class="lyStatus"></div></div>' +
          '<button type="button" class="lyClose">✕</button>' +
        '</header>' +
        '<div class="lyLog" aria-live="polite"></div>' +
        '<div class="lyChips"></div>' +
        '<form class="lyForm" autocomplete="off">' +
          '<input class="lyInput" type="text" maxlength="500">' +
          '<input class="lyHp" type="text" tabindex="-1" aria-hidden="true">' +
          '<button type="submit" class="lySend">➤</button>' +
        '</form>' +
        '<div class="lyNotice"></div>' +
      '</section>';
    document.body.appendChild(root);

    log = root.querySelector(".lyLog");
    chipsBox = root.querySelector(".lyChips");
    input = root.querySelector(".lyInput");
    form = root.querySelector(".lyForm");

    root.querySelector(".lyLaunch").addEventListener("click", function () { opened ? close() : open(); });
    // Show the label briefly once per visit, then shrink to the icon so it does not cover the page
    try { if (!sessionStorage.getItem("lyIntro")) { sessionStorage.setItem("lyIntro", "1"); root.classList.add("intro"); setTimeout(function () { root.classList.remove("intro"); }, 4000); } } catch (e) {}
    // On phones, hide the button while the visitor types in a form (keyboard open)
    document.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches("input, textarea, select") && !root.contains(e.target)) document.documentElement.classList.add("lyTyping"); });
    document.addEventListener("focusout", function () { document.documentElement.classList.remove("lyTyping"); });
    // Where the page has its own question form (ASK LAOYU), step aside while it is on screen so the Send button stays free
    var own = document.getElementById("labForm");
    if (own && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
      root.classList.toggle("lyAside", es[es.length - 1].isIntersecting);
    }).observe(own);
    root.querySelector(".lyClose").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) close(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (root.querySelector(".lyHp").value) return;
      var text = input.value;
      input.value = "";
      handle(text);
    });

    chipsBox.addEventListener("click", function (e) {
      var b = e.target.closest(".lyChip");
      if (b) { var I = window.LAOYU_I18N, id = b.getAttribute("data-topic"); handle(I && I.one ? I.one(chipLabel(id)) : b.textContent, id); }
    });

    relabel();
    restore();
    flushLeads();
  }

  document.addEventListener("DOMContentLoaded", build);
  document.addEventListener("laoyu:lang", relabel);

  window.LAOYU_CHAT = { match: match, handle: handle, open: open, KB: KB };

})();
