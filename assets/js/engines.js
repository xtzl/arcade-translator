/* ===========================================================
   翻译引擎层
   优先级：自定义大模型（OpenAI 兼容） > 浏览器内置 Translator API > MyMemory 免费接口
   任一环节失败自动降级，保证离线也有术语兜底
   =========================================================== */

window.LANGS = [
  { code: 'zh', label: '中文',       mm: 'zh-CN' },
  { code: 'en', label: 'English',    mm: 'en' },
  { code: 'ja', label: '日本語',      mm: 'ja' },
  { code: 'ko', label: '한국어',      mm: 'ko' },
  { code: 'es', label: 'Español',    mm: 'es' },
  { code: 'ru', label: 'Русский',    mm: 'ru' },
  { code: 'ar', label: 'العربية',    mm: 'ar' },
  { code: 'fr', label: 'Français',   mm: 'fr' },
  { code: 'de', label: 'Deutsch',    mm: 'de' },
  { code: 'pt', label: 'Português',  mm: 'pt' },
  { code: 'vi', label: 'Tiếng Việt', mm: 'vi' },
  { code: 'th', label: 'ไทย',        mm: 'th' },
  { code: 'id', label: 'Indonesia',  mm: 'id' }
];

window.Engines = (() => {
  const SETTINGS_KEY = 'arcade-translator.settings.v1';

  function getSettings() {
    try {
      return Object.assign(
        { baseUrl: '', apiKey: '', model: '', engine: 'auto' },
        JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
      );
    } catch (e) {
      return { baseUrl: '', apiKey: '', model: '', engine: 'auto' };
    }
  }

  function saveSettings(patch) {
    const next = Object.assign(getSettings(), patch);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    return next;
  }

  function mmCode(code) {
    const l = window.LANGS.find(x => x.code === code);
    return l ? l.mm : code;
  }

  /* ---------- 术语匹配 ---------- */
  function matchTerms(text, limit) {
    if (!text || !text.trim()) return [];
    const hits = [];
    const lower = text.toLowerCase();

    window.GLOSSARY.forEach(t => {
      let count = 0;
      if (t.zh && text.includes(t.zh)) {
        count = text.split(t.zh).length - 1;
      } else if (t.en) {
        // 英文按词边界匹配，避免 game 命中 gamepad
        const esc = t.en.toLowerCase()
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace(/\s*\/\s*/g, '[ /]');
        try {
          const re = new RegExp('(^|[^a-z0-9])' + esc + '($|[^a-z0-9])', 'i');
          if (re.test(lower)) count = 1;
        } catch (e) { /* 忽略异常正则 */ }
      }
      if (count > 0) hits.push(Object.assign({ count }, t));
    });

    // 长词优先，避免「模拟机」和「模拟机机台」同时列出的干扰
    hits.sort((a, b) => (b.zh || b.en).length - (a.zh || a.en).length);
    return limit ? hits.slice(0, limit) : hits;
  }

  /* ---------- 引擎 1：自定义大模型 ---------- */
  function buildSystemPrompt(from, to, terms) {
    const fromName = (window.LANGS.find(l => l.code === from) || {}).label || from;
    const toName = (window.LANGS.find(l => l.code === to) || {}).label || to;
    const termHint = terms.slice(0, 40)
      .map(t => `${t.zh}=${t.en}`).join('；');

    return `你是电玩城与家庭娱乐中心（FEC）行业的专业商务翻译，长期为中国设备厂商与国际客户之间的邮件、报价、售后沟通做翻译。

任务：把用户输入从${fromName}翻译成${toName}。

规则：
1. 行业术语必须准确。模拟机=simulator machine；彩票机（出奖票的机台）=redemption machine，不是 lottery machine；闸机=turnstile / access gate；淘气堡=indoor soft playground；安装调试=installation and commissioning；交货期（生产周期）=lead time。
2. 保持商务邮件的语气：专业、简洁、有礼，不卑不亢。
3. 保留原文的换行、编号、项目符号和 [方括号] 占位符。
4. 数字、型号、货币、单位原样保留。
5. 只输出译文本身，不要加解释、不要加引号、不要复述原文。
${termHint ? '6. 以下为本行业标准译法，遇到时必须采用：' + termHint : ''}`;
  }

  async function translateByAI(text, from, to, terms, settings) {
    const base = (settings.baseUrl || '').replace(/\/+$/, '');
    const url = /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + settings.apiKey
      },
      body: JSON.stringify({
        model: settings.model || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          { role: 'system', content: buildSystemPrompt(from, to, terms) },
          { role: 'user', content: text }
        ]
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`接口返回 ${res.status}${body ? '：' + body.slice(0, 120) : ''}`);
    }
    const data = await res.json();
    const out = data?.choices?.[0]?.message?.content;
    if (!out) throw new Error('接口未返回译文');
    return out.trim();
  }

  /* ---------- 引擎 2：浏览器内置 Translator API ---------- */
  function hasBuiltin() {
    return typeof self !== 'undefined' && 'Translator' in self;
  }

  async function builtinAvailability(from, to) {
    if (!hasBuiltin()) return 'unavailable';
    try {
      // 某些环境下 availability() 会一直挂起，加超时避免界面卡在「检测中」
      const probe = self.Translator.availability({
        sourceLanguage: mmCode(from),
        targetLanguage: mmCode(to)
      });
      const timeout = new Promise(res => setTimeout(() => res('unknown'), 1500));
      return await Promise.race([probe, timeout]);
    } catch (e) {
      return 'unavailable';
    }
  }

  async function translateByBuiltin(text, from, to) {
    const pair = { sourceLanguage: mmCode(from), targetLanguage: mmCode(to) };
    const translator = await self.Translator.create(pair);
    try {
      return (await translator.translate(text)).trim();
    } finally {
      if (translator && translator.destroy) translator.destroy();
    }
  }

  /* ---------- 引擎 3：MyMemory 免费接口 ---------- */
  // MyMemory 单次查询上限约 500 字节，中文一个字 3 字节，必须按字节切
  function byteLen(s) {
    return typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(s).length
      : encodeURIComponent(s).replace(/%[0-9A-F]{2}/gi, '_').length;
  }

  function splitByBytes(text, maxBytes) {
    const parts = [];
    let buf = '';
    // 先按句末标点和换行切开，尽量不破坏语义
    const pieces = text.split(/(\n\n+|[。！？；!?;\n])/).filter(p => p !== '');
    for (const p of pieces) {
      if (byteLen(buf + p) > maxBytes && buf.trim()) {
        parts.push(buf);
        buf = p;
      } else {
        buf += p;
      }
    }
    if (buf.trim()) parts.push(buf);

    // 单句依然超长的，按字符硬切
    const out = [];
    for (const p of parts) {
      let rest = p;
      while (byteLen(rest) > maxBytes) {
        let cut = Math.floor(maxBytes / 3);
        out.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      if (rest) out.push(rest);
    }
    return out.length ? out : [text];
  }

  function smartJoin(chunks) {
    return chunks.reduce((acc, cur) => {
      if (!acc) return cur;
      const needSpace = /[A-Za-z0-9,.;:)]$/.test(acc) && /^[A-Za-z0-9(]/.test(cur);
      return acc + (needSpace ? ' ' : '') + cur;
    }, '');
  }

  async function fetchJSON(url, ms) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, ms || 9000);
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) {
        const err = new Error('HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function translateByMyMemory(text, from, to) {
    const pair = `${mmCode(from)}|${mmCode(to)}`;
    const chunks = splitByBytes(text, 450);
    const out = [];

    for (let i = 0; i < chunks.length; i++) {
      const url = 'https://api.mymemory.translated.net/get?q=' +
        encodeURIComponent(chunks[i]) + '&langpair=' + encodeURIComponent(pair);

      let data = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          data = await fetchJSON(url, 10000);
          break;
        } catch (e) {
          lastErr = e;
          if (e.status === 429 || (e.status >= 500 && e.status < 600)) {
            await sleep(1500 * (attempt + 1) + Math.random() * 600);
            continue;
          }
          throw e;
        }
      }
      if (!data) throw lastErr || new Error('公共接口无响应');

      const t = data?.responseData?.translatedText || '';
      if (/MYMEMORY WARNING|QUOTA/i.test(t)) {
        throw new Error('公共接口今日额度已用完');
      }
      if (!t) throw new Error('公共接口未返回译文');
      out.push(t);

      // 控制请求节奏，避免连续请求被限流
      if (i < chunks.length - 1) await sleep(450);
    }
    return smartJoin(out).trim();
  }

  /* ---------- 引擎 4：备用通道（Google 直连端点，部分网络不可达） ---------- */
  async function translateByGoogleFree(text, from, to) {
    const sl = mmCode(from);
    const tl = mmCode(to);
    const chunks = splitByBytes(text, 1400);
    const out = [];
    for (const chunk of chunks) {
      const url = 'https://translate.googleapis.com/translate_a/single?client=gtx' +
        '&sl=' + encodeURIComponent(sl) +
        '&tl=' + encodeURIComponent(tl) +
        '&dt=t&q=' + encodeURIComponent(chunk);
      const data = await fetchJSON(url, 7000);
      const seg = (data && data[0] ? data[0] : [])
        .map(x => (x && x[0]) || '')
        .join('')
        .trim();
      if (!seg) throw new Error('备用通道未返回译文');
      out.push(seg);
    }
    return smartJoin(out).trim();
  }

  /* ---------- 统一入口 ---------- */
  async function translate(text, from, to, opts = {}) {
    const settings = getSettings();
    const terms = matchTerms(text, 40);
    const mode = opts.engine || settings.engine || 'auto';
    const tried = [];

    const useAI = () => settings.apiKey && settings.baseUrl;

    if (mode === 'ai' || (mode === 'auto' && useAI())) {
      if (!useAI()) throw new Error('尚未配置模型接口，请到「设置」填写 Base URL 与 API Key');
      const out = await translateByAI(text, from, to, terms, settings);
      return { text: out, engine: 'ai', terms, tried };
    }

    if (mode === 'builtin' || mode === 'auto') {
      const avail = await builtinAvailability(from, to);
      if (avail === 'available' || avail === 'downloadable' || avail === 'downloading') {
        try {
          const out = await translateByBuiltin(text, from, to);
          return { text: out, engine: 'builtin', terms, tried };
        } catch (e) {
          tried.push('浏览器本地引擎：' + e.message);
          if (mode === 'builtin') throw new Error('浏览器本地引擎失败：' + e.message);
        }
      } else if (mode === 'builtin') {
        throw new Error('当前浏览器不支持内置翻译模型，建议使用 Chrome / Edge 最新版');
      } else {
        tried.push('浏览器本地引擎不可用');
      }
    }

    if (mode === 'auto' || mode === 'free') {
      try {
        const out = await translateByMyMemory(text, from, to);
        return { text: out, engine: 'freemium', terms, tried };
      } catch (e) {
        tried.push('公共接口：' + e.message);
      }

      try {
        const out = await translateByGoogleFree(text, from, to);
        return { text: out, engine: 'freemium', terms, tried };
      } catch (e) {
        tried.push('备用通道：' + e.message);
        if (mode === 'free') throw new Error(tried.join('；'));
      }
    }

    throw new Error(tried.join('；') || '没有可用的翻译引擎');
  }

  return {
    translate,
    matchTerms,
    getSettings,
    saveSettings,
    hasBuiltin,
    builtinAvailability
  };
})();
