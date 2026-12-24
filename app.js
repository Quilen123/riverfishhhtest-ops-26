'use strict';

const KEY = 'riverfish-workstation-v1';
const APP_ID = 'riverfish-workstation';
const $ = id => document.getElementById(id);
const clone = value => JSON.parse(JSON.stringify(value));
const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const safeUrl = value => {
  try {
    const url = new URL(String(value || ''));
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
};
const isoDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const money = value => Number(value || 0).toLocaleString('zh-TW');
const fmt = value => value ? String(value).replace('T', ' ').slice(0, 16) : '未排定';
const statuses = { draft: '草稿', pending: '待排程', scheduled: '已排程', published: '已發布' };
const tabs = [
  ['today', '今日工作台'],
  ['content', '情境一｜內容產出'],
  ['competitors', '情境二｜同業海巡'],
  ['seasonal', '情境三｜時令與進價'],
  ['settings', '設定與同步']
];
const mobileLabels = { today: '今日', content: '內容', competitors: '同業', seasonal: '進貨', settings: '設定' };
const mobileIcons = {
  today: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  content: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 5 8-2 8 2-8 3-8-3Zm0 0v9l8 3 8-3V5M12 8v9" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  competitors: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6" stroke="currentColor" stroke-width="1.8"/><path d="m15 15 5 5M7 10h6M10 7v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  seasonal: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm3 0V6a4 4 0 0 1 8 0v2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
};

const DEFAULT_SETTINGS = {
  shopName: '川魚堂 藥膳火鍋',
  address: '新北市中和區自立路 58 巷 2 號',
  transport: '捷運秀朗橋站 2 號出口步行約 4 分鐘',
  hours: '17:00–01:00',
  closingDay: '週三公休',
  seats: 12,
  catName: '酒酒',
  petFriendly: '寵物友善，有店貓「酒酒」',
  story: '老師傅退休時，現任老闆利用休假學手藝接下湯底；寵物友善，有店貓「酒酒」。',
  soups: [
    { name: '養生藥膳', limit: 20 },
    { name: '大漢蒙古（奶香）', limit: 20 },
    { name: '天香麻辣（不用牛油）', limit: 20 }
  ],
  links: {
    website: 'https://jason155305.github.io/riverfish/',
    ichef: 'https://shop.ichefpos.com/store/mGwgwyVS/ordering',
    instagram: 'https://www.instagram.com/riverfishsugar/',
    facebook: 'https://www.facebook.com/riverfishsugar/',
    line: 'https://line.me/R/ti/p/%40625umctp',
    google: 'https://maps.app.goo.gl/PWsyeWEJpZTN7Xrx7',
    metaSuite: 'https://business.facebook.com/latest',
    lineOfficial: 'https://manager.line.biz/'
  },
  priceThreshold: 15,
  gasUrl: '',
  gasPasscode: ''
};

const SEASON_ROWS = [
  ['1', '菠菜|養生藥膳|冬季鮮甜，適合暖胃湯頭', '大白菜|養生藥膳|清甜耐煮，適合個人鍋', '胡蘿蔔|養生藥膳|佐色與自然甜味', '洋蔥|天香麻辣|提鮮不需額外牛油', '香菇|都適合|三種湯底都好搭配'],
  ['2', '菠菜|養生藥膳|冬季鮮甜', '大白菜|養生藥膳|清甜耐煮', '胡蘿蔔|養生藥膳|自然甜味', '白蘿蔔|大漢蒙古（奶香）|軟嫩吸湯', '洋蔥|天香麻辣|自然鮮味'],
  ['3', '春筍|天香麻辣|春季脆嫩', '菠菜|養生藥膳|鮮甜配藥膳湯底', '大白菜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮味', '香菇|都適合|三種湯底都好搭配'],
  ['4', '春筍|天香麻辣|春筍脆嫩', '豆苗|都適合|清爽綠意', '洋蔥|天香麻辣|自然鮮甜', '菠菜|養生藥膳|鮮嫩配藥膳湯底', '香菇|都適合|三種湯底都好搭配'],
  ['5', '豆苗|都適合|清爽綠意', '九層塔|天香麻辣|特殊香氣提味', '空心菜|都適合|清爽解膩', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配'],
  ['6', '空心菜|都適合|清爽解膩', '九層塔|天香麻辣|香氣提味', '冬瓜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配'],
  ['7', '空心菜|都適合|清爽解膩', '荷蘭豆|都適合|脆嫩綠意', '冬瓜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配'],
  ['8', '空心菜|都適合|清爽解膩', '荷蘭豆|都適合|脆嫩綠意', '冬瓜|養生藥膳|清甜耐煮', '九層塔|天香麻辣|香氣提味', '香菇|都適合|三種湯底都好搭配'],
  ['9', '洋蔥|天香麻辣|自然鮮甜', '白蘿蔔|大漢蒙古（奶香）|軟嫩吸湯', '大白菜|養生藥膳|清甜耐煮', '香菇|都適合|三種湯底都好搭配', '菠菜|養生藥膳|鮮嫩配藥膳湯底'],
  ['10', '白蘿蔔|大漢蒙古（奶香）|軟嫩吸湯', '大白菜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配', '胡蘿蔔|養生藥膳|佐色與甜味'],
  ['11', '白蘿蔔|大漢蒙古（奶香）|軟嫩吸湯', '大白菜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配', '胡蘿蔔|養生藥膳|佐色與甜味'],
  ['12', '白蘿蔔|大漢蒙古（奶香）|軟嫩吸湯', '大白菜|養生藥膳|清甜耐煮', '洋蔥|天香麻辣|自然鮮甜', '香菇|都適合|三種湯底都好搭配', '菠菜|養生藥膳|鮮嫩配藥膳湯底', '胡蘿蔔|養生藥膳|佐色與甜味']
];
const SEASON = SEASON_ROWS.map(([month, ...items]) => items.map((text, index) => {
  const [name, broth, benefit] = text.split('|');
  return { id: `season-${month}-${index}`, month: Number(month), name, broth, benefit, custom: false };
})).flat();

function blank() {
  return {
    app: APP_ID,
    version: 1,
    settings: clone(DEFAULT_SETTINGS),
    quotes: [],
    carries: { ingredients: [], ideas: [] },
    observations: [],
    bookmarks: [],
    posts: [],
    costs: [],
    checklist: [],
    seasonal: clone(SEASON),
    sampleMode: false,
    updatedAt: '',
    meta: { updatedAt: '', lastSyncAt: '', cloudUpdatedAt: '', syncError: '' }
  };
}

function text(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}
function nonNegative(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}
function object(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function records(value) {
  return Array.isArray(value) ? value.filter(item => object(item) && Object.keys(item).length) : [];
}
function normalize(input) {
  const base = blank();
  if (!object(input)) return base;
  const source = object(input.settings);
  const settings = { ...base.settings };
  for (const key of ['shopName', 'address', 'transport', 'hours', 'closingDay', 'catName', 'petFriendly', 'story', 'gasUrl', 'gasPasscode']) {
    settings[key] = text(source[key], base.settings[key]);
  }
  settings.seats = nonNegative(source.seats, base.settings.seats);
  settings.priceThreshold = nonNegative(source.priceThreshold, base.settings.priceThreshold);
  settings.links = { ...base.settings.links };
  for (const key of Object.keys(settings.links)) settings.links[key] = text(object(source.links)[key], base.settings.links[key]);
  settings.soups = Array.isArray(source.soups) && source.soups.length === 3
    ? source.soups.map((soup, index) => ({
      name: text(object(soup).name, base.settings.soups[index].name),
      limit: nonNegative(object(soup).limit, base.settings.soups[index].limit)
    }))
    : clone(base.settings.soups);

  const meta = object(input.meta);
  const updatedAt = text(meta.updatedAt) || text(input.updatedAt);
  const out = {
    ...base,
    settings,
    sampleMode: !!input.sampleMode,
    updatedAt,
    meta: {
      updatedAt,
      lastSyncAt: text(meta.lastSyncAt),
      cloudUpdatedAt: text(meta.cloudUpdatedAt),
      syncError: text(meta.syncError)
    }
  };
  const quoteInput = Array.isArray(input.quotes) ? input.quotes : input.reviews;
  out.quotes = records(quoteInput).map(item => ({
    id: text(item.id) || uid('quote'), text: text(item.text), tag: text(item.tag, '未分類'), createdAt: text(item.createdAt)
  }));
  const carries = object(input.carries);
  out.carries = {
    ingredients: records(carries.ingredients).map(item => ({
      id: text(item.id) || uid('carry'), title: text(item.title), name: text(item.name), note: text(item.note), createdAt: text(item.createdAt)
    })),
    ideas: records(carries.ideas).map(item => ({
      id: text(item.id) || uid('idea'), title: text(item.title), text: text(item.text), createdAt: text(item.createdAt)
    }))
  };
  const competitorData = object(input.competitors);
  const observationInput = Array.isArray(input.observations) ? input.observations
    : Array.isArray(input.competitors) ? input.competitors : competitorData.observations;
  out.observations = records(observationInput).map(item => ({
    id: text(item.id) || uid('observation'), text: text(item.text), note: text(item.note), createdAt: text(item.createdAt)
  }));
  const bookmarkInput = Array.isArray(input.bookmarks) ? input.bookmarks : competitorData.bookmarks;
  out.bookmarks = records(bookmarkInput).map(item => ({
    id: text(item.id) || uid('bookmark'), name: text(item.name), note: text(item.note), ig: text(item.ig), fb: text(item.fb), map: text(item.map)
  }));
  out.posts = records(input.posts).map(item => ({
    id: text(item.id) || uid('post'), title: text(item.title), platform: text(item.platform), content: text(item.content),
    slides: Array.isArray(item.slides) ? item.slides.map(slide => text(slide)) : [],
    status: Object.hasOwn(statuses, item.status) ? item.status : 'draft',
    scheduleDate: text(item.scheduleDate), createdAt: text(item.createdAt), updatedAt: text(item.updatedAt)
  }));
  const costInput = Array.isArray(input.costs) ? input.costs : input.priceLogs;
  out.costs = records(costInput).map(item => ({
    id: text(item.id) || uid('cost'), date: text(item.date), item: text(item.item), unit: text(item.unit, '份'),
    quantity: nonNegative(item.quantity), price: nonNegative(item.price), note: text(item.note), createdAt: text(item.createdAt)
  })).filter(item => item.item.trim());
  const checklistInput = Array.isArray(input.checklist) ? input.checklist : input.dailyChecks;
  out.checklist = records(checklistInput).map(item => ({
    id: text(item.id) || uid('check'), text: text(item.text), done: !!item.done, date: text(item.date, isoDate())
  }));
  out.seasonal = Array.isArray(input.seasonal)
    ? records(input.seasonal).map(item => ({
      id: text(item.id) || uid('season'), month: Math.min(12, Math.max(1, Math.trunc(nonNegative(item.month, 1)))),
      name: text(item.name), broth: text(item.broth, '都適合'), benefit: text(item.benefit), custom: !!item.custom
    })).filter(item => item.name.trim())
    : base.seasonal;
  return out;
}

let state = blank();
let currentTab = 'today';
let pendingCosts = [];
let costImportText = '';
let costImportError = '';
let selectedSeasonMonth = new Date().getMonth() + 1;
let editingSeasonId = '';
let canvasImage = null;
let canvasPage = 0;
let storageOK = true;
let loadError = '';
let needsInitialSave = false;
let parseMessage = '';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    needsInitialSave = !raw;
    state = raw ? normalize(JSON.parse(raw)) : blank();
  } catch (error) {
    state = blank();
    storageOK = false;
    loadError = `無法讀取先前的本機資料：${error.message}`;
  }
}
function save(touch = true) {
  if (touch) {
    const now = new Date().toISOString();
    state.meta.updatedAt = now;
    state.updatedAt = now;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOK = true;
    return true;
  } catch {
    storageOK = false;
    toast('無法寫入本機儲存，請改用 JSON 備份。', 'error');
    return false;
  }
}
function toast(message, type = '') {
  const element = document.createElement('div');
  element.className = `toast ${type === 'error' || type === 'success' ? type : ''}`;
  element.textContent = String(message);
  $('toasts').append(element);
  setTimeout(() => element.remove(), 4500);
}
function blobDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function copyText(value) {
  if (!value) {
    toast('目前沒有可複製的文字。', 'error');
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    toast('已複製。', 'success');
  } catch {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    toast(ok ? '已複製。' : '複製失敗，請手動選取。', ok ? 'success' : 'error');
  }
}
function openURL(value) {
  const url = safeUrl(value);
  if (!url) {
    toast('網址格式不正確。', 'error');
    return;
  }
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}
function showTab(tab) {
  if (!tabs.some(([id]) => id === tab)) return;
  currentTab = tab;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function priceGroups() {
  const groups = {};
  state.costs.forEach(cost => {
    const item = String(cost.item || '').trim();
    const unit = String(cost.unit || '份').trim() || '份';
    if (!item) return;
    const key = `${item.toLowerCase()}\u0000${unit.toLowerCase()}`;
    if (!groups[key]) groups[key] = { key, item, unit, records: [] };
    groups[key].records.push(cost);
  });
  Object.values(groups).forEach(group => {
    group.records.sort((a, b) => `${a.date || ''}${a.createdAt || ''}`.localeCompare(`${b.date || ''}${b.createdAt || ''}`));
    group.latest = group.records.at(-1);
    group.previous = group.records.at(-2);
    group.change = group.previous && Number(group.previous.price) > 0
      ? (Number(group.latest.price) - Number(group.previous.price)) / Number(group.previous.price) * 100
      : null;
  });
  return Object.values(groups).sort((a, b) => a.item.localeCompare(b.item, 'zh-TW'));
}
const alertCount = () => priceGroups().filter(group => group.change !== null && group.change > Number(state.settings.priceThreshold)).length;
function thisWeek(value) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return date >= start && date < end;
}
function shopFacts() {
  const settings = state.settings;
  return `${settings.shopName}，${settings.address}（${settings.transport}）。營業 ${settings.hours}，${settings.closingDay}。單店含吧台約 ${settings.seats} 座，提供外帶。主打自熬湯底個人鍋與個人鴛鴦鍋：${settings.soups.map(soup => `${soup.name}每日各限量 ${soup.limit} 鍋`).join('、')}。品牌故事：${settings.story}`;
}
function materials() {
  const quotes = state.quotes.map(item => `- [${item.tag}] ${item.text}`).join('\n');
  const ingredients = state.carries.ingredients.map(item => `- ${item.title || item.name}：${item.note || ''}`).join('\n');
  const ideas = state.carries.ideas.map(item => `- ${item.title}：${item.text}`).join('\n');
  return `好評金句：\n${quotes || '（無）'}\n新食材／成本素材：\n${ingredients || '（無）'}\n同業活動點子：\n${ideas || '（無）'}`;
}
function weeklyPrompt() {
  const platforms = [...document.querySelectorAll('#platforms input:checked')].map(input => input.value);
  if (!platforms.length) {
    toast('至少勾選一個平台與格式。', 'error');
    return '';
  }
  const prompt = `你是${state.settings.shopName}的店長文案助理，請用有溫度、接地氣、不油膩的繁體中文，像店長 Jason 真心分享，不要廣告腔。\n\n【店家真實資料】\n${shopFacts()}\n\n【本週主題】${$('weeklyTheme').value.trim() || '深夜暖胃與限量湯底'}\n【要製作的平台與格式】${platforms.join('、')}\n【輪播張數】${$('slideCount').value} 張\n\n【可使用素材，不可編造其他事實】\n${materials()}\n\n【創作限制】主打陌生客認識與到店，不打價格戰、不誇大療效、不編造客人評論；不要增加老闆一人備料負擔；不要把限量寫成無限供應；LINE 老客回流請提醒注意免費帳號每月群發額度。\n\n請一次完成所有選擇的格式，不要分次詢問。嚴格輸出以下 ASCII 分隔格式：\n===POST===\n平台：平台名稱\n標題：貼文標題\n內容：完整貼文\n===SLIDE===\n頁次：1\n大標：...\n副標：...\n===POST===\n平台：下一個平台\n標題：...\n內容：...`;
  $('weeklyPrompt').textContent = prompt;
  $('weeklyPrompt').hidden = false;
  return prompt;
}

function parsePostChunk(chunk, index) {
  const lines = chunk.replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean);
  const get = label => {
    const line = lines.find(item => item.startsWith(`${label}：`) || item.startsWith(`${label}:`));
    if (!line) return '';
    const position = line.includes('：') ? line.indexOf('：') + 1 : line.indexOf(':') + 1;
    return line.slice(position).trim();
  };
  const title = get('標題') || `本週貼文 ${index + 1}`;
  const platform = get('平台') || 'IG輪播';
  let content = get('內容');
  if (!content) {
    const start = lines.findIndex(line => /^(標題|內容)[：:]/.test(line));
    content = lines.slice(start + 1).filter(line => !/^(平台|標題|頁次|大標|副標)[：:]/.test(line)).join('\n');
  } else {
    const start = lines.findIndex(line => /^(內容)[：:]/.test(line));
    const following = lines.slice(start + 1).filter(line => !/^(平台|標題|頁次|大標|副標)[：:]/.test(line));
    content = [content, ...following].filter(Boolean).join('\n');
  }
  return {
    id: uid('post'), title, platform, content,
    slides: [], status: 'draft', scheduleDate: '',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
}
function parsePosts(raw) {
  const normalized = String(raw || '').replace(/\r/g, '').replace(/^\s*===POST===\s*$/gm, '\n===POST===\n').replace(/^\s*===SLIDE===\s*$/gm, '\n===SLIDE===\n');
  const chunks = normalized.split(/===POST===/).map(part => part.trim()).filter(Boolean);
  return (chunks.length ? chunks : [normalized.trim()]).filter(Boolean).map((chunk, index) => {
    const parts = chunk.split(/===SLIDE===/).map(part => part.trim()).filter(Boolean);
    const post = parsePostChunk(parts.shift() || '', index);
    post.slides = parts.map(part => {
      const lines = part.split('\n').map(line => line.trim()).filter(Boolean);
      const get = label => {
        const line = lines.find(item => item.includes(label));
        return line ? line.split(/[：:]/).slice(1).join('：').trim() : '';
      };
      return [get('大標'), get('副標')].filter(Boolean).join('\n') || part;
    }).filter(Boolean);
    return post;
  });
}
function parseNumber(value) {
  return Number(String(value ?? '').replace(/[$,\s]/g, '').replace(/元/g, ''));
}
function parseCSV(value) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  const input = String(value || '').replace(/^\uFEFF/, '');
  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (char === '"') {
      if (quoted && input[index + 1] === '"') { cell += '"'; index++; }
      else quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell); cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[index + 1] === '\n') index++;
      row.push(cell);
      if (row.some(item => item.trim())) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('CSV 引號未完整閉合。');
  row.push(cell);
  if (row.some(item => item.trim())) rows.push(row);
  return rows;
}
function parseCostRows(text) {
  const rows = parseCSV(text);
  return rows.map(cells => {
    const cleanCells = cells.map(item => item.trim());
    if (!cleanCells.length || cleanCells.every(item => !item) || cleanCells.every(item => /^[-\s]*$/.test(item))) return null;
    if (cleanCells.length < 5 || /^(日期|date)$/i.test(cleanCells[0]) || /^(品項|item)$/i.test(cleanCells[1])) return null;
    const match = cleanCells[0].match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})/);
    const date = match ? `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}` : '';
    const item = cleanCells[1], unit = cleanCells[2] || '份';
    const quantityText = cleanCells[3], priceText = cleanCells[4];
    const quantity = parseNumber(quantityText), price = parseNumber(priceText);
    if (!item || !quantityText.trim() || !priceText.trim() || !Number.isFinite(quantity) || !Number.isFinite(price) || quantity < 0 || price < 0) throw new Error(`這一行格式或數字無法辨識：${cleanCells.join(', ')}`);
    const exportedCreatedAt = cleanCells.length >= 7 && /^\d{4}-\d{2}-\d{2}T/.test(cleanCells[6]) ? cleanCells[6] : new Date().toISOString();
    const note = cleanCells.length >= 7 ? cleanCells[5] : cleanCells.slice(5).join(' ').trim();
    return { id: uid('cost'), date, item, unit, quantity, price, note, createdAt: exportedCreatedAt };
  }).filter(Boolean);
}
function parseCostLine(line) {
  const rows = parseCostRows(line);
  if (rows.length !== 1) throw new Error('每一筆資料請使用一列 CSV。');
  return rows[0];
}
function csv(rows, headers, name) {
  const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const value = '\uFEFF' + [headers.map(quote).join(','), ...rows.map(row => row.map(quote).join(','))].join('\r\n');
  blobDownload(new Blob([value], { type: 'text/csv;charset=utf-8' }), name);
}
function ics(post) {
  if (!post?.scheduleDate) throw new Error('請先填寫預定發文時間。');
  const start = new Date(post.scheduleDate);
  if (Number.isNaN(start.getTime())) throw new Error('發文時間格式不正確。');
  if (start.getTime() < Date.now() - 60000) throw new Error('不能為已過去的時間產生提醒。');
  const end = new Date(start.getTime() + 1800000);
  const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escape = value => String(value).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Riverfish Workstation//ZH-TW', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${post.id}@riverfish.local`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${escape(`發文提醒｜${post.title}`)}`, `DESCRIPTION:${escape(`${post.platform}\n\n${post.content}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:川魚堂貼文發文提醒', 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

const GAS = `function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ok:false,error:'同步忙碌，請稍後再試'});
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const passcode = PropertiesService.getScriptProperties().getProperty('PASSCODE');
    if (!passcode || body.passcode !== passcode) return json_({ok:false,error:'密語錯誤或尚未設定'});
    if (!['ping', 'push', 'pull'].includes(body.action)) return json_({ok:false,error:'不支援的 action'});
    if (body.action === 'ping') return json_({ok:true,message:'GAS 連線正常'});
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheets().find(s => s.getName() === 'Riverfish 備份');
    if (!sheet) sheet = ss.insertSheet('Riverfish 備份');
    if (body.action === 'push') {
      if (!body.data || typeof body.data !== 'object') return json_({ok:false,error:'push 需要完整 JSON data'});
      const updatedAt = body.data.updatedAt || (body.data.meta && body.data.meta.updatedAt) || new Date().toISOString();
      sheet.clear();
      const rows = [['riverfish_backup', updatedAt], ['json', JSON.stringify(body.data)]];
      sheet.getRange(1, 1, rows.length, 2).setValues(rows);
      return json_({ok:true,updatedAt});
    }
    const values = sheet.getDataRange().getValues();
    const row = values.find(r => r[0] === 'json');
    if (!row) return json_({ok:false,error:'試算表尚無備份'});
    const data = JSON.parse(row[1]);
    const backupRow = values.find(r => r[0] === 'riverfish_backup');
    const updatedAt = data.updatedAt || (data.meta && data.meta.updatedAt) || (backupRow && backupRow[1]) || '';
    return json_({ok:true,data,updatedAt});
  } catch (err) {
    return json_({ok:false,error:String(err)});
  } finally {
    lock.releaseLock();
  }
}
function doGet() {
  return json_({ok:true,message:'Riverfish GAS 已部署'});
}
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheets().some(s => s.getName() === 'Riverfish 備份')) ss.insertSheet('Riverfish 備份');
  console.log('已建立備份工作表。請在專案設定→腳本屬性新增 PASSCODE，再部署 Web App。');
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;

function viewHeader() {
  const titles = {
    today: ['今日工作台', '把今日該做的事縮小到可完成的三件事。'],
    content: ['情境一｜內容產出、壓字與排程', '以陌生客觸及為主，不是一味打價格戰。'],
    competitors: ['情境二｜同業海巡書籤與活動轉化', '親自看、合法貼上、再轉成不增加負擔的點子。'],
    seasonal: ['情境三｜時令換菜與送貨單進價追蹤', '以實際送貨單為準，不使用不明批發價。'],
    settings: ['設定、雲端同步與免費維護', '設定只存本機；雲端是選填，不是註冊必要條件。']
  };
  const [title, description] = titles[currentTab];
  return `<div class="head"><div><div class="eyebrow">Riverfish Workstation</div><h2>${title}</h2><p>${description}</p></div><button class="btn secondary" data-go="${currentTab === 'settings' ? 'today' : 'settings'}">${currentTab === 'settings' ? '回到工作台' : '調整店家設定'}</button></div>`;
}

function viewToday() {
  const settings = state.settings;
  const pending = state.posts.filter(post => thisWeek(post.scheduleDate) && ['pending', 'scheduled'].includes(post.status)).length;
  const metrics = [
    [pending, '本週待發貼文數', '待排程與已排程'],
    [state.quotes.length, '已收錄好評金句數', '手動收錄，不自動爬 Google'],
    [alertCount(), '近期漲價警戒食材', '依最近兩筆相同品項與單位單價'],
    [state.observations.length, '待轉化同業靈感', '觀察紀錄都可轉成點子']
  ];
  const recent = [
    ...state.carries.ingredients.map(item => ({ ...item, kind: 'ingredient' })),
    ...state.carries.ideas.map(item => ({ ...item, kind: 'idea' }))
  ].slice(-4).reverse();
  const checklist = state.checklist.filter(item => item.date === isoDate());
  return `${viewHeader()}
    <div class="metrics">${metrics.map(([number, label, hint]) => `<div class="metric"><div class="label">${label}</div><div class="num">${number}</div><div class="hint">${hint}</div></div>`).join('')}</div>
    <div class="grid2">
      <article class="card business"><div class="eyebrow">Riverfish · 中和自立路</div><h3>${esc(settings.shopName)}</h3><dl><dt>地址</dt><dd>${esc(settings.address)}</dd><dt>交通</dt><dd>${esc(settings.transport)}</dd><dt>營業</dt><dd>${esc(settings.hours)}｜${esc(settings.closingDay)}</dd><dt>規模</dt><dd>單店｜含吧台約 ${esc(settings.seats)} 座｜${esc(settings.petFriendly)}</dd></dl><p class="small muted">${esc(settings.story)}</p><div>${settings.soups.map(soup => `<span class="tag">${esc(soup.name)}｜每日限量 ${esc(soup.limit)} 鍋</span>`).join('')}</div><p class="tiny muted">可透過上方公開連結前往 Google 地圖、IG、FB、Threads、LINE 官方帳號與 iCHEF 點餐；動態統計不寫死。</p></article>
      <article class="card"><h3>三情境串聯進度</h3><p class="small muted">先蒐集新菜或成本變化，再整理同業點子；最後一次整合 Prompt 給 Claude。</p><div class="flow"><span class="flow-step">情境三｜新食材／菜價</span><span class="flow-arrow">＋</span><span class="flow-step">情境二｜同業觀察</span><span class="flow-arrow">→</span><span class="flow-step">情境一｜整週貼文</span></div><p class="small">目前待帶入 ${state.carries.ingredients.length} 項食材／成本與 ${state.carries.ideas.length} 個同業點子。</p><div class="btnrow"><button class="btn primary" data-go="content">帶入素材產製貼文</button><button class="btn secondary" data-go="seasonal">新增進貨紀錄</button><button class="btn secondary" data-go="competitors">新增同業觀察</button></div>${recent.length ? recent.map(item => `<div class="record small"><strong>${esc(item.title || item.name)}</strong><p>${esc(item.note || item.text || '')}</p><span class="tag">${item.kind === 'ingredient' ? '情境三素材' : '情境二點子'}</span></div>`).join('') : '<p class="small muted">尚無跨情境素材，先至情境三或情境二新增。</p>'}</article>
    </div>
    <article class="card"><div class="head"><div><h3>當日工作打勾</h3><p class="small muted">只保存於本機，可自訂項目與日期。</p></div><button class="btn ghost small" data-action="reset-checklist">重設今日清單</button></div><form id="checklistForm" class="formgrid"><label class="field"><span>待辦事項</span><input id="checklistInput" required maxlength="100" placeholder="例如：清理吧台、拍一張酒酒照片"></label><label class="field"><span>日期</span><input id="checklistDate" type="date" value="${isoDate()}" required></label><div class="full"><button class="btn secondary">加入</button></div></form>${checklist.length ? checklist.map(item => `<label class="record" style="display:flex;align-items:center;gap:10px"><input type="checkbox" data-check="${esc(item.id)}" ${item.done ? 'checked' : ''}><span style="${item.done ? 'text-decoration:line-through' : ''}">${esc(item.text)}</span><button type="button" class="btn ghost small" data-action="delete-check" data-id="${esc(item.id)}" style="margin-left:auto">刪除</button></label>`).join('') : '<div class="empty"><strong>今天先完成一件小事</strong>在上方輸入自訂項目，打勾保存於本機。</div>'}</article>
    <article class="card"><h3>今日小提醒</h3><p>營業 ${esc(settings.hours)}，${esc(settings.closingDay)}。所有「已發布」都要由老闆在對應平台手動確認，本工具不會假裝代發。</p></article>`;
}

function postCard(post) {
  return `<article class="record"><div class="record-head"><div><h4>${esc(post.title || '未命名貼文')}</h4><div>${esc(post.platform || '未選平台')} <span class="tag ${post.status === 'published' ? 'green' : ''}">${esc(statuses[post.status] || post.status)}</span>${post.scheduleDate ? `<span class="tag">${esc(fmt(post.scheduleDate))}</span>` : ''}</div></div><button class="btn ghost small" data-action="edit-post" data-id="${esc(post.id)}">編輯</button></div><p>${esc(post.content || '（尚無內容）')}</p>${post.slides?.length ? `<p class="small">輪播頁次：${post.slides.map((slide, index) => `<span class="tag">${index + 1}. ${esc(slide)}</span>`).join('')}</p>` : ''}<div class="btnrow"><button class="btn secondary small" data-action="copy-post" data-id="${esc(post.id)}">複製全文</button><button class="btn secondary small" data-action="threads-post" data-id="${esc(post.id)}">開 Threads 並帶入文字</button><button class="btn secondary small" data-action="open-meta">前往 Meta</button><button class="btn secondary small" data-action="open-line">前往 LINE 後台</button><button class="btn secondary small" data-action="ics-post" data-id="${esc(post.id)}">下載 .ics 提醒</button><button class="btn secondary small" data-action="status-post" data-id="${esc(post.id)}">切換狀態</button><button class="btn danger small" data-action="delete-post" data-id="${esc(post.id)}">刪除</button><button class="btn secondary small" data-action="canvas-post" data-id="${esc(post.id)}">帶入製圖器</button></div></article>`;
}

function viewContent() {
  const tags = [...new Set(state.quotes.map(item => item.tag))];
  return `${viewHeader()}
    <div class="notice">推薦流程：把整週素材一起交給 <strong>Claude 免費版</strong>；送貨單辨識與長篇同業摘要交給 <strong>Gemini 免費版</strong>。本工具只產生可手動複製的 Prompt，不會自動呼叫 AI。</div>
    <article class="card"><h3>素材整合區</h3><div class="grid3"><div><h4>Google 好評金句庫</h4><p class="tiny muted">不能免費自動爬 Google 評論，請依服務條款貼上自己能合法查看的文字。</p><p><strong>${state.quotes.length}</strong> 則金句</p><div>${tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}</div>${state.quotes.length ? state.quotes.map(item => `<div class="record small"><p>${esc(item.text)}</p><button class="btn ghost small" data-action="delete-quote" data-id="${esc(item.id)}">移除</button></div>`).join('') : ''}</div><div><h4>新食材／成本素材</h4>${state.carries.ingredients.length ? state.carries.ingredients.map(item => `<div class="record small"><strong>${esc(item.title || item.name)}</strong><p>${esc(item.note || '')}</p><button class="btn ghost small" data-action="remove-carry" data-kind="ingredients" data-id="${esc(item.id)}">移除素材</button></div>`).join('') : '<p class="small muted">尚無素材。從情境三的食材或成本紀錄一鍵帶入。</p>'}</div><div><h4>同業活動點子</h4>${state.carries.ideas.length ? state.carries.ideas.map(item => `<div class="record small"><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p><button class="btn ghost small" data-action="remove-carry" data-kind="ideas" data-id="${esc(item.id)}">移除素材</button></div>`).join('') : '<p class="small muted">尚無同業點子。從情境二的觀察紀錄轉化後帶入。</p>'}</div></div><div class="btnrow"><button class="btn secondary" data-action="toggle-quote-form">貼上文字快速新增</button><button class="btn secondary" data-action="toggle-batch-quote">批次匯入金句</button></div><form id="quoteForm" class="formgrid" hidden><label class="field"><span>好評文字</span><textarea name="text" required></textarea></label><label class="field"><span>分類標籤</span><select name="tag"><option>湯底</option><option>酒酒</option><option>深夜暖胃</option><option>個人鴛鴦鍋</option></select></label><div class="full"><button class="btn primary">儲存金句</button></div></form><form id="batchQuoteForm" class="formgrid" hidden><label class="field full"><span>每行一則好評文字</span><textarea name="text" required placeholder="第一則好評\n第二則好評"></textarea></label><label class="field"><span>統一分類標籤</span><select name="tag"><option>湯底</option><option>酒酒</option><option>深夜暖胃</option><option>個人鴛鴦鍋</option></select></label><div class="full"><button class="btn primary">批次儲存金句</button></div></form></article>
    <article class="card"><h3>本週批次省額度 Prompt</h3><p class="small muted">勾選要製作的平台與格式；預設推薦 IG Reels／輪播。</p><div class="platforms" id="platforms"><label><input type="checkbox" value="IG Reels 腳本" checked>IG Reels 腳本</label><label><input type="checkbox" value="IG 輪播 Slide 1–5" checked>IG 輪播 Slide 1–5</label><label><input type="checkbox" value="FB 在地社團貼文">FB 在地社團貼文</label><label><input type="checkbox" value="Threads 深夜短文">Threads 深夜短文</label><label><input type="checkbox" value="LINE 老客回流推播">LINE 老客回流推播</label></div><p class="tiny muted">LINE 官方帳號免費方案有訊息與群發額度限制，請先查看帳號現況。</p><div class="formgrid"><label class="field"><span>本週主題（選填）</span><input id="weeklyTheme" maxlength="100" placeholder="例如：天香麻辣與店貓酒酒"></label><label class="field"><span>輪播張數（1–5）</span><select id="slideCount"><option>5</option><option selected>4</option><option>3</option><option>2</option><option>1</option></select></label></div><div class="btnrow"><button class="btn primary" data-action="weekly-prompt">產生可手動複製的 Prompt</button><button class="btn secondary" data-action="copy-prompt">複製現有 Prompt</button></div><pre id="weeklyPrompt" hidden></pre><details><summary>固定分隔格式說明</summary><p class="small">建議使用 <code>===POST===</code> 分隔多篇貼文，並以 <code>===SLIDE===</code> 分隔輪播頁次。</p></details></article>
    <article class="card"><h3>回填與解析區</h3><p class="small muted">貼上 Claude 回覆後可一次解析並存成草稿。</p><textarea id="aiParseInput" placeholder="貼上 AI 內容，例如以 ===POST=== 分隔多篇貼文"></textarea><div class="btnrow"><button class="btn primary" data-action="parse-ai">解析並存成草稿</button><button class="btn secondary" data-action="save-ai">單篇存成草稿</button></div><div id="parsePreview">${parseMessage ? `<p class="notice success">${esc(parseMessage)}</p>` : ''}</div></article>
    <article class="card"><h3>實拍照片 → 貼文圖片產生器</h3><p class="small muted">Canvas 全版在瀏覽器離線運算。一般貼文優先使用本工具；只有特殊氛圍底圖才考慮 GPT 免費版生圖。</p><div class="canvas-layout"><div><div class="preview"><canvas id="designCanvas" width="1080" height="1350" aria-label="貼文圖片預覽"></canvas></div><p class="tiny muted">預覽會縮小顯示，下載為原始高解析度 PNG。</p><label class="field" style="max-width:280px"><span>預覽頁次</span><select id="canvasPageSelect"></select></label></div><div><label class="field"><span>選擇實拍照片（選填）</span><input type="file" id="canvasImage" accept="image/*"></label><label class="field"><span>輸出尺寸</span><select id="canvasSize"><option value="1080x1350">IG 直式貼文 1080×1350（4:5）</option><option value="1080x1920">限動／Reels 封面 1080×1920（9:16）</option></select></label><label class="field"><span>版型樣式</span><select id="canvasStyle"><option value="bottom">底部暗漸層＋金標</option><option value="top">上標米白紙框</option><option value="badge">重點價位徽章</option></select></label><label class="field"><span>大標</span><input id="canvasTitle" maxlength="60" value="深夜，來一鍋暖胃的藥膳"></label><label class="field"><span>副標</span><textarea id="canvasSubtitle" maxlength="180"></textarea></label><label class="field"><span>輪播文字（每行一頁）</span><textarea id="canvasSlides" placeholder="第 1 頁｜三湯底限量\n第 2 頁｜捷運秀朗橋站 2 號出口"></textarea></label><label class="field"><span>徽章文字（僅徽章樣式）</span><input id="canvasBadge" maxlength="30" placeholder="每日限量 20 鍋"></label><div class="btnrow"><button class="btn primary" data-action="download-canvas">下載目前頁次 PNG</button><button class="btn secondary" data-action="download-all">連續下載全部頁次</button></div><p class="tiny muted">多頁下載可能被瀏覽器要求逐一允許；照片請確認自己有使用權。</p></div></div></article>
    <article class="card"><div class="head"><div><h3>免費發布與排程輔助看板</h3><p class="small muted">狀態由老闆手動更新；ICS 只是行事曆提醒，不會自動發文。</p></div><button class="btn secondary" data-action="new-post">新增貼文草稿</button></div><form id="postEditor" class="formgrid" hidden><input type="hidden" name="id"><label class="field"><span>標題</span><input name="title" required maxlength="100"></label><label class="field"><span>平台</span><input name="platform" required maxlength="80" value="IG輪播"></label><label class="field full"><span>貼文全文</span><textarea name="content" required></textarea></label><label class="field full"><span>輪播文字（每行一頁）</span><textarea name="slides"></textarea></label><label class="field"><span>預定發文時間</span><input name="scheduleDate" type="datetime-local"></label><label class="field"><span>狀態</span><select name="status"><option value="draft">草稿</option><option value="pending">待排程</option><option value="scheduled">已排程</option><option value="published">已發布</option></select></label><div class="full actions"><button class="btn primary">儲存貼文</button><button type="button" class="btn ghost" data-action="cancel-post">取消</button></div></form><div id="postList">${state.posts.length ? [...state.posts].reverse().map(postCard).join('') : '<div class="empty"><strong>排程清單是空白的</strong>先產生一週 Prompt，把 AI 回覆貼回並存成草稿；或按右上「新增貼文草稿」。</div>'}</div></article>`;
}

function viewCompetitors() {
  const keywords = ['"中和" "火鍋"', '"秀朗橋" "美食"', '"中永和" "藥膳鍋"', '"新北市" "個人鍋"', '"川魚堂"'];
  return `${viewHeader()}<div class="notice">免費工具無法自動爬 IG／FB／Google 評論。建議使用手動書籤，以及免費 Google 快訊 RSS；若要自動取得 RSS，需要自行部署 GAS。</div><article class="card"><h3>競品快捷書籤</h3><form id="bookmarkForm" class="formgrid"><label class="field"><span>店名</span><input name="name" required maxlength="80"></label><label class="field"><span>備註</span><input name="note" maxlength="120"></label><label class="field"><span>IG 網址</span><input name="ig" type="url" placeholder="https://"></label><label class="field"><span>FB 網址</span><input name="fb" type="url" placeholder="https://"></label><label class="field full"><span>地圖網址</span><input name="map" type="url" placeholder="https://"></label><div class="full"><button class="btn primary">新增書籤</button></div></form>${state.bookmarks.length ? state.bookmarks.map(item => `<div class="record"><div class="record-head"><h4>${esc(item.name)}</h4><span class="tag">競品書籤</span></div><p class="small">${esc(item.note || '尚無備註')}</p><div class="btnrow">${[['IG', item.ig], ['FB', item.fb], ['地圖', item.map]].filter(([, url]) => safeUrl(url)).map(([label, url]) => `<a class="btn secondary small" href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">開${label} ↗</a>`).join('')}<button class="btn danger small" data-action="delete-bookmark" data-id="${esc(item.id)}">刪除</button></div></div>`).join('') : '<div class="empty"><strong>還沒有競品書籤</strong>請自行新增常看的中永和／雙北火鍋店，不自動爬蟲。</div>'}</article><article class="card"><h3>觀察紀錄與批次分析</h3><p class="small muted">可一次貼上多則同業活動、食記或評論，交給 <strong>Gemini 免費版</strong>做長篇摘要。</p><textarea id="competitorRaw" placeholder="貼上同業活動或食記／評論文字"></textarea><div class="btnrow"><button class="btn primary" data-action="competitor-prompt">複製批次分析 Prompt（Gemini）</button><button class="btn secondary" data-action="save-raw">先存原始文字</button></div><div id="competitorPromptBox"></div><hr><form id="observationForm"><label class="field"><span>整理後的重點（活動、價格、客人讚點／抱怨點）</span><textarea id="observationText" required></textarea></label><label class="field"><span>備註（選填）</span><input id="observationNote" maxlength="120"></label><button class="btn secondary">儲存觀察</button></form>${state.observations.length ? [...state.observations].reverse().map(item => `<div class="record"><div class="record-head"><h4>同業觀察</h4><span class="tag">${esc(fmt(item.createdAt))}</span></div><p>${esc(item.text)}</p>${item.note ? `<p class="small muted">備註：${esc(item.note)}</p>` : ''}<div class="btnrow"><button class="btn primary small" data-action="idea-observation" data-id="${esc(item.id)}">轉成適合川魚堂的點子</button><button class="btn secondary small" data-action="carry-observation" data-id="${esc(item.id)}">直接送進情境一</button><button class="btn danger small" data-action="delete-observation" data-id="${esc(item.id)}">刪除</button></div><div id="idea-${esc(item.id)}"></div></div>`).join('') : '<div class="empty"><strong>尚無同業觀察</strong>請貼上文字並儲存，再轉成不打價格戰的點子。</div>'}</article><article class="card"><h3>Google 快訊建議關鍵字</h3><p class="small">到 Google Alerts 建立關鍵字；RSS 自動化需要另外的 GAS 服務。</p>${keywords.map(keyword => `<div class="record" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><code>${esc(keyword)}</code><button class="btn secondary small" data-action="copy-keyword" data-text="${esc(keyword)}">複製</button></div>`).join('')}</article>`;
}

function costPreview() {
  return `<div class="tablewrap"><table><thead><tr><th>日期</th><th>品項</th><th>單位</th><th>數量</th><th>單價</th><th>備註</th></tr></thead><tbody>${pendingCosts.map(item => `<tr><td>${esc(item.date || '未填日期')}</td><td>${esc(item.item)}</td><td>${esc(item.unit)}</td><td>${esc(item.quantity)}</td><td>${money(item.price)}</td><td>${esc(item.note)}</td></tr>`).join('')}</tbody></table></div><p class="small">共 ${pendingCosts.length} 列，請核對後再寫入。</p>`;
}
function sparkline(prices) {
  if (!prices.length) return '';
  const min = Math.min(...prices), max = Math.max(...prices), range = max - min || 1;
  return prices.map((price, index) => `${prices.length === 1 ? 150 : 15 + 260 * index / (prices.length - 1)},${85 - 65 * (price - min) / range}`).join(' ');
}
function priceCard(group) {
  const change = group.change, threshold = Number(state.settings.priceThreshold);
  const label = change === null ? `<span class="tag">尚需第二筆相同品項（${esc(group.unit)}）</span>` : change > threshold ? `<span class="tag red">▲ 漲價警戒 +${change.toFixed(1)}%</span>` : change < 0 ? `<span class="tag green">▼ 進價下降 ${change.toFixed(1)}%｜評估加購優惠</span>` : `<span class="tag">價格變動 ${change >= 0 ? '+' : ''}${change.toFixed(1)}%</span>`;
  const coords = sparkline(group.records.map(item => Number(item.price) || 0));
  return `<div class="price"><div class="price-top"><div><h3>${esc(group.item)}</h3><div class="price-num">最新 NT$ ${money(group.latest.price)}<span class="small muted"> / ${esc(group.unit)}</span></div></div><div>${label}</div></div><p class="small muted">上次：NT$ ${money(group.previous?.price || 0)}｜${group.previous ? `變動 NT$ ${Number(group.latest.price) - Number(group.previous.price) >= 0 ? '+' : ''}${money(Number(group.latest.price) - Number(group.previous.price))}` : '尚無比較基礎'}</p><svg class="chart" viewBox="0 0 300 110" role="img" aria-label="${esc(group.item)}歷史價格趨勢"><path d="M10 90H290M10 50H290M10 10H290" stroke="#e5d8c8"/><polyline points="${coords}" fill="none" stroke="#762f32" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${group.records.map((item, index) => { const [cx, cy] = coords.split(' ')[index].split(','); return `<circle cx="${cx}" cy="${cy}" r="5" fill="#c47b3c"/><text x="${cx}" y="${Math.max(15, Number(cy) - 10)}" text-anchor="middle" font-size="10" fill="#54483f">${money(item.price)}</text>`; }).join('')}</svg><p class="tiny muted">${group.records.length} 筆紀錄｜同品項與相同單位才比較，紀錄只保存於本機</p><div class="btnrow">${change < 0 ? `<button class="btn primary small" data-action="discount" data-item="${esc(group.item)}" data-unit="${esc(group.unit)}">帶入成本下降素材</button><button class="btn secondary small" data-action="discount-content" data-item="${esc(group.item)}" data-unit="${esc(group.unit)}">送進情境一發文</button>` : ''}<button class="btn ghost small" data-action="delete-costs" data-item="${esc(group.item)}" data-unit="${esc(group.unit)}">刪除此品項與單位紀錄</button></div></div>`;
}
function viewSeasonal() {
  const month = selectedSeasonMonth;
  const items = state.seasonal.filter(item => Number(item.month) === month);
  const groups = priceGroups();
  return `${viewHeader()}<article class="card"><h3>台灣 1–12 月火鍋時令食材表</h3><p class="small muted">為火鍋搭配的參考表，並非保證每家市場供應相同；可自行新增、編輯。</p><div class="formgrid"><label class="field"><span>顯示月份</span><select id="seasonMonth">${Array.from({ length: 12 }, (_, index) => `<option value="${index + 1}" ${index + 1 === month ? 'selected' : ''}>${index + 1} 月</option>`).join('')}</select></label></div><div>${items.length ? items.map(item => `<div class="record"><div class="record-head"><h4>${esc(item.name)}</h4><span class="tag">${esc(item.broth)}</span></div><p class="small">${esc(item.benefit)}</p><div class="btnrow"><button class="btn secondary small" data-action="edit-season" data-id="${esc(item.id)}">編輯</button><button class="btn primary small" data-action="carry-season" data-id="${esc(item.id)}">送進情境一預告食材</button>${item.custom ? `<button class="btn danger small" data-action="delete-season" data-id="${esc(item.id)}">刪除</button>` : ''}</div></div>`).join('') : '<div class="empty">這個月尚無食材，可利用下方表單新增。</div>'}</div><form id="seasonForm" class="formgrid"><label class="field"><span>月份（1–12）</span><input name="month" type="number" min="1" max="12" required></label><label class="field"><span>品項</span><input name="name" required maxlength="60"></label><label class="field"><span>適合湯底</span><select name="broth"><option>養生藥膳</option><option>大漢蒙古（奶香）</option><option>天香麻辣</option><option>都適合</option></select></label><label class="field"><span>主打賣點</span><input name="benefit" maxlength="100"></label><div class="full"><button class="btn secondary">加入自訂食材</button></div></form><form id="editSeasonForm" class="formgrid" hidden><input type="hidden" name="id"><h4 class="full">編輯食材</h4><label class="field"><span>月份（1–12）</span><input name="month" type="number" min="1" max="12" required></label><label class="field"><span>品項</span><input name="name" required maxlength="60"></label><label class="field"><span>適合湯底</span><select name="broth"><option>養生藥膳</option><option>大漢蒙古（奶香）</option><option>天香麻辣</option><option>都適合</option></select></label><label class="field"><span>主打賣點</span><input name="benefit" maxlength="100"></label><div class="full actions"><button class="btn primary">儲存編輯</button><button type="button" class="btn ghost" data-action="cancel-season-edit">取消</button></div></form></article><article class="card"><h3>送貨單進價記錄器</h3><div class="grid2"><div><h4>手機拍照 OCR 流程</h4><p class="small muted">推薦 <strong>Gemini 免費版</strong>讀圖。請確認照片清晰、四邊完整；AI 可能看錯數字，寫入前務必核對。</p><button class="btn primary" data-action="ocr-prompt">複製送貨單辨識指令</button><p class="tiny muted">不會上傳照片；請手動把照片貼到 Gemini。</p></div><div><h4>批次貼上匯入</h4><textarea id="costImportInput" placeholder="日期,品項,單位,數量,單價,廠商備註">${esc(costImportText)}</textarea><div class="btnrow"><button class="btn secondary" data-action="preview-costs">解析並預覽</button><button class="btn primary" data-action="write-costs" ${pendingCosts.length ? '' : 'disabled'}>確認寫入歷史紀錄</button></div><div id="costPreview">${costImportError ? `<p class="notice error">${esc(costImportError)}</p>` : pendingCosts.length ? costPreview() : ''}</div></div></div><hr><h4>單筆手動快記（5 秒）</h4><form id="costForm" class="formgrid"><label class="field"><span>日期</span><input name="date" type="date" value="${isoDate()}" required></label><label class="field"><span>品項</span><input name="item" required maxlength="80"></label><label class="field"><span>單位</span><input name="unit" required maxlength="20" value="公斤"></label><label class="field"><span>數量</span><input name="quantity" type="number" min="0" step="any" required></label><label class="field"><span>單價（元）</span><input name="price" type="number" min="0" step="any" required></label><label class="field"><span>廠商備註</span><input name="note" maxlength="100"></label><div class="full"><button class="btn primary">儲存單筆進價</button></div></form></article><article class="card"><div class="head"><div><h3>價格趨勢與警報</h3><p class="small muted">同品項與相同單位依日期取最新與上一次單價；門檻可在設定調整。</p></div><button class="btn secondary" data-action="export-costs">匯出 CSV（Excel）</button></div>${groups.length ? groups.map(priceCard).join('') : '<div class="empty"><strong>還沒有進價紀錄</strong>先使用手動快記或 AI 送貨單批次匯入；正式啟用不預載假帳。</div>'}</article>`;
}

function viewSettings() {
  const settings = state.settings;
  const fields = [
    ['shopName', '店名', 'text'], ['address', '地址', 'text'], ['transport', '交通資訊', 'text'], ['hours', '營業時間', 'text'], ['closingDay', '公休日', 'text'], ['seats', '座位數', 'number'], ['catName', '店貓名', 'text'], ['petFriendly', '寵物友善說明', 'text'], ['priceThreshold', '漲價警戒門檻（%）', 'number']
  ];
  const linkLabels = { website: '官網', ichef: 'iCHEF 點餐', instagram: 'IG', facebook: 'FB', line: 'LINE', google: 'Google 地圖', metaSuite: 'Meta Business Suite', lineOfficial: 'LINE 官方帳號後台' };
  return `${viewHeader()}<article class="card"><h3>基本資料編輯表單</h3><form id="settingsForm"><div class="formgrid">${fields.map(([key, label, type]) => `<label class="field"><span>${label}</span><input name="${key}" type="${type}" ${type === 'number' ? 'min="0" step="any"' : ''} value="${esc(settings[key])}" required></label>`).join('')}<label class="field full"><span>品牌故事</span><textarea name="story">${esc(settings.story)}</textarea></label>${Object.entries(linkLabels).map(([key, label]) => `<label class="field full"><span>${label}公開連結</span><input name="link_${key}" type="url" value="${esc(settings.links[key])}"></label>`).join('')}<div class="full"><h4>三種湯底與每日限量</h4><div class="formgrid">${settings.soups.map((soup, index) => `<label class="field"><span>湯底 ${index + 1} 名稱</span><input name="soup_name_${index}" value="${esc(soup.name)}" required></label><label class="field"><span>每日限量（鍋）</span><input name="soup_limit_${index}" type="number" min="0" value="${esc(soup.limit)}" required></label>`).join('')}</div></div></div><div class="actions"><button class="btn primary">儲存設定</button><button type="button" class="btn secondary" data-action="reset-settings">還原預設店家資料</button></div></form></article><article class="card"><h3>選填：Google 試算表雲端同步</h3><div class="notice">需要另外建立並部署 Google Apps Script Web App。同步網址與店長同步密語只存在本機 localStorage；不要公開張貼。雲端備份與 JSON 匯出都會移除這兩個欄位，請妥善保管原本的密語。<br>網址與密語仍會隨本機資料存在，公開部署前請勿公開這台裝置的備份檔。</div><div class="sync-status" id="cloudStatus"><p><strong>上次同步時間：</strong>${esc(syncTime(state.meta.lastSyncAt))}</p><p><strong>雲端更新時間：</strong>${esc(syncTime(state.meta.cloudUpdatedAt))}</p><p><strong>本機修改時間：</strong>${esc(syncTime(state.meta.updatedAt))}</p>${state.meta.syncError ? `<p class="notice error"><strong>錯誤原因：</strong>${esc(state.meta.syncError)}</p>` : ''}</div><form id="cloudForm"><label class="field"><span>GAS Web App 網址</span><input id="gasUrl" type="url" value="${esc(settings.gasUrl)}" placeholder="https://script.google.com/macros/s/.../exec"></label><label class="field"><span>店長同步密語（使用雲端時必填）</span><input id="gasPasscode" type="password" value="${esc(settings.gasPasscode)}" autocomplete="off"></label><div class="btnrow"><button class="btn secondary" type="button" data-action="save-cloud">保存同步設定</button><button type="button" class="btn secondary" data-action="test-cloud">測試連線（ping）</button><button type="button" class="btn primary" data-action="upload-cloud">上傳整包備份（push）</button><button type="button" class="btn secondary" data-action="download-cloud">從雲端拉回（pull）</button></div></form><details><summary>查看 Apps Script 的部署說明與程式碼</summary><p class="small">在 Google 試算表開啟「擴充功能 → Apps Script」，貼上下方程式碼，執行一次 setup() 建立備份工作表。再到「專案設定 → 腳本屬性」新增 PASSCODE 與自己的長密語，部署為「網頁應用程式」，執行身分選「我」，存取權限選「任何人」。產生 /exec 網址後填回本工具。不會清空其他工作表。</p><pre>${esc(GAS)}</pre></details></article><article class="card" id="responsiveCheck"><h3>電腦版與手機版切換自檢</h3><p class="small muted">進入此分頁會實際檢查viewport、雙版導覽、表單字級、表格容器、Canvas 與按鈕／Modal 規格；結果會逐項顯示。</p><button type="button" class="btn secondary" data-action="check-responsive">重新執行六項自檢</button><div id="responsiveCheckResults" role="status"></div></article><article class="card"><h3>備份與重置</h3><div class="btnrow"><button class="btn primary" data-action="export-json">匯出 JSON 完整備份</button><button class="btn secondary" data-action="import-json">匯入 JSON 還原</button><button class="btn secondary" data-action="load-samples">載入測試範例資料</button><button class="btn danger" data-action="clear-data">清除範例／清空紀錄</button></div><p class="tiny muted">JSON 匯出不包含 GAS 網址與密語；清空會保留基本店家設定，並還原內建時令參考表。先匯出備份再操作。</p></article><article class="card"><h3>每月成本明細</h3><div class="grid3"><div><strong>GitHub Pages</strong><p class="small">0 元｜靜態託管</p></div><div><strong>Google 試算表 / GAS</strong><p class="small">0 元｜個人帳號額度內</p></div><div><strong>AI 免費方案</strong><p class="small">0 元｜次數與生圖上限</p></div><div><strong>Meta Business Suite</strong><p class="small">0 元｜手動排程 IG/FB</p></div><div><strong>Canvas 製圖</strong><p class="small">0 元｜本機運算</p></div><div><strong>隱藏月費</strong><p class="small">沒有，但 AI 與雲端服務仍可能有使用上限</p></div></div></article>`;
}

function responsiveSelfCheck() {
  const css = $('rwdStyles')?.textContent || '';
  const scriptText = Array.from(document.scripts).map(script => script.textContent).join('\n');
  const mobile = typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 767px)').matches
    : window.innerWidth < 768;
  const viewport = document.querySelector('meta[name="viewport"]')?.content || '';
  const overflowHidden = ['hidden', 'clip'].includes(getComputedStyle(document.documentElement).overflowX)
    && ['hidden', 'clip'].includes(getComputedStyle(document.body).overflowX);
  const mobileNav = $('mobileTabs');
  const navButtons = mobileNav?.querySelectorAll('[data-mobile-tab]').length || 0;
  const navFixed = mobileNav && /position:\s*fixed/.test(css) && (!mobile || getComputedStyle(mobileNav).position === 'fixed');
  const controls = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]), select, textarea'))
    .filter(element => !element.closest('[hidden]'));
  const formTextPass = /@media\(max-width:767px\)/.test(css) && /font-size:\s*16px\s*!important/.test(css);
  const formPass = mobile ? controls.every(element => parseFloat(getComputedStyle(element).fontSize) >= 16) : formTextPass;
  const tables = Array.from(document.querySelectorAll('table'));
  const tablePass = tables.every(table => table.closest('.tablewrap'))
    && /\.tablewrap\s*\{[^}]*overflow-x:\s*auto/.test(css) && /\.tablewrap\s*\{[^}]*max-width:\s*100%/.test(css);
  const canvas = $('designCanvas');
  const canvasPass = /\.preview canvas\s*\{[^}]*height:\s*auto/.test(css)
    && /\.preview canvas\s*\{[^}]*max-width:\s*360px/.test(css)
    && scriptText.includes('1080x1350') && scriptText.includes('1080x1920')
    && (!canvas || (canvas.width === 1080 && [1350, 1920].includes(canvas.height)));
  const modal = $('modal')?.querySelector('.modal');
  const buttonPass = /button\s*\{[^}]*min-height:\s*44px/.test(css)
    && !!modal && modal.classList.contains('max-h-[90dvh]') && modal.classList.contains('overflow-y-auto')
    && /max-height:\s*90dvh/.test(css) && /overflow-y:\s*auto/.test(css);
  return [
    { label: '1. viewport 與禁止整頁左右滑動', pass: viewport === 'width=device-width, initial-scale=1, viewport-fit=cover' && overflowHidden && /html,\s*body\s*\{[^}]*overflow-x:\s*hidden/.test(css), detail: `viewport=${viewport || '缺少'}；html/body overflow-x=${getComputedStyle(document.body).overflowX || '未讀取'}` },
    { label: '2. md 以上桌面導覽／手機固定底部五格與 safe-area', pass: navButtons === 5 && navFixed && !!document.querySelector('main.pb-24') && /env\(safe-area-inset-bottom\)/.test(css) && /padding-bottom:\s*calc\(env\(safe-area-inset-bottom\)\s*\+\s*0\.5rem\)/.test(css), detail: `目前${mobile ? '手機' : '電腦'}模式；手機導覽 ${navButtons} 格，主內容有 pb-24，safe-area CSS 已寫入` },
    { label: '3. 手機 input／select／textarea 字級至少 16px', pass: formPass, detail: mobile ? `目前 ${controls.length} 個可見表單欄位已量測；iPhone Safari 仍建議實機確認` : '目前為電腦模式；手機 media query 與 16px!important 已寫入 CSS' },
    { label: '4. 資料表格限制寬度並使用 overflow-x-auto', pass: tablePass, detail: `目前 ${tables.length} 張表格；所有表格須位於 .tablewrap，容器 max-width:100% 與水平捲動已寫入` },
    { label: '5. Canvas 等比例预览最大 360px，下載保留高解析度', pass: canvasPass, detail: canvas ? `目前 Canvas=${canvas.width}×${canvas.height}，CSS 預覽 max-width:360px、height:auto` : 'CSS 預覽 max-width:360px、height:auto，且下載選項保留 1080×1350／1080×1920' },
    { label: '6. 點擊目標至少 44px，Modal 限高並可向下捲動', pass: buttonPass, detail: 'button min-height:44px；Modal 有 max-h-[90dvh] overflow-y-auto，並有實際拉回確認視窗' }
  ];
}
function updateResponsiveCheck() {
  const box = $('responsiveCheckResults');
  if (!box) return;
  const results = responsiveSelfCheck();
  box.innerHTML = `<div class="check-list">${results.map((result, index) => `<div class="check-item ${result.pass ? 'pass' : 'fail'}" data-check-index="${index + 1}"><strong>${result.pass ? '✓' : '✕'} ${esc(result.label)}</strong><p class="small">${esc(result.detail)}</p></div>`).join('')}</div><p class="tiny muted">自檢結果依目前瀏覽器與生成的 HTML/CSS 實際運算後的樣式；真實 iPhone 的安全區域與 Safari 行為請另行實機測試。</p>`;
}

function render() {
  $('tabs').innerHTML = tabs.map(([id, label]) => `<button type="button" class="tab ${currentTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>`).join('');
  $('mobileTabs').innerHTML = tabs.map(([id]) => `<button type="button" class="mobile-tab ${currentTab === id ? 'active' : ''}" data-mobile-tab="${id}" aria-label="${esc(tabs.find(([tabId]) => tabId === id)[1])}">${mobileIcons[id]}<span>${mobileLabels[id]}</span></button>`).join('');
  $('app').innerHTML = currentTab === 'today' ? viewToday() : currentTab === 'content' ? viewContent() : currentTab === 'competitors' ? viewCompetitors() : currentTab === 'seasonal' ? viewSeasonal() : viewSettings();
  $('shopTitle').textContent = state.settings.shopName;
  $('sampleBadge').hidden = !state.sampleMode;
  $('storageBadge').textContent = storageOK ? '本機儲存' : '本機儲存失效';
  const links = [['官網', 'website'], ['iCHEF 點餐', 'ichef'], ['IG', 'instagram'], ['FB', 'facebook'], ['LINE', 'line'], ['Google 地圖', 'google'], ['Meta Business Suite', 'metaSuite'], ['LINE 官方後台', 'lineOfficial']];
  $('quickLinks').innerHTML = links.filter(([, key]) => safeUrl(state.settings.links[key])).map(([label, key]) => `<a href="${esc(safeUrl(state.settings.links[key]))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('');
  document.title = `${state.settings.shopName}｜AI 行銷與進貨工作台`;
  if (currentTab === 'content') drawCanvas();
  if (currentTab === 'settings') updateResponsiveCheck();
}

function savePost(post) {
  const index = state.posts.findIndex(item => item.id === post.id);
  if (index >= 0) state.posts[index] = { ...state.posts[index], ...post, updatedAt: new Date().toISOString() };
  else state.posts.push({ ...post, createdAt: post.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  save();
  render();
  toast('貼文已儲存。', 'success');
}
function ideaFromObservation(observation) {
  const soupLimits = state.settings.soups.map(soup => `${soup.name}限量 ${soup.limit}`).join('、');
  return {
    id: uid('idea'), title: `${observation.text.slice(0, 22)}｜轉化點子`,
    text: `建議：不打價格戰、不增加備料。利用只有 ${state.settings.seats} 座、${soupLimits}、深夜時段與店貓「${state.settings.catName}」的獨特體驗，規劃一個低成本限時主題；由老闆 Jason 親自拍攝真實菜色與簡短介紹。`,
    createdAt: new Date().toISOString()
  };
}
function carrySeason(item) {
  if (!item) throw new Error('找不到這項食材。');
  state.carries.ingredients.push({ id: uid('carry'), title: `${item.name}｜食材搭配預告`, name: item.name, note: `${item.broth}｜${item.benefit}；此為食材預告，上架前請確認實際備料與售價；湯底限量以店家設定為準。`, createdAt: new Date().toISOString() });
  save(); showTab('content'); toast('已帶入情境一素材。', 'success');
}
function carryDiscount(item, content = '') {
  state.carries.ingredients.push({ id: uid('carry'), title: `${item}成本下降評估加購`, name: item, note: content || `${item}近期進價下降，可依實際成本與售價規劃限量加購，不代表售價已調整。`, createdAt: new Date().toISOString() });
  save(); showTab('content'); toast('已送進情境一，可產製貼文。', 'success');
}
function formationPrompt(idea) {
  return `請用繁體中文，以${state.settings.shopName}店長口吻深度延伸這個點子，並輸出一支30秒 Reels 腳本與5張輪播文案。點子：${idea.text} 限制：${shopFacts()} 不打價格戰，不增加備料，不編造事實。`;
}
function backupState() {
  const backup = clone(state);
  backup.settings.gasUrl = '';
  backup.settings.gasPasscode = '';
  backup.priceLogs = clone(backup.costs);
  backup.reviews = clone(backup.quotes);
  backup.competitors = clone(backup.observations);
  backup.dailyChecks = clone(backup.checklist);
  backup.updatedAt = backup.meta.updatedAt || backup.updatedAt;
  return backup;
}
function readCloudForm() {
  const url = $('gasUrl'), passcode = $('gasPasscode');
  if (url) state.settings.gasUrl = url.value.trim();
  if (passcode) state.settings.gasPasscode = passcode.value;
}
function saveCloud(notify = true) {
  readCloudForm();
  save();
  if (notify) toast('雲端同步設定已保存於本機。', 'success');
}
function syncTime(value) {
  if (!value) return '尚無';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('zh-TW', { hour12: false });
}
function cloudData(result) {
  let data = result?.data;
  if (typeof data === 'string') data = JSON.parse(data);
  if (object(data).data) data = data.data;
  if (!object(data) || !object(data.settings)) throw new Error('雲端回應中沒有有效的川魚堂備份資料。');
  return data;
}
async function cloudRequest(action, data = null) {
  const gasUrl = safeUrl(state.settings.gasUrl);
  if (!gasUrl) return { skipped: true };
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(gasUrl)) throw new Error('請填寫有效的 GAS Web App /exec 網址。');
  if (!state.settings.gasPasscode) throw new Error('請填寫店長同步密語（passcode）。');
  let response;
  try {
    response = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, passcode: state.settings.gasPasscode, data })
    });
  } catch (error) {
    throw new Error(`網路或連線失敗：${error.message}`);
  }
  const responseText = await response.text();
  let result;
  try { result = JSON.parse(responseText); } catch { throw new Error(`GAS 回應不是 JSON（HTTP ${response.status}），請確認已部署為 Web App。`); }
  if (!response.ok || result.ok === false) throw new Error(result.error || `GAS 回應錯誤（HTTP ${response.status}）`);
  return result;
}
function cloudFailed(error) {
  state.meta.syncError = error.message || '同步失敗，請再試一次。';
  save(false);
  if (currentTab === 'settings') render();
  toast(`同步失敗：${state.meta.syncError}`, 'error');
}
async function runCloud(action) {
  readCloudForm();
  try {
    const result = await cloudRequest(action, action === 'push' ? backupState() : null);
    if (result.skipped) {
      save(false);
      toast('尚未填寫雲端網址，未發送同步請求；本機 localStorage 正常運作。', '');
      return null;
    }
    const data = action === 'pull' ? cloudData(result) : null;
    const now = new Date().toISOString();
    state.meta.lastSyncAt = now;
    state.meta.syncError = '';
    if (action === 'push') state.meta.cloudUpdatedAt = result.updatedAt || backupState().updatedAt || now;
    if (action === 'pull') state.meta.cloudUpdatedAt = result.updatedAt || data.updatedAt || data.meta?.updatedAt || '';
    save(false);
    render();
    toast(action === 'ping' ? 'GAS 連線正常（ping）。' : action === 'push' ? '完整備份已上傳（push）。' : '已取得雲端備份，等待你確認是否覆蓋本機（pull）。', 'success');
    return { ...result, cloudData: data };
  } catch (error) {
    cloudFailed(error);
    return null;
  }
}
function applyCloudData(data) {
  const current = state.settings;
  const syncMeta = clone(state.meta);
  state = normalize({
    ...data,
    settings: { ...data.settings, gasUrl: current.gasUrl, gasPasscode: current.gasPasscode }
  });
  state.meta.lastSyncAt = syncMeta.lastSyncAt;
  state.meta.cloudUpdatedAt = syncMeta.cloudUpdatedAt;
  state.meta.syncError = '';
  save();
  render();
  toast('已從雲端拉回備份並覆蓋本機，GAS 網址與密語保留於本機。', 'success');
}
let modalCallback = null;
function showModal(title, body, confirmLabel, callback) {
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = body;
  $('modalConfirm').textContent = confirmLabel;
  modalCallback = callback;
  $('modal').hidden = false;
  $('modalConfirm').focus();
}
function closeModal() {
  $('modal').hidden = true;
  modalCallback = null;
}
function slides() {
  const lines = $('canvasSlides').value.split('\n').map(line => line.trim()).filter(Boolean);
  return lines.length ? lines : [''];
}
function fitText(context, value, maxWidth, startSize, font, minSize = 24) {
  let size = startSize;
  do {
    context.font = `700 ${size}px ${font}`;
    if (context.measureText(value).width <= maxWidth) break;
    size -= 2;
  } while (size > minSize);
  return size;
}
function wrapText(context, value, x, y, maxWidth, lineHeight, maxLines) {
  const lines = [];
  let line = '';
  for (const char of [...String(value || '')]) {
    if (char === '\n' || context.measureText(line + char).width > maxWidth) {
      lines.push(line); line = '';
      if (char === '\n') continue;
    }
    line += char;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((part, index) => context.fillText(part, x, y + index * lineHeight));
  return Math.min(lines.length, maxLines);
}
function roundedRect(context, x, y, width, height, radius) {
  if (typeof context.roundRect === 'function') { context.beginPath(); context.roundRect(x, y, width, height, radius); return; }
  context.beginPath(); context.rect(x, y, width, height);
}
function drawCanvas() {
  const canvas = $('designCanvas');
  if (!canvas) return;
  const [width, height] = $('canvasSize').value.split('x').map(Number);
  canvas.width = width; canvas.height = height;
  canvas.classList.toggle('portrait', height > width);
  const context = canvas.getContext('2d');
  const font = '"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
  context.fillStyle = '#762f32'; context.fillRect(0, 0, width, height);
  if (canvasImage) {
    const scale = Math.max(width / canvasImage.width, height / canvasImage.height);
    const imageWidth = canvasImage.width * scale, imageHeight = canvasImage.height * scale;
    context.drawImage(canvasImage, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    const shade = context.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, 'rgba(35,15,12,.05)'); shade.addColorStop(1, 'rgba(35,15,12,.88)');
    context.fillStyle = shade; context.fillRect(0, 0, width, height);
  }
  const style = $('canvasStyle').value;
  const title = $('canvasTitle').value.trim() || state.settings.shopName;
  const subtitle = $('canvasSubtitle').value.trim() || `${state.settings.hours}｜${state.settings.closingDay}`;
  const pages = slides();
  canvasPage = Math.max(0, Math.min(canvasPage, pages.length - 1));
  if (style === 'top') {
    context.fillStyle = 'rgba(255,250,242,.94)'; context.fillRect(55, 55, width - 110, height * .38);
    context.strokeStyle = '#e2b56f'; context.lineWidth = 5; context.strokeRect(55, 55, width - 110, height * .38);
    context.fillStyle = '#48232a'; context.textAlign = 'center';
    fitText(context, title, width - 170, 74, font, 38);
    wrapText(context, title, width / 2, 170, width - 180, 88, 3);
    context.fillStyle = '#766a61'; context.font = `400 34px ${font}`;
    wrapText(context, subtitle, width / 2, 350, width - 190, 46, 2);
  } else {
    const gradient = context.createLinearGradient(0, height * .45, 0, height);
    gradient.addColorStop(0, 'rgba(40,18,16,0)'); gradient.addColorStop(1, 'rgba(40,18,16,.94)');
    context.fillStyle = gradient; context.fillRect(0, height * .35, width, height * .65);
    context.textAlign = 'left'; context.fillStyle = '#f4d49e'; context.font = `700 30px ${font}`;
    context.fillText(state.settings.shopName, 70, height - 350);
    context.fillStyle = '#fffaf2'; fitText(context, title, width - 140, 76, font, 38);
    wrapText(context, title, 70, height - 245, width - 140, 88, 3);
    context.fillStyle = '#f4e5d3'; context.font = `400 34px ${font}`;
    wrapText(context, subtitle, 70, height - 75, width - 140, 44, 2);
  }
  if (style === 'badge') {
    context.fillStyle = '#e2b56f'; roundedRect(context, width - 440, 70, 360, 100, 50); context.fill();
    context.fillStyle = '#48232a'; context.textAlign = 'center'; context.font = `700 34px ${font}`;
    context.fillText($('canvasBadge').value || '每日限量 20 鍋', width - 260, 135);
  }
  context.fillStyle = '#f4d49e'; context.textAlign = 'right'; context.font = `700 28px ${font}`;
  context.fillText(`${canvasPage + 1} / ${pages.length}`, width - 65, 65);
  if (pages.length > 1) {
    context.textAlign = 'left'; context.fillStyle = '#fffaf2'; context.font = `600 32px ${font}`;
    wrapText(context, pages[canvasPage], 70, height * .22, width - 140, 45, 3);
  }
  const select = $('canvasPageSelect');
  if (select) {
    select.innerHTML = pages.map((_, index) => `<option value="${index}" ${index === canvasPage ? 'selected' : ''}>第 ${index + 1} 頁</option>`).join('');
    select.value = String(canvasPage);
  }
}
function canvasBlob() {
  return new Promise((resolve, reject) => {
    $('designCanvas').toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas 無法產生圖片。')), 'image/png');
  });
}
async function downloadCanvasPage(index) {
  canvasPage = index;
  drawCanvas();
  const blob = await canvasBlob();
  blobDownload(blob, `川魚堂-貼文-第${index + 1}頁.png`);
}
async function downloadCanvas(all = false) {
  const pages = slides();
  if (!all || pages.length <= 1) {
    await downloadCanvasPage(canvasPage);
    toast('高清 PNG 已下載，無浮水印。', 'success');
    return;
  }
  const original = canvasPage;
  for (let index = 0; index < pages.length; index++) {
    await downloadCanvasPage(index);
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  canvasPage = original; drawCanvas();
  toast('已開始下載所有頁次；若瀏覽器封鎖多檔下載，請改為逐頁下載。', 'success');
}
function sampleData() {
  const settings = clone(state.settings), seasonal = clone(state.seasonal);
  const fresh = blank();
  fresh.settings = settings; fresh.seasonal = seasonal; fresh.sampleMode = true;
  fresh.quotes = [
    { id: uid('quote'), text: '湯底很香，深夜來一個人鍋剛好。', tag: '湯底' },
    { id: uid('quote'), text: '店貓酒酒很可愛，想再來一次。', tag: '酒酒' }
  ];
  fresh.carries.ingredients = [{ id: uid('carry'), title: '測試｜冬瓜食材預告', name: '冬瓜', note: '養生藥膳｜清甜耐煮' }];
  fresh.carries.ideas = [{ id: uid('idea'), title: '測試｜店貓深夜小物', text: '利用酒酒與12座空間拍攝真實日常，不打價格戰。' }];
  fresh.observations = [{ id: uid('observation'), text: '測試範例：同業推出限定套餐，客人讚湯頭，抱怨等待時間長。', note: '僅供操作測試', createdAt: new Date().toISOString() }];
  fresh.bookmarks = [{ id: uid('bookmark'), name: '測試競品店', note: '僅供操作測試', ig: '', fb: '', map: '' }];
  fresh.posts = [{ id: uid('post'), title: '測試貼文', platform: 'IG輪播', content: '這是測試範例，不是正式行銷內容。', slides: [], status: 'draft', scheduleDate: '', createdAt: new Date().toISOString() }];
  fresh.costs = [
    { id: uid('cost'), date: isoDate(), item: '測試高麗菜', unit: '公斤', quantity: 2, price: 100, note: '測試', createdAt: new Date().toISOString() },
    { id: uid('cost'), date: isoDate(), item: '測試高麗菜', unit: '公斤', quantity: 2, price: 130, note: '測試', createdAt: new Date().toISOString() }
  ];
  fresh.checklist = [{ id: uid('check'), text: '測試：清理吧台', done: false, date: isoDate() }];
  state = fresh; save(); render(); toast('測試範例已載入，Header會顯示「測試模式」。', 'success');
}

function bindEvents() {
  document.addEventListener('click', async event => {
    const tab = event.target.closest('[data-tab], [data-mobile-tab]');
    if (tab) { showTab(tab.dataset.tab || tab.dataset.mobileTab); return; }
    const go = event.target.closest('[data-go]');
    if (go) { showTab(go.dataset.go); return; }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action, id = button.dataset.id;
    try {
      if (action === 'modal-cancel') { closeModal(); return; }
      if (action === 'modal-confirm') {
        const callback = modalCallback;
        closeModal();
        if (callback) await callback();
        return;
      }
      if (action === 'check-responsive') { updateResponsiveCheck(); return; }
      if (action === 'reset-checklist') {
        if (confirm('重設今日工作清單？')) { state.checklist = state.checklist.filter(item => item.date !== isoDate()); save(); render(); }
        return;
      }
      if (action === 'delete-check') { state.checklist = state.checklist.filter(item => item.id !== id); save(); render(); return; }
      if (action === 'toggle-quote-form') { $('quoteForm').hidden = !$('quoteForm').hidden; return; }
      if (action === 'toggle-batch-quote') { $('batchQuoteForm').hidden = !$('batchQuoteForm').hidden; return; }
      if (action === 'delete-quote') { state.quotes = state.quotes.filter(item => item.id !== id); save(); render(); return; }
      if (action === 'weekly-prompt') { weeklyPrompt(); return; }
      if (action === 'copy-prompt') { await copyText($('weeklyPrompt')?.textContent || ''); return; }
      if (action === 'save-ai') {
        if (!$('aiParseInput').value.trim()) throw new Error('請先貼上 AI 內容。');
        savePost(parsePosts($('aiParseInput').value.trim())[0]); return;
      }
      if (action === 'parse-ai') {
        const value = $('aiParseInput').value.trim();
        if (!value) throw new Error('請先貼上 AI 內容。');
        const posts = parsePosts(value);
        posts.forEach(post => state.posts.push(post));
        save(); parseMessage = `已解析並儲存 ${posts.length} 篇草稿，可直接編輯。`; render(); return;
      }
      if (action === 'new-post') {
        $('postEditor').hidden = false; $('postEditor').reset(); $('postEditor').elements.id.value = '';
        $('postEditor').elements.title.focus(); return;
      }
      if (action === 'cancel-post') { $('postEditor').hidden = true; return; }
      if (action === 'edit-post') {
        const post = state.posts.find(item => item.id === id);
        if (!post) throw new Error('找不到這篇貼文。');
        const form = $('postEditor'); form.hidden = false;
        for (const key of ['id', 'title', 'platform', 'content', 'scheduleDate', 'status']) form.elements[key].value = post[key] || '';
        form.elements.slides.value = (post.slides || []).join('\n');
        form.scrollIntoView({ behavior: 'smooth' }); return;
      }
      if (action === 'copy-post') { const post = state.posts.find(item => item.id === id); if (post) await copyText(`${post.title}\n\n${post.content}`); return; }
      if (action === 'threads-post') {
        const post = state.posts.find(item => item.id === id);
        if (!post?.content) throw new Error('這篇貼文尚無可帶入的文字。');
        openURL(`https://www.threads.com/intent/post?text=${encodeURIComponent(post.content)}`); return;
      }
      if (action === 'open-meta') { openURL(state.settings.links.metaSuite); return; }
      if (action === 'open-line') { openURL(state.settings.links.lineOfficial); return; }
      if (action === 'ics-post') {
        const post = state.posts.find(item => item.id === id);
        if (!post) throw new Error('找不到這篇貼文。');
        blobDownload(new Blob([ics(post)], { type: 'text/calendar;charset=utf-8' }), `川魚堂-發文提醒-${post.scheduleDate.slice(0, 10)}.ics`);
        toast('ICS 已產生，匯入行事曆後會收到提醒。', 'success'); return;
      }
      if (action === 'status-post') {
        const post = state.posts.find(item => item.id === id); if (!post) throw new Error('找不到這篇貼文。');
        const order = ['draft', 'pending', 'scheduled', 'published'];
        post.status = order[(order.indexOf(post.status) + 1) % order.length]; save(); render(); toast(`狀態已改為「${statuses[post.status]}」。`, 'success'); return;
      }
      if (action === 'delete-post') {
        if (confirm('確定刪除這篇貼文？')) { state.posts = state.posts.filter(item => item.id !== id); save(); render(); } return;
      }
      if (action === 'canvas-post') {
        const post = state.posts.find(item => item.id === id); if (!post) throw new Error('找不到這篇貼文。');
        $('canvasTitle').value = post.title; $('canvasSubtitle').value = post.content.slice(0, 180);
        $('canvasSlides').value = (post.slides || []).join('\n') || post.content.split('\n').slice(0, Number($('slideCount').value)).join('\n');
        canvasPage = 0; drawCanvas(); toast('已帶入輪播文案至製圖器。', 'success'); return;
      }
      if (action === 'remove-carry') { state.carries[button.dataset.kind] = state.carries[button.dataset.kind].filter(item => item.id !== id); save(); render(); return; }
      if (action === 'delete-bookmark') { if (confirm('刪除這個書籤？')) { state.bookmarks = state.bookmarks.filter(item => item.id !== id); save(); render(); } return; }
      if (action === 'delete-observation') { if (confirm('刪除這則觀察？')) { state.observations = state.observations.filter(item => item.id !== id); save(); render(); } return; }
      if (action === 'idea-observation') {
        const observation = state.observations.find(item => item.id === id); if (!observation) throw new Error('找不到這則觀察。');
        const idea = ideaFromObservation(observation), box = $(`idea-${id}`);
        box.innerHTML = `<div class="hint"><strong>建議草稿</strong><p>${esc(idea.text)}</p><div class="btnrow"><button class="btn secondary small" data-action="copy-idea" data-id="${esc(id)}">複製深度延伸 Prompt</button><button class="btn primary small" data-action="send-idea" data-id="${esc(id)}">一鍵送進情境一</button></div></div>`;
        box._idea = idea; return;
      }
      if (action === 'copy-idea') { const box = $(`idea-${id}`); if (box?._idea) await copyText(formationPrompt(box._idea)); return; }
      if (action === 'send-idea') {
        const box = $(`idea-${id}`); if (box?._idea) { state.carries.ideas.push(box._idea); save(); showTab('content'); toast('已送進情境一。', 'success'); } return;
      }
      if (action === 'carry-observation') {
        const observation = state.observations.find(item => item.id === id); if (!observation) throw new Error('找不到這則觀察。');
        state.carries.ideas.push(ideaFromObservation(observation)); save(); showTab('content'); toast('已送進情境一。', 'success'); return;
      }
      if (action === 'copy-keyword') { await copyText(button.dataset.text); return; }
      if (action === 'competitor-prompt') {
        const raw = $('competitorRaw').value.trim(); if (!raw) throw new Error('請先貼上同業文字。');
        const prompt = `請用繁體中文，將以下多則同業活動、食記或評論一次整理為：1)活動與價格 2)客人讚點 3)客人抱怨點 4)可供川魚堂參考但不可照抄的方向。只根據原文，無資料的地方標註「未提供」，不要編造。\n\n${raw}`;
        $('competitorPromptBox').innerHTML = `<pre>${esc(prompt)}</pre>`; await copyText(prompt); return;
      }
      if (action === 'save-raw') {
        const raw = $('competitorRaw').value.trim(); if (!raw) throw new Error('請先貼上原始文字。');
        state.observations.push({ id: uid('observation'), text: raw, note: '原始文字待 Gemini 整理', createdAt: new Date().toISOString() }); save(); render(); toast('原始文字已儲存。', 'success'); return;
      }
      if (action === 'carry-season') { carrySeason(state.seasonal.find(item => item.id === id)); return; }
      if (action === 'edit-season') {
        const item = state.seasonal.find(entry => entry.id === id); if (!item) throw new Error('找不到這項食材。');
        editingSeasonId = id; const form = $('editSeasonForm'); form.hidden = false;
        for (const key of ['id', 'month', 'name', 'broth', 'benefit']) form.elements[key].value = item[key] || '';
        form.scrollIntoView({ behavior: 'smooth' }); return;
      }
      if (action === 'cancel-season-edit') { $('editSeasonForm').hidden = true; editingSeasonId = ''; return; }
      if (action === 'delete-season') { if (confirm('刪除自訂食材？')) { state.seasonal = state.seasonal.filter(item => item.id !== id); save(); render(); } return; }
      if (action === 'ocr-prompt') { await copyText('請辨識這張送貨單照片，只根據看得到的內容。輸出純 CSV，不要 Markdown、不要解釋、不要補充不存在的資料。欄位固定為：日期,品項,單位,數量,單價,廠商備註。日期統一 YYYY-MM-DD；單價為不含 $ 與千分位符號的數字；若某欄看不清請留空並於最後一列以註解說明。每一品項一列。'); return; }
      if (action === 'preview-costs') {
        try {
          costImportText = $('costImportInput').value;
          pendingCosts = parseCostRows(costImportText);
          if (!pendingCosts.length) throw new Error('沒有可匯入的資料列。');
          costImportError = ''; render();
        } catch (error) { pendingCosts = []; costImportError = error.message; render(); }
        return;
      }
      if (action === 'write-costs') {
        if (!pendingCosts.length) throw new Error('請先解析並預覽送貨單。');
        state.costs.push(...pendingCosts); pendingCosts = []; costImportText = ''; costImportError = ''; save(); render(); toast('進價已寫入，可查看趨勢。', 'success'); return;
      }
      if (action === 'export-costs') {
        if (!state.costs.length) throw new Error('目前沒有進價可匯出。');
        csv(state.costs.map(item => [item.date, item.item, item.unit, item.quantity, item.price, item.note, item.createdAt]), ['日期', '品項', '單位', '數量', '單價', '廠商備註', '建立時間'], '川魚堂-進價紀錄.csv'); return;
      }
      if (action === 'discount') { carryDiscount(`${button.dataset.item}（${button.dataset.unit}）`); return; }
      if (action === 'discount-content') { carryDiscount(`${button.dataset.item}（${button.dataset.unit}）`, `近期${button.dataset.item}以${button.dataset.unit}計價的進價下降，將依實際成本與售價評估限量加購；不代表售價已調整，不打價格戰。`); return; }
      if (action === 'delete-costs') {
        if (confirm(`刪除「${button.dataset.item}（${button.dataset.unit}）」的全部進價紀錄？`)) {
          const item = button.dataset.item, unit = button.dataset.unit;
          state.costs = state.costs.filter(cost => !(cost.item === item && cost.unit === unit)); save(); render();
        } return;
      }
      if (action === 'reset-settings') { if (confirm('還原預設店家資料？動態紀錄會保留。')) { state.settings = clone(DEFAULT_SETTINGS); save(); render(); } return; }
      if (action === 'save-cloud') { saveCloud(); return; }
      if (action === 'test-cloud') { await runCloud('ping'); return; }
      if (action === 'upload-cloud') {
        if (!confirm('確定上傳目前本機完整備份到你的 GAS 試算表？')) return;
        await runCloud('push'); return;
      }
      if (action === 'download-cloud') {
        const result = await runCloud('pull');
        if (!result?.cloudData) return;
        const cloudTime = result.updatedAt || result.cloudData.updatedAt || result.cloudData.meta?.updatedAt || '雲端未提供';
        showModal(
          '從雲端拉回並覆蓋本機？',
          `<p><strong>雲端更新時間：</strong>${esc(syncTime(cloudTime))}</p><p><strong>本機修改時間：</strong>${esc(syncTime(state.meta.updatedAt))}</p><p>確認後，雲端備份會取代目前本機動態紀錄。GAS 網址與密語會保留於這台裝置的 localStorage。</p>`,
          '確認拉回並覆蓋',
          () => applyCloudData(result.cloudData)
        );
        return;
      }
      if (action === 'export-json') { blobDownload(new Blob([JSON.stringify(backupState(), null, 2)], { type: 'application/json' }), `川魚堂-完整備份-${isoDate()}.json`); return; }
      if (action === 'import-json') { $('jsonFile').click(); return; }
      if (action === 'load-samples') { if (confirm('將載入明確標示的測試範例，並取代目前動態紀錄。確定嗎？先匯出備份。')) sampleData(); return; }
      if (action === 'clear-data') {
        if (confirm('確定清除所有動態紀錄與測試範例？基本店家設定會保留，建議先匯出 JSON。')) { const settings = clone(state.settings); state = blank(); state.settings = settings; save(); render(); toast('動態紀錄已清空。', 'success'); } return;
      }
      if (action === 'download-canvas') { await downloadCanvas(false); return; }
      if (action === 'download-all') {
        button.disabled = true;
        try { await downloadCanvas(true); } catch (error) { toast(error.message, 'error'); } finally { button.disabled = false; }
        return;
      }
    } catch (error) { toast(error.message || '操作失敗，請再試一次。', 'error'); }
  });

  document.addEventListener('change', event => {
    const check = event.target.closest('[data-check]');
    if (check) {
      const item = state.checklist.find(entry => entry.id === check.dataset.check);
      if (item) { item.done = check.checked; save(); render(); }
    }
    if (event.target.id === 'seasonMonth') { selectedSeasonMonth = Number(event.target.value); render(); }
    if (event.target.id === 'canvasPageSelect') { canvasPage = Number(event.target.value); drawCanvas(); }
    if (event.target.id === 'canvasSize' || event.target.id === 'canvasStyle') drawCanvas();
    if (event.target.id === 'canvasImage') {
      const file = event.target.files[0];
      if (!file) { canvasImage = null; drawCanvas(); return; }
      if (!file.type.startsWith('image/')) { toast('請選擇圖片檔。', 'error'); event.target.value = ''; return; }
      if (file.size > 15 * 1024 * 1024) { toast('照片超過 15MB，請先壓縮。', 'error'); event.target.value = ''; return; }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => { canvasImage = image; canvasPage = 0; drawCanvas(); toast('照片已載入本機預覽。', 'success'); };
        image.onerror = () => toast('無法讀取這張圖片。', 'error');
        image.src = reader.result;
      };
      reader.onerror = () => toast('無法讀取檔案。', 'error');
      reader.readAsDataURL(file);
    }
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'costImportInput') costImportText = event.target.value;
    if (['canvasTitle', 'canvasSubtitle', 'canvasBadge', 'canvasSlides'].includes(event.target.id)) { canvasPage = 0; drawCanvas(); }
  });
  document.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target, values = Object.fromEntries(new FormData(form).entries());
    try {
      if (form.id === 'checklistForm') {
        const textValue = $('checklistInput').value.trim(); if (!textValue) return;
        state.checklist.push({ id: uid('check'), text: textValue, done: false, date: $('checklistDate').value }); save(); render(); return;
      }
      if (form.id === 'quoteForm') {
        state.quotes.push({ id: uid('quote'), text: values.text.trim(), tag: values.tag, createdAt: new Date().toISOString() }); save(); render(); toast('金句已儲存。', 'success'); return;
      }
      if (form.id === 'batchQuoteForm') {
        const lines = values.text.split(/\n+/).map(line => line.trim()).filter(Boolean);
        if (!lines.length) throw new Error('請輸入至少一則好評文字。');
        lines.forEach(line => state.quotes.push({ id: uid('quote'), text: line, tag: values.tag, createdAt: new Date().toISOString() }));
        save(); render(); toast(`已批次匯入 ${lines.length} 則金句。`, 'success'); return;
      }
      if (form.id === 'postEditor') {
        const id = values.id, old = state.posts.find(item => item.id === id);
        const post = { id: id || uid('post'), title: values.title.trim(), platform: values.platform.trim(), content: values.content, slides: values.slides.split('\n').map(line => line.trim()).filter(Boolean), scheduleDate: values.scheduleDate, status: values.status, createdAt: old?.createdAt || new Date().toISOString() };
        savePost(post); return;
      }
      if (form.id === 'bookmarkForm') {
        for (const key of ['ig', 'fb', 'map']) if (values[key] && !safeUrl(values[key])) throw new Error(`${key.toUpperCase()}網址格式不正確`);
        state.bookmarks.push({ id: uid('bookmark'), name: values.name.trim(), note: values.note.trim(), ig: values.ig.trim(), fb: values.fb.trim(), map: values.map.trim() }); save(); render(); toast('已新增競品書籤。', 'success'); return;
      }
      if (form.id === 'observationForm') {
        state.observations.push({ id: uid('observation'), text: $('observationText').value.trim(), note: $('observationNote').value.trim(), createdAt: new Date().toISOString() }); save(); render(); return;
      }
      if (form.id === 'seasonForm') {
        state.seasonal.push({ id: uid('season'), month: Number(values.month), name: values.name.trim(), broth: values.broth, benefit: values.benefit.trim(), custom: true }); save(); render(); toast('已加入自訂食材。', 'success'); return;
      }
      if (form.id === 'editSeasonForm') {
        const item = state.seasonal.find(entry => entry.id === editingSeasonId); if (!item) throw new Error('找不到要編輯的食材。');
        Object.assign(item, { month: Number(values.month), name: values.name.trim(), broth: values.broth, benefit: values.benefit.trim() }); editingSeasonId = ''; save(); render(); toast('食材已更新。', 'success'); return;
      }
      if (form.id === 'costForm') {
        const quantity = Number(values.quantity), price = Number(values.price);
        if (!Number.isFinite(quantity) || !Number.isFinite(price) || quantity < 0 || price < 0) throw new Error('數量與單價必須是正確的非負數字。');
        state.costs.push({ id: uid('cost'), date: values.date, item: values.item.trim(), unit: values.unit.trim(), quantity, price, note: values.note.trim(), createdAt: new Date().toISOString() }); save(); render(); toast('單筆進價已儲存。', 'success'); return;
      }
      if (form.id === 'settingsForm') {
        const settings = { ...state.settings };
        ['shopName', 'address', 'transport', 'hours', 'closingDay', 'catName', 'petFriendly', 'story'].forEach(key => { settings[key] = values[key].trim(); });
        settings.seats = Number(values.seats); settings.priceThreshold = Number(values.priceThreshold);
        if (!Number.isFinite(settings.seats) || settings.seats < 0 || !Number.isFinite(settings.priceThreshold) || settings.priceThreshold < 0) throw new Error('座位數與警戒門檻必須是非負數字。');
        settings.soups = settings.soups.map((soup, index) => ({ name: values[`soup_name_${index}`].trim(), limit: Number(values[`soup_limit_${index}`]) }));
        if (settings.soups.some(soup => !soup.name || !Number.isFinite(soup.limit) || soup.limit < 0)) throw new Error('請完整填寫三種湯底與限量。');
        Object.keys(settings.links).forEach(key => { const url = values[`link_${key}`].trim(); if (url && !safeUrl(url)) throw new Error(`${key} 網址格式不正確`); settings.links[key] = url; });
        state.settings = settings; save(); render(); toast('設定已儲存，全站 Prompt 與 Canvas 標題即時套用。', 'success'); return;
      }
      if (form.id === 'cloudForm') { saveCloud(); return; }
    } catch (error) { toast(error.message || '儲存失敗，請再試一次。', 'error'); }
  });

  $('jsonFile').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      if (!object(imported) || imported.app !== APP_ID || imported.version !== 1 || !object(imported.settings)) throw new Error('不是識別的川魚堂備份檔。');
      if (!confirm('匯入會取代目前本機資料，確定嗎？')) return;
      state = normalize(imported); save(); render(); toast('JSON 備份已還原。', 'success');
    } catch (error) { toast(`匯入失敗：${error.message}`, 'error'); }
    event.target.value = '';
  });
  window.addEventListener('storage', event => {
    if (event.key !== KEY || !event.newValue) return;
    try {
      const incoming = normalize(JSON.parse(event.newValue));
      if (incoming.meta.updatedAt === state.meta.updatedAt) return;
      state = incoming; render(); toast('已同步其他分頁的本機資料。', 'success');
    } catch { toast('其他分頁的資料格式無法讀取。', 'error'); }
  });
}

function init() {
  load();
  if (needsInitialSave) save();
  bindEvents(); render();
  if (loadError) toast(loadError, 'error');
}
init();
