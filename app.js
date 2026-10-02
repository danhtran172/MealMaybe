(() => {
  'use strict';

  // ---------- Hằng số ----------
  const CATS = {
    main: { label: 'Món chính', emoji: '🍜' },
    snack: { label: 'Ăn vặt', emoji: '🍢' },
    drink: { label: 'Nước', emoji: '🧋' },
  };
  const MODES = {
    // emoji: icon (HTML) xe tay ga / mũ đầu bếp, gốc icons/mode-*.png, theo màu chữ
    out: { label: 'Ăn ngoài', emoji: '<i class="mode-icon" data-m="out" aria-hidden="true"></i>' },
    cook: { label: 'Nấu ăn', emoji: '<i class="mode-icon" data-m="cook" aria-hidden="true"></i>' },
  };
  const FILTERS = [
    { id: 'all', label: 'Tất cả', emoji: '' }, // icon lưới 4 ô (.all-icon, gốc icons/all.png)
    ...Object.entries(CATS).map(([id, c]) => ({ id, ...c })),
  ];
  const DEFAULT_BACK = { color: '#D8452A', img: null, effect: 'none', pattern: 'cross', patColor: 'auto', patAlpha: 0.24 };
  const PATTERNS = [
    ['cross', 'Caro chéo'], ['stripe', 'Sọc chéo'], ['gingham', 'Kẻ ô'], ['dots', 'Chấm bi'],
    ['diamond', 'Kim cương'], ['scale', 'Vảy cá'], ['rays', 'Tia nắng'], ['none', 'Trơn'],
  ];
  const PAT_COLORS = [['#FFFFFF', 'Trắng'], ['#1A120C', 'Đen'], ['#FFF3DC', 'Kem'], ['#F2C14E', 'Vàng kim']];
  const PAPER = '#EFE6D8'; // lưng bài "Không màu" mà không có ảnh: giấy trơn
  const RECENT_COLORS = 5;
  const BACK_COLORS = [
    ['#D8452A', 'Cà chua'], ['#1F6F86', 'Xanh cổ vịt'], ['#2F7D4F', 'Lá dứa'], ['#6B3A7A', 'Tím mận'],
    ['#1E2433', 'Mực đêm'], ['#E3A21A', 'Nghệ'], ['#E8839A', 'Hồng đào'],
  ];
  const PERSONAS = [
    ['sassy', '😏', 'Cá tính'], ['friendly', '😊', 'Thân thiện'], ['flatter', '🥰', 'Xu nịnh'], ['grumpy', '😤', 'Tánh cọc'], ['poet', '📜', 'Thi sĩ'],
  ];
  // "foil" hiển thị là Cầu vồng (giữ id cũ để không mất lựa chọn đã lưu)
  const EFFECTS = [['none', 'Không'], ['foil', 'Cầu vồng'], ['shine', 'Vệt sáng'], ['glitter', 'Lấp lánh'], ['glow', 'Viền sáng'], ['emboss', 'Dập nổi'], ['daytime', 'Theo giờ']];
  const RECENT_MAX = 7;
  // Bốc nhanh: danh sách gõ tay (mỗi dòng một món), không thuộc Thực đơn, không ghi vào Gần đây
  const QUICK_MIN = 2; // cần ít nhất 2 món mới xào được
  const QUICK_DECK = 8; // ít món hơn thì lúc xào tự nhân bản lá cho đủ ít nhất 8 (mỗi món số bản bằng nhau)
  const QUICK_TEXT_MAX = 2000;
  const DEMO_TIMES = 2; // popup "thực đơn demo" hiện ở 2 lần đầu vào Thực đơn
  const DECK_MAX = 12; // số lá nhiều nhất trên sân khấu (nhiều hơn thì xoè bài quá dày)
  const MENU_GROUPS = [['none', 'Không nhóm', '📋'], ['cat', 'Loại món', '🍽️'], ['veg', 'Chay / Mặn', '<i class="veg-icon" aria-hidden="true"></i>'], ['where', 'Ăn ngoài / Nấu ăn', '<i class="mode-icon" data-m="out" aria-hidden="true"></i>']];
  // Có gì mới: mỗi tính năng một mục, id cố định (đã lưu vào settings.seenNews thì không hiện lại).
  // Thêm tính năng mới: thêm một mục vào ĐẦU danh sách; máy đang dùng app sẽ thấy nó một lần khi mở app.
  const NEWS = [
    {
      id: 'dex-voice',
      cat: 'talk',
      badge: '🔊',
      title: 'Dex biết đọc to',
      text: 'Lời bình giờ được đọc thành tiếng, mỗi tính cách một chất giọng và tốc độ riêng (Tánh cọc nói nhanh như bắn, Thi sĩ thong thả ngâm nga). Theo nút loa của bộ bài; tắt riêng ở mục Đọc to.',
      act: ['open-talk', 'Xem trong Custom bộ bài'],
    },
    {
      id: 'quick-draw',
      cat: 'quick',
      badge: '<i class="quick-icon" aria-hidden="true"></i>',
      title: 'Bốc nhanh',
      text: 'Gõ vài món, mỗi dòng một món, rồi xào luôn, không cần thêm vào Thực đơn. Ít món thì Dex tự nhân bản cho đủ lá. Tìm ở ô thứ ba cạnh Ăn ngoài / Nấu ăn.',
      act: ['try-quick', 'Thử Bốc nhanh'],
    },
    {
      id: 'persona-grumpy-poet',
      cat: 'talk',
      badge: '💬',
      title: 'Dex có thêm 2 tính cách',
      text: 'Chọn giọng cho Dex khi bình luận lúc xào, rút và chốt món:',
      personas: ['grumpy', 'poet'],
      act: ['open-talk', 'Xem trong Custom bộ bài'],
    },
  ];
  const HEARTS_MAX = 5;
  const HEARTS_DEFAULT = 3;
  const IDLE_DECK = 10;
  const LS_KEY = 'meal-maybe:state';
  const TAGLINES = [
    'Hôm nay ăn gì? Để bộ bài quyết.',
    'Đói thì xào, ưng thì chốt.',
    'Bớt phân vân, thêm miếng ngon.',
    'Rút một lá bài, no một bữa.',
  ];
  // [tên, loại, emoji, ăn ngoài (o) / nấu ở nhà (c)]
  const SEED = [
    ['Phở bò', 'main', '🍜', 'oc'], ['Cơm tấm sườn', 'main', '🍚', 'oc'], ['Bún chả', 'main', '🥢', 'oc'],
    ['Bánh mì thịt', 'main', '🥖', 'o'], ['Bún bò Huế', 'main', '🌶️', 'oc'], ['Mì Quảng', 'main', '🍝', 'oc'],
    ['Bánh tráng trộn', 'snack', '🥗', 'o'], ['Xôi mặn', 'snack', '🍙', 'oc'], ['Gỏi cuốn', 'snack', '🌯', 'oc'],
    ['Bánh flan', 'snack', '🍮', 'oc'], ['Chè Thái', 'snack', '🍧', 'oc'],
    ['Trà sữa trân châu', 'drink', '🧋', 'o'], ['Cà phê sữa đá', 'drink', '☕', 'oc'], ['Nước mía', 'drink', '🥤', 'o'],
    ['Sinh tố bơ', 'drink', '🥑', 'oc'], ['Trà chanh', 'drink', '🍋', 'oc'],
  ];
  const SEED_WHERE = new Map(SEED.map(([name, , , w]) => [name, w]));
  // Món mẫu không có thịt, hải sản hay trứng
  const SEED_VEG = new Set(['Chè Thái', 'Trà sữa trân châu', 'Cà phê sữa đá', 'Nước mía', 'Sinh tố bơ', 'Trà chanh']);

  const svg = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICONS = {
    spin: svg('<rect x="3.2" y="5.5" width="9.5" height="13.5" rx="2" transform="rotate(-12 8 12.2)"/><rect x="10.5" y="4" width="9.5" height="13.5" rx="2" transform="rotate(9 15.2 10.8)"/>'),
    menu: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
    recent: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    edit: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
    back: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    soundOn: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    soundOff: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
    chevron: svg('<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    filter: svg('<path d="M4 6.5h16M7 12h10M10 17.5h4"/>'),
    group: svg('<path d="m12 3.8 8.5 4.4-8.5 4.4-8.5-4.4z"/><path d="m3.5 12.2 8.5 4.4 8.5-4.4"/><path d="m3.5 16.2 8.5 4.4 8.5-4.4"/>'),
    select: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12.2 2.4 2.4 4.6-4.9"/>'),
    deck: svg('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.1-.9-1.6-.9-2.6 0-.9.8-1.6 1.7-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15.2" cy="7.8" r="1.2"/>'),
  };

  // ---------- Tiện ích ----------
  const $ = sel => document.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Trạng thái ----------
  const state = { foods: [], recent: [], settings: null };
  const ui = {
    view: 'spin',
    mode: 'out', // out = ăn ngoài, cook = nấu ăn, quick = bốc nhanh; mở app thì quay lại chế độ dùng lần cuối (settings.lastMode)
    quickEdit: true, // Bốc nhanh: đang mở khung nhập danh sách (false = thu gọn thành một dòng tóm tắt)
    recentMode: 'out',
    spinFilter: 'main', // loại món đang bốc; mở app thì lấy lại lựa chọn cuối (settings.spinFilter)
    menuFilters: { cat: 'all', veg: 'all', where: 'all', hearts: 'all' }, // bộ lọc Thực đơn (không nhớ qua các lần mở app); hearts là toán tử
    menuHeartsN: 3, // số tim đi kèm toán tử của bộ lọc Số tim
    editingId: null,
    selecting: false, // Thực đơn: đang ở chế độ chọn nhiều lá để xoá
    selected: new Set(), // id các món đang được chọn
    pendingImg: undefined, // undefined = giữ ảnh cũ, null = bỏ ảnh, string = ảnh mới
    phase: 'idle', // idle | spinning | revealed | committed
    current: null,
    rejected: null,
    autoPick: null, // khi đang chờ người chơi chọn lá: hàm chọn ngẫu nhiên giùm
    cancelChoose: null, // huỷ bước chọn lá khi bấm Quay lại
  };
  const busy = () => ui.phase === 'spinning' || ui.phase === 'choosing';

  // ---------- Lưu trữ: IndexedDB, dự phòng localStorage ----------
  const IMG_RE = /^data:image\/[a-z+]+;base64,[a-z0-9+/=]+$/i; // test(undefined/null) cũng ra false

  const idb = (() => {
    let dbp = null;
    const open = () => (dbp ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('meal-maybe', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
    const run = async (mode, fn) => {
      const db = await open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('kv', mode);
        const req = fn(tx.objectStore('kv'));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
    };
    return {
      get: key => run('readonly', s => s.get(key)),
      set: (key, val) => run('readwrite', s => s.put(val, key)),
    };
  })();

  async function load() {
    let data = null;
    try { data = await idb.get('state'); } catch { /* IndexedDB không dùng được */ }
    if (!data) {
      try { data = JSON.parse(localStorage.getItem(LS_KEY)); } catch { /* bỏ qua */ }
    }
    if (data && Array.isArray(data.foods)) {
      applyData(data);
    } else {
      state.foods = SEED.map(([name, cat, emoji, w]) => ({
        id: uid(), name, cat, emoji, img: null, at: Date.now(), out: w.includes('o'), cook: w.includes('c'), hearts: HEARTS_DEFAULT, veg: SEED_VEG.has(name),
      }));
      state.settings = normalizeSettings();
      state.settings.seenNews = NEWS.map(n => n.id); // máy cài mới: cái gì cũng mới, không cần báo
      mergeDishBank(); // máy mới: có sẵn luôn kho món gợi ý
      save();
    }
  }

  // Gộp kho món gợi ý (dishes.js) vào thực đơn: chỉ thêm món chưa có (so theo tên), thêm vào cuối,
  // và mỗi phiên bản kho chỉ gộp một lần nên món người dùng đã xoá không tự quay lại.
  // Trả về danh sách id vừa thêm (để Hoàn tác).
  function mergeDishBank() {
    const bank = window.MEAL_DISHES ?? [];
    const version = window.MEAL_DISHES_VERSION ?? 0;
    if (state.settings.dishBank >= version) return [];
    const have = new Set(state.foods.map(f => f.name.toLocaleLowerCase('vi')));
    const added = bank
      .filter(([name, cat]) => CATS[cat] && !have.has(name.toLocaleLowerCase('vi')))
      .map(([name, cat, emoji, w, veg]) => ({
        id: uid(), name, cat, emoji, img: null, at: Date.now(),
        out: w.includes('o'), cook: w.includes('c'), veg: !!veg, hearts: HEARTS_DEFAULT,
      }));
    state.foods = [...state.foods, ...added];
    state.settings.dishBank = version;
    return added.map(f => f.id);
  }

  // Dùng chung cho dữ liệu trên máy và file sao lưu
  function applyData(data) {
    state.foods = data.foods
      .filter(f => f && typeof f.id === 'string' && typeof f.name === 'string' && CATS[f.cat])
      .map(f => ({ ...normalizeFood(f), img: IMG_RE.test(f.img) ? f.img : null }));
    state.recent = trimRecent((Array.isArray(data.recent) ? data.recent : [])
      .filter(Boolean).map(r => ({ ...r, mode: r.mode === 'cook' ? 'cook' : 'out' })));
    state.settings = normalizeSettings(data.settings);
  }

  // Món từ bản cũ chưa có cờ ăn ngoài/nấu: món mẫu lấy theo SEED, món tự thêm coi là ăn ngoài
  // Món từ bản cũ chưa có số tim: mặc định HEARTS_DEFAULT
  function normalizeFood(f) {
    let food = f;
    if (!(typeof f.out === 'boolean' && typeof f.cook === 'boolean' && (f.out || f.cook))) {
      const w = SEED_WHERE.get(f.name) ?? 'o';
      food = { ...food, out: w.includes('o'), cook: w.includes('c') };
    }
    if (!(Number.isInteger(f.hearts) && f.hearts >= 1 && f.hearts <= HEARTS_MAX)) food = { ...food, hearts: HEARTS_DEFAULT };
    // Món từ bản cũ chưa có cờ chay: món mẫu lấy theo SEED_VEG, món tự thêm coi là không chay
    if (typeof f.veg !== 'boolean') food = { ...food, veg: SEED_VEG.has(f.name) };
    return food;
  }

  // Mỗi chế độ giữ tối đa RECENT_MAX món, mới nhất đứng đầu
  function trimRecent(list) {
    const n = { out: 0, cook: 0 };
    return list.filter(r => ++n[r.mode] <= RECENT_MAX);
  }

  function normalizeSettings(s) {
    const b = s?.back ?? {};
    return {
      drawMode: s?.drawMode === 'manual' ? 'manual' : 'auto',
      lastMode: ['out', 'cook', 'quick'].includes(s?.lastMode) ? s.lastMode : 'out', // Ăn ngoài / Nấu ăn / Bốc nhanh lần cuối dùng
      spinFilter: FILTERS.some(f => f.id === s?.spinFilter) ? s.spinFilter : 'main', // loại món bốc lần cuối, mặc định Món chính
      sound: s?.sound !== false, // tiếng bài (xào, rút, lật, chốt)
      vegOnly: s?.vegOnly === true, // chỉ xào món chay; nhớ qua các lần mở app
      menuGroup: MENU_GROUPS.some(([id]) => id === s?.menuGroup) ? s.menuGroup : 'none', // nhóm danh sách Thực đơn
      demoSeen: Number.isInteger(s?.demoSeen) ? Math.min(Math.max(s.demoSeen, 0), DEMO_TIMES) : 0, // số lần đã hiện popup "thực đơn demo"
      quips: s?.quips !== false,
      // Dex đọc to lời bình; bản cũ chưa có mục này thì theo nút loa cũ (đã tắt loa thì vẫn im)
      voice: typeof s?.voice === 'boolean' ? s.voice : s?.sound !== false,
      // Màu tự chọn gần đây, dùng chung cho màu bộ bài và màu vân
      recentColors: (Array.isArray(s?.recentColors) ? s.recentColors : []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, RECENT_COLORS),
      persona: PERSONAS.some(([id]) => id === s?.persona) ? s.persona : 'sassy',
      dishBank: Number.isInteger(s?.dishBank) ? s.dishBank : 0, // phiên bản kho món gợi ý đã gộp vào thực đơn
      seenNews: Array.isArray(s?.seenNews) ? s.seenNews.filter(id => typeof id === 'string').slice(0, 200) : [], // mục "Có gì mới" đã xem
      quickText: typeof s?.quickText === 'string' ? s.quickText.slice(0, QUICK_TEXT_MAX) : '', // danh sách Bốc nhanh, nguyên văn
      back: {
        color: b.color === 'none' || /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : DEFAULT_BACK.color,
        img: IMG_RE.test(b.img) ? b.img : null,
        effect: EFFECTS.some(([id]) => id === b.effect) ? b.effect : DEFAULT_BACK.effect,
        pattern: PATTERNS.some(([id]) => id === b.pattern) ? b.pattern : DEFAULT_BACK.pattern,
        patColor: b.patColor === 'none' || /^#[0-9a-f]{6}$/i.test(b.patColor) ? b.patColor : 'auto',
        patAlpha: Number.isFinite(b.patAlpha) ? Math.min(0.7, Math.max(0.08, b.patAlpha)) : DEFAULT_BACK.patAlpha,
      },
    };
  }

  let saveChain = Promise.resolve();
  function save() {
    const snapshot = { v: 1, foods: state.foods.slice(), recent: state.recent.slice(), settings: structuredClone(state.settings) };
    saveChain = saveChain.then(async () => {
      try { await idb.set('state', snapshot); return; } catch { /* thử localStorage */ }
      try { localStorage.setItem(LS_KEY, JSON.stringify(snapshot)); }
      catch { toast('Không lưu được dữ liệu trên máy này.'); }
    });
  }

  // ---------- Truy vấn ----------
  const isQuick = () => ui.mode === 'quick';
  const recentOf = mode => state.recent.filter(r => r.mode === mode);
  const restingIds = (mode = ui.mode) => new Set(recentOf(mode).map(r => r.foodId));
  const inFilter = (f, filter) => filter === 'all' || f.cat === filter;
  const inMode = (f, mode = ui.mode) => !!f[mode];
  const deckFoods = () => isQuick()
    ? quickFoods()
    : state.foods.filter(f => inMode(f) && inFilter(f, ui.spinFilter) && (!state.settings.vegOnly || f.veg));
  const foodOf = r => state.foods.find(f => f.id === r.foodId);
  const nameOf = r => foodOf(r)?.name ?? r.name;
  function spinPool() {
    if (isQuick()) {
      const items = quickFoods();
      return items.length >= QUICK_MIN ? items : [];
    }
    const rest = restingIds();
    return deckFoods().filter(f => !rest.has(f.id));
  }

  // Bỏ ký hiệu đầu dòng người dùng tự gõ / dán vào (- • * 1. 2) ...), vì khung nhập đã có sẵn
  const QUICK_BULLET = /^\s*(?:[-–—•·*+>▪◦○●]|\d{1,2}[.)])\s*/;
  const quickName = line => line.replace(QUICK_BULLET, '').trim().replace(/\s+/g, ' ').slice(0, 40);
  // Món trong danh sách Bốc nhanh: mỗi dòng một món, bỏ dòng trống và dòng trùng tên
  let quickMemo = { text: null, items: [] };
  function quickFoods() {
    const text = state.settings.quickText;
    if (quickMemo.text === text) return quickMemo.items;
    const seen = new Set();
    const items = [];
    for (const line of text.split('\n')) {
      const name = quickName(line);
      const key = name.toLocaleLowerCase('vi');
      if (!name || seen.has(key)) continue;
      seen.add(key);
      items.push({ id: `quick:${key}`, name, cat: 'quick', img: null, emoji: null, hearts: 0, veg: false, quick: true });
    }
    quickMemo = { text, items };
    return items;
  }
  // Bốc nhanh ít món: mỗi món nhân thành cùng số bản sao cho tổng đủ ít nhất QUICK_DECK lá
  // (2 món ×4 = 8, 3 món ×3 = 9, 5 món ×2 = 10, 7 món ×2 = 14); đủ món thì mỗi món một lá, nhiều nhất DECK_MAX lá
  const quickCopies = n => (n > 0 && n < QUICK_DECK ? Math.ceil(QUICK_DECK / n) : 1);
  const quickDeckSize = n => (n < QUICK_DECK ? n * quickCopies(n) : Math.min(DECK_MAX, n));
  const cloneNote = n => `nhân bản ×${quickCopies(n)} thành ${quickDeckSize(n)} lá`;

  function when(ts) {
    const d = new Date(ts);
    const now = new Date();
    const startOf = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const days = Math.round((startOf(now) - startOf(d)) / 864e5);
    const hm = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    if (days <= 0) return `Hôm nay · ${hm}`;
    if (days === 1) return `Hôm qua · ${hm}`;
    if (days < 7) return `${days} ngày trước`;
    return d.toLocaleDateString('vi-VN');
  }

  // ---------- Toast ----------
  let toastTimer = 0;
  function toast(msg, action) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
    if (action) el.querySelector('button').onclick = () => { action.run(); el.hidden = true; };
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, action ? 5000 : 2800);
  }
  const announce = msg => { $('#announce').textContent = msg; };

  // ---------- Điều hướng ----------
  function setView(view) {
    const prev = ui.view;
    if (view !== ui.view) hideQuip();
    if (view !== 'menu' && ui.selecting) setSelecting(false);
    ui.view = view;
    for (const id of ['spin', 'menu', 'recent', 'deck']) $(`#view-${id}`).hidden = id !== view;
    renderTabs();
    window.scrollTo(0, 0);
    // Đợi một nhịp: đi thẳng tới popup Thêm món (vd. nút "Thêm món" ở màn Bốc bài) thì không chen popup demo
    if (view === 'menu' && prev !== 'menu') setTimeout(openDemo, 0);
  }

  // ---------- Popup "thực đơn demo": nhắc tự tạo thực đơn riêng, hiện ở DEMO_TIMES lần đầu vào Thực đơn ----------
  const demoDialog = $('#demoDialog');
  function openDemo() {
    if (ui.view !== 'menu' || state.settings.demoSeen >= DEMO_TIMES || !state.foods.length) return;
    if (document.querySelector('dialog[open]')) return;
    state.settings.demoSeen++;
    save();
    demoDialog.showModal();
  }

  function renderTabs() {
    const tabs = [
      ['spin', 'Bốc bài', ''],
      ['menu', 'Thực đơn', state.foods.length],
      ['recent', 'Gần đây', state.recent.length],
      ['deck', 'Custom bộ bài', ''],
    ];
    $('#tabs').innerHTML = tabs.map(([id, label, badge]) => `
      <button type="button" class="tab" data-view="${id}"${ui.view === id ? ' aria-current="page"' : ''}>
        ${ICONS[id]}<span>${label}</span>${badge !== '' ? `<b class="badge">${badge}</b>` : ''}
      </button>`).join('');
  }

  // Chất bài của từng loại món: icon trong icons/suits, tô bằng màu của loại (--c)
  const suit = (cat, cls = '') => `<i class="suit${cls ? ` ${cls}` : ''}" data-cat="${cat}" aria-hidden="true"></i>`;

  function thumbHTML(food) {
    const cat = CATS[food.cat] ?? CATS.main;
    const inner = food.img
      ? `<img src="${esc(food.img)}" alt="" loading="lazy">`
      : food.emoji ? `<span aria-hidden="true">${esc(food.emoji)}</span>` : suit(food.cat in CATS ? food.cat : 'main');
    return `<span class="thumb" data-cat="${food.cat}">${inner}</span>`;
  }

  // ---------- Màn Bốc bài ----------
  function renderSpin() {
    const quick = isQuick();
    // Đang bốc (từ lúc bấm Xào bài đến khi Quay lại): ẩn tên app và các phần chọn, chỉ giữ Tự động / Tôi chọn
    $('#view-spin').classList.toggle('drawing', ui.phase !== 'idle');
    $('#modeSeg').classList.toggle('locked', busy());
    catPicker.render(CAT_CHOICES, ui.spinFilter, { name: 'Loại món' });
    if (busy()) catPicker.close();
    $('#spinTools').hidden = quick; // Bốc nhanh không chia loại món, không lọc chay
    $('#spinTools').classList.toggle('locked', busy());
    const where = $('#whereSeg');
    where.classList.toggle('locked', busy());
    for (const r of where.querySelectorAll('input')) r.checked = r.value === ui.mode;
    renderQuick();
    for (const r of $('#modeSeg').querySelectorAll('input')) r.checked = r.value === state.settings.drawMode;
    $('#backBtn').hidden = ui.phase === 'idle';
    $('#peekBtn').hidden = ui.phase !== 'idle';
    renderSound();

    const inCat = deckFoods();
    const pool = spinPool();
    const resting = inCat.length - pool.length;
    const label = ui.spinFilter === 'all' ? '' : ` ${CATS[ui.spinFilter].label.toLowerCase()}`;
    const veg = state.settings.vegOnly;
    const kind = `${veg ? 'chay ' : ''}${ui.mode === 'cook' ? 'nấu' : 'ăn ngoài'}`;
    const vegBtn = $('#vegBtn');
    vegBtn.checked = veg;
    vegBtn.parentElement.title = veg ? 'Đang chỉ xào món chay, bấm để xào tất cả' : 'Chỉ xào món chay';

    let note;
    if (quick) {
      const n = inCat.length;
      note = !n ? 'Gõ vài món vào danh sách, mỗi dòng một món.'
        : n < QUICK_MIN ? `Mới có <b>1</b> món, thêm ít nhất ${QUICK_MIN - 1} món nữa để xào.`
          : n < QUICK_DECK ? `<b>${n}</b> món · xào sẽ tự ${cloneNote(n)}`
            : `<b>${n}</b> món trong bộ bài bốc nhanh`;
    } else if (!inCat.length) {
      note = veg
        ? `Chưa có món ${kind}${label} nào. Tick “Chay” cho món trong Thực đơn, hoặc tắt nút Chay.`
        : `Chưa có món ${kind}${label} nào. Tick “${MODES[ui.mode].label}” cho món trong Thực đơn nhé.`;
    } else if (!pool.length) {
      note = `Cả ${inCat.length} món ${kind}${label} đều mới ${ui.mode === 'cook' ? 'nấu' : 'ăn'} gần đây. Bỏ bớt ở mục Gần đây để bốc tiếp.`;
    }
    else note = `<b>${pool.length}</b> món${veg ? ' chay' : ''} trong bộ bài${resting ? ` · ${resting} món đang nghỉ vì mới ${ui.mode === 'cook' ? 'nấu' : 'ăn'}` : ''}`;
    $('#poolNote').innerHTML = note;

    const showingCard = ui.phase === 'revealed' || ui.phase === 'committed';
    stage.classList.toggle('empty', !pool.length && !showingCard && ui.phase !== 'spinning');
    stage.classList.toggle('ready', ui.phase === 'idle' && pool.length > 0);

    const a = $('#actions');
    if (ui.phase === 'spinning') {
      a.innerHTML = '<button type="button" class="btn primary big" disabled>Đang xào bài…</button>';
    } else if (ui.phase === 'choosing') {
      a.innerHTML = `
        <button type="button" class="btn ghost" data-act="autopick">Chọn ngẫu nhiên</button>`;
    } else if (ui.phase === 'revealed') {
      const others = pool.some(f => f.id !== ui.current.id);
      a.innerHTML = `
        <button type="button" class="btn primary big" data-act="commit">Chốt món này</button>
        <button type="button" class="btn ghost" data-act="redraw"${others ? '' : ' disabled'}>Rút bài khác</button>`;
    } else if (quick && !pool.length) {
      a.innerHTML = '<button type="button" class="btn primary big" data-act="quick-edit">Nhập danh sách món</button>';
    } else if (!inCat.length) {
      a.innerHTML = '<button type="button" class="btn primary big" data-act="goto-add">Thêm món</button>';
    } else if (!pool.length) {
      a.innerHTML = '<button type="button" class="btn ghost big" data-act="goto-recent">Xem 7 món gần nhất</button>';
    } else if (ui.phase === 'committed') {
      a.innerHTML = '<button type="button" class="btn primary big" data-act="spin">Xào bài lần nữa</button>';
    } else {
      a.innerHTML = '<button type="button" class="btn primary big" data-act="spin">Xào bài &amp; rút</button>';
    }
  }

  // ---------- Bốc nhanh: khung nhập danh sách ----------
  // Khung mở khi đang sửa hoặc chưa đủ món; đủ món thì thu gọn thành một dòng tóm tắt (bấm để sửa)
  const quickText = $('#quickText');
  const quickBullets = $('#quickBullets');
  let quickLines = 1; // số dòng lần vẽ trước: thêm dòng thì chấm đầu dòng mới "nảy" lên
  let quickSaveTimer = 0;

  function renderQuick() {
    const box = $('#quickBox');
    box.hidden = !isQuick();
    if (box.hidden) return;
    const items = quickFoods();
    if (items.length < QUICK_MIN) ui.quickEdit = true; // chưa đủ món thì luôn mở khung nhập
    box.classList.toggle('locked', busy());
    $('#quickEdit').hidden = !ui.quickEdit;
    const sum = $('#quickSummary');
    sum.hidden = ui.quickEdit;
    if (!ui.quickEdit) {
      sum.innerHTML = `<i class="quick-icon" aria-hidden="true"></i><b>${items.length} món</b><span class="quick-sum-names">${items.map(f => esc(f.name)).join(' · ')}</span><span class="quick-sum-edit">${ICONS.edit}Sửa</span>`;
      sum.setAttribute('aria-label', `Sửa danh sách bốc nhanh, đang có ${items.length} món`);
    }
    $('#quickDone').hidden = items.length < QUICK_MIN;
    $('#quickClear').hidden = !quickText.value;
  }

  // Mỗi dòng có một chấm đầu dòng như thực đơn quán; dòng trống hoặc trùng món thì chấm nhạt
  function paintBullets(popLine = -1) {
    const lines = quickText.value.split('\n');
    const count = quickText.value ? lines.length : 3; // khung trống: chấm cho cả 3 dòng gợi ý
    while (quickBullets.children.length < count) quickBullets.append(document.createElement('li'));
    while (quickBullets.children.length > count) quickBullets.lastElementChild.remove();
    const seen = new Set();
    lines.forEach((line, i) => {
      const key = quickName(line).toLocaleLowerCase('vi');
      quickBullets.children[i].className = !key ? 'off' : seen.has(key) ? 'off dup' : '';
      if (key) seen.add(key);
    });
    const li = quickBullets.children[popLine];
    if (li) {
      void li.offsetWidth;
      li.classList.add('pop');
    }
    // Khung cao 3–5 dòng, nhiều hơn thì cuộn (chấm đầu dòng cuộn theo)
    quickText.style.setProperty('--rows', Math.min(5, Math.max(3, lines.length)));
    syncBullets();
  }
  const syncBullets = () => { quickBullets.style.transform = `translateY(${-quickText.scrollTop}px)`; };

  function onQuickInput() {
    state.settings.quickText = quickText.value.slice(0, QUICK_TEXT_MAX);
    const lines = quickText.value.split('\n').length;
    const caretLine = quickText.value.slice(0, quickText.selectionStart).split('\n').length - 1;
    paintBullets(lines > quickLines ? caretLine : -1);
    quickLines = lines;
    clearTimeout(quickSaveTimer);
    quickSaveTimer = setTimeout(save, 400);
    renderSpin();
    syncIdleDeck();
  }

  function setQuickText(text) {
    quickText.value = text;
    onQuickInput();
  }

  function openQuickEdit() {
    if (busy() || !isQuick()) return;
    ui.quickEdit = true;
    renderSpin();
    quickText.focus({ preventScroll: true });
    const end = quickText.value.length;
    quickText.setSelectionRange(end, end);
    quickText.scrollTop = quickText.scrollHeight;
    $('#quickBox').scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  function closeQuickEdit() {
    if (quickFoods().length < QUICK_MIN) return;
    ui.quickEdit = false;
    clearTimeout(quickSaveTimer);
    save();
    if (document.activeElement === quickText) quickText.blur();
    renderSpin();
  }

  // ---------- Âm thanh: tổng hợp bằng Web Audio, không cần file ----------
  const sfx = (() => {
    let ctx = null, out = null, noise = null;
    // Vẫn xếp lịch khi context đang tạm dừng: đồng hồ của nó đứng yên nên tiếng sẽ phát đúng nhịp ngay khi chạy lại
    const ready = () => !!ctx && ctx.state !== 'closed' && state.settings.sound;

    // iPhone/iPad (Safari 16.4+): "ambient" là loại dành cho tiếng hiệu ứng: trộn chung với nhạc
    // của app khác, theo công tắc im lặng và không hiện lên Dynamic Island / màn hình khoá như
    // "playback". "auto" trả lại mặc định khi tắt loa.
    function audioSession(type) {
      try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* trình duyệt không hỗ trợ */ }
    }

    // Trình duyệt chỉ cho phát tiếng sau thao tác của người dùng: gọi hàm này trong sự kiện bấm
    function unlock() {
      if (!state.settings.sound) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioSession('ambient');
      if (!ctx) {
        ctx = new AC();
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      wake();
      // iOS đời cũ chỉ mở khoá âm thanh khi có một nguồn phát được start ngay trong thao tác chạm
      const blip = ctx.createBufferSource();
      blip.buffer = ctx.createBuffer(1, 1, 22050);
      blip.connect(ctx.destination);
      blip.start(0);
    }

    // Đánh thức context bị treo: "suspended" (chưa chạm lần nào) hoặc "interrupted"
    // (iOS, sau khi khoá máy / chuyển app / có cuộc gọi). Tiếng đã hẹn trong lúc treo bị bỏ
    // để khỏi phát dồn một lúc khi chạy lại.
    function wake() {
      if (!ctx || ctx.state === 'running' || ctx.state === 'closed' || !state.settings.sound) return;
      out?.disconnect();
      out = null;
      ctx.resume().catch(() => { /* chưa có thao tác người dùng, thử lại ở lần chạm sau */ });
    }
    function bus() {
      if (!out) {
        out = ctx.createGain();
        out.gain.value = 0.7;
        out.connect(ctx.destination);
      }
      return out;
    }
    // Một chùm nhiễu lọc dải: đủ để giả tiếng giấy bài chạm nhau, lướt, gõ
    function burst({ at = 0, dur = 0.03, gain = 0.3, freq = 3000, sweep = 0, q = 1.2, attack = 0.002 }) {
      if (!ready()) return;
      const t = ctx.currentTime + Math.max(0, at);
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq * (0.85 + Math.random() * 0.3), t);
      if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(bus());
      src.start(t, Math.random() * 0.8, dur + 0.05);
    }
    function tone(hz, at, dur, gain, type = 'sine', to = 0) {
      const t = ctx.currentTime + Math.max(0, at);
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(hz, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(bus());
      o.start(t);
      o.stop(t + dur + 0.02);
    }

    return {
      unlock,
      wake,
      // Cắt mọi tiếng đã hẹn giờ (khi huỷ lượt xào hoặc tắt tiếng)
      stop() { out?.disconnect(); out = null; },
      // Tắt loa: dừng hẳn context và trả phiên âm thanh về mặc định
      mute() {
        out?.disconnect();
        out = null;
        ctx?.suspend().catch(() => {});
        audioSession('auto');
      },
      snap: (at = 0, gain = 0.3) => burst({ at, gain, dur: 0.028, freq: 3000, q: 1.3 }),
      tick: (at = 0) => burst({ at, gain: 0.1, dur: 0.018, freq: 4200, q: 2 }),
      tap: (at = 0) => burst({ at, gain: 0.45, dur: 0.07, freq: 1100, q: 0.8 }),
      swish: (at = 0, dur = 0.3, gain = 0.15, from = 900, to = 3800) => burst({ at, dur, gain, freq: from, sweep: to, q: 0.9, attack: dur * 0.35 }),
      flip: (at = 0) => burst({ at, gain: 0.35, dur: 0.045, freq: 2000, q: 1 }),
      chime(at = 0) {
        if (!ready()) return;
        tone(880, at, 0.5, 0.1, 'triangle');
        tone(1320, at + 0.07, 0.55, 0.08, 'triangle');
      },
      thump(at = 0) {
        if (!ready()) return;
        tone(150, at, 0.16, 0.5, 'sine', 55);
        burst({ at, gain: 0.3, dur: 0.05, freq: 900, q: 0.7 });
      },
    };
  })();

  // ---------- Giọng đọc của Dex: Web Speech API, dùng giọng tiếng Việt có sẵn trên máy ----------
  // Mỗi tính cách một chất giọng: nữ / nam, tốc độ, cao độ. Máy có giọng AI (Edge: HoaiMy, NamMinh
  // "Natural"; iPhone: Linh bản Nâng cao) thì ưu tiên; chỉ có một giọng thì đổi cao độ cho khác nhau.
  // Cảm xúc: Web Speech không có tham số cảm xúc, nên mỗi câu được đọc riêng với cao độ / tốc độ / âm lượng
  // theo dấu câu. `mood` = [cao độ, tốc độ, âm lượng] cộng thêm cho từng kiểu câu:
  // excl = câu cảm "!", shout = câu VIẾT HOA, ask = câu hỏi, trail = câu bỏ lửng "…", end = câu thường đứng cuối.
  // `swing` = độ lên xuống ngẫu nhiên giữa các câu cho khỏi đều đều; `verse` = thơ: dòng lẻ lên, dòng chẵn xuống.
  // `pause` = số ms nghỉ sau mỗi câu (thơ thì sau mỗi dòng).
  const VOICES = {
    sassy: {
      sex: 'f', rate: 1.6, pitch: 1.15, swing: 0.08, pause: 220, desc: 'nữ, nhanh, chanh chua',
      mood: { excl: [0.2, 0.1, 0], shout: [0.35, 0.15, 0], ask: [0.15, 0.05, 0], trail: [-0.1, -0.2, -0.15], end: [0, 0, 0] },
    },
    friendly: {
      sex: 'f', rate: 1.4, pitch: 1.1, swing: 0.05, pause: 300, desc: 'nữ, vui vẻ, dịu',
      mood: { excl: [0.15, 0.05, 0], shout: [0.2, 0.08, 0], ask: [0.12, 0, 0], trail: [-0.05, -0.15, -0.1], end: [0.05, -0.05, 0] },
    },
    flatter: {
      sex: 'f', rate: 1.5, pitch: 1.3, swing: 0.1, pause: 260, desc: 'nữ, cao, ngọt xớt',
      mood: { excl: [0.3, 0.1, 0], shout: [0.4, 0.15, 0], ask: [0.2, 0, 0], trail: [0.05, -0.25, -0.2], end: [0.1, -0.1, 0] },
    },
    grumpy: {
      sex: 'm', rate: 1.8, pitch: 0.8, swing: 0.04, pause: 140, desc: 'nam, nói như bắn, cộc',
      mood: { excl: [0.08, 0.2, 0], shout: [0.15, 0.25, 0], ask: [0.05, 0.1, 0], trail: [-0.1, -0.1, -0.2], end: [-0.08, 0.1, 0] },
    },
    poet: {
      sex: 'm', rate: 1.2, pitch: 0.9, swing: 0.06, verse: 0.1, pause: 420, desc: 'nam, thong thả, ngâm nga',
      mood: { excl: [0.15, 0.05, 0], shout: [0.2, 0.1, 0], ask: [0.1, -0.05, 0], trail: [-0.08, -0.25, -0.15], end: [-0.06, -0.15, 0] },
    },
  };
  // Giới tính đoán theo tên giọng (Edge / Windows / iPhone / Chrome đặt tên khác nhau)
  const VOICE_FEMALE = /hoai ?my|linh|female|google/i;
  const VOICE_MALE = /nam ?minh|\ban\b|\bmale\b/i;
  const tts = (() => {
    const synth = window.speechSynthesis;
    const Utter = window.SpeechSynthesisUtterance;
    let voices = [];
    let unlocked = false;
    let run = 0; // mỗi lần đọc một lượt mới; lượt cũ thấy số khác thì dừng
    let gap = 0; // hẹn giờ đọc câu kế sau khoảng nghỉ

    function loadVoices() {
      voices = synth.getVoices().filter(v => /^vi/i.test(v.lang));
      queueMicrotask(renderVoiceNote); // lần gọi đầu chạy trước khi `tts` được gán
    }
    if (synth && Utter) {
      loadVoices();
      synth.addEventListener?.('voiceschanged', loadVoices);
    }

    const sexOf = v => (VOICE_MALE.test(v.name) ? 'm' : VOICE_FEMALE.test(v.name) ? 'f' : '');
    const isAI = v => /natural|neural|online|enhanced|premium|nâng cao/i.test(v.name);
    // Giọng hợp nhất cho tính cách: đúng giới tính trước, rồi tới giọng AI, rồi giọng chạy trên máy
    function pick(persona) {
      const want = (VOICES[persona] ?? VOICES.sassy).sex;
      let best = null, bestScore = -1;
      for (const v of voices) {
        const score = (sexOf(v) === want ? 4 : 0) + (isAI(v) ? 2 : 0) + (v.localService ? 0 : 1);
        if (score > bestScore) { best = v; bestScore = score; }
      }
      return best;
    }

    // Viết lại cho máy đọc đúng: "t" là "tau", "app" là "áp"
    function clean(text) {
      return text
        .replace(/(?<![\p{L}\p{N}])([tT])(?![\p{L}\p{N}])/gu, (_, t) => (t === 'T' ? 'Tau' : 'tau'))
        .replace(/(?<![\p{L}])app(?![\p{L}])/giu, 'áp')
        .replace(/[“”"]/g, '');
    }

    const isShout = s => {
      const letters = s.replace(/[^\p{L}]/gu, '');
      return letters.length >= 3 && letters === letters.toLocaleUpperCase('vi') && letters !== letters.toLocaleLowerCase('vi');
    };
    // Chia câu (thơ thì mỗi dòng một câu) và gắn kiểu cảm xúc cho từng câu
    function phrases(text) {
      const verse = text.includes('\n');
      // Tách cả ở ":" / ";" vì phần sau thường là câu chốt ("t hét nè: CHỐT ĐI!")
      const parts = verse ? text.split(/\n+/) : text.match(/[^.!?…:;]+(?:[.!?…:;]+|$)/g) ?? [text];
      const list = parts.map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s)).map(s => {
        const end = s.match(/[.!?…:;,]*$/)[0];
        const kind = isShout(s) ? 'shout' : end.includes('!') ? 'excl' : end.includes('?') ? 'ask' : /…|\.\./.test(end) ? 'trail' : '';
        // Câu viết hoa: đọc chữ thường cho máy khỏi đánh vần, cảm xúc nằm ở cao độ
        return { text: kind === 'shout' ? s.toLocaleLowerCase('vi') : s, kind };
      });
      return { list, verse };
    }

    const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
    const on = () => !!(synth && Utter) && state.settings.voice && state.settings.quips;

    function speak(text, persona = state.settings.persona) {
      if (!on() || !voices.length) return;
      const voice = pick(persona);
      const p = VOICES[persona] ?? VOICES.sassy;
      // Không có giọng đúng giới tính thì hạ / nâng cao độ cho đỡ giống nhau
      const sex = sexOf(voice);
      const basePitch = p.pitch + (sex && sex !== p.sex ? (p.sex === 'm' ? -0.3 : 0.25) : 0);
      const { list, verse } = phrases(clean(text));
      const utters = list.map((ph, i) => {
        const [dp, dr, dv] = ph.kind ? p.mood[ph.kind] : [0, 0, 0];
        const [ep, er] = !ph.kind && list.length > 1 && i === list.length - 1 ? p.mood.end : [0, 0];
        const lilt = verse && p.verse ? (i % 2 ? -p.verse : p.verse) : 0;
        const u = new Utter(ph.text);
        u.voice = voice;
        u.lang = voice.lang;
        u.pitch = clamp(basePitch + dp + ep + lilt + (Math.random() * 2 - 1) * p.swing, 0.1, 2);
        u.rate = clamp(p.rate + dr + er, 0.5, 2.5);
        u.volume = clamp(1 + dv, 0.3, 1);
        return u;
      });
      halt(); // câu mới cắt câu cũ
      synth.resume?.();
      // Đọc lần lượt từng câu, nghỉ `pause` ms sau mỗi câu (Web Speech không có lệnh nghỉ nên tự hẹn giờ)
      const id = run;
      const next = i => {
        if (id !== run || i >= utters.length) return;
        const u = utters[i];
        let done = false;
        u.onend = u.onerror = () => {
          if (done) return;
          done = true;
          gap = setTimeout(() => next(i + 1), p.pause);
        };
        synth.speak(u);
      };
      next(0);
    }

    // Dừng lượt đang đọc, kể cả câu đang chờ sau khoảng nghỉ (Chrome đôi khi kẹt hàng đợi nếu không huỷ)
    function halt() {
      run++;
      clearTimeout(gap);
      if (synth?.speaking || synth?.pending) synth.cancel();
    }

    return {
      speak,
      stop: halt,
      // iPhone chỉ cho đọc sau khi lần đầu gọi speak() ngay trong thao tác chạm
      unlock() {
        if (unlocked || !on()) return;
        unlocked = true;
        const u = new Utter(' ');
        u.volume = 0;
        synth.speak(u);
      },
      supported: () => !!(synth && Utter),
      active: () => on() && voices.length > 0, // đang bật và máy có giọng tiếng Việt: Dex sẽ đọc thành tiếng
      voiceFor: pick,
      count: () => voices.length,
    };
  })();

  // Nút loa trên bộ bài và các công tắc trong bảng âm thanh
  function renderSound() {
    const s = state.settings;
    const audible = s.sound || tts.active();
    const btn = $('#soundBtn');
    btn.innerHTML = audible ? ICONS.soundOn : ICONS.soundOff;
    btn.classList.toggle('muted', !audible);
    const parts = [s.sound && 'tiếng bài', tts.active() && 'giọng Dex'].filter(Boolean);
    btn.setAttribute('aria-label', `Âm thanh: ${parts.length ? `đang bật ${parts.join(', ')}` : 'đang tắt'}`);
    btn.title = 'Âm thanh';
    $('#sfxToggle').checked = s.sound;
    $('#dexVoiceToggle').checked = s.voice;
    $('#dexVoiceToggle').disabled = !s.quips || !tts.supported();
    $('#dexVoiceToggle').closest('.sound-opt').classList.toggle('off', !s.quips);
  }

  // Mở Custom bộ bài ở khung Bộ bài biết nói
  function openTalkPanel() {
    setView('deck');
    $('#talkPanel').scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  // Dòng ghi chú dưới công tắc Đọc to: giọng đang dùng cho tính cách hiện tại
  function renderVoiceNote() {
    const el = document.getElementById('voiceNote');
    if (!el || !state.settings) return;
    const p = VOICES[state.settings.persona] ?? VOICES.sassy;
    const v = tts.supported() && tts.count() ? tts.voiceFor(state.settings.persona) : null;
    el.textContent = !tts.supported()
      ? 'Trình duyệt này không đọc được.'
      : !v
        ? 'Máy chưa có giọng tiếng Việt (cài thêm trong cài đặt ngôn ngữ của máy).'
        : `Giọng ${v.name.replace(/^Microsoft\s+|\s*-\s*Vietnamese.*$|\s*\(Vietnam\)$/gi, '')} · ${p.desc}`;
    // Dòng phụ dưới "Giọng Dex" trong bảng âm thanh
    $('#sfxVoiceNote').textContent = !state.settings.quips
      ? 'Đang tắt Bộ bài biết nói'
      : !tts.supported() || !v ? 'Máy chưa có giọng tiếng Việt' : 'Đọc to lời bình';
    renderSound(); // danh sách giọng có thể tải xong sau cùng: cập nhật lại icon loa
  }

  // ---------- Lời bình của bộ bài ----------
  // Câu thoại nằm trong quips.js, chia theo tính cách
  const QUIPS = window.MEAL_QUIPS ?? { sassy: {} };

  // Trạng thái trong phiên: số lá đã rút mà chưa chốt, món vừa ra, số lần gặp từng món...
  const talk = {
    streak: 0, lastFood: null, seen: new Map(), lastCommitAt: 0, lastLine: '',
    spins: 0, revealAt: 0, peeks: 0, peekTold: 0, adds: [], modeFlips: [], filterFlips: [], vegEdits: [], autoPicked: false, edgePicked: false,
    cloneTold: 0,
  };
  // Bong bóng lời bình: trên sân khấu ở màn Bốc bài, nổi phía trên thanh tab ở các màn khác
  const quipStage = $('#quip');
  const quipFloat = $('#quipFloat');
  let quipEl = quipStage;
  let quipTimer = 0;

  // Bong bóng tự ẩn theo giờ thì để Dex đọc nốt câu; ẩn vì thao tác (bấm bong bóng, xào tiếp...) thì im luôn
  function hideQuip(hush = true) {
    clearTimeout(quipTimer);
    if (hush) tts.stop();
    if (quipEl.hidden) return;
    const el = quipEl;
    el.classList.add('out');
    quipTimer = setTimeout(() => { el.hidden = true; el.classList.remove('out'); }, 200);
  }

  // Nói một câu trong nhóm `key` (với xác suất `chance`); trả về true nếu đã nói
  function quip(key, vars = {}, chance = 1) {
    if (!state.settings.quips || Math.random() >= chance) return false;
    const lines = QUIPS[state.settings.persona]?.[key] ?? QUIPS.sassy[key];
    if (!lines?.length) return false;
    const fresh = lines.filter(l => l !== talk.lastLine);
    const pickFrom = fresh.length ? fresh : lines;
    const line = pickFrom[rand(pickFrom.length)];
    talk.lastLine = line;
    const text = line.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    clearTimeout(quipTimer);
    const target = ui.view === 'spin' ? quipStage : quipFloat;
    if (target !== quipEl) quipEl.hidden = true;
    quipEl = target;
    quipEl.textContent = text;
    quipEl.classList.remove('out');
    quipEl.hidden = false;
    quipEl.style.animation = 'none';
    void quipEl.offsetWidth;
    quipEl.style.animation = '';
    quipTimer = setTimeout(() => hideQuip(false), 2800 + text.length * 45);
    tts.speak(text);
    return true;
  }

  // Ghi lại một lần đổi (chế độ / bộ lọc); đủ `limit` lần trong 20 giây thì trả về true
  function flipped(list, limit, windowMs = 20e3) {
    const now = Date.now();
    list.push(now);
    while (list.length && now - list[0] > windowMs) list.shift();
    if (list.length < limit) return false;
    list.length = 0;
    return true;
  }

  function quipOnSpinStart() {
    hideQuip();
    talk.spins++;
    talk.peeks = talk.peekTold = 0;
    if (talk.streak > 0) return;
    const h = new Date().getHours();
    const quickN = isQuick() ? quickFoods().length : 0;
    // Bốc nhanh ít món: lần đầu thấy bộ bài phải nhân bản (hoặc số món vừa đổi) thì có thể nói
    if (quickN && quickN < QUICK_DECK && talk.cloneTold !== quickN) {
      talk.cloneTold = quickN;
      if (quip('quickClone', { n: quickN, m: quickDeckSize(quickN) }, 0.6)) return;
    }
    if (Date.now() - talk.lastCommitAt < 90e3) quip('afterCommit');
    else if (h >= 22 || h < 4) quip('late', {}, 0.6);
    else if (talk.spins === 1) quip('firstSpin', {}, 0.35);
  }

  function quipOnReveal(food, poolSize) {
    talk.streak++;
    talk.revealAt = Date.now();
    const n = (talk.seen.get(food.id) ?? 0) + 1;
    talk.seen.set(food.id, n);
    const same = talk.lastFood === food.id;
    talk.lastFood = food.id;
    const auto = talk.autoPicked, edge = talk.edgePicked;
    talk.autoPicked = talk.edgePicked = false;
    const v = { name: food.name, n: talk.streak };
    const h = new Date().getHours();
    if (same) return quip('twice', v);
    if (n >= 3) return quip('again', { name: food.name, n });
    if (talk.streak === 3 || talk.streak === 5 || talk.streak === 8) return quip(`streak${talk.streak}`, v);
    if (talk.streak >= 10 && talk.streak % 3 === 1) return quip('streakMax', v);
    if (n === 2 && quip('back2', v, 0.6)) return;
    if (auto && quip('autoPick', v, 0.6)) return;
    if (edge && quip('edgePick', v, 0.4)) return;
    if (food.quick) return quip('quick', v, 0.3); // bộ bài gõ tay: không có tim, không có "sắp cạn"
    if (poolSize <= 2 && quip('small', { n: poolSize }, 0.7)) return;
    if (food.hearts === 5 && quip('five', v, 0.5)) return;
    if (food.hearts === 1 && quip('one', v, 0.6)) return;
    if (state.settings.vegOnly && quip('veg', v, 0.3)) return;
    if (ui.mode === 'cook' && quip('cook', v, 0.25)) return;
    if (food.cat === 'drink' && quip('drink', v, 0.25)) return;
    if (h >= 5 && h < 10 && quip('morning', v, 0.25)) return;
    quip('generic', v, 0.25);
  }

  // Cập nhật nhãn chay của một món: sửa dồn dập thì nói một câu chung
  function quipOnVegEdit(name, nowVeg) {
    if (flipped(talk.vegEdits, 4)) return quip('vegBulk');
    return quip(nowVeg ? 'vegMark' : 'vegUnmark', { name }, 0.75);
  }

  function quipOnCommit(food) {
    const n = talk.streak;
    talk.streak = 0;
    talk.seen.clear();
    talk.lastFood = null;
    talk.lastCommitAt = Date.now();
    const v = { name: food.name, n };
    if (n <= 1 && quip('commitFirst', v, 0.6)) return;
    if (n >= 5 && quip('commitLate', v)) return;
    if (food.hearts === 1 && quip('commitOne', v)) return;
    if (ui.mode === 'cook' && quip('commitCook', v, 0.4)) return;
    if (food.cat === 'drink' && quip('commitDrink', v, 0.4)) return;
    quip('commitGeneric', v); // luôn có một câu khi chốt (thay cho thông báo cũ)
  }

  // ---------- Bộ bài & hiệu ứng ----------
  const stage = $('#stage');
  let deck = [];

  // Mọi transform dùng cùng một danh sách hàm để trình duyệt nội suy từng hàm (góc xoay mượt).
  const T = (x, y, r, s = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s})`;
  const stackT = k => T(((k * 53) % 5 - 2) * 0.7, -k * 1.3, ((k * 37) % 7 - 3) * 0.5);

  function tween(el, to, { duration = 300, delay = 0, easing = 'cubic-bezier(.25,.8,.25,1)', via = null } = {}) {
    const cs = getComputedStyle(el);
    const from = { transform: cs.transform, opacity: cs.opacity };
    const end = { transform: to.transform ?? from.transform, opacity: String(to.opacity ?? from.opacity) };
    el.getAnimations().forEach(a => a.cancel());
    el.style.transform = end.transform;
    el.style.opacity = end.opacity;
    const frames = via ? [from, { offset: 0.5, ...via }, end] : [from, end];
    const anim = el.animate(frames, { duration: reduceMotion.matches ? 0 : duration, delay, easing, fill: 'backwards' });
    return anim.finished.catch(() => {});
  }

  function flip(inner, duration = 560) {
    inner.style.transform = 'rotateY(180deg) scale(1)';
    return inner.animate([
      { transform: 'rotateY(0deg) scale(1)' },
      { transform: 'rotateY(90deg) scale(1.08)', offset: 0.5 },
      { transform: 'rotateY(180deg) scale(1)' },
    ], { duration: reduceMotion.matches ? 0 : duration, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' }).finished.catch(() => {});
  }

  // Thêm một lá úp lên trên cùng bộ bài
  function makeCard(k) {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = '<div class="card-inner"><div class="card-back"><i class="fx"></i></div><div class="card-face"></div></div>';
    el.style.transform = stackT(k);
    el.style.zIndex = k;
    el.style.setProperty('--k', k);
    stage.append(el);
    const card = { el, inner: el.firstElementChild, face: el.querySelector('.card-face') };
    deck.push(card);
    return card;
  }

  function buildDeck(n) {
    stage.classList.remove('lit', 'fanned');
    stage.replaceChildren();
    deck = [];
    for (let k = 0; k < n; k++) makeCard(k);
  }

  // Số lá của bộ bài úp chờ xào. Bốc nhanh: mỗi món một lá (ít nhất 2 lá cho đỡ trống)
  const idleSize = () => (isQuick() ? Math.min(DECK_MAX, Math.max(QUICK_MIN, quickFoods().length)) : IDLE_DECK);

  // Bộ bài đang úp chờ xào: thêm / bớt lá tại chỗ cho khớp số món (gõ thêm món thì có lá rơi xuống)
  function syncIdleDeck() {
    if (ui.phase !== 'idle' || !deck.length || busy()) return;
    const target = idleSize();
    for (let k = deck.length, i = 0; k < target; k++, i++) {
      const c = makeCard(k);
      c.el.style.opacity = '0';
      c.el.style.transform = T(0, -k * 1.3 - 34, k % 2 ? 7 : -7);
      sfx.snap(i * 0.04 + 0.2, 0.12);
      tween(c.el, { transform: stackT(k), opacity: 1 }, { duration: 280, delay: i * 40, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    }
    while (deck.length > target) {
      const c = deck.pop();
      tween(c.el, { transform: T(0, -deck.length * 1.3 - 24, 0, 0.96), opacity: 0 }, { duration: 180 }).then(() => c.el.remove());
    }
  }

  // Bốc nhanh ít món: nhân bản lá cho đủ n lá. Mỗi bản sao trượt ra từ bộ bài rồi đặt lên trên, viền loé màu Bốc nhanh.
  function cloneCards(n) {
    const from = deck.length;
    const jobs = [];
    for (let k = from, i = 0; k < n; k++, i++) {
      const c = makeCard(k);
      const side = i % 2 ? 1 : -1;
      c.el.classList.add('clone');
      c.el.style.opacity = '0';
      c.el.style.transform = T(0, -(k - 1) * 1.3, 0, 0.98);
      sfx.snap((i * 70 + 150) / 1000, 0.18);
      jobs.push(tween(c.el, { transform: stackT(k), opacity: 1 }, {
        duration: 320,
        delay: i * 70,
        easing: 'cubic-bezier(.3,.7,.3,1)',
        via: { transform: T(side * 62, -k * 1.3 - 16, side * 11, 1.03), opacity: '1' },
      }).then(() => c.el.classList.remove('clone')));
    }
    return Promise.all(jobs);
  }

  function dealIn() {
    return Promise.all(deck.map((c, k) => {
      c.el.style.opacity = '0';
      c.el.style.transform = T(0, -150 - k * 4, k % 2 ? 9 : -9);
      sfx.snap((k * 24 + 290) / 1000, 0.14);
      return tween(c.el, { transform: stackT(k), opacity: 1 }, { duration: 320, delay: k * 24, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    }));
  }

  function resetDeck() {
    buildDeck(idleSize());
    dealIn();
  }

  function faceHTML(food, { rate = false } = {}) {
    const cat = CATS[food.cat];
    const art = food.quick ? '<i class="cutlery" aria-hidden="true"></i>' // Bốc nhanh: hình dao nĩa
      : food.img ? `<img src="${esc(food.img)}" alt="">`
        : food.emoji ? `<span class="face-emoji">${esc(food.emoji)}</span>` : suit(food.cat, 'face-suit');
    return `
      <span class="pip pip-tl">${suit(food.cat)}</span>
      <div class="face-art">${art}${food.veg ? '<span class="veg-mark" role="img" aria-label="Món chay" title="Món chay"><i class="veg-icon"></i></span>' : ''}</div>
      <div class="face-name"><span><i class="name-gap l" aria-hidden="true"></i><i class="name-gap r" aria-hidden="true"></i>${esc(food.name)}</span></div>
      ${food.quick ? '' : rate ? rateHTML(food) : heartsHTML(food.hearts)}
      <span class="pip pip-br">${suit(food.cat)}</span>`;
  }

  // Hàng tim bấm được để chấm nhanh ngay trên lá (Thực đơn); rê chuột xem trước số tim
  function rateHTML(food) {
    return `<div class="face-hearts rate-hearts" role="group" aria-label="Số tim của ${esc(food.name)}">${Array.from({ length: HEARTS_MAX }, (_, i) => `<button type="button" class="${i < food.hearts ? 'on' : ''}" data-act="rate" data-n="${i + 1}" aria-label="${i + 1} tim" aria-pressed="${i + 1 === food.hearts}">♥</button>`).join('')}</div>`;
  }

  function heartsHTML(n = HEARTS_DEFAULT) {
    return `<div class="face-hearts" role="img" aria-label="${n}/${HEARTS_MAX} tim">${'♥'.repeat(n)}<span class="off">${'♥'.repeat(HEARTS_MAX - n)}</span></div>`;
  }

  function fillFace(face, food) {
    face.dataset.cat = food.cat;
    face.innerHTML = faceHTML(food);
  }

  // Mỗi lượt xào có một số thứ tự; bấm "Quay lại" sẽ tăng số này và lượt cũ tự dừng ở bước chờ kế tiếp.
  const CANCEL = Symbol('cancel');
  let spinRun = 0;

  async function shuffleAndPick(food, n, run) {
    const live = async p => {
      const v = await p;
      if (run !== spinRun) throw CANCEL;
      return v;
    };

    // Dọn lá đã lật lần trước và chia bộ bài mới.
    // Bốc nhanh ít món: chia đúng số món, rồi nhân bản lá cho đủ n lá.
    const start = isQuick() ? Math.min(n, idleSize()) : n;
    if (stage.querySelector('.card.chosen')) {
      stage.classList.remove('lit');
      sfx.swish(0, 0.2, 0.12, 2400, 900);
      await live(Promise.all(deck.map(c => tween(c.el, { transform: T(0, 40, 0, 1), opacity: 0 }, { duration: 200 }))));
      buildDeck(start);
      await live(dealIn());
    } else if (deck.length !== start) {
      buildDeck(start); // bộ bài đang úp sẵn: đổi số lá tại chỗ, không cần chia lại
    }
    if (deck.length < n) await live(cloneCards(n));

    const quick = reduceMotion.matches;
    let order = deck.slice(); // dưới → trên
    const W = stage.clientWidth;
    const cw = deck[0].el.offsetWidth;

    if (!quick) {
      // Xào kiểu riffle: chia đôi, rồi thả xen kẽ từ hai bên vào giữa
      const dx = Math.max(40, Math.min(96, W / 2 - cw / 2 - 8));
      for (let round = 0; round < 2; round++) {
        const fast = round === 1;
        const half = Math.ceil(order.length / 2) + rand(3) - 1;
        const L = order.slice(0, half);
        const R = order.slice(half);
        sfx.swish(0, fast ? 0.18 : 0.24, 0.1, 1500, 3200);
        await live(Promise.all([
          ...L.map((c, i) => tween(c.el, { transform: T(-dx, -i * 1.3 + 4, -7) }, { duration: fast ? 200 : 260, delay: i * 6 })),
          ...R.map((c, i) => tween(c.el, { transform: T(dx, -i * 1.3 + 4, 7) }, { duration: fast ? 200 : 260, delay: i * 6 })),
        ]));

        const next = [];
        let li = 0, ri = 0, fromLeft = rand(2) === 0;
        while (li < L.length || ri < R.length) {
          if (li >= L.length) fromLeft = false;
          else if (ri >= R.length) fromLeft = true;
          const burst = 1 + (rand(4) === 0 ? 1 : 0);
          for (let b = 0; b < burst; b++) {
            if (fromLeft && li < L.length) next.push({ c: L[li++], side: -1 });
            else if (!fromLeft && ri < R.length) next.push({ c: R[ri++], side: 1 });
          }
          fromLeft = !fromLeft;
        }

        const stagger = fast ? 30 : 42;
        await live(Promise.all(next.map(({ c, side }, k) => {
          setTimeout(() => { c.el.style.zIndex = 100 + k; }, k * stagger);
          sfx.snap((k * stagger + 180) / 1000, 0.2 + Math.random() * 0.14); // tiếng lá rơi khớp lúc lá chạm bộ bài
          return tween(c.el, { transform: stackT(k) }, {
            duration: 190,
            delay: k * stagger,
            easing: 'cubic-bezier(.3,.6,.3,1)',
            via: { transform: T(side * dx * 0.45, -k * 1.3 - 12, side * 3), offset: 0.45 },
          });
        })));
        order = next.map(x => x.c);
        order.forEach((c, k) => { c.el.style.zIndex = k; });
      }

      // Gõ bộ bài cho gọn
      sfx.tap(0.08);
      await live(Promise.all(order.map((c, k) => tween(c.el, { transform: stackT(k) }, {
        duration: 170, via: { transform: T(0, -k * 1.3 + 3, 0, 0.97) },
      }))));
    }

    // Xoè bài
    const count = order.length;
    const radius = Math.round(cw * 2.16); // 320px với lá 148px; lá to hơn trên màn rộng thì xoè rộng theo
    const ch = deck[0].el.offsetHeight;
    // Góc xoè lớn nhất mà lá ngoài cùng (kể cả phần góc bị xoay) vẫn nằm trong màn hình
    let spread = 34;
    const reach = deg => {
      const r = deg * Math.PI / 180;
      return radius * Math.sin(r) + (cw / 2) * Math.cos(r) + (ch / 2) * Math.sin(r);
    };
    while (spread > 4 && reach(spread) > W / 2 - 6) spread -= 0.5;
    const fan = order.map((_, k) => {
      const a = count === 1 ? 0 : -spread + (2 * spread * k) / (count - 1);
      const rad = a * Math.PI / 180;
      return { x: radius * Math.sin(rad), y: radius * (1 - Math.cos(rad)) + 18, a };
    });
    const fanT = (k, lift = 0) => {
      const { x, y, a } = fan[k];
      const rad = a * Math.PI / 180;
      return T(x + lift * Math.sin(rad), y - lift * Math.cos(rad), a);
    };

    const manual = state.settings.drawMode === 'manual';
    let pick = count - 1;
    if (!quick || manual) {
      sfx.swish(0, 0.5, 0.13, 700, 3000);
      stage.classList.add('fanned');
      await live(Promise.all(order.map((c, k) => tween(c.el, { transform: fanT(k) }, {
        duration: 440, delay: k * 22, easing: 'cubic-bezier(.2,.9,.25,1)',
      }))));
    }

    if (manual) {
      pick = await live(chooseCard(order, fanT, live));
    } else if (!quick) {
      pick = await scanPick(order, fanT, live);
    }

    // Rút lá được chọn, lật mặt
    stage.classList.remove('fanned');
    const chosen = order[pick];
    fillFace(chosen.face, food);
    chosen.el.classList.add('chosen');
    chosen.el.style.zIndex = 200;
    const others = order.filter(c => c !== chosen);
    const gone = Promise.all(others.map((c, k) => tween(c.el, { transform: T(0, 170, 0, 0.8), opacity: 0 }, {
      duration: 380, delay: k * 14, easing: 'cubic-bezier(.5,0,.75,0)',
    })));
    sfx.swish(0, 0.34, 0.17, 1200, 4200);
    await live(tween(chosen.el, { transform: T(0, -6, 0, 1.22) }, {
      duration: 540,
      easing: 'cubic-bezier(.2,.9,.3,1.12)',
      via: quick ? null : { transform: fanT(pick, 80).replace('scale(1)', 'scale(1.05)'), offset: 0.35 },
    }));
    stage.classList.add('lit');
    sfx.flip(quick ? 0 : 0.26);
    sfx.chime(quick ? 0.05 : 0.5);
    await live(flip(chosen.inner));
    await live(gone);
    others.forEach(c => c.el.remove());
    deck = [chosen];
  }

  // Ngón tay lướt qua các lá, chậm dần rồi dừng ở một lá (chế độ Tự động và nút "Chọn ngẫu nhiên").
  // start: lá đang được nhấc sẵn (người chơi đang rê tới) thì lướt tiếp từ lá đó.
  async function scanPick(order, fanT, live, start = -1) {
    const count = order.length;
    let i = start >= 0 ? start : rand(count);
    let dir = rand(2) ? 1 : -1;
    const steps = count + rand(Math.ceil(count / 2));
    let prev = -1;
    for (let s = 0; s < steps; s++) {
      const t = s / (steps - 1);
      const d = 45 + 180 * t ** 3;
      if (prev >= 0 && prev !== i) tween(order[prev].el, { transform: fanT(prev) }, { duration: d * 0.9 });
      tween(order[i].el, { transform: fanT(i, 24) }, { duration: d * 0.9, easing: 'cubic-bezier(.3,.7,.3,1)' });
      sfx.tick();
      prev = i;
      await live(sleep(d));
      if (s < steps - 1) {
        if (i + dir < 0 || i + dir >= count) dir = -dir;
        i += dir;
      }
    }
    await live(sleep(160));
    return prev;
  }

  // Người chơi tự rút: rê chuột / chạm / Tab / ← → để nhấc lá, bấm hoặc Enter để rút.
  function chooseCard(order, fanT, live) {
    const count = order.length;
    ui.phase = 'choosing';
    renderSpin();
    announce(`Bài đã xoè. Chọn một lá bài, hoặc dùng phím mũi tên rồi Enter.`);
    stage.classList.add('choosing');
    order.forEach((c, k) => {
      c.el.dataset.k = k;
      c.el.tabIndex = 0;
      c.el.setAttribute('role', 'button');
      c.el.setAttribute('aria-label', `Rút lá bài thứ ${k + 1}`);
    });

    let hi = -1;
    const lift = k => {
      if (k === hi) return;
      if (hi >= 0) tween(order[hi].el, { transform: fanT(hi) }, { duration: 160 });
      hi = k;
      tween(order[k].el, { transform: fanT(k, 26) }, { duration: 180, easing: 'cubic-bezier(.3,.7,.3,1)' });
      sfx.tick();
    };
    const indexOf = e => {
      const k = e.target.closest?.('.card')?.dataset.k;
      return k === undefined ? -1 : Number(k);
    };

    return new Promise((resolve, reject) => {
      const onOver = e => { const k = indexOf(e); if (k >= 0) lift(k); };
      const pickBy = k => {
        talk.edgePicked = count >= 5 && (k === 0 || k === count - 1);
        done(k);
      };
      const onClick = e => { const k = indexOf(e); if (k >= 0) pickBy(k); };
      const onKey = e => {
        if (ui.view !== 'spin' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const d = e.key === 'ArrowLeft' ? -1 : 1;
          const k = hi < 0 ? (d > 0 ? 0 : count - 1) : (hi + d + count) % count;
          order[k].el.focus({ preventScroll: true });
          lift(k);
        } else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button, input, a')) {
          e.preventDefault();
          pickBy(hi >= 0 ? hi : rand(count));
        }
      };
      stage.addEventListener('pointerover', onOver);
      stage.addEventListener('focusin', onOver);
      stage.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
      // "Chọn ngẫu nhiên": lướt qua từng lá như chế độ Tự động rồi mới rút
      ui.autoPick = () => {
        talk.autoPicked = true;
        const from = hi;
        cleanup();
        ui.phase = 'spinning';
        renderSpin();
        if (reduceMotion.matches) { resolve(rand(count)); return; }
        scanPick(order, fanT, live, from).then(resolve, reject);
      };
      ui.cancelChoose = () => { cleanup(); reject(CANCEL); };
      const slow = setTimeout(() => quip('slowPick'), 9000);

      function cleanup() {
        clearTimeout(slow);
        stage.removeEventListener('pointerover', onOver);
        stage.removeEventListener('focusin', onOver);
        stage.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey);
        ui.autoPick = null;
        ui.cancelChoose = null;
        stage.classList.remove('choosing');
        order.forEach(c => ['tabindex', 'role', 'aria-label'].forEach(a => c.el.removeAttribute(a)));
      }
      function done(k) {
        cleanup();
        ui.phase = 'spinning';
        renderSpin();
        resolve(k);
      }
    });
  }

  async function spin() {
    if (busy()) return;
    let pool = spinPool();
    if (ui.rejected && pool.length > 1) pool = pool.filter(f => f.id !== ui.rejected);
    if (!pool.length) { renderSpin(); return; }

    const food = pool[rand(pool.length)];
    const size = isQuick() ? quickDeckSize(quickFoods().length) : Math.max(7, Math.min(DECK_MAX, pool.length));
    const run = ++spinRun;
    if (isQuick()) {
      ui.quickEdit = false; // thu gọn khung nhập cho sân khấu rộng chỗ
      clearTimeout(quickSaveTimer);
      save();
      if (document.activeElement === quickText) quickText.blur();
    }
    sfx.unlock();
    quipOnSpinStart();
    ui.phase = 'spinning';
    ui.current = null;
    renderSpin();
    announce('Đang xào bài…');
    try {
      await shuffleAndPick(food, size, run);
    } catch (err) {
      if (err === CANCEL) return;
      console.error(err);
    }
    if (run !== spinRun) return;
    ui.phase = 'revealed';
    ui.current = food;
    renderSpin();
    announce(`Rút được: ${food.name}. Bấm “Chốt món này” nếu ưng.`);
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(18);
    quipOnReveal(food, pool.length);
  }

  // Bỏ lượt đang xào / đang chọn / lá vừa lật, gom bài về bộ úp như lúc đầu
  function backToDeck() {
    if (ui.phase === 'idle') return;
    const was = ui.phase;
    const left = ui.current;
    spinRun++;
    ui.cancelChoose?.();
    sfx.stop();
    sfx.unlock();
    sfx.swish(0, 0.26, 0.14, 3000, 900);
    deck.forEach(c => c.el.getAnimations({ subtree: true }).forEach(a => a.cancel()));
    stage.classList.remove('lit', 'choosing');
    ui.phase = 'idle';
    ui.current = null;
    ui.rejected = null;
    resetDeck();
    renderSpin();
    announce('Đã về bộ bài.');
    hideQuip();
    if (was === 'revealed' && left) quip('backReveal', { name: left.name }, 0.8);
    else if (was === 'spinning' || was === 'choosing') quip('backMid', {}, 0.6);
  }

  function commit() {
    const food = ui.current;
    if (!food || ui.phase !== 'revealed') return;
    // Bốc nhanh không thuộc Thực đơn nên không ghi vào Gần đây
    let bumped = null;
    if (!food.quick) {
      const mine = recentOf(ui.mode);
      bumped = mine.length >= RECENT_MAX ? mine[RECENT_MAX - 1] : null;
      state.recent = trimRecent([{ id: uid(), foodId: food.id, name: food.name, cat: food.cat, mode: ui.mode, at: Date.now() }, ...state.recent]);
      save();
    }
    ui.phase = 'committed';
    ui.rejected = null;
    stage.querySelector('.card.chosen .card-face')?.insertAdjacentHTML('beforeend', '<span class="stamp">ĐÃ CHỐT</span>');
    sfx.thump(0.05);
    quipOnCommit(food);
    renderAll();
    // Không hiện thông báo nữa, lời bình của bộ bài là phản hồi; trình đọc màn hình vẫn được báo đủ
    announce(`Đã chốt ${food.name}.${bumped ? ` ${nameOf(bumped)} được trả lại bộ bài.` : ''}`);
  }

  function setSpinFilter(filter) {
    if (busy() || filter === ui.spinFilter) return;
    ui.spinFilter = filter;
    state.settings.spinFilter = filter; // lần mở app sau giữ nguyên loại món này
    save();
    ui.rejected = null;
    if (ui.phase !== 'idle') {
      ui.phase = 'idle';
      ui.current = null;
      resetDeck();
    }
    renderSpin();
    if (flipped(talk.filterFlips, 4)) quip('flipFilter');
  }

  function setVeg(on) {
    if (busy() || on === state.settings.vegOnly) return;
    state.settings.vegOnly = on;
    save();
    ui.rejected = null;
    if (ui.phase !== 'idle') {
      ui.phase = 'idle';
      ui.current = null;
      resetDeck();
    }
    renderSpin();
    const left = spinPool().length;
    announce(on ? `Chỉ món chay: ${left} món trong bộ bài.` : `Tất cả món: ${left} món trong bộ bài.`);
    hideQuip(); // câu cũ (vd. "đã bật chay") không còn đúng nữa
    if (flipped(talk.filterFlips, 4)) quip('flipFilter');
    else if (on && !left) quip('vegEmpty');
    else if (on) quip('vegOn', { n: left }, 0.75);
    else quip('vegOff', {}, 0.6);
  }

  function setMode(mode) {
    if (busy() || mode === ui.mode || !(MODES[mode] || mode === 'quick')) return;
    ui.mode = mode;
    if (MODES[mode]) ui.recentMode = mode;
    state.settings.lastMode = mode; // lần mở app sau quay lại đúng chế độ này
    save();
    ui.rejected = null;
    const quick = mode === 'quick';
    const items = quick ? quickFoods().length : 0;
    if (quick) ui.quickEdit = items < QUICK_MIN;
    if (ui.phase !== 'idle') {
      ui.phase = 'idle';
      ui.current = null;
      resetDeck();
    } else syncIdleDeck();
    renderSpin();
    renderRecent();
    announce(quick
      ? `Bốc nhanh: ${items} món trong danh sách.`
      : `Chế độ ${MODES[mode].label}: ${spinPool().length} món trong bộ bài.`);
    if (flipped(talk.modeFlips, 3)) quip('flipMode');
    else if (quick) quip('quickOn', {}, 0.5);
    // Danh sách trống: gõ được ngay (điện thoại thì không tự bật bàn phím)
    if (quick && !items && matchMedia('(pointer: fine)').matches) quickText.focus({ preventScroll: true });
  }

  // ---------- Màn Thực đơn ----------
  const form = $('#foodForm');
  const nameInput = $('#nameInput');
  const imgInput = $('#imgInput');
  const imgPreview = $('#imgPreview');

  $('#catSeg').innerHTML = Object.entries(CATS).map(([id, c]) => `
    <label data-cat="${id}"><input type="radio" name="cat" value="${id}"><span>${suit(id)} ${c.label}</span></label>`).join('');

  // cat = null: chưa chọn loại nào
  const setFormCat = cat => { for (const r of form.elements.cat) r.checked = r.value === cat; };
  const heartPick = $('#heartPick');
  heartPick.innerHTML = Array.from({ length: HEARTS_MAX }, (_, i) => `
    <label title="${i + 1} tim"><input type="radio" name="hearts" value="${i + 1}" aria-label="${i + 1} tim"><span aria-hidden="true">♥</span></label>`).join('');
  // n = 0: chưa chấm tim (lưu thì tính HEARTS_DEFAULT)
  const setFormHearts = n => {
    for (const r of form.elements.hearts) r.checked = Number(r.value) === n;
    heartPick.dataset.v = n;
    heartPick.querySelectorAll('label').forEach((l, i) => l.classList.toggle('on', i < n));
  };
  heartPick.addEventListener('change', e => setFormHearts(Number(e.target.value)));
  setFormHearts(HEARTS_DEFAULT);
  const setFormVeg = on => { form.elements.veg.checked = on; };
  const setFormWhere = (out, cook) => {
    form.elements.out.checked = out;
    form.elements.cook.checked = cook;
  };

  function showPreview(src) {
    imgPreview.hidden = !src;
    if (src) imgPreview.src = src; else imgPreview.removeAttribute('src');
    $('#imgPick').classList.toggle('has-img', !!src);
    $('#clearImg').hidden = !src;
  }

  function resetForm() {
    ui.editingId = null;
    ui.pendingImg = undefined;
    nameInput.value = '';
    imgInput.value = '';
    showPreview(null);
    setFormCat(null);
    setFormWhere(false, false);
    setFormVeg(false);
    setFormHearts(0);
    showFormError('');
    $('#formTitle').textContent = 'Thêm món';
    $('#submitBtn').textContent = 'Thêm vào thực đơn';
  }

  // Thêm / sửa món trong popup
  const foodDialog = $('#foodDialog');
  // Món mới luôn mở với form trống hoàn toàn: chưa chọn loại, ăn ngoài/nấu, tim, chay
  function openAdd() {
    resetForm();
    renderMenu();
    showFoodDialog();
  }
  function showFoodDialog() {
    if (!foodDialog.open) foodDialog.showModal();
    foodDialog.querySelector('.sheet-body').scrollTop = 0;
    nameInput.focus();
  }
  // Báo lỗi ngay trong popup (toast nằm dưới lớp popup nên không thấy)
  function showFormError(msg, focusEl) {
    const el = $('#formError');
    el.textContent = msg;
    el.hidden = !msg;
    focusEl?.focus();
  }
  function closeFoodDialog() {
    if (foodDialog.open) foodDialog.close();
    afterFoodDialogClosed();
  }
  function afterFoodDialogClosed() {
    if (!ui.editingId && !nameInput.value && ui.pendingImg === undefined) return;
    resetForm();
    renderMenu(); // bỏ viền "đang sửa" trên lá
  }

  function startEdit(id) {
    const f = state.foods.find(x => x.id === id);
    if (!f) return;
    ui.editingId = id;
    ui.pendingImg = undefined;
    nameInput.value = f.name;
    setFormCat(f.cat);
    setFormWhere(f.out, f.cook);
    setFormVeg(f.veg);
    setFormHearts(f.hearts);
    showPreview(f.img);
    $('#formTitle').textContent = 'Sửa món';
    $('#submitBtn').textContent = 'Lưu thay đổi';
    renderMenu();
    showFoodDialog();
  }

  // Ảnh món chỉ hiện nhỏ trên lá bài (tối đa ~160px), 320px đủ nét cho màn 2x–3x.
  // maxKB: hạ dần chất lượng tới khi ảnh vừa cỡ này.
  const FOOD_IMG = { w: 320, h: 320, maxKB: 24 };
  const BACK_IMG = { w: 360, h: 500, maxKB: 40 };
  const QUALITIES = [0.82, 0.74, 0.66, 0.58];

  // WebP nhẹ hơn JPEG ~30%. Safari không xuất được WebP (âm thầm trả PNG) nên dùng JPEG.
  const IMG_TYPE = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    return c.toDataURL('image/webp').startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
  })();

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    return [c, ctx];
  }

  // Cắt ảnh ở giữa theo khổ w×h rồi nén, trả về data URL
  async function fileToImage(file, { w, h, maxKB }) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = url;
      });
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sw = Math.min(iw, ih * w / h), sh = sw * h / w;
      // Thu nhỏ từng nửa một để ảnh nét, không răng cưa (Safari bỏ qua imageSmoothingQuality).
      // Bước đầu tối đa 2048px để không vượt giới hạn canvas của iPhone với ảnh 48MP.
      let cw = w, ch = h;
      while (cw * 2 <= sw && cw * 2 <= 2048) { cw *= 2; ch *= 2; }
      let [canvas, ctx] = makeCanvas(cw, ch);
      ctx.fillStyle = '#FFF8EC'; // ảnh PNG trong suốt không bị nền đen khi ra JPEG
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, cw, ch);
      while (cw > w) {
        cw /= 2;
        ch /= 2;
        const [next, nctx] = makeCanvas(cw, ch);
        nctx.drawImage(canvas, 0, 0, cw, ch);
        canvas = next;
      }
      let out;
      for (const q of QUALITIES) {
        out = canvas.toDataURL(IMG_TYPE, q);
        if (out.length * 0.75 <= maxKB * 1024) break; // base64 → số byte thật
      }
      return out;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function readImage(file, spec) {
    if (!file) return null;
    if (!file.type.startsWith('image/')) { toast('File này không phải ảnh.'); return null; }
    try {
      return await fileToImage(file, spec);
    } catch {
      toast('Không đọc được ảnh này, thử ảnh JPG hoặc PNG nhé.');
      return null;
    }
  }

  async function takeImage(file) {
    const img = await readImage(file, FOOD_IMG);
    if (!img) return;
    ui.pendingImg = img;
    showPreview(img);
  }

  function dropZone(el, onFile) {
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drag'); });
    el.addEventListener('dragleave', () => el.classList.remove('drag'));
    el.addEventListener('drop', e => {
      e.preventDefault();
      el.classList.remove('drag');
      onFile(e.dataTransfer.files[0]);
    });
  }

  // ---- Bộ lọc Thực đơn: [khoá, tiêu đề, [[giá trị, chữ, icon HTML, màu khi chọn, chữ đọc cho trình đọc màn hình]]]
  // Số tim: chọn toán tử (≥ = ≤) ở hàng chip, số tim ở hàng 5 trái tim bên dưới (ui.menuHeartsN)
  const HEART_OPS = { gte: (a, b) => a >= b, eq: (a, b) => a === b, lte: (a, b) => a <= b };
  const HEART_OP_CHOICES = [['all', 'Tất cả', ''], ['gte', 'Trở lên', '≥'], ['eq', 'Đúng bằng', '='], ['lte', 'Trở xuống', '≤']];
  const CAT_COLOR = { main: 'var(--tomato)', snack: 'var(--snack)', drink: 'var(--teal)' };
  const MENU_FILTERS = [
    ['cat', 'Loại món', [['all', 'Tất cả'], ...Object.entries(CATS).map(([id, c]) => [id, c.label, suit(id), CAT_COLOR[id]])]],
    ['veg', 'Chay / Mặn', [['all', 'Tất cả'], ['veg', 'Chay', '<i class="veg-icon" aria-hidden="true"></i>', 'var(--veg)'], ['meat', 'Mặn', '<i class="meat-icon" aria-hidden="true"></i>', 'var(--meat)']]],
    ['where', 'Ăn ngoài / Nấu ăn', [['all', 'Tất cả'], ['out', 'Ăn ngoài', MODES.out.emoji, 'var(--out)'], ['cook', 'Nấu ăn', MODES.cook.emoji, 'var(--cook)']]],
    ['hearts', 'Số tim', [['all', 'Tất cả'], ['gte', '≥', '', '', 'Từ số tim này trở lên'], ['eq', '=', '', '', 'Đúng số tim này'], ['lte', '≤', '', '', 'Từ số tim này trở xuống']]],
  ];
  const menuMatch = (f, flt = ui.menuFilters) =>
    (flt.cat === 'all' || f.cat === flt.cat)
    && (flt.veg === 'all' || f.veg === (flt.veg === 'veg'))
    && (flt.where === 'all' || !!f[flt.where])
    && (flt.hearts === 'all' || HEART_OPS[flt.hearts](f.hearts, ui.menuHeartsN));
  // Tim nhỏ in liền (tô n tim), kèm chữ cho trình đọc màn hình
  const miniHearts = n => `<span class="mini-hearts" aria-hidden="true">${'♥'.repeat(n)}</span><span class="sr-only">${n} tim</span>`;
  // Các bộ lọc đang bật, theo thứ tự trong bảng: [[khoá, nhãn HTML]]
  const activeFilters = () => MENU_FILTERS
    .filter(([key]) => ui.menuFilters[key] !== 'all')
    .map(([key, , opts]) => {
      const [, label, , , aria] = opts.find(([v]) => v === ui.menuFilters[key]);
      return [key, key === 'hearts' ? `<span aria-hidden="true">${label}</span><span class="sr-only">${aria}:</span> ${miniHearts(ui.menuHeartsN)}` : label];
    });

  // Hàng 5 trái tim chọn số tim cho bộ lọc; mờ đi khi đang "Tất cả"
  const heartsRowHTML = () => `
    <div class="filter-hearts${ui.menuFilters.hearts === 'all' ? ' idle' : ''}" role="radiogroup" aria-label="Số tim">
      ${Array.from({ length: HEARTS_MAX }, (_, i) => `<button type="button" class="${i < ui.menuHeartsN ? 'on' : ''}" data-act="hearts-n" data-n="${i + 1}" role="radio" aria-checked="${i + 1 === ui.menuHeartsN}" aria-label="${i + 1} tim"><span aria-hidden="true">♥</span></button>`).join('')}
    </div>`;

  // Các mục lọc dạng chip (Số tim có khung riêng trong index.html)
  function filterPillsHTML() {
    return MENU_FILTERS.filter(([key]) => key !== 'hearts').map(([key, title, opts]) => `
      <div class="filter-sec">
        <h4 id="flt-${key}">${title}</h4>
        <div class="filter-pills" role="group" aria-labelledby="flt-${key}">
          ${opts.map(([val, label, icon, c]) => `<button type="button" class="chip pill" data-key="${key}" data-val="${val}" aria-pressed="${ui.menuFilters[key] === val}"${c ? ` style="--c: ${c}"` : ''}>${icon ?? ''}${label}</button>`).join('')}
        </div>
      </div>`).join('');
  }

  function filterFootHTML(shown) {
    const n = activeFilters().length;
    return `
      <div class="filter-foot">
        <button type="button" class="link" data-act="clear-filters"${n ? '' : ' disabled'}>Xoá lọc</button>
        <span class="muted">Đang hiện ${shown} món</span>
      </div>`;
  }

  function renderMenu() {
    const total = state.foods.length;

    const rest = { out: restingIds('out'), cook: restingIds('cook') };
    const items = state.foods.filter(f => menuMatch(f));

    // Hàng công cụ: tóm tắt bên trái, nút icon Lọc (kèm số bộ lọc đang bật) / Nhóm theo bên phải
    const active = activeFilters();
    $('#menuSummary').innerHTML = !active.length
      ? (total ? `Tất cả <b>${total}</b> món` : '')
      : `<b>${items.length}</b>/${total} món · ${active.map(([, label]) => label).join(' · ')} <button type="button" class="link inline" data-act="clear-filters">Xoá lọc</button>`;
    const filterBtn = $('#filterBtn');
    filterBtn.innerHTML = `${ICONS.filter}${active.length ? `<span class="tool-badge">${active.length}</span>` : ''}`;
    filterBtn.classList.toggle('on', active.length > 0);
    filterBtn.setAttribute('aria-label', active.length ? `Bộ lọc, đang bật ${active.length}` : 'Bộ lọc');
    filterBtn.title = 'Lọc thực đơn';
    $('#filterPills').innerHTML = filterPillsHTML();
    heartsOpPicker.render(HEART_OP_CHOICES, ui.menuFilters.hearts, { name: 'Số tim' });
    $('#filterHearts').innerHTML = heartsRowHTML();
    $('#filterFoot').innerHTML = filterFootHTML(items.length);
    // Nút nhỏ dưới lá: chỉ biểu tượng, chú thích ở title / aria-label
    const toggle = (f, mode) => {
      const on = !!f[mode];
      const label = mode === 'veg' ? 'Món chay' : MODES[mode].label;
      const emoji = mode === 'veg' ? '<i class="veg-icon" aria-hidden="true"></i>' : MODES[mode].emoji;
      const tip = mode === 'veg' ? `${on ? 'Bỏ nhãn' : 'Đánh dấu'} món chay` : `${on ? 'Bỏ khỏi' : 'Thêm vào'} bộ bài ${label.toLowerCase()}`;
      return `<button type="button" class="card-tog${mode === 'veg' ? ' veg-tog' : ''}" data-act="tog-${mode}" aria-pressed="${on}" aria-label="${label}" title="${tip}">${emoji}</button>`;
    };
    const restNote = f => {
      const where = ['out', 'cook'].filter(m => rest[m].has(f.id));
      if (!where.length) return '';
      return `<span class="rest-badge">Đang nghỉ${where.length === 2 ? '' : ` · ${where[0] === 'out' ? 'ngoài' : 'nấu'}`}</span>`;
    };
    const row = f => `
      <li class="food-card${ui.editingId === f.id ? ' editing' : ''}" data-id="${f.id}">
        ${restNote(f)}
        <div class="card-face mini-face" data-cat="${f.cat}" data-act="edit" role="button" tabindex="0" aria-label="Sửa ${esc(f.name)}" title="Bấm để sửa">${faceHTML(f, { rate: true })}</div>
        <span class="pick-mark" aria-hidden="true">${ICONS.check}</span>
        <div class="card-tools">
          ${toggle(f, 'out')}${toggle(f, 'cook')}${toggle(f, 'veg')}
          <button type="button" class="card-tog card-del" data-act="del" aria-label="Xoá ${esc(f.name)}" title="Xoá">${ICONS.trash}</button>
        </div>
      </li>`;

    // Nhóm theo: bỏ lựa chọn "Loại món" khi đang lọc một loại (vd. lọc Nước thì mọi món đều là nước)
    const choices = MENU_GROUPS.filter(([id]) => id !== 'cat' || ui.menuFilters.cat === 'all');
    const group = choices.some(([id]) => id === state.settings.menuGroup) ? state.settings.menuGroup : 'none';
    groupPicker.render(choices, group, { name: 'Nhóm theo', icon: ICONS.group });

    const groups = menuGroups(items, group);
    $('#foodList').innerHTML = !items.length
      ? `<li class="empty-note">${active.length ? 'Không có món nào khớp bộ lọc. <button type="button" class="link inline" data-act="clear-filters">Xoá lọc</button>' : 'Chưa có món nào ở mục này.'}</li>`
      : groups
        ? groups.filter(g => g.items.length).map(g => `
          <li class="group-head"${g.cat ? ` data-cat="${g.cat}"` : ''}><span>${g.label}</span><small>${g.items.length}</small></li>
          ${g.items.map(row).join('')}`).join('')
        : items.map(row).join('');

    $('#selectBtn').hidden = !state.foods.length;
    syncSelection();
  }

  // ---- Chọn nhiều lá để xoá: chỉ đổi class / nhãn trên lá có sẵn, không vẽ lại cả danh sách
  function setSelecting(on) {
    ui.selecting = on;
    ui.selected.clear();
    syncSelection();
    if (on) announce('Chế độ chọn nhiều: bấm vào lá để chọn món cần xoá');
  }

  function toggleSelected(id) {
    if (ui.selected.has(id)) ui.selected.delete(id);
    else ui.selected.add(id);
    syncSelection();
  }

  const visibleFoods = () => state.foods.filter(f => menuMatch(f));

  function syncSelection() {
    // Món đã bị xoá / khôi phục thì bỏ khỏi danh sách chọn
    for (const id of ui.selected) if (!state.foods.some(f => f.id === id)) ui.selected.delete(id);
    if (ui.selecting && !state.foods.length) ui.selecting = false;
    const on = ui.selecting;
    const n = ui.selected.size;
    $('.menu-head').classList.toggle('selecting', on);
    $('#selectBar').hidden = !on;
    $('#foodList').classList.toggle('selecting', on);
    $('#selectBtn').setAttribute('aria-pressed', String(on));
    $('#selectBtn').hidden = on || !state.foods.length; // đang chọn thì thanh trên đầu đã có nút thoát
    for (const card of $('#foodList').querySelectorAll('.food-card')) {
      const f = state.foods.find(x => x.id === card.dataset.id);
      const picked = on && ui.selected.has(card.dataset.id);
      const face = card.querySelector('.card-face');
      card.classList.toggle('selected', picked);
      face.setAttribute('aria-label', `${on ? 'Chọn' : 'Sửa'} ${f?.name ?? ''}`);
      face.title = on ? (picked ? 'Bấm để bỏ chọn' : 'Bấm để chọn') : 'Bấm để sửa';
      if (on) face.setAttribute('aria-pressed', String(picked));
      else face.removeAttribute('aria-pressed');
    }
    if (!on) return;
    const visible = visibleFoods();
    const allPicked = visible.length > 0 && visible.every(f => ui.selected.has(f.id));
    $('#selectCount').textContent = n ? `Đã chọn ${n} món` : 'Chọn món để xoá';
    $('#selectAll').textContent = allPicked ? 'Bỏ chọn hết' : 'Chọn hết';
    $('#selectAll').hidden = !visible.length;
    $('#selectDelete').innerHTML = `${ICONS.trash}<span>Xoá${n ? ` (${n})` : ''}</span>`;
    $('#selectDelete').disabled = !n;
  }

  function toggleSelectAll() {
    const visible = visibleFoods();
    const allPicked = visible.every(f => ui.selected.has(f.id));
    for (const f of visible) {
      if (allPicked) ui.selected.delete(f.id);
      else ui.selected.add(f.id);
    }
    syncSelection();
  }

  // ---- Dropdown dùng chung (Loại món ở Bốc bài, Nhóm theo ở Thực đơn): nút kiểu chip + danh sách thả xuống
  // (mẫu listbox, dùng được bằng bàn phím ↑ ↓ Home End Enter Esc)
  function dropdown(picker, onPick) {
    const btn = picker.querySelector('.dropdown-btn');
    const list = picker.querySelector('.dropdown-list');
    const options = () => [...list.querySelectorAll('[role=option]')];
    const outside = e => { if (!picker.contains(e.target)) close(); };
    function open() {
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      (list.querySelector('[aria-selected=true]') ?? options()[0])?.focus();
      document.addEventListener('pointerdown', outside, true);
    }
    function close(refocus = false) {
      if (list.hidden) return;
      list.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', outside, true);
      if (refocus) btn.focus();
    }
    const pick = id => { close(true); onPick(id); };

    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        open();
      }
    });
    list.addEventListener('click', e => {
      const id = e.target.closest('[data-value]')?.dataset.value;
      if (id) pick(id);
    });
    list.addEventListener('keydown', e => {
      const opts = options();
      const i = opts.indexOf(document.activeElement);
      const go = k => { e.preventDefault(); opts[(k + opts.length) % opts.length].focus(); };
      if (e.key === 'ArrowDown') go(i + 1);
      else if (e.key === 'ArrowUp') go(i - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(opts.length - 1);
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (i >= 0) pick(opts[i].dataset.value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      } else if (e.key === 'Tab') close();
    });

    return {
      close,
      isOpen: () => !list.hidden,
      // choices: [[id, chữ, icon HTML]]; name: tên đọc cho trình đọc màn hình; key: chữ nhạt đứng đầu nút (tuỳ chọn);
      // icon: nút chỉ là icon (lựa chọn hiện ở title), sáng lên khi khác lựa chọn đầu tiên
      render(choices, current, { name, key, icon: btnIcon } = {}) {
        const [, label, icon] = choices.find(([id]) => id === current);
        btn.innerHTML = btnIcon ?? `${key ? `<span class="dropdown-key">${key}</span>` : ''}<span class="dropdown-icon" aria-hidden="true">${icon}</span><span class="dropdown-label">${label}</span>${ICONS.chevron}`;
        btn.setAttribute('aria-label', `${name}: ${label}`);
        if (btnIcon) {
          btn.title = `${name}: ${label}`;
          btn.classList.toggle('on', current !== choices[0][0]);
        }
        list.innerHTML = choices.map(([id, text, ic]) => `
          <li role="option" data-value="${id}" aria-selected="${id === current}" tabindex="-1">
            <span class="dropdown-emoji" aria-hidden="true">${ic}</span><span class="dropdown-text">${text}</span>${id === current ? ICONS.check : ''}
          </li>`).join('');
      },
    };
  }

  const groupPicker = dropdown($('#groupPicker'), id => {
    if (id === state.settings.menuGroup) return;
    state.settings.menuGroup = id;
    save();
    renderMenu();
  });

  // Loại món ở màn Bốc bài: Tất cả / Món chính / Ăn vặt / Nước
  const CAT_CHOICES = FILTERS.map(f => [f.id, f.label, CATS[f.id] ? suit(f.id) : '<i class="all-icon" aria-hidden="true"></i>']);
  const catPicker = dropdown($('#catPicker'), id => setSpinFilter(id));
  // Toán tử của bộ lọc Số tim (Thực đơn)
  const heartsOpPicker = dropdown($('#heartsOpPicker'), id => {
    ui.menuFilters.hearts = id;
    renderMenu();
  });

  // Chia món thành các nhóm có tiêu đề; "none" thì trả về null (danh sách phẳng)
  function menuGroups(items, by) {
    if (by === 'cat') {
      return Object.entries(CATS).map(([id, c]) => ({ label: `${suit(id)} ${c.label}`, cat: id, items: items.filter(f => f.cat === id) }));
    }
    if (by === 'veg') {
      return [
        { label: '<i class="veg-icon" aria-hidden="true"></i> Món chay', items: items.filter(f => f.veg) },
        { label: '<i class="meat-icon" aria-hidden="true"></i> Món mặn', items: items.filter(f => !f.veg) },
      ];
    }
    if (by === 'where') {
      return [
        { label: '<i class="mode-icon" data-m="out" aria-hidden="true"></i> Chỉ ăn ngoài', items: items.filter(f => f.out && !f.cook) },
        { label: '<i class="mode-icon" data-m="cook" aria-hidden="true"></i> Chỉ nấu ăn', items: items.filter(f => f.cook && !f.out) },
        { label: '<i class="mode-icon" data-m="out" aria-hidden="true"></i><i class="mode-icon" data-m="cook" aria-hidden="true"></i> Cả hai', items: items.filter(f => f.out && f.cook) },
      ];
    }
    return null;
  }

  function toggleWhere(id, mode) {
    const f = state.foods.find(x => x.id === id);
    if (!f) return;
    const other = mode === 'out' ? 'cook' : 'out';
    if (f[mode] && !f[other]) {
      toast('Mỗi món cần ít nhất một: Ăn ngoài hoặc Nấu ăn.');
      return;
    }
    state.foods = state.foods.map(x => x.id === id ? { ...x, [mode]: !x[mode] } : x);
    if (ui.editingId === id) form.elements[mode].checked = !f[mode];
    save();
    renderAll();
    if (!f[mode]) quip(mode === 'cook' ? 'whereCook' : 'whereOut', { name: f.name }, 0.5);
  }

  function toggleVeg(id) {
    const f = state.foods.find(x => x.id === id);
    if (!f) return;
    state.foods = state.foods.map(x => x.id === id ? { ...x, veg: !x.veg } : x);
    if (ui.editingId === id) setFormVeg(!f.veg);
    save();
    renderAll();
    quipOnVegEdit(f.name, !f.veg);
  }

  function rateFood(id, n) {
    const f = state.foods.find(x => x.id === id);
    if (!f || f.hearts === n) return;
    state.foods = state.foods.map(x => x.id === id ? { ...x, hearts: n } : x);
    if (ui.editingId === id) setFormHearts(n);
    save();
    renderMenu();
    announce(`${f.name}: ${n}/${HEARTS_MAX} tim`);
    if (n === 5 || n === 1) quip(n === 5 ? 'rate5' : 'rate1', { name: f.name }, 0.6);
  }

  function removeFood(id) {
    const idx = state.foods.findIndex(f => f.id === id);
    if (idx < 0) return;
    const food = state.foods[idx];
    state.foods = state.foods.filter(f => f.id !== id);
    if (ui.editingId === id) resetForm();
    save();
    renderAll();
    toast(`Đã xoá ${food.name}`, {
      label: 'Hoàn tác',
      run: () => {
        state.foods = [...state.foods.slice(0, idx), food, ...state.foods.slice(idx)];
        save();
        renderAll();
        quip('restoreFood', { name: food.name }, 0.8);
      },
    });
    quip(food.hearts === 5 ? 'deleteFive' : 'deleteFood', { name: food.name }, food.hearts === 5 ? 0.9 : 0.6);
  }

  // Xoá một lần nhiều món (chế độ chọn nhiều), Hoàn tác trả mỗi món về đúng vị trí cũ
  function removeFoods(ids) {
    const gone = state.foods.map((f, i) => [i, f]).filter(([, f]) => ids.has(f.id));
    if (!gone.length) return;
    if (gone.length === 1) { setSelecting(false); removeFood(gone[0][1].id); return; }
    state.foods = state.foods.filter(f => !ids.has(f.id));
    if (ids.has(ui.editingId)) resetForm();
    ui.selecting = false;
    ui.selected.clear();
    save();
    renderAll();
    toast(`Đã xoá ${gone.length} món`, {
      label: 'Hoàn tác',
      run: () => {
        const foods = state.foods.slice();
        for (const [i, f] of gone) foods.splice(i, 0, f); // chèn theo thứ tự vị trí tăng dần: về đúng chỗ cũ
        state.foods = foods;
        save();
        renderAll();
      },
    });
  }

  // ---------- Màn Gần đây: hai danh sách ăn ngoài / nấu ăn ----------
  function recentColHTML(mode) {
    const list = recentOf(mode);
    const rows = list.map((r, i) => {
      const view = foodOf(r) ?? { name: r.name, cat: r.cat, img: null, emoji: null };
      return `
        <li class="recent" data-id="${r.id}">
          <span class="rank">${i + 1}</span>
          ${thumbHTML(view)}
          <div class="food-main">
            <div class="food-name">${esc(view.name)}</div>
            <div class="food-meta">
              <span class="tag" data-cat="${view.cat}">${CATS[view.cat]?.label ?? ''}</span>
              <span class="when">${when(r.at)}</span>
            </div>
          </div>
          <button type="button" class="icon-btn danger" data-act="remove" aria-label="Bỏ ${esc(view.name)} khỏi danh sách" title="Bỏ khỏi danh sách">${ICONS.x}</button>
        </li>`;
    });
    for (let i = list.length; i < RECENT_MAX; i++) {
      rows.push(`<li class="slot"><span class="rank">${i + 1}</span><span>Ô trống</span></li>`);
    }
    const meter = Array.from({ length: RECENT_MAX }, (_, i) => `<i class="${i < list.length ? 'on' : ''}"></i>`).join('');
    const m = MODES[mode];
    return `
      <section class="recent-col${ui.recentMode === mode ? ' active' : ''}" data-mode="${mode}" aria-label="${m.label}">
        <div class="col-head">
          <h3><span aria-hidden="true">${m.emoji}</span> ${m.label}</h3>
          <div class="col-tools">
            <button type="button" class="clear-recent" data-act="clear"${list.length ? '' : ' disabled'}>${ICONS.trash}Xoá lịch sử ${m.label.toLowerCase()}</button>
            <span class="meter">${meter}<b>${list.length}/${RECENT_MAX}</b></span>
          </div>
        </div>
        <ol class="recent-list">${rows.join('')}</ol>
      </section>`;
  }

  function renderRecent() {
    for (const r of $('#recentSeg').querySelectorAll('input')) {
      r.checked = r.value === ui.recentMode;
      r.nextElementSibling.querySelector('small').textContent = recentOf(r.value).length;
    }
    $('#recentCols').innerHTML = recentColHTML('out') + recentColHTML('cook');
  }

  function removeRecent(id) {
    const idx = state.recent.findIndex(r => r.id === id);
    if (idx < 0) return;
    const entry = state.recent[idx];
    state.recent = state.recent.filter(r => r.id !== id);
    save();
    renderAll();
    toast(`${nameOf(entry)} đã quay lại bộ bài ${MODES[entry.mode].label.toLowerCase()}`, {
      label: 'Hoàn tác',
      run: () => {
        state.recent = trimRecent([...state.recent.slice(0, idx), entry, ...state.recent.slice(idx)]);
        save();
        renderAll();
      },
    });
  }

  function clearRecent(mode) {
    const before = state.recent;
    state.recent = state.recent.filter(r => r.mode !== mode);
    save();
    renderAll();
    toast(`Đã xoá lịch sử ${MODES[mode].label.toLowerCase()}, các món quay lại bộ bài`, {
      label: 'Hoàn tác',
      run: () => { state.recent = before; save(); renderAll(); },
    });
  }

  // ---------- Xem bộ bài trước khi xào ----------
  const deckDialog = $('#deckDialog');

  function openPeek() {
    talk.peeks++;
    const mini = (f, cls = '') => `<div class="card-face mini-face${cls}" data-cat="${f.cat}">${faceHTML(f)}</div>`;
    if (isQuick()) {
      const items = quickFoods();
      const ok = items.length >= QUICK_MIN;
      $('#deckTitle').textContent = 'Bộ bài bốc nhanh';
      $('#deckSub').innerHTML = ok
        ? `<b>${items.length}</b> món${items.length < QUICK_DECK ? ` · xào sẽ ${cloneNote(items.length)}` : ''}`
        : `Cần ít nhất ${QUICK_MIN} món để xào.`;
      $('#deckGrid').innerHTML = items.length ? items.map(f => mini(f)).join('') : '<p class="empty-note">Gõ danh sách món vào khung Bốc nhanh, mỗi dòng một món.</p>';
      $('#restWrap').hidden = true;
      $('#peekSpin').disabled = !ok || busy();
      deckDialog.showModal();
      deckDialog.querySelector('.sheet-body').scrollTop = 0;
      return;
    }
    const inCat = deckFoods();
    const rest = restingIds();
    const pool = inCat.filter(f => !rest.has(f.id));
    const resting = inCat.filter(f => rest.has(f.id));
    $('#deckTitle').textContent = [`Bộ bài ${MODES[ui.mode].label.toLowerCase()}`, state.settings.vegOnly ? 'Chay' : '', ui.spinFilter === 'all' ? '' : CATS[ui.spinFilter].label].filter(Boolean).join(' · ');
    $('#deckSub').innerHTML = pool.length
      ? `<b>${pool.length}</b> món có thể rút trúng${resting.length ? ` · ${resting.length} món đang nghỉ` : ''}`
      : 'Chưa có món nào để xào.';
    $('#deckGrid').innerHTML = pool.length ? pool.map(f => mini(f)).join('') : `<p class="empty-note">Tick “${MODES[ui.mode].label}” cho món trong Thực đơn, hoặc bỏ bớt ở mục Gần đây.</p>`;
    $('#restWrap').hidden = !resting.length;
    $('#restGrid').innerHTML = resting.map(f => mini(f, ' is-resting')).join('');
    $('#peekSpin').disabled = !pool.length || busy();
    deckDialog.showModal();
    deckDialog.querySelector('.sheet-body').scrollTop = 0;
  }

  // ---------- Màn Custom bộ bài ----------
  const root = document.documentElement;

  // ---- Màu: tiện ích nhỏ
  const hexToRgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgbTriple = hex => hexToRgb(hex).join(' ');
  const tripleHex = t => `#${t.split(' ').map(n => Number(n).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  function luminance(hex) {
    const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    const [r, g, b] = hexToRgb(hex).map(lin);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  // Hai màu "khó phân biệt": vừa gần độ sáng, vừa gần sắc màu (khác màu hẳn thì mắt vẫn thấy dù cùng độ sáng)
  const tooClose = (a, b) => {
    const [x, y] = [hexToRgb(a), hexToRgb(b)];
    return contrast(a, b) < 1.35 && Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 90;
  };
  function hexToHsl(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => v / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l];
    const sat = d / (1 - Math.abs(2 * l - 1));
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, sat, l];
  }
  function hslToHex(h, sat, l) {
    const c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return `#${[r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  }
  // "#abc", "abc123", "#ABC123" → "#ABC123"; sai định dạng thì trả về null
  function parseHex(text) {
    let v = text.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(v)) v = v.replace(/./g, ch => ch + ch);
    return /^[0-9a-f]{6}$/i.test(v) ? `#${v.toUpperCase()}` : null;
  }
  const isLight = hex => luminance(hex) > 0.38;

  // Màu nền thật của lưng bài ("Không màu" = giấy trơn) và màu vân thật đang hiển thị
  const backBase = () => (state.settings.back.color === 'none' ? PAPER : state.settings.back.color);
  // Màu vân "Tự động": vàng kem trên nền tối, nâu đậm trên nền sáng
  const autoHatch = () => (isLight(backBase()) ? '70 38 10' : '255 214 130');
  const patHex = () => {
    const c = state.settings.back.patColor;
    return c === 'auto' ? tripleHex(autoHatch()) : c === 'none' ? null : c;
  };

  // 3 màu vân gợi ý tính từ màu bộ bài: cùng tông lệch nhẹ, cùng tông lệch mạnh, đối màu.
  // Nền sáng thì lệch về tối, nền tối thì lệch về sáng; nền xám/trắng/đen giữ nguyên độ xám.
  function patSuggestions() {
    const [h, s0, l] = hexToHsl(backBase());
    const gray = s0 < 0.06;
    const sat = gray ? 0 : Math.min(s0, 0.9);
    const light = l > 0.55;
    return [
      { value: hslToHex(h, sat, light ? l - 0.18 : l + 0.22), label: 'Gợi ý: cùng tông, nhẹ' },
      { value: hslToHex(h, sat, light ? Math.max(l - 0.45, 0.08) : Math.min(l + 0.5, 0.95)), label: 'Gợi ý: cùng tông, đậm' },
      { value: hslToHex((h + 180) % 360, gray ? 0.55 : Math.max(s0, 0.55), light ? 0.32 : 0.72), label: 'Gợi ý: tương phản' },
    ];
  }

  function rememberColor(hex) {
    const presets = [...BACK_COLORS, ...PAT_COLORS].map(([c]) => c.toLowerCase());
    if (presets.includes(hex.toLowerCase())) return;
    const list = state.settings.recentColors.filter(c => c.toLowerCase() !== hex.toLowerCase());
    state.settings.recentColors = [hex, ...list].slice(0, RECENT_COLORS);
  }
  const recentItems = () => state.settings.recentColors.map(c => ({ value: c, label: 'Màu đã dùng' }));

  function applyBack() {
    const b = state.settings.back;
    const base = backBase();
    const light = isLight(base);
    root.style.setProperty('--back', base);
    root.style.setProperty('--back-tint', b.color === 'none' ? '0%' : '24%'); // "Không màu": ảnh giữ nguyên màu gốc
    root.style.setProperty('--back-ink', light ? '58 32 14' : '255 243 220');
    root.style.setProperty('--back-hatch', b.patColor === 'auto' || b.patColor === 'none' ? autoHatch() : rgbTriple(b.patColor));
    root.style.setProperty('--pat-a', b.patColor === 'none' ? '0' : String(b.patAlpha));
    root.dataset.backPat = b.pattern;
    root.style.setProperty('--back-img', b.img ? `url("${b.img}")` : 'none');
    root.dataset.backFx = b.effect;
    root.classList.toggle('back-light', light); // hiệu ứng đổi cách hoà màu / màu tia sáng trên nền sáng
  }

  // Hiệu ứng "Theo giờ": ánh sáng trên lưng bài theo buổi trong ngày (CSS đọc data-daypart)
  const DAYPARTS = [[5, 'morning'], [10, 'noon'], [15, 'afternoon'], [18, 'evening'], [22, 'night']];
  function setDaypart() {
    const h = new Date().getHours();
    root.dataset.daypart = DAYPARTS.reduce((part, [from, id]) => h >= from ? id : part, 'night');
  }
  setDaypart();
  setInterval(setDaypart, 5 * 60e3);

  function setBack(patch, persist = true) {
    Object.assign(state.settings.back, patch);
    applyBack();
    renderDeck();
    if (persist) save();
  }

  // Bảng màu: các ô màu (có thể có ô đặc biệt "auto"/"none" và vạch ngăn nhóm) + ô chọn màu tuỳ ý + ô mã hex.
  // `items()` được gọi mỗi lần vẽ nên danh sách có thể đổi (gợi ý theo màu bộ bài, màu đã dùng).
  // Ô chọn màu tuỳ ý không bao giờ bị gỡ khỏi DOM, để bảng chọn màu của trình duyệt không tự đóng khi đang kéo.
  function colorPicker({ box, name, items, hexInput, nameEl, onPick }) {
    // Ô "+": mở bảng chọn màu riêng (2 thanh Sắc màu / Độ sáng) thay cho bảng chọn màu của hệ điều hành
    // (trên điện thoại bảng đó hay mở ra ở màu đen, thanh kéo nằm tận cùng)
    const custom = document.createElement('button');
    custom.type = 'button';
    custom.className = 'swatch custom';
    custom.title = 'Chọn màu khác';
    custom.setAttribute('aria-label', 'Chọn màu khác');
    custom.setAttribute('aria-expanded', 'false');
    box.append(custom);
    const panel = document.createElement('div');
    panel.className = 'hue-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <label class="hue-row"><span>Sắc màu</span><input type="range" class="hue-range" min="0" max="360" step="1"></label>
      <label class="hue-row"><span>Độ sáng</span><input type="range" class="light-range" min="10" max="90" step="1"></label>
      <div class="hue-foot"><span class="hue-preview" aria-hidden="true"></span><button type="button" class="link">Xong</button></div>`;
    box.after(panel);
    const hueEl = panel.querySelector('.hue-range');
    const lightEl = panel.querySelector('.light-range');
    const SAT = 0.7;
    const sliderHex = () => hslToHex(Number(hueEl.value), SAT, Number(lightEl.value) / 100);
    const paintPanel = () => {
      panel.style.setProperty('--h', hueEl.value);
      panel.style.setProperty('--pick', sliderHex());
    };
    const closePanel = () => { panel.hidden = true; custom.setAttribute('aria-expanded', 'false'); };
    let current = '';
    let last = null; // vị trí thanh kéo lần trước, để mở lại đúng chỗ khi màu đang dùng vẫn là màu kéo ra
    custom.addEventListener('click', () => {
      if (!panel.hidden) { closePanel(); return; }
      // Màu đang dùng do thanh kéo tạo ra: giữ nguyên vị trí; màu riêng khác: theo màu đó; còn lại: cả hai thanh nằm giữa
      if (last && last.hex === current.toUpperCase()) {
        hueEl.value = last.h;
        lightEl.value = last.l;
      } else if (custom.classList.contains('on') && current.startsWith('#')) {
        const [h, , l] = hexToHsl(current);
        hueEl.value = Math.round(h);
        lightEl.value = Math.min(90, Math.max(10, Math.round(l * 100)));
      } else {
        hueEl.value = 180;
        lightEl.value = 50;
      }
      paintPanel();
      panel.hidden = false;
      custom.setAttribute('aria-expanded', 'true');
    });
    for (const el of [hueEl, lightEl]) {
      el.addEventListener('input', () => {
        paintPanel();
        last = { h: hueEl.value, l: lightEl.value, hex: sliderHex() };
        onPick(last.hex, false);
      });
      el.addEventListener('change', () => { const hex = sliderHex(); rememberColor(hex); onPick(hex, true); });
    }
    panel.querySelector('.link').addEventListener('click', closePanel);
    let sig = '';
    let list = [];

    function render(value, fallbackHex) {
      list = items();
      const nextSig = JSON.stringify(list);
      if (nextSig !== sig) {
        sig = nextSig;
        [...box.children].forEach(el => { if (el !== custom) el.remove(); });
        custom.insertAdjacentHTML('beforebegin', list.map(it => it.sep
          ? '<span class="swatch-sep" aria-hidden="true"></span>'
          : `<label class="swatch${it.cls ? ` ${it.cls}` : ''}" style="--sw:${it.sw ?? it.value}" title="${it.label}"><input type="radio" name="${name}" value="${it.value}" aria-label="${it.label}"></label>`).join(''));
      }
      const v = value.toLowerCase();
      let hit = null;
      for (const r of box.querySelectorAll('input[type=radio]')) {
        r.checked = r.value.toLowerCase() === v;
        if (r.checked) hit = list.find(it => it.value?.toLowerCase() === v);
      }
      custom.classList.toggle('on', !hit);
      if (v.startsWith('#')) custom.style.setProperty('--sw', value);
      current = value;
      nameEl.textContent = hit ? hit.label : 'Màu riêng';
      if (document.activeElement !== hexInput) {
        hexInput.value = v.startsWith('#') ? value.toUpperCase() : '';
        hexInput.placeholder = fallbackHex ? fallbackHex.toUpperCase() : '—';
      }
    }

    box.addEventListener('change', e => {
      if (e.target.name === name) { closePanel(); onPick(e.target.value, true); }
    });
    hexInput.addEventListener('change', () => {
      const hex = parseHex(hexInput.value);
      if (!hex) {
        toast('Mã màu chưa đúng, thử dạng #D8452A nhé.');
        hexInput.value = '';
        renderDeck();
        return;
      }
      rememberColor(hex);
      onPick(hex, true);
    });
    hexInput.addEventListener('keydown', e => { if (e.key === 'Enter') hexInput.blur(); });
    return { render };
  }

  const backPicker = colorPicker({
    box: $('#swatches'),
    name: 'backColor',
    hexInput: $('#backHex'),
    nameEl: $('#backColorName'),
    items: () => [
      { value: 'none', label: 'Không màu', cls: 'none', sw: PAPER },
      { value: '#FFFFFF', label: 'Trắng' },
      { sep: true },
      ...BACK_COLORS.map(([value, label]) => ({ value, label })),
      ...(state.settings.recentColors.length ? [{ sep: true }, ...recentItems()] : []),
    ],
    onPick: (color, persist) => setBack({ color }, persist),
  });

  const patPicker = colorPicker({
    box: $('#patSwatches'),
    name: 'patColor',
    hexInput: $('#patHex'),
    nameEl: $('#patColorName'),
    items: () => {
      const fixed = PAT_COLORS.map(([value, label]) => ({ value, label }));
      const taken = new Set(fixed.map(it => it.value.toLowerCase()));
      const sugg = patSuggestions().filter(it => !taken.has(it.value.toLowerCase()) && taken.add(it.value.toLowerCase()));
      const recent = recentItems().filter(it => !taken.has(it.value.toLowerCase()));
      return [
        { value: 'auto', label: 'Auto (theo màu bộ bài)', cls: 'auto', sw: tripleHex(autoHatch()) },
        { value: 'none', label: 'Không màu', cls: 'none', sw: '#FFFFFF' },
        ...fixed,
        { sep: true },
        ...sugg.map(it => ({ ...it, cls: 'sugg' })),
        ...(recent.length ? [{ sep: true }, ...recent] : []),
      ];
    },
    onPick: (patColor, persist) => setBack({ patColor }, persist),
  });

  const patAlpha = $('#patAlpha');
  $('#patGrid').innerHTML = PATTERNS.map(([id, label]) => `
    <label class="pat-tile"><input type="radio" name="backPat" value="${id}"><span class="pat-swatch" data-pat="${id}" aria-hidden="true"></span><small>${label}</small></label>`).join('');
  $('#fxPills').innerHTML = EFFECTS.map(([id, label]) => `
    <label><input type="radio" name="backFx" value="${id}"><span>${label}</span></label>`).join('');

  function renderDeck() {
    const b = state.settings.back;
    backPicker.render(b.color, PAPER);
    patPicker.render(b.patColor, patHex() ?? tripleHex(autoHatch()));
    // Vân gần trùng màu nền thì khó thấy: nhắc và gợi ý cách sửa
    const shown = patHex();
    const weak = b.pattern !== 'none' && shown && (tooClose(shown, backBase()) || b.patAlpha < 0.12);
    $('#patWarn').hidden = !weak;
    patAlpha.disabled = b.patColor === 'none';
    for (const r of $('#patGrid').querySelectorAll('input')) r.checked = r.value === b.pattern;
    patAlpha.value = Math.round(b.patAlpha * 100);
    $('#patAlphaOut').textContent = `${patAlpha.value}%`;
    $('#patColorSet').disabled = b.pattern === 'none';
    for (const r of $('#fxPills').querySelectorAll('input')) r.checked = r.value === b.effect;
    $('#quipToggle').checked = state.settings.quips;
    $('#personaSet').disabled = !state.settings.quips;
    $('#personaSample').disabled = !state.settings.quips;
    $('#voiceToggle').checked = state.settings.voice;
    $('#voiceSet').disabled = !state.settings.quips || !tts.supported();
    renderVoiceNote();
    if (!state.settings.quips) $('#personaSample').textContent = '…'; // tắt lời bình: câu mẫu chỉ còn dấu ba chấm
    $('#talkPanel').classList.toggle('off', !state.settings.quips);
    for (const r of $('#personaPills').querySelectorAll('input')) r.checked = r.value === state.settings.persona;
    const img = $('#backImgPreview');
    img.hidden = !b.img;
    if (b.img) img.src = b.img; else img.removeAttribute('src');
    $('#backPick').classList.toggle('has-img', !!b.img);
    $('#clearBackImg').hidden = !b.img;
  }

  function renderAll() {
    renderTabs();
    renderSpin();
    renderMenu();
    renderRecent();
    renderDeck();
  }

  // ---------- Sự kiện ----------
  $('#tabs').addEventListener('click', e => {
    const view = e.target.closest('[data-view]')?.dataset.view;
    if (view) setView(view);
  });

  $('#whereSeg').addEventListener('change', e => setMode(e.target.value));
  $('#vegBtn').addEventListener('change', e => {
    setVeg(e.target.checked);
    e.target.checked = state.settings.vegOnly; // đang xào thì setVeg bỏ qua: trả công tắc về như cũ
  });

  // Bốc nhanh: khung nhập danh sách
  quickText.addEventListener('input', onQuickInput);
  quickText.addEventListener('scroll', syncBullets);
  // Rời khung nhập: bỏ ký hiệu đầu dòng tự gõ (VD "- Phở") cho khỏi trùng với chấm có sẵn, rồi lưu ngay
  quickText.addEventListener('change', () => {
    const clean = quickText.value.split('\n').map(l => l.replace(QUICK_BULLET, '')).join('\n');
    if (clean !== quickText.value) setQuickText(clean);
    clearTimeout(quickSaveTimer);
    save();
  });
  // Dán danh sách có sẵn ký hiệu đầu dòng (- • 1. …): bỏ ký hiệu và dòng trống vì khung đã có chấm đầu dòng
  quickText.addEventListener('paste', e => {
    const text = e.clipboardData?.getData('text/plain');
    if (!text || (!text.includes('\n') && !QUICK_BULLET.test(text))) return;
    e.preventDefault();
    const clean = text.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(QUICK_BULLET, '').trim()).filter(Boolean).join('\n');
    // insertText giữ được Ctrl+Z; trình duyệt không hỗ trợ thì chèn tay
    if (!document.execCommand?.('insertText', false, clean)) {
      quickText.setRangeText(clean, quickText.selectionStart, quickText.selectionEnd, 'end');
      onQuickInput();
    }
  });
  $('#quickSummary').addEventListener('click', openQuickEdit);
  $('#quickDone').addEventListener('click', closeQuickEdit);
  $('#quickClear').addEventListener('click', () => {
    const before = quickText.value;
    setQuickText('');
    quickText.focus();
    toast('Đã xoá danh sách bốc nhanh', { label: 'Hoàn tác', run: () => setQuickText(before) });
  });

  // ---- Bảng Bộ lọc Thực đơn: bấm nút icon mới hiện, chọn là lọc ngay; bấm ra ngoài / Esc để đóng
  const filterPicker = $('#filterPicker');
  const filterPanel = $('#filterPanel');
  const outsideFilters = e => { if (!filterPicker.contains(e.target)) closeFilters(); };
  function openFilters() {
    filterPanel.hidden = false;
    $('#filterBtn').setAttribute('aria-expanded', 'true');
    filterPanel.querySelector('[aria-pressed=true]')?.focus();
    document.addEventListener('pointerdown', outsideFilters, true);
  }
  function closeFilters(refocus = false) {
    if (filterPanel.hidden) return;
    heartsOpPicker.close();
    filterPanel.hidden = true;
    $('#filterBtn').setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outsideFilters, true);
    if (refocus) $('#filterBtn').focus();
  }
  function clearFilters() {
    for (const key of Object.keys(ui.menuFilters)) ui.menuFilters[key] = 'all';
    renderMenu();
  }
  $('#filterBtn').addEventListener('click', () => (filterPanel.hidden ? openFilters() : closeFilters()));
  filterPanel.addEventListener('click', e => {
    const pill = e.target.closest('[data-key]');
    if (pill) {
      const { key, val } = pill.dataset;
      ui.menuFilters[key] = val;
      renderMenu();
      filterPanel.querySelector(`[data-key="${key}"][data-val="${val}"]`)?.focus(); // bảng vừa vẽ lại: giữ chỗ đang bấm
    } else if (e.target.closest('[data-act="hearts-n"]')) {
      const n = Number(e.target.closest('[data-n]').dataset.n);
      ui.menuHeartsN = n;
      if (ui.menuFilters.hearts === 'all') ui.menuFilters.hearts = 'gte'; // bấm tim khi chưa lọc: mặc định "từ n tim trở lên"
      renderMenu();
      filterPanel.querySelector(`[data-act="hearts-n"][data-n="${n}"]`)?.focus();
    } else if (e.target.closest('[data-act="clear-filters"]')) {
      clearFilters();
      filterPanel.querySelector('[aria-pressed=true]')?.focus();
    }
  });
  filterPicker.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || filterPanel.hidden) return;
    e.preventDefault();
    closeFilters(true);
  });
  filterPicker.addEventListener('focusout', e => {
    if (e.relatedTarget && !filterPicker.contains(e.relatedTarget)) closeFilters();
  });
  // "Xoá lọc" ở dòng tóm tắt và ở ghi chú khi danh sách trống
  for (const el of [$('#menuSummary'), $('#foodList')]) {
    el.addEventListener('click', e => { if (e.target.closest('[data-act="clear-filters"]')) clearFilters(); });
  }

  stage.addEventListener('click', () => {
    if (ui.phase === 'idle' && spinPool().length) spin();
  });

  $('#actions').addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'spin') spin();
    else if (act === 'commit') commit();
    else if (act === 'redraw') {
      const rejected = ui.current;
      ui.rejected = rejected?.id ?? null;
      const fast = Date.now() - talk.revealAt < 1500;
      spin();
      if (rejected?.hearts === 5) quip('rejectFive', { name: rejected.name }, 0.8);
      else if (fast) quip('redrawFast', {}, 0.8);
    }
    else if (act === 'autopick') ui.autoPick?.();
    else if (act === 'quick-edit') openQuickEdit();
    else if (act === 'goto-add') {
      setView('menu');
      openAdd();
    } else if (act === 'goto-recent') {
      ui.recentMode = ui.mode;
      renderRecent();
      setView('recent');
    }
  });

  document.addEventListener('keydown', e => {
    if (ui.view !== 'spin' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && ui.phase !== 'idle') { backToDeck(); return; }
    if (ui.phase === 'choosing') return;
    if (e.target.closest('input, textarea, button, select, a')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      $('#actions .btn:not([disabled])')?.click();
    }
  });

  imgInput.addEventListener('change', () => takeImage(imgInput.files[0]));
  dropZone($('#imgPick'), takeImage);
  $('#clearImg').addEventListener('click', () => {
    ui.pendingImg = null;
    imgInput.value = '';
    showPreview(null);
  });
  $('#addFoodBtn').innerHTML = `${ICONS.plus}<span>Thêm món</span>`;
  $('#addFoodBtn').addEventListener('click', () => openAdd());
  foodDialog.querySelector('.icon-btn[data-close]').innerHTML = ICONS.x;
  // Huỷ / ✕ / Esc khi đang thêm món mới: bộ bài có thể bình luận
  const cancelFoodDialog = () => {
    const adding = !ui.editingId;
    closeFoodDialog();
    if (adding) quip('cancelAdd', {}, 0.5);
  };
  foodDialog.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', cancelFoodDialog));
  foodDialog.addEventListener('cancel', e => { e.preventDefault(); cancelFoodDialog(); });
  foodDialog.addEventListener('close', afterFoodDialogClosed); // phím Esc
  form.addEventListener('change', () => showFormError(''));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameInput.value.trim().replace(/\s+/g, ' ');
    if (!name) { nameInput.focus(); return; }
    const cat = form.elements.cat.value;
    const out = form.elements.out.checked;
    const cook = form.elements.cook.checked;
    const veg = form.elements.veg.checked;
    const hearts = Number(form.elements.hearts.value) || HEARTS_DEFAULT;
    if (!cat) return showFormError('Chọn loại món: Món chính, Ăn vặt hoặc Nước.', form.elements.cat[0]);
    if (!out && !cook) return showFormError('Chọn ít nhất một: Ăn ngoài hoặc Nấu ăn.', form.elements.out);
    const key = name.toLocaleLowerCase('vi');
    if (state.foods.some(f => f.id !== ui.editingId && f.name.toLocaleLowerCase('vi') === key)) {
      showFormError(`“${name}” đã có trong thực đơn rồi.`);
      nameInput.select();
      return;
    }
    const before = ui.editingId ? state.foods.find(f => f.id === ui.editingId) : null;
    const vegChanged = before ? !!before.veg !== veg : veg;
    if (ui.editingId) {
      state.foods = state.foods.map(f => f.id !== ui.editingId ? f : {
        ...f, name, cat, out, cook, veg, hearts, img: ui.pendingImg === undefined ? f.img : ui.pendingImg,
      });
    } else {
      state.foods = [{ id: uid(), name, cat, emoji: null, img: ui.pendingImg ?? null, at: Date.now(), out, cook, veg, hearts }, ...state.foods];
    }
    save();
    askPersist();
    closeFoodDialog();
    renderAll();
    // Bộ bài bình luận (sau khi popup đóng để bong bóng không bị che); tắt lời bình thì báo bằng thông báo
    const spoke = before
      ? (vegChanged && quipOnVegEdit(name, veg)) || quip('editFood', { name }, 0.8)
      : (flipped(talk.adds, 3, 120e3) && quip('addStreak')) || quip('addFood', { name });
    if (!spoke) toast(before ? `Đã lưu ${name}` : `Đã thêm ${name} vào thực đơn`);
  });

  $('#foodList').addEventListener('click', e => {
    if (ui.selecting) {
      const id = e.target.closest('.food-card')?.dataset.id;
      if (id) toggleSelected(id);
      return;
    }
    const btn = e.target.closest('[data-act]');
    const id = btn?.closest('[data-id]')?.dataset.id;
    if (!id) return;
    if (btn.dataset.act === 'edit') startEdit(id);
    else if (btn.dataset.act === 'del') removeFood(id);
    else if (btn.dataset.act === 'tog-out') toggleWhere(id, 'out');
    else if (btn.dataset.act === 'tog-cook') toggleWhere(id, 'cook');
    else if (btn.dataset.act === 'tog-veg') toggleVeg(id);
    else if (btn.dataset.act === 'rate') rateFood(id, Number(btn.dataset.n));
  });
  $('#foodList').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.food-card > .card-face')) {
      e.preventDefault();
      const id = e.target.closest('[data-id]').dataset.id;
      if (ui.selecting) toggleSelected(id);
      else startEdit(id);
    }
  });

  $('#selectBtn').innerHTML = `${ICONS.select}<span>Chọn</span>`;
  $('#selectBtn').title = 'Chọn nhiều món để xoá';
  $('#selectBtn').addEventListener('click', () => setSelecting(!ui.selecting));
  $('#selectCancel').innerHTML = ICONS.x;
  $('#selectCancel').addEventListener('click', () => setSelecting(false));
  $('#selectAll').addEventListener('click', toggleSelectAll);
  $('#selectDelete').addEventListener('click', () => removeFoods(new Set(ui.selected)));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !ui.selecting || ui.view !== 'menu') return;
    if (document.querySelector('dialog[open]') || groupPicker.isOpen() || !filterPanel.hidden) return;
    setSelecting(false);
  });


  $('#recentCols').addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    if (btn.dataset.act === 'remove') {
      const id = btn.closest('[data-id]')?.dataset.id;
      if (id) removeRecent(id);
    } else if (btn.dataset.act === 'clear') {
      clearRecent(btn.closest('[data-mode]').dataset.mode);
    }
  });
  $('#recentSeg').addEventListener('change', e => {
    ui.recentMode = e.target.value;
    renderRecent();
  });

  quipEl.addEventListener('click', hideQuip);
  $('#quipToggle').addEventListener('change', e => {
    state.settings.quips = e.target.checked;
    if (!state.settings.quips) hideQuip();
    save();
    renderDeck();
    if (state.settings.quips) samplePersona(); // bật lại: hiện ngay một câu mẫu thay cho dấu ba chấm
  });

  // Tính cách: đổi xong cho nghe thử một câu
  $('#personaPills').innerHTML = PERSONAS.map(([id, emoji, label]) => `
    <label><input type="radio" name="persona" value="${id}"><span>${emoji} ${label}</span></label>`).join('');
  function samplePersona() {
    const set = QUIPS[state.settings.persona] ?? QUIPS.sassy;
    const keys = ['streak5', 'twice', 'five', 'commitGeneric', 'slowPick'].filter(k => set[k]?.length);
    const lines = set[keys[rand(keys.length)]];
    const line = lines[rand(lines.length)].replace(/\{name\}/g, 'Phở bò').replace(/\{n\}/g, '5');
    const el = $('#personaSample');
    el.textContent = line;
    tts.speak(line);
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  }
  $('#personaSample').addEventListener('click', samplePersona);
  $('#personaPills').addEventListener('change', e => {
    state.settings.persona = e.target.value;
    save();
    renderVoiceNote();
    samplePersona();
  });
  $('#voiceToggle').addEventListener('change', e => {
    state.settings.voice = e.target.checked;
    save();
    renderDeck();
    if (state.settings.voice) { tts.unlock(); samplePersona(); } else tts.stop();
  });

  for (const type of ['touchend', 'click', 'keydown']) {
    document.addEventListener(type, () => { sfx.wake(); tts.unlock(); }, { capture: true, passive: true });
  }

  // Quay lại
  $('#backBtn').innerHTML = ICONS.back; // chỉ icon, chữ ở aria-label / title
  $('#backBtn').addEventListener('click', backToDeck);

  // Âm thanh: nút loa mở bảng bật/tắt riêng tiếng bài và giọng Dex
  const soundPicker = $('#soundPicker');
  const soundPanel = $('#soundPanel');
  const outsideSound = e => { if (!soundPicker.contains(e.target)) closeSound(); };
  function openSound() {
    soundPanel.hidden = false;
    $('#soundBtn').setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outsideSound, true);
  }
  function closeSound(refocus = false) {
    if (soundPanel.hidden) return;
    soundPanel.hidden = true;
    $('#soundBtn').setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outsideSound, true);
    if (refocus) $('#soundBtn').focus();
  }
  $('#soundBtn').addEventListener('click', () => (soundPanel.hidden ? openSound() : closeSound()));
  soundPicker.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || soundPanel.hidden) return;
    e.preventDefault();
    closeSound(true);
  });
  soundPicker.addEventListener('focusout', e => {
    if (e.relatedTarget && !soundPicker.contains(e.relatedTarget)) closeSound();
  });
  // Đổi một công tắc: lưu, vẽ lại cả nút loa lẫn khung Bộ bài biết nói
  function soundChanged() {
    save();
    renderSound();
    renderDeck();
    // Tắt tới mức không còn tiếng nào thì Dex than một câu (chỉ hiện chữ)
    if (!state.settings.sound && !tts.active()) quip('muted', {}, 0.8);
  }
  $('#sfxToggle').addEventListener('change', e => {
    state.settings.sound = e.target.checked;
    if (state.settings.sound) { sfx.unlock(); sfx.tick(); } else sfx.mute();
    soundChanged();
  });
  $('#dexVoiceToggle').addEventListener('change', e => {
    state.settings.voice = e.target.checked;
    if (!state.settings.voice) tts.stop();
    soundChanged();
    if (state.settings.voice) { tts.unlock(); quip('unmuted'); }
  });
  soundPanel.querySelector('[data-act="open-talk"]').addEventListener('click', () => {
    closeSound();
    openTalkPanel();
  });

  // Xem bộ bài & cách rút
  $('#peekBtn').innerHTML = ICONS.eye;
  $('#peekBtn').addEventListener('click', openPeek);
  $('#modeSeg').addEventListener('change', e => {
    state.settings.drawMode = e.target.value === 'manual' ? 'manual' : 'auto';
    save();
    renderSpin();
  });
  // Đóng hộp xem bộ bài; mở xem 3, 6, 9… lần mà chưa xào thì bộ bài lên tiếng
  function afterPeekClosed() {
    if (busy() || talk.peeks < 3 || talk.peeks % 3 || talk.peekTold === talk.peeks) return;
    talk.peekTold = talk.peeks;
    quip('peek', { n: talk.peeks });
  }
  const closePeek = () => { deckDialog.close(); afterPeekClosed(); };
  deckDialog.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closePeek));
  deckDialog.querySelector('.icon-btn[data-close]').innerHTML = ICONS.x;
  deckDialog.addEventListener('click', e => { if (e.target === deckDialog) closePeek(); });
  deckDialog.addEventListener('close', afterPeekClosed); // phím Esc
  $('#peekSpin').addEventListener('click', () => { deckDialog.close(); spin(); });

  // Custom bộ bài
  $('#patGrid').addEventListener('change', e => setBack({ pattern: e.target.value }));
  patAlpha.addEventListener('input', () => setBack({ patAlpha: patAlpha.value / 100 }, false));
  patAlpha.addEventListener('change', () => setBack({ patAlpha: patAlpha.value / 100 }));
  $('#fxPills').addEventListener('change', e => setBack({ effect: e.target.value }));

  const takeBackImage = async file => {
    const img = await readImage(file, BACK_IMG);
    if (img) setBack({ img });
  };
  const backImgInput = $('#backImgInput');
  backImgInput.addEventListener('change', () => { takeBackImage(backImgInput.files[0]); backImgInput.value = ''; });
  dropZone($('#backPick'), takeBackImage);
  $('#clearBackImg').addEventListener('click', () => setBack({ img: null }));

  $('#resetBack').addEventListener('click', () => {
    const before = { ...state.settings.back };
    setBack({ ...DEFAULT_BACK });
    toast('Đã trả lưng bài về mặc định', { label: 'Hoàn tác', run: () => setBack(before) });
  });

  // Nghiêng lá xem trước theo chuột
  const preview = $('#backPreview');
  preview.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduceMotion.matches) return;
    const r = preview.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    preview.style.setProperty('--rx', `${(-y * 20).toFixed(1)}deg`);
    preview.style.setProperty('--ry', `${(x * 24).toFixed(1)}deg`);
    preview.style.setProperty('--mx', x.toFixed(3));
    preview.style.setProperty('--my', y.toFixed(3));
    preview.classList.add('hovering');
  });
  preview.addEventListener('pointerleave', () => {
    ['--rx', '--ry', '--mx', '--my'].forEach(p => preview.style.removeProperty(p));
    preview.classList.remove('hovering');
  });

  demoDialog.querySelector('.icon-btn[data-close]').innerHTML = ICONS.x;
  demoDialog.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => demoDialog.close()));
  demoDialog.addEventListener('click', e => { if (e.target === demoDialog) demoDialog.close(); });
  demoDialog.querySelector('[data-act="select"]').addEventListener('click', () => {
    demoDialog.close();
    setSelecting(true);
  });

  // ---------- Có gì mới ----------
  const newsDialog = $('#newsDialog');
  const unseenNews = () => NEWS.filter(n => !state.settings.seenNews.includes(n.id));
  let newsShown = [];

  // Một câu mẫu của tính cách, để nghe thử ngay trong thông báo
  function personaLine(id) {
    const lines = QUIPS[id]?.streak5 ?? QUIPS[id]?.generic ?? [];
    return lines.length ? lines[rand(lines.length)].replace(/\{name\}/g, 'Phở bò').replace(/\{n\}/g, '5') : '';
  }

  function newsPersonaHTML(id) {
    const [, emoji, label] = PERSONAS.find(([p]) => p === id);
    const on = state.settings.quips && state.settings.persona === id;
    return `
      <li class="news-persona" data-persona="${id}">
        <span class="news-persona-emoji" aria-hidden="true">${emoji}</span>
        <div class="news-persona-main">
          <b>${label}</b>
          <button type="button" class="news-persona-line" data-act="hear" title="Bấm để xem câu khác">“${esc(personaLine(id))}”</button>
        </div>
        <button type="button" class="news-use" data-act="use" aria-pressed="${on}">${on ? `${ICONS.check}Đang dùng` : 'Dùng'}</button>
      </li>`;
  }

  function renderNews() {
    $('#newsList').innerHTML = newsShown.map(n => `
      <li class="news-item" data-id="${n.id}" data-news="${n.cat}">
        <div class="news-head">
          <span class="news-badge">${n.badge}</span>
          <h3>${n.title}</h3>
          <span class="news-tag">Mới</span>
        </div>
        <p>${n.text}</p>
        ${n.personas ? `<ul class="news-personas">${n.personas.map(newsPersonaHTML).join('')}</ul>` : ''}
        ${n.act ? `<button type="button" class="news-cta" data-act="${n.act[0]}">${n.act[1]}${ICONS.back}</button>` : ''}
      </li>`).join('');
  }

  function openNews() {
    newsShown = unseenNews();
    if (!newsShown.length || document.querySelector('dialog[open]')) return;
    renderNews();
    newsDialog.showModal();
    newsDialog.querySelector('.sheet-body').scrollTop = 0;
  }

  // Đóng bằng cách nào cũng tính là đã xem
  function markNewsSeen() {
    const seen = new Set([...state.settings.seenNews, ...newsShown.map(n => n.id)]);
    if (seen.size === state.settings.seenNews.length) return;
    state.settings.seenNews = [...seen];
    save();
  }

  newsDialog.querySelector('.icon-btn[data-close]').innerHTML = ICONS.x;
  // Ghi "đã xem" ngay khi đóng, không đợi sự kiện close (trình duyệt có thể hoãn khi tab đang ẩn); Esc thì qua sự kiện close
  const closeNews = () => { newsDialog.close(); markNewsSeen(); };
  newsDialog.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeNews));
  newsDialog.addEventListener('click', e => { if (e.target === newsDialog) closeNews(); });
  newsDialog.addEventListener('close', markNewsSeen);
  $('#newsList').addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const persona = btn.closest('[data-persona]')?.dataset.persona;
    if (act === 'try-quick') {
      closeNews();
      setView('spin');
      setMode('quick');
    } else if (act === 'open-talk') {
      closeNews();
      openTalkPanel();
    } else if (act === 'hear' && persona) {
      const line = personaLine(persona);
      btn.textContent = `“${line}”`;
      tts.speak(line, persona);
    } else if (act === 'use' && persona) {
      state.settings.persona = persona;
      state.settings.quips = true; // chọn giọng thì bật luôn lời bình
      save();
      renderDeck();
      samplePersona();
      for (const li of newsDialog.querySelectorAll('.news-persona')) li.outerHTML = newsPersonaHTML(li.dataset.persona);
      announce(`Dex đổi sang tính cách ${PERSONAS.find(([p]) => p === persona)[2]}`);
    }
  });

  // ---------- Sao lưu & giữ dữ liệu ----------
  // Xin trình duyệt đừng tự dọn dữ liệu khi máy thiếu chỗ. Chrome tự quyết không hỏi,
  // Firefox hiện hộp hỏi, nên chỉ xin khi người dùng vừa lưu hoặc sao lưu gì đó.
  let persistAsked = false;
  async function askPersist() {
    if (persistAsked || !navigator.storage?.persist) return;
    persistAsked = true;
    try { if (!(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* bỏ qua */ }
    updateStorageNote();
  }

  const fmtSize = n => n < 1048576
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`;

  async function updateStorageNote() {
    if (!navigator.storage?.estimate) return;
    try {
      const [{ usage = 0 }, kept] = await Promise.all([navigator.storage.estimate(), navigator.storage.persisted?.() ?? false]);
      $('#storageNote').textContent = `Đang dùng ${fmtSize(usage)} trên máy. ` + (kept
        ? 'Trình duyệt sẽ không tự dọn dữ liệu này khi máy thiếu chỗ.'
        : 'Trình duyệt có thể tự dọn dữ liệu khi máy thiếu chỗ, nhớ sao lưu thường xuyên.');
    } catch { /* bỏ qua */ }
  }

  async function exportData() {
    askPersist();
    const data = { app: 'meal-maybe', v: 1, exportedAt: new Date().toISOString(), foods: state.foods, recent: state.recent, settings: state.settings };
    const date = new Date().toLocaleDateString('sv'); // YYYY-MM-DD theo giờ máy
    const file = new File([JSON.stringify(data)], `meal-maybe-${date}.json`, { type: 'application/json' });
    const done = () => toast(`Đã sao lưu ${state.foods.length} món`);
    // Điện thoại (nhất là app đã cài trên iPhone) tải file kém: mở bảng chia sẻ để lưu vào Tệp, Drive, Zalo...
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Sao lưu Meal Maybe' }); done(); return; }
      catch (e) { if (e.name === 'AbortError') return; } // lỗi khác thì tải file như thường
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    done();
  }

  async function importData(file) {
    if (!file) return;
    let data = null;
    try { data = JSON.parse(await file.text()); } catch { /* không phải JSON */ }
    if (data?.app !== 'meal-maybe' || !Array.isArray(data.foods)) {
      toast('File này không phải bản sao lưu Meal Maybe.');
      return;
    }
    if (!confirm(`Khôi phục sẽ thay toàn bộ dữ liệu trên máy này (${state.foods.length} món) bằng bản sao lưu (${data.foods.length} món). Tiếp tục?`)) return;
    applyData(data);
    save();
    await saveChain;
    // Tải lại trang cho mọi màn (bộ bài, lịch sử, lưng bài) dựng lại từ dữ liệu mới
    try { sessionStorage.setItem('meal-maybe:restored', String(state.foods.length)); } catch { /* bỏ qua */ }
    location.href = `${location.pathname}?view=menu`;
  }

  $('#exportBtn').addEventListener('click', exportData);
  const importInput = $('#importInput');
  importInput.addEventListener('change', () => {
    importData(importInput.files[0]);
    importInput.value = ''; // chọn lại cùng file vẫn chạy
  });

  // ---------- Khởi động ----------
  async function boot() {
    $('#tagline').textContent = TAGLINES[rand(TAGLINES.length)];
    await load();
    const newDishes = mergeDishBank(); // máy đang dùng: nhận thêm món từ kho gợi ý (một lần)
    if (newDishes.length) save();
    applyBack();
    samplePersona();

    // Liên kết từ app shortcut: ?spin=main|snack|drink|all, ?view=menu|recent|add, ?mode=cook|quick
    const params = new URLSearchParams(location.search);
    const spinParam = params.get('spin');
    ui.mode = state.settings.lastMode;
    ui.spinFilter = state.settings.spinFilter;
    if (MODES[ui.mode]) ui.recentMode = ui.mode;
    if (params.get('mode') === 'cook') ui.mode = ui.recentMode = 'cook';
    else if (params.get('mode') === 'quick') ui.mode = 'quick';
    else if (spinParam && ui.mode === 'quick') ui.mode = 'out'; // shortcut "Bốc món chính…" cần bộ bài thực đơn
    quickText.value = state.settings.quickText;
    quickLines = quickText.value.split('\n').length;
    ui.quickEdit = quickFoods().length < QUICK_MIN;
    paintBullets();
    buildDeck(idleSize());
    const viewParam = params.get('view');
    let autoSpin = false;
    if (spinParam && (spinParam === 'all' || CATS[spinParam])) {
      ui.spinFilter = spinParam;
      autoSpin = true;
    } else if (viewParam === 'menu' || viewParam === 'recent' || viewParam === 'deck') {
      ui.view = viewParam;
    } else if (viewParam === 'add') {
      ui.view = 'menu';
    }
    if (params.toString()) history.replaceState(null, '', location.pathname + location.hash);

    setView(ui.view);
    renderAll();
    if (newDishes.length) {
      toast(`Đã thêm ${newDishes.length} món mới vào thực đơn`, {
        label: 'Hoàn tác',
        run: () => {
          const drop = new Set(newDishes);
          state.foods = state.foods.filter(f => !drop.has(f.id));
          save();
          renderAll();
        },
      });
    }
    if (viewParam === 'add') openAdd();
    updateStorageNote();
    try {
      const restored = sessionStorage.getItem('meal-maybe:restored');
      if (restored) {
        sessionStorage.removeItem('meal-maybe:restored');
        toast(`Đã khôi phục ${restored} món từ bản sao lưu`);
      }
    } catch { /* bỏ qua */ }

    if (ui.view === 'spin') {
      await dealIn();
      if (autoSpin) spin();
    }
    if (ui.view === 'menu' && viewParam !== 'add') openDemo(); // mở thẳng vào Thực đơn (shortcut) cũng tính một lần
    // Có tính năng mới mà máy này chưa xem: báo một lần (mở bằng shortcut Bốc bài / Thêm món thì để lần sau)
    if (!autoSpin && viewParam !== 'add') openNews();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  boot();
})();
