"""Builds the downloadable Excel templates in files/ (English and Chinese).

Standard library only. Run from the repo root:  python src/gen_templates.py
Add a template = add one function to BOOKS, then list it in "files" in resources-data.js.
"""
import os
import zipfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT, TITLE, HEAD, CELL, DATE, NOTE, CALC, SECTION, LABEL = range(9)
RED, AMBER, GREEN = range(3)   # conditional formats

STYLES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts>
<fonts count="6"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="18"/><color rgb="FF142B3D"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF516073"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="13"/><color rgb="FF2563EB"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF142B3D"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF5F7FA"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFC3CFDC"/></left><right style="thin"><color rgb="FFC3CFDC"/></right><top style="thin"><color rgb="FFC3CFDC"/></top><bottom style="thin"><color rgb="FFC3CFDC"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="9"><xf xfId="0"/>
<xf xfId="0" fontId="1" applyFont="1"/>
<xf xfId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf xfId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf xfId="0" numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf xfId="0" fontId="3" applyFont="1"/>
<xf xfId="0" fontId="4" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf xfId="0" fontId="5" applyFont="1"/>
<xf xfId="0" fontId="4" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>
<dxfs count="3"><dxf><font><color rgb="FF9C0006"/></font><fill><patternFill><bgColor rgb="FFFFC7CE"/></patternFill></fill></dxf>
<dxf><font><color rgb="FF7F6000"/></font><fill><patternFill><bgColor rgb="FFFFEB9C"/></patternFill></fill></dxf>
<dxf><font><color rgb="FF006100"/></font><fill><patternFill><bgColor rgb="FFC6EFCE"/></patternFill></fill></dxf></dxfs>
</styleSheet>"""


def col(n):
    return chr(64 + n) if n <= 26 else col((n - 1) // 26) + chr(65 + (n - 1) % 26)


class Sheet:
    def __init__(self, name, widths, landscape=True):
        self.name, self.widths, self.landscape = name, widths, landscape
        self.cells, self.lists, self.rules, self.heights = {}, [], [], {}
        self.freeze, self.r = 0, 1

    def put(self, r, c, v, style=DEFAULT):
        self.cells[(r, c)] = (v, style)

    def line(self, values, style=CELL, height=None):
        """Write one row and move down. A value may be (value, style)."""
        for i, v in enumerate(values, 1):
            v, s = v if isinstance(v, tuple) else (v, style)
            self.put(self.r, i, v, s)
        if height:
            self.heights[self.r] = height
        self.r += 1
        return self.r - 1

    def title(self, text, note):
        self.put(1, 1, text, TITLE)
        self.put(2, 1, note, NOTE)
        self.heights[1] = 28
        self.r = 4

    def section(self, text):
        self.r += 1
        self.put(self.r, 1, text, SECTION)
        self.r += 1

    def xml(self):
        rows = {}
        for (r, c), v in self.cells.items():
            rows.setdefault(r, {})[c] = v
        body = []
        for r in sorted(rows):
            h = f' ht="{self.heights[r]}" customHeight="1"' if r in self.heights else ""
            cs = []
            for c in sorted(rows[r]):
                v, s = rows[r][c]
                ref = f"{col(c)}{r}"
                if v is None or v == "":
                    cs.append(f'<c r="{ref}" s="{s}"/>')
                elif isinstance(v, (int, float)):
                    cs.append(f'<c r="{ref}" s="{s}"><v>{v}</v></c>')
                elif v.startswith("="):
                    cs.append(f'<c r="{ref}" s="{s}"><f>{escape(v[1:])}</f></c>')
                else:
                    cs.append(f'<c r="{ref}" s="{s}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>')
            body.append(f'<row r="{r}"{h}>{"".join(cs)}</row>')
        x = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
             '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">']
        if self.freeze:
            x.append(f'<pane ySplit="{self.freeze}" topLeftCell="A{self.freeze + 1}" activePane="bottomLeft" state="frozen"/>')
        x.append("</sheetView></sheetViews><cols>")
        x += [f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>' for i, w in enumerate(self.widths, 1)]
        x.append("</cols><sheetData>" + "".join(body) + "</sheetData>")
        for n, (rng, formula, dxf) in enumerate(self.rules, 1):
            x.append(f'<conditionalFormatting sqref="{rng}"><cfRule type="expression" dxfId="{dxf}" priority="{n}"><formula>{escape(formula)}</formula></cfRule></conditionalFormatting>')
        if self.lists:
            x.append(f'<dataValidations count="{len(self.lists)}">')
            for rng, src in self.lists:
                x.append(f'<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="{rng}"><formula1>{escape(src)}</formula1></dataValidation>')
            x.append("</dataValidations>")
        o = "landscape" if self.landscape else "portrait"
        x.append('<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.6" header="0.3" footer="0.3"/>'
                 f'<pageSetup paperSize="9" orientation="{o}" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;LLAOYUTALKS&amp;RPage &amp;P / &amp;N</oddFooter></headerFooter></worksheet>')
        return "".join(x)


def save(path, sheets):
    ns = "http://schemas.openxmlformats.org/"
    n = range(1, len(sheets) + 1)
    head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    parts = {
        "[Content_Types].xml": head + f'<Types xmlns="{ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            + "".join(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in n) + "</Types>",
        "_rels/.rels": head + f'<Relationships xmlns="{ns}package/2006/relationships"><Relationship Id="rId1" Type="{ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": head + f'<workbook xmlns="{ns}spreadsheetml/2006/main" xmlns:r="{ns}officeDocument/2006/relationships"><sheets>'
            + "".join(f'<sheet name="{escape(s.name)}" sheetId="{i}" r:id="rId{i}"/>' for i, s in zip(n, sheets)) + '</sheets><calcPr fullCalcOnLoad="1"/></workbook>',
        "xl/_rels/workbook.xml.rels": head + f'<Relationships xmlns="{ns}package/2006/relationships">'
            + "".join(f'<Relationship Id="rId{i}" Type="{ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in n)
            + f'<Relationship Id="rId{len(sheets) + 1}" Type="{ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
        "xl/styles.xml": STYLES,
    }
    for i, s in zip(n, sheets):
        parts[f"xl/worksheets/sheet{i}.xml"] = s.xml()
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, text in parts.items():
            z.writestr(zipfile.ZipInfo(name, (2026, 12, 11, 0, 0, 0)), text.encode("utf-8"), zipfile.ZIP_DEFLATED)


def howto(t, steps):
    s = Sheet(t("How to use", "使用说明"), [6, 100], landscape=False)
    s.title(t("How to use this template", "如何使用本模板"), t("Free from LAOYUTALKS. Adapt it to your own site rules.", "老鱼 LAOYUTALKS 免费提供，请按你的现场规定调整。"))
    for i, x in enumerate(steps, 1):
        s.line([i, t(*x)], CELL)
    return s


# ---------- templates: each takes t(english, chinese) and returns its sheets ----------
def weekly_action_tracker(t):
    st = [t("Open", "未开始"), t("In progress", "进行中"), t("Done", "已完成")]
    s = Sheet(t("Actions", "行动"), [5, 46, 18, 14, 14, 34, 12])
    s.title(t("Weekly Action Tracker", "每周行动追踪表"), t("One owner and one real date per action. Overdue rows turn red.", "每个行动只写一个负责人和一个真实日期。逾期的行会变红。"))
    s.put(4, 2, t("Open actions", "未完成数"), LABEL)
    s.put(4, 3, f'=COUNTA(B8:B57)-COUNTIFS(B8:B57,"<>",E8:E57,"{st[2]}")', CALC)
    s.put(4, 4, t("Overdue", "逾期数"), LABEL)
    s.put(4, 5, '=COUNTIF(G8:G57,">0")', CALC)
    s.r = 7
    s.line(["#", t("Action", "行动"), t("Owner", "负责人"), t("Due", "截止日期"), t("Status", "状态"), t("Notes", "备注"), t("Days late", "逾期天数")], HEAD, 24)
    s.freeze = 7
    for i in range(1, 51):
        r = s.r
        s.line([i, "", "", ("", DATE), "", "", (f'=IF(AND(B{r}<>"",ISNUMBER(D{r}),D{r}<TODAY(),E{r}<>"{st[2]}"),TODAY()-D{r},"")', CALC)])
    s.lists.append(("E8:E57", '"' + ",".join(st) + '"'))
    s.rules += [("A8:G57", "ISNUMBER($G8)", RED), ("A8:G57", f'$E8="{st[2]}"', GREEN)]
    return [s, howto(t, [("Add each action with one owner and a due date.", "每个行动写一个负责人和截止日期。"), ("Set Status to Done when it is finished; the row turns green.", "完成后把状态改为“已完成”，该行会变绿。"),
                         ("Start every weekly review with the red rows.", "每周回顾先看红色的行。")])]


def shift_handover(t):
    st = [t("OK", "正常"), t("Watch", "关注"), t("Action", "需处理")]
    s = Sheet(t("Handover", "交接"), [24, 26, 52, 22], landscape=False)
    s.title(t("Shift Handover", "交接班表"), t("Cover all six topics. Anything that is not OK needs a note.", "六项都要覆盖。不是“正常”的都要写说明。"))
    s.line([(t("Date", "日期"), LABEL), ("", DATE), (t("Area / line", "区域 / 产线"), LABEL), ""])
    s.line([(t("From shift", "交班班次"), LABEL), "", (t("To shift", "接班班次"), LABEL), ""])
    s.section(t("1. Status by area", "1. 各项状态"))
    s.line([t("Topic", "项目"), t("Status", "状态"), t("What the next shift must know", "下一班必须知道的"), t("Owner", "负责人")], HEAD, 24)
    a = s.r
    for x in [("Safety", "安全"), ("Quality", "质量"), ("Output: plan vs actual", "产量：计划对比实际"), ("Equipment", "设备"), ("Materials", "物料"), ("People", "人员")]:
        s.line([(t(*x), LABEL), "", "", ""], height=34)
    z = s.r - 1
    s.lists.append((f"B{a}:B{z}", '"' + ",".join(st) + '"'))
    s.rules += [(f"B{a}:B{z}", f'$B{a}="{v}"', k) for v, k in zip(st, (GREEN, AMBER, RED))]
    s.section(t("2. The next shift must do", "2. 下一班必须完成"))
    s.line([t("By when", "完成时间"), t("Owner", "负责人"), t("Task", "任务"), t("Done", "完成")], HEAD, 24)
    for _ in range(5):
        s.line(["", "", "", ""], height=26)
    s.section(t("3. Sign-off", "3. 签收"))
    s.line([(t("Handed over by", "交班人"), LABEL), "", (t("Received by", "接班人"), LABEL), ""], height=30)
    return [s, howto(t, [("Fill in the sheet before the shift ends and walk the floor together.", "下班前填好，并一起走一遍现场。"), ("Mark each topic OK, Watch or Action.", "每项标为正常、关注或需处理。"),
                         ("Give every Action an owner and a time, then both sign.", "每个需处理事项写明负责人和时间，双方签名。")])]


def skills_matrix(t):
    s = Sheet(t("Matrix", "矩阵"), [24] + [12] * 10)
    s.title(t("Team Skills Matrix", "团队技能矩阵"), t("Levels: 0 none · 1 learning · 2 with help · 3 independent · 4 can train others", "等级：0 不会 · 1 学习中 · 2 需协助 · 3 可独立 · 4 可培训他人"))
    s.line([(t("Cover target", "覆盖目标"), LABEL), 3])
    s.r = 6
    s.line([t("Name", "姓名")] + [t(f"Skill {i}", f"技能 {i}") for i in range(1, 11)], HEAD, 30)
    s.freeze = 6
    for i in range(1, 21):
        s.line([t(f"Operator {i}", f"操作员 {i}") if i <= 3 else ""] + [""] * 10)
    c = [col(i) for i in range(2, 12)]
    s.line([(t("Qualified (3 or more)", "合格人数（3 级以上）"), LABEL)] + [(f'=COUNTIF({k}7:{k}26,">=3")', CALC) for k in c])
    s.line([(t("Gap to target", "与目标差距"), LABEL)] + [(f'=IF(COUNT({k}7:{k}26)=0,"",MAX(0,$B$4-{k}27))', CALC) for k in c])
    s.lists.append(("B7:K26", '"0,1,2,3,4"'))
    s.rules += [("B7:K26", "AND(ISNUMBER(B7),B7>=3)", GREEN), ("B7:K26", "AND(ISNUMBER(B7),B7>0,B7<3)", AMBER), ("B28:K28", "AND(ISNUMBER(B28),B28>0)", RED)]
    return [s, howto(t, [("Replace the names and skill headings with your own.", "把姓名和技能名称换成你自己的。"), ("Choose a level from 0 to 4 in each cell. Confirm level 3 by watching the job being done.", "每格选择 0 到 4。3 级要通过现场观察确认。"),
                         ("Red in the last row shows where to train first.", "最后一行的红色表示应优先培训的技能。")])]


def supervisor_daily_planner(t):
    s = Sheet(t("Today", "今天"), [8, 40, 44, 24], landscape=False)
    yes = t("Yes", "是")
    s.title(t("Supervisor Daily Planner", "主管每日计划表"), t("Five minutes before the shift, five minutes after.", "班前 5 分钟，班后 5 分钟。"))
    s.line([(t("Date", "日期"), LABEL), ("", DATE), (t("Shift / line", "班次 / 产线"), LABEL), ""])
    s.line([(t("Target", "目标"), LABEL), "", (t("People available", "可用人数"), LABEL), ""])
    s.section(t("Top 3 priorities", "最重要的 3 件事"))
    s.line(["#", t("Priority", "事项"), t("Why it matters", "为什么重要"), t("Done", "完成")], HEAD, 24)
    a = s.r
    for i in range(1, 4):
        s.line([i, "", "", ""], height=30)
    s.lists.append((f"D{a}:D{s.r - 1}", f'"{yes}"'))
    s.section(t("Start-of-shift check", "开班检查"))
    s.line(["#", t("Check", "检查项"), t("Notes", "备注"), t("OK", "正常")], HEAD, 24)
    b = s.r
    for i, x in enumerate([("Safety: hazards from last shift closed", "安全：上一班的隐患已关闭"), ("People: every station covered", "人员：每个岗位都有人"), ("Material: enough for the first half of the shift", "物料：够上半班使用"),
                           ("Equipment: known problems and who is on them", "设备：已知问题及负责人"), ("Quality: holds and customer alerts", "质量：隔离品和客户预警")], 1):
        s.line([i, t(*x), "", ""], height=26)
    s.lists.append((f"D{b}:D{s.r - 1}", f'"{yes}"'))
    s.section(t("Firefighting log", "救火记录"))
    s.line([t("Time", "时间"), t("Issue", "问题"), t("Action taken", "采取的行动"), t("Follow-up owner", "跟进人")], HEAD, 24)
    for _ in range(6):
        s.line([""] * 4, height=26)
    s.section(t("End of day", "下班前"))
    for x in [("Result vs target", "实际对比目标"), ("Biggest loss and cause", "最大损失及原因"), ("For tomorrow", "留给明天")]:
        s.line([("", LABEL), (t(*x), LABEL), "", ""], height=30)
    return [s, howto(t, [("Before the shift: write the target and the three things that must happen.", "班前：写下目标和必须完成的三件事。"), ("During the shift: log each firefight in one line.", "班中：每次救火记一行。"),
                         ("After the shift: fill in the end-of-day rows and use them in your handover.", "班后：填写下班前各行，并用于交接。")])]


def d8_report(t):
    s = Sheet("8D", [26, 44, 22, 16, 22], landscape=False)
    s.title(t("8D Report", "8D 报告"), t("Contain first, then find both causes: why it was made and why it escaped.", "先围堵，再找出两个原因：为什么产生、为什么流出。"))
    s.line([(t("Report no.", "报告编号"), LABEL), "", (t("Date opened", "开启日期"), LABEL), ("", DATE), ""])
    s.line([(t("Customer / product", "客户 / 产品"), LABEL), "", (t("Reply due", "回复期限"), LABEL), ("", DATE), ""])

    def fields(items, h=34):
        for x in items:
            s.line([(t(*x), LABEL), "", "", "", ""], height=h)

    def table(heads, n, dates=()):
        s.line([t(*x) for x in heads], HEAD, 24)
        for _ in range(n):
            s.line([("", DATE if i in dates else CELL) for i in range(len(heads))], height=26)
    s.section(t("D1  Team", "D1  团队"))
    fields([("Leader", "组长"), ("Members", "成员")], 22)
    s.section(t("D2  Describe the problem", "D2  描述问题"))
    fields([("What happened", "发生了什么"), ("Where and when", "何地、何时"), ("How many / how it was found", "数量 / 如何发现")])
    s.section(t("D3  Containment", "D3  围堵"))
    table([("Location", "位置"), ("Action (sort, rework, scrap, replace)", "措施（挑选、返工、报废、更换）"), ("Qty checked", "检查数量"), ("Suspect found", "发现可疑"), ("Owner", "负责人")], 4)
    s.section(t("D4  Root cause", "D4  根本原因"))
    fields([("Why it was made", "为什么产生"), ("Why it escaped", "为什么流出"), ("Evidence", "证据")])
    for code, x in [("D5", ("Corrective actions", "纠正措施")), ("D6", ("Implement and verify", "实施与验证")), ("D7", ("Prevent recurrence", "防止再发"))]:
        s.section(f"{code}  {t(*x)}")
        table([("Cause or standard", "原因或标准"), ("Action", "措施"), ("Owner", "负责人"), ("Due", "截止日期"), ("Proof it works", "有效证据")], 3, (3,))
    s.section(t("D8  Close and thank the team", "D8  结案并感谢团队"))
    fields([("Lessons learned", "经验教训"), ("Closed by / date", "结案人 / 日期")])
    return [s, howto(t, [("Fill in D3 within 24 hours to protect the customer.", "24 小时内填写 D3，先保护客户。"), ("Do not move to D5 until D4 has evidence for both causes.", "D4 的两个原因都有证据后，再进入 D5。"),
                         ("If your customer has its own 8D form, use theirs.", "客户有自己的 8D 表格时，使用客户的。")])]


BOOKS = {"weekly-action-tracker": weekly_action_tracker, "shift-handover": shift_handover, "skills-matrix": skills_matrix,
         "supervisor-daily-planner": supervisor_daily_planner, "8d-report": d8_report}

if __name__ == "__main__":
    for name, build in BOOKS.items():
        for suffix, t in (("", lambda en, zh: en), ("-zh", lambda en, zh: zh)):
            save(os.path.join(ROOT, "files", name + suffix + ".xlsx"), build(t))
    print(f"{len(BOOKS) * 2} files written to files/")
