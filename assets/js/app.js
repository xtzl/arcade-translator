/* ===========================================================
   应用逻辑
   =========================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const CUSTOM_KEY = 'arcade-translator.customTerms.v1';
const state = {
  view: 'translate',
  from: 'zh',
  to: 'en',
  dirLocked: false,
  translating: false,
  reqId: 0,
  lastResult: null,
  glossCat: 'all',
  activePhrase: null
};

/* 只做中英互译 */
const LANG_LABEL = { zh: '中文', en: 'EN' };

/* ---------------- 工具 ---------------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

async function copyText(text) {
  if (!text) return toast('没有可复制的内容');
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('已复制'); }
    catch (_) { toast('复制失败，请手动选中'); }
    document.body.removeChild(ta);
  }
}

/* ---------------- 视图切换 ---------------- */
const VIEW_META = {
  translate: ['翻译工作台', '左边输中文出英文，输英文出中文 · 术语自动校准'],
  glossary:  ['行业术语库', '模拟机 · 彩票机 · 游乐设备 · 闸机门票 · 外贸物流'],
  phrases:   ['客服话术模板', '报价、交期、报修、投诉，改几个字就能发'],
  settings:  ['设置', '引擎配置与自定义术语']
};

function switchView(name, silent) {
  if (!VIEW_META[name]) return;
  state.view = name;
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  const [t, s] = VIEW_META[name];
  $('#viewTitle').textContent = t;
  $('#viewSub').textContent = s;
  $('.main').scrollTop = 0;
  if (!silent) history.replaceState(null, '', '#' + name);
}

/* ---------------- 语言方向（自动识别） ---------------- */
// 中文占比越高越可能是中文。latin/3 把英文字母折算到「字」的量级，
// 这样「这台 redemption machine 卡票」这类中英混排也能判对。
function detectLang(text) {
  const cjk = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  if (cjk === 0 && latin === 0) return null;
  if (cjk === 0) return 'en';
  if (latin === 0) return 'zh';
  return (cjk / (cjk + latin / 3)) >= 0.3 ? 'zh' : 'en';
}

function applyDirection(from, lock) {
  state.from = from;
  state.to = from === 'zh' ? 'en' : 'zh';
  if (lock !== undefined) state.dirLocked = lock;
  updateDirBadge();
}

function updateDirBadge() {
  const from = $('#dirFrom');
  const to = $('#dirTo');
  const mode = $('#dirMode');
  if (!from) return;
  from.textContent = LANG_LABEL[state.from];
  to.textContent = LANG_LABEL[state.to];
  mode.textContent = state.dirLocked ? '手动' : '自动';
  $('#dirBadge').classList.toggle('locked', state.dirLocked);
}

function autoDetectDirection(text) {
  if (state.dirLocked) return;
  const d = detectLang(text);
  if (d && d !== state.from) applyDirection(d);
}

/* ---------------- 自定义术语 ---------------- */
function loadCustomTerms() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch (e) { list = []; }
  list.forEach(t => {
    if (!window.GLOSSARY.some(g => g.zh === t.zh && g.en === t.en)) {
      window.GLOSSARY.push({ zh: t.zh, en: t.en, cat: 'custom', note: '自定义术语', custom: true });
    }
  });
  renderCustomList();
  $('#glossCount').textContent = window.GLOSSARY.length;
}

function saveCustomTerms(list) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

function getCustomTerms() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch (e) { return []; }
}

function renderCustomList() {
  const list = getCustomTerms();
  const box = $('#customList');
  if (!list.length) {
    box.innerHTML = '<p class="hint tiny" style="margin:0">还没有补充术语。</p>';
    return;
  }
  box.innerHTML = list.map((t, i) =>
    `<div class="custom-row"><b>${esc(t.zh)}</b><i>→</i><span>${esc(t.en)}</span>
      <button class="del" data-i="${i}" title="删除">×</button></div>`
  ).join('');
  $$('.del', box).forEach(b => b.onclick = () => {
    const arr = getCustomTerms();
    const removed = arr.splice(+b.dataset.i, 1)[0];
    saveCustomTerms(arr);
    window.GLOSSARY = window.GLOSSARY.filter(g => !(g.custom && g.zh === removed.zh && g.en === removed.en));
    $('#glossCount').textContent = window.GLOSSARY.length;
    renderCustomList();
    renderGlossary();
    toast('已删除');
  });
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/* ---------------- 术语渲染 ---------------- */
function renderTerms(terms) {
  const panel = $('#termPanel');
  if (!terms || !terms.length) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  $('#termCount').textContent = terms.length;
  $('#termChips').innerHTML = terms.map(t => `
    <span class="chip" data-zh="${esc(t.zh)}" data-en="${esc(t.en)}" title="${esc(t.note || '点击复制')}">
      ${t.note && t.note.includes('⚠️') ? '<i class="warn-dot"></i>' : ''}
      <b>${esc(t.zh)}</b><i>·</i><em>${esc(t.en)}</em>
    </span>`).join('');

  $$('.chip', $('#termChips')).forEach(c => {
    c.onclick = () => copyText(c.dataset.zh + ' / ' + c.dataset.en);
  });
}

function termsAsText(terms) {
  return terms.map(t => `${t.zh}\t${t.en}`).join('\n');
}

/* ---------------- 翻译 ---------------- */
function collectTermsList(terms) {
  return terms.map(t => `  ${t.zh} — ${t.en}`).join('\n');
}

function buildCopyText(text, terms) {
  if (!$('#appendTerms').checked || !terms || !terms.length) return text;
  return text + '\n\n—— Glossary / 术语对照 ——\n' + collectTermsList(terms.slice(0, 24));
}

async function doTranslate(isAuto) {
  const text = $('#srcText').value.trim();
  if (!text) {
    if (!isAuto) { toast('先输入要翻译的内容'); $('#srcText').focus(); }
    return;
  }
  // 手动点击时若上一单还在跑就等它；自动模式下允许打断重来
  if (state.translating && !isAuto) return;

  const myId = ++state.reqId;
  const from = state.from;
  const to = state.to;

  state.translating = true;
  const btn = $('#translateBtn');
  const noticeEl = $('#notice');
  const out = $('#outText');
  noticeEl.hidden = true;
  btn.disabled = true;
  btn.querySelector('span').textContent = '翻译中';

  if (isAuto && out.dataset.empty !== '1') {
    // 自动翻译保留上一版译文，避免闪屏
    $('#engineTag').textContent = '翻译中';
    $('#engineTag').className = 'engine-tag';
  } else {
    out.innerHTML = '<p class="placeholder">正在翻译…</p>';
    $('#engineTag').textContent = '处理中';
    $('#engineTag').className = 'engine-tag';
  }

  try {
    const result = await Promise.race([
      window.Engines.translate(text, from, to),
      new Promise((_, rej) => setTimeout(() => rej(new Error('请求超时（45 秒），可改用浏览器本地引擎或检查模型配置')), 45000))
    ]);

    if (myId !== state.reqId) return; // 已有更新的请求，丢弃本次结果

    state.lastResult = result;
    out.dataset.empty = '0';
    out.textContent = result.text;
    out.classList.add('is-done');
    $('#outCount').textContent = countChars(result.text) + ' 字';

    const tagMap = { ai: ['模型翻译', 'ai'], builtin: ['浏览器本地', 'builtin'], freemium: ['公共接口', 'freemium'] };
    const [label, cls] = tagMap[result.engine] || ['已翻译', ''];
    $('#engineTag').textContent = label;
    $('#engineTag').className = 'engine-tag ' + cls;

    renderTerms(result.terms);

    if (result.tried && result.tried.length && result.engine !== 'ai') {
      noticeEl.hidden = false;
      noticeEl.className = 'notice';
      noticeEl.textContent = '已自动降级：' + result.tried.join('；');
    }
  } catch (err) {
    if (myId !== state.reqId) return;

    const fallbackTerms = window.Engines.matchTerms(text, 24);
    out.dataset.empty = '0';
    out.classList.remove('is-done');
    out.innerHTML = fallbackTerms.length
      ? `<p class="placeholder">翻译引擎没有连通。以下是原文涉及的术语标准译法，可以先拿去用：</p>
         <div class="fallback-terms">${fallbackTerms.map(t =>
           `<div><b>${esc(t.zh)}</b><span>${esc(t.en)}</span></div>`).join('')}</div>`
      : '<p class="placeholder">翻译未完成</p>';

    $('#engineTag').textContent = '失败';
    $('#engineTag').className = 'engine-tag';
    noticeEl.hidden = false;
    noticeEl.className = 'notice err';

    let msg = err.message || '翻译失败，请稍后重试';
    if (/429|额度|QUOTA|限流/i.test(msg)) {
      msg = '公共免费接口今天的额度用完了（按 IP 计算，办公室共用网络更容易耗完）。两条路：① 到「设置」选 DeepSeek 填个 Key，几块钱能用很久；② 换最新版 Chrome / Edge 打开，走浏览器内置翻译。下面的术语对照可以先救急。';
    }
    noticeEl.textContent = msg;
    renderTerms(fallbackTerms.slice(0, 12));
  } finally {
    if (myId === state.reqId) {
      state.translating = false;
      btn.disabled = false;
      btn.querySelector('span').textContent = '翻译';
    }
  }
}

function countChars(t) {
  return (t || '').replace(/\s/g, '').length;
}

/* ---------------- 术语库 ---------------- */
function renderFilters() {
  const cats = [{ id: 'all', name: '全部' }].concat(window.GLOSSARY_CATS);
  $('#glossFilters').innerHTML = cats.map(c =>
    `<button class="pill ${state.glossCat === c.id ? 'active' : ''}" data-cat="${c.id}">${c.name}</button>`
  ).join('');
  $$('#glossFilters .pill').forEach(b => b.onclick = () => {
    state.glossCat = b.dataset.cat;
    renderFilters();
    renderGlossary();
  });
}

function catName(id) {
  const c = window.GLOSSARY_CATS.find(x => x.id === id);
  return c ? c.name : '自定义';
}

function renderGlossary() {
  const q = ($('#glossSearch').value || '').trim().toLowerCase();
  let list = window.GLOSSARY.filter(t => state.glossCat === 'all' || t.cat === state.glossCat);
  if (q) {
    list = list.filter(t =>
      t.zh.toLowerCase().includes(q) || t.en.toLowerCase().includes(q) ||
      (t.note || '').toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => a.zh.localeCompare(b.zh, 'zh'));

  const grid = $('#glossGrid');
  $('#glossEmpty').hidden = list.length > 0;

  grid.innerHTML = list.slice(0, 400).map(t => `
    <div class="gloss-item" data-zh="${esc(t.zh)}" data-en="${esc(t.en)}">
      <span class="gi-cat">${esc(catName(t.cat))}</span>
      <div class="gi-main">
        <span class="gi-zh">${esc(t.zh)}</span>
        <span class="gi-sep">/</span>
        <span class="gi-en">${esc(t.en)}</span>
      </div>
      ${t.note ? `<p class="gi-note ${t.note.includes('⚠️') ? 'warn' : ''}">${esc(t.note)}</p>` : ''}
    </div>`).join('');

  $$('.gloss-item', grid).forEach(el => {
    el.onclick = () => copyText(el.dataset.zh + ' / ' + el.dataset.en);
  });
}

/* ---------------- 话术 ---------------- */
function renderPhrases() {
  $('#phraseList').innerHTML = window.PHRASES.map((p, i) => `
    <button class="phrase-item" data-i="${i}">
      <strong>${esc(p.title)}</strong>
      <small>${esc(p.scene)} · ${p.tags.slice(0, 2).join(' / ')}</small>
    </button>`).join('');

  $$('.phrase-item').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    state.activePhrase = i;
    $$('.phrase-item').forEach(x => x.classList.toggle('active', x === b));
    renderPhraseDetail(i);
  });
}

function renderPhraseDetail(i) {
  const p = window.PHRASES[i];
  if (!p) return;
  $('#phraseDetail').innerHTML = `
    <div class="phrase-head">
      <div>
        <h2>${esc(p.title)}</h2>
        <div class="meta">
          <span>${esc(p.scene)}</span>
          ${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}
        </div>
      </div>
      <div class="row">
        <button class="mini" id="phToZh">载入翻译</button>
        <button class="mini" id="phCopyEn">复制英文</button>
      </div>
    </div>
    <div class="phrase-body">
      <div class="ph-block">
        <header><span>中文</span><button class="mini" id="phCopyZh">复制</button></header>
        <div class="ph-text">${esc(p.zh)}</div>
      </div>
      <div class="ph-block">
        <header><span>English</span><button class="mini" id="phCopyEn2">Copy</button></header>
        <div class="ph-text en">${esc(p.en)}</div>
      </div>
    </div>`;

  $('#phCopyZh').onclick = () => copyText(p.zh);
  $('#phCopyEn').onclick = () => copyText(p.en);
  $('#phCopyEn2').onclick = () => copyText(p.en);
  $('#phToZh').onclick = () => {
    $('#srcText').value = p.zh;
    switchView('translate');
    handleSrcInput();
    $('#srcText').focus();
    toast('已载入，正在翻译');
  };
}

/* ---------------- 设置 ---------------- */
const PRESETS = {
  deepseek:  { name: 'DeepSeek',  baseUrl: 'https://api.deepseek.com/v1',                          model: 'deepseek-flash' },
  moonshot:  { name: 'Kimi',      baseUrl: 'https://api.moonshot.cn/v1',                           model: 'moonshot-v1-8k' },
  zhipu:     { name: '智谱 GLM',  baseUrl: 'https://open.bigmodel.cn/api/paas/v4',                 model: 'glm-4-flash' },
  dashscope: { name: '通义千问',   baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',    model: 'qwen-plus' },
  openai:    { name: 'OpenAI',    baseUrl: 'https://api.openai.com/v1',                            model: 'gpt-4o-mini' }
};

function loadSettings() {
  const s = window.Engines.getSettings();
  $('#engineMode').value = s.engine || 'auto';
  $('#cfgBaseUrl').value = s.baseUrl || '';
  $('#cfgApiKey').value = s.apiKey || '';
  $('#cfgModel').value = s.model || '';

  // 回填服务商选择
  const hit = Object.keys(PRESETS).find(k => PRESETS[k].baseUrl === (s.baseUrl || '').replace(/\/+$/, ''));
  $('#presetProvider').value = hit || '';
}

async function refreshStatus() {
  const s = window.Engines.getSettings();
  const hasB = window.Engines.hasBuiltin();

  // 先渲染一版，避免异步探测期间界面空白
  paintStatus(s, hasB, 'unknown');

  let avail = 'unavailable';
  if (hasB) avail = await window.Engines.builtinAvailability(state.from, state.to);
  paintStatus(s, hasB, avail);
}

function paintStatus(s, hasB, avail) {
  const bLabel = !hasB ? '浏览器不支持'
    : ({ available: '可用', downloadable: '需下载模型', downloading: '下载中',
         unavailable: '不支持该语种', unknown: '状态未知' }[avail] || avail);

  $('#statusList').innerHTML = `
    <li>自定义模型<span class="badge ${s.apiKey && s.baseUrl ? 'ok' : 'no'}">${s.apiKey && s.baseUrl ? '已配置' : '未配置'}</span></li>
    <li>浏览器本地引擎<span class="badge ${avail === 'available' ? 'ok' : (hasB ? '' : 'no')}">${bLabel}</span></li>
    <li>公共免费接口<span class="badge">可用（有限额）</span></li>`;

  const pill = $('#enginePill');
  const text = $('#enginePillText');
  if (s.apiKey && s.baseUrl) {
    pill.className = 'engine-pill ok';
    text.textContent = '模型引擎';
  } else if (avail === 'available') {
    pill.className = 'engine-pill ok';
    text.textContent = '浏览器本地';
  } else {
    pill.className = 'engine-pill warn';
    text.textContent = '公共接口';
  }
}

/* ---------------- 事件绑定 ---------------- */
function bindEvents() {
  $$('.nav-item').forEach(b => b.onclick = () => switchView(b.dataset.view));

  // 方向徽章：未锁定时自动识别；点一下锁定并调转，再点恢复自动
  $('#dirBadge').onclick = () => {
    if (state.dirLocked) {
      state.dirLocked = false;
      autoDetectDirection($('#srcText').value);
      updateDirBadge();
      toast('已恢复自动识别');
    } else {
      applyDirection(state.to, true);
      toast('已锁定：' + LANG_LABEL[state.from] + ' → ' + LANG_LABEL[state.to]);
    }
  };

  $('#translateBtn').onclick = () => doTranslate(false);

  // 打开自动翻译时，立刻对现有内容跑一次
  $('#autoTranslate').onchange = () => {
    if ($('#autoTranslate').checked && $('#srcText').value.trim()) handleSrcInput();
  };

  $('#srcText').addEventListener('input', handleSrcInput);
  $('#srcText').addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); doTranslate(false); }
  });

  $('#clearBtn').onclick = () => {
    clearTimeout(autoTimer);
    state.reqId++;
    $('#srcText').value = '';
    updateSrcCount();
    $('#outText').innerHTML = '<p class="placeholder">译文会显示在这里</p>';
    $('#outText').dataset.empty = '1';
    $('#outText').classList.remove('is-done');
    $('#outCount').textContent = '0 字';
    $('#engineTag').textContent = '待翻译';
    $('#engineTag').className = 'engine-tag';
    $('#termPanel').hidden = true;
    $('#notice').hidden = true;
    state.lastResult = null;
  };

  $('#pasteBtn').onclick = async () => {
    try {
      const t = await navigator.clipboard.readText();
      $('#srcText').value = t;
      updateSrcCount();
      toast('已粘贴');
    } catch (e) {
      toast('浏览器未授权读取剪贴板，请直接 Ctrl+V');
      $('#srcText').focus();
    }
  };

  $('#copyBtn').onclick = () => {
    if (!state.lastResult) return toast('还没有译文');
    copyText(buildCopyText(state.lastResult.text, state.lastResult.terms));
  };

  $('#copyTermsBtn').onclick = () => {
    if (!state.lastResult || !state.lastResult.terms.length) return toast('没有识别到术语');
    copyText(termsAsText(state.lastResult.terms));
  };

  $('#speakBtn').onclick = () => {
    if (!state.lastResult) return toast('还没有译文');
    if (!('speechSynthesis' in window)) return toast('当前浏览器不支持朗读');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(state.lastResult.text);
    u.lang = (window.LANGS.find(l => l.code === state.to) || {}).mm || 'en';
    u.rate = 0.95;
    speechSynthesis.speak(u);
  };

  $('#sampleBtn').onclick = () => {
    $('#srcText').value = `您好，这台彩票机的出票口最近频繁卡票，客人反映兑奖时票根被撕断。我们检查过纸卷安装没有问题，怀疑是出票模块的传感器老化。设备还在保修期内，能否免费寄一套备件过来？另外我们场地新装了四台翼闸，需要把门票打印和小票打印机接到你们的收银系统，麻烦给一份接口对接说明。`;
    handleSrcInput();
    toast('已填入中文示例');
  };

  // 术语库
  let glossTimer;
  $('#glossSearch').addEventListener('input', () => {
    clearTimeout(glossTimer);
    glossTimer = setTimeout(renderGlossary, 120);
  });

  // 设置
  $('#presetProvider').onchange = e => {
    const p = PRESETS[e.target.value];
    if (!p) return;
    $('#cfgBaseUrl').value = p.baseUrl;
    $('#cfgModel').value = p.model;
    toast('已填入 ' + p.name + ' 默认配置，粘贴 Key 后保存');
    $('#cfgApiKey').focus();
  };

  $('#saveCfg').onclick = () => {
    window.Engines.saveSettings({
      engine: $('#engineMode').value,
      baseUrl: $('#cfgBaseUrl').value.trim(),
      apiKey: $('#cfgApiKey').value.trim(),
      model: $('#cfgModel').value.trim()
    });
    refreshStatus();
    toast('配置已保存');
  };

  $('#testCfg').onclick = async () => {
    const s = window.Engines.getSettings();
    if (!s.apiKey || !s.baseUrl) return toast('请先填写 Base URL 与 API Key');
    toast('正在测试…');
    try {
      const r = await window.Engines.translate('彩票机', state.from === 'zh' ? 'zh' : 'en', state.from === 'zh' ? 'en' : 'zh', { engine: 'ai' });
      toast('连接成功：' + r.text.slice(0, 22));
    } catch (e) {
      toast('测试失败：' + e.message.slice(0, 60));
    }
  };

  $('#addTerm').onclick = () => {
    const zh = $('#newZh').value.trim();
    const en = $('#newEn').value.trim();
    if (!zh || !en) return toast('中英文都要填');
    const list = getCustomTerms();
    list.unshift({ zh, en });
    saveCustomTerms(list);
    window.GLOSSARY.push({ zh, en, cat: 'custom', note: '自定义术语', custom: true });
    $('#glossCount').textContent = window.GLOSSARY.length;
    $('#newZh').value = '';
    $('#newEn').value = '';
    renderCustomList();
    renderGlossary();
    toast('已添加');
  };

  $('#exportTerms').onclick = () => {
    const all = window.GLOSSARY.map(t => `${t.zh}\t${t.en}\t${catName(t.cat)}\t${t.note || ''}`).join('\n');
    const blob = new Blob(['中文\tEnglish\t分类\t备注\n' + all], { type: 'text/tab-separated-values;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '电玩城术语库.tsv';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('已导出 TSV，可用 Excel 打开');
  };
}

function updateSrcCount() {
  const v = $('#srcText').value;
  $('#srcCount').textContent = countChars(v) + ' 字';
}

/* ---------------- 输入处理：识别方向 + 自动翻译 ---------------- */
let autoTimer;

function handleSrcInput() {
  const raw = $('#srcText').value;
  updateSrcCount();
  autoDetectDirection(raw);

  clearTimeout(autoTimer);
  if (!$('#autoTranslate').checked) return;

  const text = raw.trim();
  if (text.length < 2) return;

  autoTimer = setTimeout(() => {
    if (state.view !== 'translate') return;
    if ($('#srcText').value.trim() !== text) return; // 期间又改了，等下一次
    doTranslate(true);
  }, 1100);
}

/* ---------------- 配置导入（#cfg=base64） ---------------- */
function importConfigFromHash() {
  const m = location.hash.match(/^#cfg=(.+)$/);
  if (!m) return;

  let cfg = null;
  try {
    cfg = JSON.parse(atob(decodeURIComponent(m[1])));
  } catch (e) { cfg = null; }

  // 无论成败都清掉地址栏，避免 Key 留在历史记录里
  history.replaceState(null, '', location.pathname + location.search);

  if (!cfg || !cfg.apiKey) return;
  showCfgBanner(cfg);
}

function showCfgBanner(cfg) {
  const bar = document.createElement('div');
  bar.className = 'cfg-banner';
  bar.innerHTML = `
    <div class="cfg-info">
      <b>检测到一份翻译引擎配置</b>
      <span>${esc(cfg.baseUrl || '')} · ${esc(cfg.model || '')} · Key 末四位 ${esc(String(cfg.apiKey).slice(-4))}</span>
    </div>
    <div class="row">
      <button class="mini" id="cfgCancel">忽略</button>
      <button class="btn-primary" id="cfgApply">导入配置</button>
    </div>`;
  document.body.appendChild(bar);

  $('#cfgCancel', bar).onclick = () => bar.remove();
  $('#cfgApply', bar).onclick = () => {
    window.Engines.saveSettings({
      baseUrl: cfg.baseUrl || '',
      apiKey: cfg.apiKey || '',
      model: cfg.model || '',
      engine: cfg.engine || 'auto'
    });
    loadSettings();
    refreshStatus();
    bar.remove();
    toast('配置已导入，可以直接翻译了');
  };
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  applyDirection('zh');
  loadCustomTerms();
  loadSettings();
  bindEvents();
  renderFilters();
  renderGlossary();
  renderPhrases();
  refreshStatus();

  // 支持 #glossary / #phrases / #settings 直达
  const hash = (location.hash || '').replace('#', '');
  if (hash && VIEW_META[hash]) switchView(hash, true);

  // 支持 #cfg=<base64> 一次性导入引擎配置
  importConfigFromHash();

  // 预渲染第一个话术
  const first = $('.phrase-item');
  if (first) first.click();
});
