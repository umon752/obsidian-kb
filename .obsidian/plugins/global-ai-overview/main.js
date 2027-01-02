'use strict';

const { ItemView, MarkdownView, Menu, Notice, Platform, Plugin, TFile } = require('obsidian');

const TARGET_PATH = 'wiki/guides/設定_Global_AI設定總覽.md';
const VIEW_TYPE = 'global-ai-overview-view';

// 健檢按鈕可選的 AI；args 是「啟動後直接送出第一句話並保持對話」的參數。
const REVIEW_AGENTS = [
  { name: 'Claude Code', command: 'claude', args: '' },
  { name: 'Codex', command: 'codex', args: '' },
  { name: 'Antigravity（agy）', command: 'agy', args: '-i ' },
];
const TERMINAL_VIEW = 'terminal:terminal';

const GENERIC_REPO_NAMES = new Set([
  'skill',
  'skills',
  'agent-skill',
  'agent-skills',
  'agent_skill',
  'agent_skills',
  'plugin',
  'plugins',
  'claude-skills',
  'codex-skills',
]);
const SUITE_TONES = ['blue', 'purple', 'cyan', 'pink', 'yellow', 'red'];

function extractRepoSource(source) {
  const m = source.trim().match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  return m ? { full: `${m[1]}/${m[2]}`, owner: m[1], repo: m[2] } : null;
}

function resolveSourceLink(source) {
  const trimmed = source.trim();
  const mdLink = trimmed.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
  if (mdLink) return { text: mdLink[1], url: mdLink[2] };
  if (/^https?:\/\/\S+$/.test(trimmed)) return { text: trimmed, url: trimmed };
  const repo = extractRepoSource(trimmed);
  if (repo) return { text: repo.full, url: `https://github.com/${repo.full}` };
  return null;
}

function repoSuiteLabel(owner, repo) {
  return GENERIC_REPO_NAMES.has(repo.toLowerCase()) ? owner : repo;
}

// 依來源 repo（owner/repo）或同系列前綴，辨識數量 >= 2 的同類型 Skills 標籤。
function buildSuiteMap(skills) {
  const repoCounts = new Map();
  for (const s of skills) {
    const repo = extractRepoSource(s.source);
    if (repo) {
      repoCounts.set(repo.full, (repoCounts.get(repo.full) || 0) + 1);
    }
  }

  const assigned = new Map();
  const labelCounts = new Map();
  for (const s of skills) {
    let suite = null;
    const repo = extractRepoSource(s.source);
    if (repo && (repoCounts.get(repo.full) || 0) >= 2) {
      suite = { label: repoSuiteLabel(repo.owner, repo.repo), source: repo.full };
    } else if (/^storycode-/i.test(s.name)) {
      suite = { label: 'STORYCODE', source: 'STORYCODE 系列' };
    } else if (/^homepage-proposal-/i.test(s.name)) {
      suite = { label: '首頁提案', source: '本機自訂首頁提案 Skills' };
    }

    if (suite) {
      assigned.set(s.name, suite);
      labelCounts.set(suite.label, (labelCounts.get(suite.label) || 0) + 1);
    }
  }

  const validLabels = Array.from(labelCounts.entries())
    .filter(([, count]) => count >= 2)
    .map(([label]) => label)
    .sort((a, b) => a.localeCompare(b));
  const toneByLabel = new Map(
    validLabels.map((label, idx) => [label, SUITE_TONES[idx % SUITE_TONES.length]])
  );

  const result = new Map();
  for (const [name, suite] of assigned.entries()) {
    const count = labelCounts.get(suite.label) || 0;
    if (count >= 2) {
      result.set(name, {
        label: suite.label,
        source: suite.source,
        count,
        tone: toneByLabel.get(suite.label),
      });
    }
  }
  return result;
}

// 終端機啟動後執行的指令。Obsidian 重開時會還原終端機分頁並重跑同一段指令，
// 所以用一次性的標記檔：刪得掉才啟動 AI，否則只開一般終端機。
function reviewScript(agent, skill, ticket) {
  const prompt = `健檢 ${skill}（依 ~/.agents/skills/skill-review/SKILL.md 的流程）`;
  return `if rm '${ticket}' 2>/dev/null; then ${agent.command} ${agent.args}'${prompt}'; fi; exec /bin/zsh -il`;
}

function parseFrontmatter(content) {
  const meta = {};
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { meta, body: content };
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const rawVal = line.slice(idx + 1).trim();
    meta[key] = rawVal.replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: content.slice(match[0].length) };
}

function unescapeCell(text) {
  return text.replace(/\\\|/g, '|').replace(/^`(.*)`$/, '$1').trim();
}

function parseTableRows(sectionText) {
  const rows = [];
  for (const raw of sectionText.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line.startsWith('|')) continue;
    if (/^\|\s*---/.test(line)) continue;
    const parts = [];
    let current = '';
    for (let i = 1; i < line.length; i++) {
      const ch = line[i];
      if (ch === '\\' && line[i + 1] === '|') {
        current += '\\|';
        i++;
      } else if (ch === '|') {
        parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (parts.length > 0) rows.push(parts);
  }
  if (rows.length <= 1) return [];
  return rows.slice(1);
}

function getSection(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^##\\s+${escaped}\\s*\\r?\\n([\\s\\S]*?)(?=^##\\s+|\\Z)`, 'm');
  const idxRe = new RegExp(`^##\\s+${escaped}\\s*\\r?\\n`, 'm');
  const startMatch = idxRe.exec(body);
  if (!startMatch) return '';
  const rest = body.slice(startMatch.index + startMatch[0].length);
  const nextHeading = rest.search(/^##\s+/m);
  return nextHeading === -1 ? rest : rest.slice(0, nextHeading);
}

function getSubSection(sectionText, subHeading) {
  const escaped = subHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const startRe = new RegExp(`^###\\s+${escaped}\\s*\\r?\\n`, 'm');
  const match = startRe.exec(sectionText);
  if (!match) return '';
  const rest = sectionText.slice(match.index + match[0].length);
  const nextHeading = rest.search(/^###\s+/m);
  return nextHeading === -1 ? rest : rest.slice(0, nextHeading);
}

function parseOverview(content) {
  const { meta, body } = parseFrontmatter(content);

  const archSection = getSection(body, '整體架構與同步機制');
  const archIntro = archSection.split(/^###\s+/m)[0] || '';
  const archBullets = archIntro
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2));
  const dirOverview = parseTableRows(getSubSection(archSection, '目錄全貌與責任分工')).map((r) => ({
    path: unescapeCell(r[0] || ''),
    role: unescapeCell(r[1] || ''),
    deploy: unescapeCell(r[2] || ''),
  }));
  const mechanisms = parseTableRows(getSubSection(archSection, '核心安全、審查與自動化機制')).map(
    (r) => ({
      name: unescapeCell(r[0] || ''),
      trigger: unescapeCell(r[1] || ''),
      detail: unescapeCell(r[2] || ''),
    })
  );

  const rulesSection = getSection(body, 'Rules 與共用文件');
  const docs = parseTableRows(getSubSection(rulesSection, '共用規範與文件 (`~/.agents/docs/`)')).map(
    (r) => ({ name: unescapeCell(r[0] || ''), purpose: unescapeCell(r[1] || '') })
  );
  const toolItems = parseTableRows(
    getSubSection(rulesSection, '工具專屬 Rules / Profiles / Hooks / Mods')
  ).map((r) => ({ category: unescapeCell(r[0] || ''), items: unescapeCell(r[1] || '') }));

  const configSection = getSection(body, '共用 Config 摘要（僅非機密受管項目）');
  const claudeConfig = parseTableRows(
    getSubSection(configSection, 'Claude Code (`claude/settings.shared.json`)')
  ).map((r) => ({
    section: unescapeCell(r[0] || ''),
    key: unescapeCell(r[1] || ''),
    value: unescapeCell(r[2] || ''),
  }));
  const codexConfig = parseTableRows(
    getSubSection(configSection, 'Codex (`codex/settings.shared.json`)')
  ).map((r) => ({
    section: unescapeCell(r[0] || ''),
    key: unescapeCell(r[1] || ''),
    value: unescapeCell(r[2] || ''),
  }));

  const skills = parseTableRows(getSection(body, 'Skills 清單')).map((r) => ({
    name: unescapeCell(r[0] || ''),
    group: unescapeCell(r[1] || ''),
    scope: unescapeCell(r[2] || ''),
    claudeSynced: unescapeCell(r[3] || '') === '是',
    source: unescapeCell(r[4] || ''),
    purpose: unescapeCell(r[5] || ''),
  }));

  const scripts = parseTableRows(getSection(body, '自動化腳本 (`~/.agents/scripts/`)')).map(
    (r) => ({ name: unescapeCell(r[0] || ''), desc: unescapeCell(r[1] || '') })
  );

  const intructionDocs = parseTableRows(
    getSection(body, '流程與說明文件 (`~/.agents/intruction/`)')
  ).map((r) => ({
    name: unescapeCell(r[0] || ''),
    kind: unescapeCell(r[1] || ''),
    desc: unescapeCell(r[2] || ''),
  }));

  const herdrItems = parseTableRows(
    getSection(body, 'Herdr 範本與客製化 (`~/.agents/herdr/`)')
  ).map((r) => ({
    category: unescapeCell(r[0] || ''),
    name: unescapeCell(r[1] || ''),
    target: unescapeCell(r[2] || ''),
    desc: unescapeCell(r[3] || ''),
  }));

  const sandboxItems = parseTableRows(
    getSection(body, '專案隔離沙盒範本 (`~/.agents/sandbox-template/`)')
  ).map((r) => ({
    name: unescapeCell(r[0] || ''),
    desc: unescapeCell(r[1] || ''),
  }));

  const manualRaw = getSection(body, '人工備註')
    .replace(/<!--\s*MANUAL-NOTES-(START|END)\s*-->/g, '')
    .trim();

  return {
    meta,
    archBullets,
    dirOverview,
    mechanisms,
    docs,
    toolItems,
    claudeConfig,
    codexConfig,
    skills,
    scripts,
    intructionDocs,
    herdrItems,
    sandboxItems,
    manualRaw,
  };
}

class GlobalAiOverviewView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.activeTab = 'skills';
    this.searchQuery = '';
    this.filterMode = 'all';
    this.groupFilter = 'all';
    this.suiteFilter = 'all';
    this.data = null;
  }

  getViewType() {
    return VIEW_TYPE;
  }

  getDisplayText() {
    return 'Global AI 設定總覽';
  }

  getIcon() {
    return 'sliders';
  }

  async onOpen() {
    await this.reloadAndRender();
  }

  async reloadAndRender() {
    const file = this.app.vault.getAbstractFileByPath(TARGET_PATH);
    if (!(file instanceof TFile)) {
      this.contentEl.empty();
      const empty = this.contentEl.createDiv({ cls: 'gaio-empty' });
      empty.createEl('h3', { text: '找不到設定總覽檔案' });
      empty.createEl('p', { text: `請確認 ${TARGET_PATH} 是否存在，或先執行 sync_kb_overview.py。` });
      return;
    }
    const content = await this.app.vault.cachedRead(file);
    this.data = parseOverview(content);
    this.render();
  }

  render() {
    const root = this.contentEl;
    root.empty();
    root.addClass('gaio-root');

    if (!this.data) return;
    const {
      meta,
      skills,
      docs,
      scripts,
      intructionDocs,
      herdrItems,
      sandboxItems,
      claudeConfig,
      codexConfig,
      toolItems,
      archBullets,
      dirOverview,
      mechanisms,
      manualRaw,
    } = this.data;

    // Header
    const header = root.createDiv({ cls: 'gaio-header' });
    const titleWrap = header.createDiv({ cls: 'gaio-title-wrap' });
    titleWrap.createEl('h1', { text: 'Global AI 設定總覽' });
    const metaLine = titleWrap.createDiv({ cls: 'gaio-meta-line' });
    if (meta.agents_commit) {
      metaLine.createSpan({ cls: 'gaio-pill gaio-pill-accent', text: `commit ${meta.agents_commit}` });
    }
    if (meta.updated) {
      metaLine.createSpan({ cls: 'gaio-pill', text: `更新 ${meta.updated}` });
    }
    metaLine.createSpan({ cls: 'gaio-pill', text: '來源 ~/.agents/' });

    const actions = header.createDiv({ cls: 'gaio-actions' });
    const mdBtn = actions.createEl('button', { cls: 'gaio-btn', text: '編輯 Markdown' });
    mdBtn.addEventListener('click', () => this.plugin.openAsMarkdown());
    const copyBtn = actions.createEl('button', { cls: 'gaio-btn', text: '複製同步指令' });
    copyBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText('python3 ~/.agents/scripts/sync_kb_overview.py');
      new Notice('已複製同步指令');
    });
    const refreshBtn = actions.createEl('button', { cls: 'gaio-btn gaio-btn-primary', text: '重新整理' });
    refreshBtn.addEventListener('click', () => this.reloadAndRender());

    // Stats Grid
    const stats = root.createDiv({ cls: 'gaio-stats' });
    const sharedCount = skills.filter((s) => s.scope !== 'Codex 專用').length;
    const claudeSyncedCount = skills.filter((s) => s.claudeSynced).length;
    const codexOnlyCount = skills.filter((s) => s.scope === 'Codex 專用').length;

    const kpis = [
      { label: 'Skills 總數', value: String(skills.length), sub: `共用 ${sharedCount} · Codex ${codexOnlyCount}` },
      { label: 'Claude 白名單同步', value: String(claudeSyncedCount), sub: 'claude-skills.json' },
      { label: '文件與流程圖', value: String(docs.length + intructionDocs.length), sub: 'docs/ + intruction/' },
      { label: 'Herdr 與沙盒範本', value: String(herdrItems.length + sandboxItems.length), sub: 'herdr/ + sandbox-template/' },
      { label: '自動化腳本', value: String(scripts.length), sub: 'scripts/' },
    ];
    for (const kpi of kpis) {
      const card = stats.createDiv({ cls: 'gaio-stat-card' });
      card.createDiv({ cls: 'gaio-stat-label', text: kpi.label });
      card.createDiv({ cls: 'gaio-stat-value', text: kpi.value });
      card.createDiv({ cls: 'gaio-stat-sub', text: kpi.sub });
    }

    // Tabs
    const tabsBar = root.createDiv({ cls: 'gaio-tabs' });
    const docsTotal =
      docs.length + intructionDocs.length + herdrItems.length + sandboxItems.length + scripts.length;
    const tabDefs = [
      { id: 'skills', label: `Skills (${skills.length})` },
      { id: 'config', label: 'Config 與 Rules' },
      { id: 'docs', label: `文件、範本與腳本 (${docsTotal})` },
      { id: 'arch', label: '架構與機制' },
    ];
    for (const t of tabDefs) {
      const btn = tabsBar.createEl('button', {
        cls: `gaio-tab${this.activeTab === t.id ? ' is-active' : ''}`,
        text: t.label,
      });
      btn.addEventListener('click', () => {
        this.activeTab = t.id;
        this.render();
      });
    }

    const panel = root.createDiv({ cls: 'gaio-panel' });
    if (this.activeTab === 'skills') {
      this.renderSkillsTab(panel, skills);
    } else if (this.activeTab === 'config') {
      this.renderConfigTab(panel, claudeConfig, codexConfig, toolItems);
    } else if (this.activeTab === 'docs') {
      this.renderDocsTab(panel, docs, intructionDocs, herdrItems, sandboxItems, scripts);
    } else {
      this.renderArchTab(panel, archBullets, dirOverview, mechanisms, manualRaw);
    }
  }

  renderSkillsTab(panel, skills) {
    const toolbar = panel.createDiv({ cls: 'gaio-toolbar' });
    const search = toolbar.createEl('input', {
      cls: 'gaio-search',
      attr: { type: 'search', placeholder: '搜尋 Skill 名稱、用途、分類或來源…' },
    });
    search.value = this.searchQuery;

    const groups = Array.from(new Set(skills.map((s) => s.group))).sort();
    const select = toolbar.createEl('select', { cls: 'gaio-select' });
    select.createEl('option', { value: 'all', text: '全部分類' });
    for (const g of groups) {
      const opt = select.createEl('option', { value: g, text: g });
      if (this.groupFilter === g) opt.selected = true;
    }

    const chips = panel.createDiv({ cls: 'gaio-chips' });
    const filterDefs = [
      { id: 'all', label: '全部' },
      { id: 'claude', label: 'Claude 同步' },
      { id: 'not-claude', label: '未同步 Claude' },
      { id: 'codex-only', label: 'Codex 專用' },
    ];
    const listWrap = panel.createDiv({ cls: 'gaio-skill-list' });
    const countLabel = panel.createDiv({ cls: 'gaio-result-count' });
    panel.insertBefore(countLabel, listWrap);
    const suiteMap = buildSuiteMap(skills);
    const suiteSummary = new Map();
    for (const info of suiteMap.values()) {
      if (!suiteSummary.has(info.label)) suiteSummary.set(info.label, info);
    }
    const suiteList = Array.from(suiteSummary.values()).sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label)
    );
    if (this.suiteFilter !== 'all' && !suiteSummary.has(this.suiteFilter)) {
      this.suiteFilter = 'all';
    }

    const syncChipStates = () => {
      chips.querySelectorAll('.gaio-chip-mode').forEach((el) => {
        el.toggleClass('is-active', el.dataset.mode === this.filterMode);
      });
      chips.querySelectorAll('.gaio-chip-suite').forEach((el) => {
        el.toggleClass('is-active', el.dataset.suite === this.suiteFilter);
      });
    };

    const updateList = () => {
      listWrap.empty();
      const q = this.searchQuery.trim().toLowerCase();
      const filtered = skills.filter((s) => {
        const suite = suiteMap.get(s.name);
        if (this.filterMode === 'claude' && !s.claudeSynced) return false;
        if (this.filterMode === 'not-claude' && (s.claudeSynced || s.scope === 'Codex 專用')) return false;
        if (this.filterMode === 'codex-only' && s.scope !== 'Codex 專用') return false;
        if (this.groupFilter !== 'all' && s.group !== this.groupFilter) return false;
        if (this.suiteFilter !== 'all' && (!suite || suite.label !== this.suiteFilter)) return false;
        if (q) {
          const hay = `${s.name} ${s.purpose} ${s.group} ${s.source} ${suite ? suite.label : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      countLabel.setText(`顯示 ${filtered.length} / ${skills.length} 個 Skills`);
      if (filtered.length === 0) {
        listWrap.createDiv({ cls: 'gaio-empty-inline', text: '沒有符合條件的 Skill。' });
        return;
      }
      for (const s of filtered) {
        const row = listWrap.createDiv({ cls: 'gaio-skill-card' });
        const top = row.createDiv({ cls: 'gaio-skill-top' });
        top.createEl('code', { cls: 'gaio-skill-name', text: s.name });
        const badges = top.createDiv({ cls: 'gaio-badges' });
        const suite = suiteMap.get(s.name);
        if (suite) {
          const suiteBadge = badges.createEl('button', {
            cls: `gaio-badge gaio-badge-suite gaio-tone-${suite.tone}`,
            text: suite.label,
            attr: { type: 'button', title: `點擊篩選：${suite.source}（共 ${suite.count} 個）` },
          });
          suiteBadge.addEventListener('click', () => {
            this.suiteFilter = this.suiteFilter === suite.label ? 'all' : suite.label;
            syncChipStates();
            updateList();
          });
        }
        if (s.scope === 'Codex 專用') {
          badges.createSpan({ cls: 'gaio-badge gaio-badge-warn', text: 'Codex 專用' });
        } else if (s.claudeSynced) {
          badges.createSpan({ cls: 'gaio-badge gaio-badge-ok', text: 'Claude 同步' });
        } else {
          badges.createSpan({ cls: 'gaio-badge', text: '僅共用' });
        }
        row.createDiv({ cls: 'gaio-skill-purpose', text: s.purpose });
        const foot = row.createDiv({ cls: 'gaio-skill-foot' });
        foot.createSpan({ text: `分類：${s.group}` });
        const sourceWrap = foot.createSpan({ text: '來源：' });
        const sourceLink = resolveSourceLink(s.source);
        if (sourceLink) {
          sourceWrap.createEl('a', {
            cls: 'gaio-source-link external-link',
            text: sourceLink.text,
            attr: {
              href: sourceLink.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              title: sourceLink.url,
            },
          });
        } else {
          sourceWrap.appendText(s.source);
        }
        if (this.plugin.canReview(s.name)) {
          const review = foot.createEl('button', { cls: 'gaio-btn gaio-review', text: '健檢' });
          review.setAttr('aria-label', `選擇 AI 健檢 ${s.name}`);
          review.addEventListener('click', (event) => this.plugin.chooseReviewAgent(event, s.name));
        }
      }
    };

    for (const f of filterDefs) {
      const chip = chips.createEl('button', {
        cls: `gaio-chip gaio-chip-mode${this.filterMode === f.id ? ' is-active' : ''}`,
        text: f.label,
      });
      chip.dataset.mode = f.id;
      chip.addEventListener('click', () => {
        this.filterMode = f.id;
        if (f.id === 'all') this.suiteFilter = 'all';
        syncChipStates();
        updateList();
      });
    }

    if (suiteList.length > 0) {
      chips.createSpan({ cls: 'gaio-chip-sep', attr: { 'aria-hidden': 'true' } });
      for (const suite of suiteList) {
        const chip = chips.createEl('button', {
          cls: `gaio-chip gaio-chip-suite gaio-tone-${suite.tone}${this.suiteFilter === suite.label ? ' is-active' : ''}`,
          text: `${suite.label} (${suite.count})`,
          attr: { title: `來源：${suite.source}` },
        });
        chip.dataset.suite = suite.label;
        chip.addEventListener('click', () => {
          this.suiteFilter = this.suiteFilter === suite.label ? 'all' : suite.label;
          syncChipStates();
          updateList();
        });
      }
    }

    search.addEventListener('input', () => {
      this.searchQuery = search.value;
      updateList();
    });
    select.addEventListener('change', () => {
      this.groupFilter = select.value;
      updateList();
    });

    updateList();
  }

  renderConfigTab(panel, claudeConfig, codexConfig, toolItems) {
    const grid = panel.createDiv({ cls: 'gaio-config-grid' });

    const makeKvCard = (title, rows, cols) => {
      const card = grid.createDiv({ cls: 'gaio-section-card' });
      card.createEl('h3', { text: title });
      const table = card.createEl('table', { cls: 'gaio-table' });
      const thead = table.createEl('thead');
      const htr = thead.createEl('tr');
      for (const c of cols) htr.createEl('th', { text: c });
      const tbody = table.createEl('tbody');
      for (const vals of rows) {
        const tr = tbody.createEl('tr');
        for (const v of vals) {
          const td = tr.createEl('td');
          td.setText(v);
        }
      }
    };

    makeKvCard(
      'Claude Code（claude/settings.shared.json）',
      claudeConfig.map((r) => [r.section, r.key, r.value]),
      ['區塊', '鍵', '值 / 摘要']
    );
    makeKvCard(
      'Codex（codex/settings.shared.json）',
      codexConfig.map((r) => [r.section, r.key, r.value]),
      ['區塊', '鍵', '值']
    );
    makeKvCard(
      '工具專屬 Rules / Profiles / Hooks / Mods',
      toolItems.map((r) => [r.category, r.items]),
      ['類別', '項目']
    );
  }

  renderDocsTab(panel, docs, intructionDocs, herdrItems, sandboxItems, scripts) {
    const grid = panel.createDiv({ cls: 'gaio-config-grid' });

    const makeTableCard = (title, rows, cols, codeCols = [0]) => {
      const card = grid.createDiv({ cls: 'gaio-section-card' });
      card.createEl('h3', { text: title });
      if (rows.length === 0) {
        card.createDiv({ cls: 'gaio-empty-inline', text: '（目前無資料）' });
        return;
      }
      const table = card.createEl('table', { cls: 'gaio-table' });
      const thead = table.createEl('thead');
      const htr = thead.createEl('tr');
      for (const c of cols) htr.createEl('th', { text: c });
      const tbody = table.createEl('tbody');
      for (const vals of rows) {
        const tr = tbody.createEl('tr');
        vals.forEach((v, idx) => {
          const td = tr.createEl('td');
          if (codeCols.includes(idx)) {
            td.createEl('code', { text: v });
          } else {
            td.setText(v);
          }
        });
      }
    };

    makeTableCard(
      '共用規範與文件（~/.agents/docs/）',
      docs.map((d) => [d.name, d.purpose]),
      ['文件', '用途']
    );
    makeTableCard(
      '流程與說明文件（~/.agents/intruction/）',
      intructionDocs.map((d) => [d.name, d.kind, d.desc]),
      ['檔案', '類型', '說明']
    );
    makeTableCard(
      'Herdr 範本與客製化（~/.agents/herdr/）',
      herdrItems.map((h) => [h.category, h.name, h.target, h.desc]),
      ['類別', '項目', '部署位置', '說明'],
      [1, 2]
    );
    makeTableCard(
      '專案隔離沙盒範本（~/.agents/sandbox-template/）',
      sandboxItems.map((s) => [s.name, s.desc]),
      ['檔案', '用途']
    );
    makeTableCard(
      '自動化腳本（~/.agents/scripts/）',
      scripts.map((s) => [s.name, s.desc]),
      ['腳本', '說明']
    );
  }

  renderArchTab(panel, archBullets, dirOverview, mechanisms, manualRaw) {
    const stack = panel.createDiv({ cls: 'gaio-config-grid' });

    if (mechanisms.length > 0) {
      const mechSection = stack.createDiv({ cls: 'gaio-section-card' });
      mechSection.createEl('h3', { text: '核心安全、審查與自動化機制' });
      const mechGrid = mechSection.createDiv({ cls: 'gaio-mech-grid' });
      for (const m of mechanisms) {
        const item = mechGrid.createDiv({ cls: 'gaio-mech-card' });
        item.createDiv({ cls: 'gaio-mech-title', text: m.name.replace(/`/g, '') });
        item.createDiv({ cls: 'gaio-mech-trigger', text: `觸發：${m.trigger.replace(/`/g, '')}` });
        item.createDiv({ cls: 'gaio-mech-detail', text: m.detail.replace(/`/g, '') });
      }
    }

    if (dirOverview.length > 0) {
      const dirSection = stack.createDiv({ cls: 'gaio-section-card' });
      dirSection.createEl('h3', { text: '~/.agents/ 目錄全貌與責任分工' });
      const table = dirSection.createEl('table', { cls: 'gaio-table' });
      const thead = table.createEl('thead');
      const htr = thead.createEl('tr');
      for (const c of ['目錄 / 檔案', '責任與用途', '部署 / 使用方式']) {
        htr.createEl('th', { text: c });
      }
      const tbody = table.createEl('tbody');
      for (const d of dirOverview) {
        const tr = tbody.createEl('tr');
        tr.createEl('td').createEl('code', { text: d.path.replace(/`/g, '') });
        tr.createEl('td', { text: d.role.replace(/`/g, '') });
        tr.createEl('td', { text: d.deploy.replace(/`/g, '') });
      }
    }

    const card1 = stack.createDiv({ cls: 'gaio-section-card' });
    card1.createEl('h3', { text: '整體架構與同步原則' });
    const ul = card1.createEl('ul', { cls: 'gaio-list' });
    for (const b of archBullets) {
      ul.createEl('li', { text: b.replace(/\*\*/g, '').replace(/`/g, '') });
    }

    const card2 = stack.createDiv({ cls: 'gaio-section-card' });
    card2.createEl('h3', { text: '人工備註（同步時保留）' });
    const note = card2.createEl('pre', { cls: 'gaio-note-box' });
    note.setText(manualRaw || '（目前尚無人工備註）');
  }
}

module.exports = class GlobalAiOverviewPlugin extends Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new GlobalAiOverviewView(leaf, this));

    this.addRibbonIcon('sliders', '開啟 Global AI 設定總覽儀表板', () => {
      this.activateDashboard();
    });

    this.addCommand({
      id: 'open-global-ai-overview-dashboard',
      name: '開啟 Global AI 設定總覽儀表板',
      callback: () => this.activateDashboard(),
    });

    this.registerEvent(
      this.app.vault.on('modify', (file) => {
        if (file instanceof TFile && file.path === TARGET_PATH) {
          this.app.workspace.getLeavesOfType(VIEW_TYPE).forEach((leaf) => {
            if (leaf.view instanceof GlobalAiOverviewView) {
              leaf.view.reloadAndRender();
            }
          });
        }
      })
    );
  }

  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }

  // 名稱會放進終端機指令，只接受 Skill 的命名格式。
  canReview(skill) {
    return Platform.isDesktopApp && Platform.isMacOS && /^[A-Za-z0-9][\w.-]*$/.test(skill);
  }

  chooseReviewAgent(event, skill) {
    const menu = new Menu();
    menu.setUseNativeMenu(false);
    for (const agent of REVIEW_AGENTS) {
      menu.addItem((item) =>
        item
          .setTitle(`用 ${agent.name} 健檢`)
          .setIcon('terminal')
          .onClick(() => this.startReview(agent, skill))
      );
    }
    menu.showAtMouseEvent(event);
  }

  // 主畫面已有終端機時，在同一欄開新分頁，避免每次健檢都多切一欄。
  reviewLeaf() {
    const { workspace } = this.app;
    const existing = workspace
      .getLeavesOfType(TERMINAL_VIEW)
      .filter((leaf) => leaf.getRoot() === workspace.rootSplit)
      .pop();
    if (!existing) return workspace.getLeaf('split', 'vertical');
    workspace.setActiveLeaf(existing, { focus: false });
    return workspace.getLeaf('tab');
  }

  async startReview(agent, skill) {
    if (!this.app.plugins.enabledPlugins.has('terminal')) {
      new Notice('請先啟用 Terminal 外掛');
      return;
    }
    try {
      const fs = require('fs');
      const os = require('os');
      const path = require('path');
      const cwd = path.join(os.homedir(), '.agents');
      if (!fs.existsSync(path.join(cwd, 'skills/skill-review/SKILL.md'))) {
        new Notice('找不到 skill-review，請先更新 ~/.agents');
        return;
      }
      const ticket = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'skill-review-')), 'run');
      fs.writeFileSync(ticket, '');
      const leaf = this.reviewLeaf();
      await leaf.setViewState({
        type: TERMINAL_VIEW,
        active: true,
        state: {
          [TERMINAL_VIEW]: {
            cwd,
            focus: true,
            serial: null,
            profile: {
              type: 'integrated',
              name: `健檢 ${skill}`,
              executable: '/bin/zsh',
              args: ['-ilc', reviewScript(agent, skill, ticket)],
              platforms: { darwin: true },
              pythonExecutable: 'python3',
              followTheme: true,
              restoreHistory: false,
              rightClickAction: 'copyPaste',
              successExitCodes: ['0', 'SIGINT', 'SIGTERM'],
              terminalOptions: { documentOverride: null },
              useWin32Conhost: true,
            },
          },
        },
      });
      this.app.workspace.revealLeaf(leaf);
    } catch (error) {
      console.error('開啟健檢終端機失敗', error);
      new Notice(`無法開啟終端機：${error.message}`);
    }
  }

  async activateDashboard() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getLeaf(false);
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }

  async openAsMarkdown() {
    const file = this.app.vault.getAbstractFileByPath(TARGET_PATH);
    if (!(file instanceof TFile)) {
      new Notice(`找不到檔案：${TARGET_PATH}`);
      return;
    }
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    if (leaf.view instanceof MarkdownView) {
      this.app.workspace.revealLeaf(leaf);
    }
  }
};
