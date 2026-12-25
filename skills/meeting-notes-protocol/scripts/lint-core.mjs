/**
 * Pure ESM core for the Three-Bucket Meeting Notes Protocol & Commitment-Slippage Guard.
 * Zero dependencies, zero network calls.
 */

export const HEDGE_RE =
  /(?:可以试试|试试|可能|也许|如果[^，。,\n]{1,14}|取决于|看排期|回头看|先看看|待评估|探索一下|\b(?:maybe|may(?!\s+\d)|might|could|should|probably|look\s+into|someone|explore|if legal|depends on|tentative|possibly|consider|TBD)\b)/i;
export const DEP_RE =
  /(?:法务|审批|上游|接口|排期|预算|合规|依赖|阻塞|等待[^，。,\n]{1,10}|\b(?:legal|approval|upstream|blocker|depends on|budget|security review|waiting on|compliance)\b)/i;

export const CONFIRMED_HEAD_RE =
  /^#{1,3}\s*(?:.*(?:已确认|(?<!未|待)确认事项|待办|行动项|\bAction\s*Items?\b|\bConfirmed\b|\bCommitments?\b).*)$/i;
export const IDEAS_HEAD_RE =
  /^#{1,3}\s*(?:.*(?:待评估|未确认|待确认|设想|想法|探索中|\bIdeas?\b|\bTentative(?:ly)?\b|\bProposals?\b|\bProposed\b|\bUnconfirmed\b).*)$/i;
export const RISKS_HEAD_RE =
  /^#{1,3}\s*(?:.*(?:前提|风险|依赖|卡点|\bRisks?\b|\bDependencies\b|\bCaveats?\b|\bBlockers?\b|\bOpen\s+Questions?\b).*)$/i;

export const OWNER_RE =
  /(?:(?:^|[\s(（])@[A-Za-z0-9_.\u4e00-\u9fa5-]+|负责人[:：]\s*\S+|Owner:\s*\S+)/i;
export const DATE_RE =
  /(?:\d{4}-\d{2}-\d{2}|\b(?:0?[1-9]|1[0-2])\/(?:0?[1-9]|[12]\d|3[01])\b|\d{1,2}月\d{1,2}日|周[一二三四五六日天]|下周|本周|明天|今天|\b(?:Mon|Monday|Tue|Tuesday|Wed|Wednesday|Thu|Thursday|Fri|Friday|Sat|Saturday|Sun|Sunday|EOD|eod|EOW|eow|Q[1-4]|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2})\b)/;

const BULLET_RE = /^(?:[-*+•·]|\d+[.)])\s+(.+)$/;

export const DEMOS = {
  zhSlippery: `# 周例会 AI 自动纪要（反例）

## 待办事项
- 如果法务没问题，下周可以试试周五前上线新版本。
- 跟进一下客户排期，回头看看怎么安排。
- @林明 在 2026-12-28 前完成客户端签名自检脚本合并。`,
  zhClean: `# 周例会纪要（合规三栏正例）

## 一、已确认事项（Confirmed）
- @林明 在 2026-12-28 前合并客户端签名自检脚本并跑通测试。
- @陈安 在 周四 18:00 前补齐发版说明草稿。

## 二、待评估设想（Tentative Ideas）
- 会上提到下周可以试试做一个浏览器端只读预检页，待下周一评审后再定是否排期。

## 三、前提与风险（Open Dependencies & Risks）
- 新版本对外发布依赖法务团队确认条款措辞（待法务反馈）。`,
  enSlippery: `# Weekly Product Sync — AI Auto Recap

## Action Items
- Ship prototype by Friday if legal clears it (we could explore next week).
- Follow up on client schedule.
- @Maya to merge the notarization check script by 2026-12-28.`,
  enClean: `# Weekly Product Sync (Safe 3-Bucket Example)

## 1. Confirmed Commitments
- @Maya to merge the notarization check script and verify tests by 2026-12-28.
- @Liam to publish the release notes draft by Thursday EOD.

## 2. Tentative Ideas
- Mentioned we could explore a lightweight prototype next week; not committed yet.

## 3. Open Dependencies & Risks
- External launch depends on legal review sign-off (pending Legal).`,
};

export const PROMPTS = {
  zh: `请严格按以下三栏整理会议纪要，严禁把试探性讨论升级成硬承诺：

## 一、已确认事项（Confirmed）
- 仅记录会上明确拍板、且同时具备「负责人（@姓名）」与「明确日期」的决定。
- 凡是包含「如果 / 试试 / 可能 / 看排期 / 待评估」的话，严禁放入本栏。

## 二、待评估设想（Tentative Ideas）
- 记录会上提到的思路、脑暴方案和「可以试试」的选项，保留原话里的限定条件，不自动指派截止日期。

## 三、前提与风险（Open Dependencies & Risks）
- 单独列出依赖法务、上游接口、外部审批或排期确认的卡点，标注当前待确认人。

若某条是否已拍板存在歧义，默认放入「二、待评估设想」，由人工复核后决定是否升级。`,
  en: `Format these meeting notes into exactly three sections. Never upgrade tentative exploration into a hard commitment:

## 1. Confirmed Commitments
- Include ONLY decisions explicitly agreed upon with BOTH a named owner (@handle) and an explicit date.
- Never place statements containing caveats ("if legal clears it", "maybe", "we could explore", "depends on") in this section.

## 2. Tentative Ideas
- Capture brainstorms, proposals, and "we could try" options while preserving their original caveats. Do not invent due dates.

## 3. Open Dependencies & Risks
- List legal checks, upstream APIs, scheduling blockers, or unanswered questions explicitly.

When in doubt whether something was truly committed, default to Section 2 (Tentative Ideas) for human sign-off.`,
};

export function lintMeetingRecap(markdown) {
  const lines = String(markdown || "").split(/\r?\n/);
  let section = "none";
  let hasConfirmed = false;
  let hasIdeas = false;
  let hasRisks = false;
  const issues = [];
  let confirmedItems = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const lineNo = i + 1;

    if (/^#{1,3}\s+/.test(trimmed)) {
      if (IDEAS_HEAD_RE.test(trimmed)) {
        section = "ideas";
        hasIdeas = true;
      } else if (RISKS_HEAD_RE.test(trimmed)) {
        section = "risks";
        hasRisks = true;
      } else if (CONFIRMED_HEAD_RE.test(trimmed)) {
        section = "confirmed";
        hasConfirmed = true;
      } else {
        section = "other";
      }
      continue;
    }

    if (section === "confirmed" && BULLET_RE.test(trimmed)) {
      const bulletBody = trimmed.match(BULLET_RE)[1].trim();
      if (/^(?:暂无|无|None(?:\s+yet)?|N\/A)$/i.test(bulletBody)) continue;
      confirmedItems++;
      const hedgeMatch = trimmed.match(HEDGE_RE);
      if (hedgeMatch) {
        issues.push({
          code: "HEDGE_IN_CONFIRMED",
          line: lineNo,
          match: hedgeMatch[0],
          text: trimmed,
          message: `Tentative phrase "${hedgeMatch[0]}" appears in Confirmed Commitments — move to Tentative Ideas or Open Dependencies.`,
        });
      }
      if (!OWNER_RE.test(trimmed)) {
        issues.push({
          code: "MISSING_OWNER",
          line: lineNo,
          text: trimmed,
          message: "Confirmed commitment is missing an explicit owner (@name / 负责人 / Owner:).",
        });
      }
      if (!DATE_RE.test(trimmed)) {
        issues.push({
          code: "MISSING_DATE",
          line: lineNo,
          text: trimmed,
          message: "Confirmed commitment is missing an explicit target date or time window.",
        });
      }
    }
  }

  if (!hasConfirmed) {
    issues.push({ code: "MISSING_BUCKET_CONFIRMED", line: 1, message: "Missing Bucket 1: Confirmed Commitments / 已确认事项." });
  }
  if (!hasIdeas) {
    issues.push({ code: "MISSING_BUCKET_IDEAS", line: 1, message: "Missing Bucket 2: Tentative Ideas / 待评估设想." });
  }
  if (!hasRisks) {
    issues.push({ code: "MISSING_BUCKET_RISKS", line: 1, message: "Missing Bucket 3: Open Dependencies & Risks / 前提与风险." });
  }

  return {
    ok: issues.length === 0,
    buckets: { confirmed: hasConfirmed, ideas: hasIdeas, risks: hasRisks },
    confirmedItems,
    issues,
  };
}

/**
 * Safely reorganizes a messy or slippery AI meeting recap into the strict 3-bucket format:
 *   - Keeps genuinely confirmed lines (no hedge words + explicit owner + explicit date) in Bucket 1
 *   - Demotes caveat/dependency lines into Bucket 3 (Open Dependencies & Risks)
 *   - Demotes hedge/incomplete lines into Bucket 2 (Tentative Ideas) with an explicit note
 * Always returns a draft that passes lintMeetingRecap() with 0 commitment-slippage issues.
 */
export function autoSplitToThreeBuckets(markdown, lang = "zh") {
  const isZh = lang === "zh";
  const lines = String(markdown || "").split(/\r?\n/);
  let title = isZh ? "# 会议纪要（三栏安全草稿）" : "# Meeting Recap (Safe 3-Bucket Draft)";
  let titleCaptured = false;
  let seenSectionHeading = false;
  let section = "none";

  const confirmed = [];
  const ideas = [];
  const risks = [];
  const changes = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (/^#{1,3}\s+/.test(trimmed)) {
      if (IDEAS_HEAD_RE.test(trimmed)) {
        section = "ideas";
        seenSectionHeading = true;
      } else if (RISKS_HEAD_RE.test(trimmed)) {
        section = "risks";
        seenSectionHeading = true;
      } else if (CONFIRMED_HEAD_RE.test(trimmed)) {
        section = "confirmed";
        seenSectionHeading = true;
      } else {
        if (/^#\s+/.test(trimmed) && !titleCaptured && !seenSectionHeading) {
          title = trimmed;
          titleCaptured = true;
        }
        section = "other";
        seenSectionHeading = true;
      }
      continue;
    }

    const bulletMatch = trimmed.match(BULLET_RE);
    if (!bulletMatch) continue;
    const item = bulletMatch[1].trim();
    if (!item || /^(?:暂无|无|None(?:\s+yet)?)$/i.test(item)) continue;

    if (section === "ideas") {
      ideas.push(item);
      continue;
    }
    if (section === "risks") {
      risks.push(item);
      continue;
    }

    // Non-confirmed headings (e.g. ## Discussion, ## Notes, or unheaded bullets) are NEVER promoted to Confirmed
    if (section !== "confirmed") {
      const note = isZh ? "（来自讨论记录，需人工确认是否升级为承诺）" : " (from discussion notes: needs review before confirming)";
      ideas.push(`${item}${note}`);
      changes.push({ to: "ideas", reason: "unconfirmed_section", item });
      continue;
    }

    // Confirmed / Action Items bullet -> check strict commitment criteria
    const hedge = item.match(HEDGE_RE);
    const dep = item.match(DEP_RE);
    const hasOwner = OWNER_RE.test(item);
    const hasDate = DATE_RE.test(item);

    if (!hedge && hasOwner && hasDate) {
      confirmed.push(item);
    } else if (dep) {
      const note = isZh ? "（已从待办降级：含外部依赖/前提）" : " (demoted from Action Items: open dependency)";
      risks.push(`${item}${note}`);
      changes.push({ to: "risks", reason: dep[0], item });
    } else {
      const reason = hedge
        ? hedge[0]
        : !hasOwner && !hasDate
        ? isZh
          ? "缺负责人与日期"
          : "missing owner & date"
        : !hasOwner
        ? isZh
          ? "缺负责人"
          : "missing owner"
        : isZh
        ? "缺截止日期"
        : "missing date";
      const note = isZh ? `（已降级待复核：${reason}）` : ` (demoted for human review: ${reason})`;
      ideas.push(`${item}${note}`);
      changes.push({ to: "ideas", reason, item });
    }
  }

  const emptyLine = isZh ? "- 暂无" : "- None yet";
  const h1 = isZh ? "## 一、已确认事项（Confirmed）" : "## 1. Confirmed Commitments";
  const h2 = isZh ? "## 二、待评估设想（Tentative Ideas）" : "## 2. Tentative Ideas";
  const h3 = isZh ? "## 三、前提与风险（Open Dependencies & Risks）" : "## 3. Open Dependencies & Risks";

  const out = [
    title,
    "",
    h1,
    ...(confirmed.length ? confirmed.map((x) => `- ${x}`) : [emptyLine]),
    "",
    h2,
    ...(ideas.length ? ideas.map((x) => `- ${x}`) : [emptyLine]),
    "",
    h3,
    ...(risks.length ? risks.map((x) => `- ${x}`) : [emptyLine]),
  ].join("\n");

  return {
    markdown: out,
    keptConfirmed: confirmed.length,
    movedCount: changes.length,
    changes,
    lintAfter: lintMeetingRecap(out),
  };
}
