/**
 * 한줄 일기 - 자동 정리 일기장
 * - 한 줄 입력을 받아 날짜/시간/분류/기분을 자동으로 붙여 저장
 * - localStorage에 보관
 * - 날짜별/분류별로 모아보기
 */

(function () {
  'use strict';

  // ---------------------------
  // Constants & Categories
  // ---------------------------
  const STORAGE_KEY = 'hanjul-diary-entries-v1';

  const CATEGORIES = [
    {
      id: 'work',
      label: '일/공부',
      color: '#5B7FB8',
      soft: '#EEF3F9',
      border: '#DCE7F4',
      keywords: ['회사', '업무', '출근', '퇴근', '회의', '미팅', '프로젝트', '마감', '보고', '메일', '이메일', '야근', '공부', '스터디', '과제', '시험', '수업', '강의', '발표', '면접', '일', '작업', '코딩', '개발', '문서', '정리', '학교', '클라이언트', '팀', '동료랑 회의']
    },
    {
      id: 'food',
      label: '음식',
      color: '#C97B5A',
      soft: '#FAF2EE',
      border: '#F2E3DA',
      keywords: ['밥', '점심', '저녁', '아침', '먹', '맛있', '맛없', '커피', '카페', '디저트', '치킨', '피자', '파스타', '라면', '김치', '찌개', '식당', '배달', '술', '맥주', '와인', '간식', '빵', '차', '음료', '요리', '배고', '배불']
    },
    {
      id: 'exercise',
      label: '운동/건강',
      color: '#6A9A74',
      soft: '#EFF5F1',
      border: '#DEEAE1',
      keywords: ['운동', '헬스', '러닝', '달리', '산책', '걷', '요가', '필라테스', '스트레칭', '수영', '등산', '자전거', '헬창', 'pt', 'PT', '병원', '약', '건강', '다이어트', '잠', '수면', '피곤', '몸살', '두통', '아프']
    },
    {
      id: 'people',
      label: '관계',
      color: '#B07AA8',
      soft: '#F7F1F6',
      border: '#EDDFEA',
      keywords: ['친구', '가족', '엄마', '아빠', '부모', '동료', '연인', '남친', '여친', '아내', '남편', '아이', '아들', '딸', '만났', '통화', '연락', '선물', '같이', '함께', '사람', '모임', '약속']
    },
    {
      id: 'hobby',
      label: '취미/여가',
      color: '#7A8DB3',
      soft: '#F1F4F8',
      border: '#E1E7F0',
      keywords: ['영화', '드라마', '책', '독서', '음악', '노래', '게임', '여행', '산책', '카페', '쇼핑', '사진', '그림', '전시', '공연', '콘서트', '유튜브', '넷플릭스', '휴식', '쉬', '놀', '취미']
    },
    {
      id: 'emotion',
      label: '감정/생각',
      color: '#D08C5A',
      soft: '#FAF5F0',
      border: '#F2E7D9',
      keywords: ['기분', '행복', '좋았', '좋다', '기뻤', '뿌듯', '감사', '설렜', '즐거', '슬펐', '우울', '불안', '짜증', '화나', '화가', '스트레스', '걱정', '외로', '힘들', '지쳤', '답답', '속상', '눈물', '마음', '생각', '느낌']
    },
    {
      id: 'daily',
      label: '일상',
      color: '#8A857D',
      soft: '#F5F4F1',
      border: '#EAE8E3',
      keywords: []
    }
  ];

  const MOODS = [
    { id: 'good', label: '기분 좋음', icon: '🙂', color: '#6B8F71', keywords: ['좋았', '좋다', '좋네', '행복', '기뻤', '기쁘', '뿌듯', '감사', '설렜', '즐거', '상쾌', '최고', '만족', '웃', '재밌', '재미있', '편안', '평온', '잘 됐', '성공', '맛있', '마음에 들'] },
    { id: 'tired', label: '피곤/지침', icon: '😮‍💨', color: '#9A8C7A', keywords: ['피곤', '지쳤', '힘들', '졸리', '잠', '쉬고 싶', '녹초', '기진맥진', '귀찮', '무기력', '늘어지'] },
    { id: 'bad', label: '마음 무거움', icon: '😕', color: '#B07A6A', keywords: ['슬펐', '슬프', '우울', '불안', '짜증', '화나', '화가', '스트레스', '걱정', '외로', '답답', '속상', '눈물', '최악', '별로', '싫', '아프', '두통', '아쉽'] },
    { id: 'neutral', label: '담담함', icon: '😌', color: '#8A857D', keywords: [] }
  ];

  // ---------------------------
  // State
  // ---------------------------
  let entries = loadEntries();
  let activeFilter = 'all'; // 'all' or category id
  let groupMode = 'date'; // 'date' | 'category'
  let searchQuery = '';
  let reportDateKey = toDateKey(new Date());

  // ---------------------------
  // Elements
  // ---------------------------
  const todayLabelEl = document.getElementById('todayLabel');
  const todayCountEl = document.getElementById('todayCount');
  const entryForm = document.getElementById('entryForm');
  const entryInput = document.getElementById('entryInput');
  const charCountEl = document.getElementById('charCount');
  const moodHint = document.getElementById('moodHint');
  const moodHintText = moodHint.querySelector('.mood-hint-text');
  const summaryLineEl = document.getElementById('summaryLine');
  const summaryTopCatEl = document.getElementById('summaryTopCat');
  const summaryMoodEl = document.getElementById('summaryMood');
  const reportDateEl = document.getElementById('reportDate');
  const reportDateLabelEl = document.getElementById('reportDateLabel');
  const reportCountEl = document.getElementById('reportCount');
  const reportNarrativeEl = document.getElementById('reportNarrative');
  const reportMoodPillEl = document.getElementById('reportMoodPill');
  const reportTopicPillEl = document.getElementById('reportTopicPill');
  const reportDiaryEl = document.getElementById('reportDiary');
  const reportTimelineEl = document.getElementById('reportTimeline');
  const reportCatsEl = document.getElementById('reportCats');
  const copyReportBtn = document.getElementById('copyReportBtn');
  const resultMetaEl = document.getElementById('resultMeta');
  const searchInput = document.getElementById('searchInput');
  const categoryFiltersEl = document.getElementById('categoryFilters');
  const entriesContainer = document.getElementById('entriesContainer');
  const countAllEl = document.getElementById('count-all');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const toastEl = document.getElementById('toast');
  const emptyTemplate = document.getElementById('emptyTemplate');

  // ---------------------------
  // Utilities
  // ---------------------------
  function uid() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function toDateKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function parseDateKey(key) {
    const parts = key.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatTime(date) {
    return pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function formatFullDate(date) {
    const d = date instanceof Date ? date : new Date(date);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()] + '요일';
  }

  function formatDateKeyLabel(key) {
    const today = new Date();
    const todayKey = toDateKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayKey = toDateKey(yesterday);

    const d = parseDateKey(key);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const base = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()] + '요일';

    if (key === todayKey) return '오늘 · ' + base;
    if (key === yesterdayKey) return '어제 · ' + base;
    return base;
  }

  function relativeDayLabel(key) {
    const todayKey = toDateKey(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = toDateKey(yesterday);
    if (key === todayKey) return '오늘';
    if (key === yesterdayKey) return '어제';
    return formatDateKeyLabel(key);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(text) {
    return text.toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  function getCategoryById(id) {
    return CATEGORIES.find(function (c) { return c.id === id; }) || CATEGORIES[CATEGORIES.length - 1];
  }

  function getMoodById(id) {
    return MOODS.find(function (m) { return m.id === id; }) || MOODS[MOODS.length - 1];
  }

  // ---------------------------
  // Classification
  // ---------------------------
  function detectCategory(text) {
    const normalized = normalizeText(text);
    let best = { id: 'daily', score: 0 };

    CATEGORIES.forEach(function (cat) {
      if (!cat.keywords.length) return;
      let score = 0;
      cat.keywords.forEach(function (kw) {
        if (normalized.indexOf(kw.toLowerCase()) !== -1) {
          score += 1;
        }
      });
      if (score > best.score) {
        best = { id: cat.id, score: score };
      }
    });

    // Small tie-breaking hints for common mixed phrases
    if (best.score === 0) return 'daily';
    return best.id;
  }

  function detectMood(text) {
    const normalized = normalizeText(text);
    let best = { id: 'neutral', score: 0 };

    MOODS.forEach(function (mood) {
      if (!mood.keywords.length) return;
      let score = 0;
      mood.keywords.forEach(function (kw) {
        if (normalized.indexOf(kw.toLowerCase()) !== -1) score += 1;
      });
      if (score > best.score) {
        best = { id: mood.id, score: score };
      }
    });

    return best.id;
  }

  function moodLabelWithIcon(moodId) {
    const m = getMoodById(moodId);
    if (m.id === 'neutral') return '';
    return m.icon + ' ' + m.label;
  }

  // ---------------------------
  // Storage
  // ---------------------------
  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (e) {
        return e && typeof e.text === 'string' && typeof e.createdAt === 'string';
      }).map(function (e) {
        // Backfill fields for older/partial entries
        return {
          id: e.id || uid(),
          text: e.text,
          createdAt: e.createdAt,
          dateKey: e.dateKey || toDateKey(new Date(e.createdAt)),
          time: e.time || formatTime(new Date(e.createdAt)),
          category: e.category || detectCategory(e.text),
          mood: e.mood || detectMood(e.text)
        };
      });
    } catch (err) {
      return [];
    }
  }

  function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  // ---------------------------
  // Rendering
  // ---------------------------
  function getFilteredEntries() {
    let list = entries.slice();

    if (activeFilter !== 'all') {
      list = list.filter(function (e) { return e.category === activeFilter; });
    }

    if (searchQuery) {
      const q = normalizeText(searchQuery);
      list = list.filter(function (e) {
        return normalizeText(e.text).indexOf(q) !== -1;
      });
    }

    // newest first
    list.sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }

  function groupEntries(list) {
    const groups = [];
    const map = {};

    list.forEach(function (entry) {
      let key, label, meta, dotColor;
      if (groupMode === 'category') {
        const cat = getCategoryById(entry.category);
        key = cat.id;
        label = cat.label;
        dotColor = cat.color;
        meta = '';
      } else {
        key = entry.dateKey;
        label = formatDateKeyLabel(entry.dateKey);
        dotColor = null;
        meta = '';
      }

      if (!map[key]) {
        map[key] = { key: key, label: label, dotColor: dotColor, items: [] };
        groups.push(map[key]);
      }
      map[key].items.push(entry);
    });

    // For category mode, order groups by configured category order
    if (groupMode === 'category') {
      groups.sort(function (a, b) {
        const ia = CATEGORIES.findIndex(function (c) { return c.id === a.key; });
        const ib = CATEGORIES.findIndex(function (c) { return c.id === b.key; });
        return ia - ib;
      });
    }

    return groups;
  }

  function render() {
    renderHeader();
    renderSummary();
    renderDailyReport();
    renderFilters();
    renderEntries();
  }

  function renderHeader() {
    todayLabelEl.textContent = formatFullDate(new Date());
    const todayKey = toDateKey(new Date());
    const todayCount = entries.filter(function (e) { return e.dateKey === todayKey; }).length;
    todayCountEl.textContent = String(todayCount);
  }

  function renderSummary() {
    const todayKey = toDateKey(new Date());
    const todayEntries = entries.filter(function (e) { return e.dateKey === todayKey; });

    // Summary line
    if (todayEntries.length === 0) {
      if (entries.length === 0) {
        summaryLineEl.textContent = '아직 기록이 없어요. 첫 한 줄을 남겨보세요.';
      } else {
        summaryLineEl.textContent = '오늘은 아직 기록이 없어요. 지금 떠오른 한 줄을 남겨볼까요?';
      }
    } else {
      const count = todayEntries.length;
      const latest = todayEntries.slice().sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      })[0];
      const preview = latest.text.length > 36 ? latest.text.slice(0, 36) + '…' : latest.text;
      summaryLineEl.textContent = '오늘 ' + count + '개를 기록했어요. 가장 최근: "' + preview + '"';
    }

    // Top category (today, fallback to overall)
    const source = todayEntries.length > 0 ? todayEntries : entries;
    if (source.length === 0) {
      summaryTopCatEl.textContent = '-';
    } else {
      const counts = countByCategory(source);
      const top = counts.sort(function (a, b) { return b.count - a.count; })[0];
      const cat = getCategoryById(top.id);
      const scope = todayEntries.length > 0 ? '' : ' (전체)';
      summaryTopCatEl.textContent = cat.label + ' ' + top.count + '개' + scope;
    }

    // Mood
    const moodSource = todayEntries.length > 0 ? todayEntries : entries;
    if (moodSource.length === 0) {
      summaryMoodEl.textContent = '-';
    } else {
      const moodCounts = {};
      moodSource.forEach(function (e) {
        const m = e.mood || 'neutral';
        moodCounts[m] = (moodCounts[m] || 0) + 1;
      });
      // pick non-neutral if present, else neutral
      let topMoodId = 'neutral';
      let topMoodCount = -1;
      Object.keys(moodCounts).forEach(function (id) {
        const c = moodCounts[id];
        if (id === 'neutral' && topMoodCount >= 0) return; // prefer non-neutral
        if (c > topMoodCount || (topMoodId === 'neutral' && id !== 'neutral')) {
          // prefer any non-neutral over neutral when counts tie-ish
          if (id !== 'neutral' || topMoodCount === -1) {
            topMoodId = id;
            topMoodCount = c;
          }
        }
      });
      // Better selection: highest non-neutral, otherwise neutral
      let bestNonNeutral = null;
      let bestNeutral = 0;
      Object.keys(moodCounts).forEach(function (id) {
        if (id === 'neutral') { bestNeutral = moodCounts[id]; return; }
        if (!bestNonNeutral || moodCounts[id] > bestNonNeutral.count) {
          bestNonNeutral = { id: id, count: moodCounts[id] };
        }
      });
      const chosen = bestNonNeutral || { id: 'neutral', count: bestNeutral };
      const mood = getMoodById(chosen.id);
      summaryMoodEl.textContent = mood.id === 'neutral' ? '담담한 하루' : mood.icon + ' ' + mood.label;
    }
  }

  function countByCategory(list) {
    const map = {};
    list.forEach(function (e) {
      map[e.category] = (map[e.category] || 0) + 1;
    });
    return Object.keys(map).map(function (id) { return { id: id, count: map[id] }; });
  }

  function getEntriesForDate(dateKey) {
    return entries.filter(function (e) { return e.dateKey === dateKey; }).sort(function (a, b) {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }

  function analyzeDay(dayEntries) {
    const catCounts = countByCategory(dayEntries).sort(function (a, b) { return b.count - a.count; });
    const topCats = catCounts.slice(0, 3).map(function (c) { return getCategoryById(c.id); });

    const moodCounts = {};
    dayEntries.forEach(function (e) {
      const m = e.mood || 'neutral';
      moodCounts[m] = (moodCounts[m] || 0) + 1;
    });
    let moodId = 'neutral';
    let moodMax = 0;
    Object.keys(moodCounts).forEach(function (id) {
      if (id === 'neutral') return;
      if (moodCounts[id] > moodMax) { moodMax = moodCounts[id]; moodId = id; }
    });
    if (moodMax === 0) {
      // if only neutral exists, keep neutral
      moodId = 'neutral';
    }
    const mood = getMoodById(moodId);

    // topic tags from simple keyword extraction
    const stop = {
      '오늘':1,'오늘은':1,'나는':1,'내가':1,'그리고':1,'그냥':1,'좀':1,'정말':1,'진짜':1,'너무':1,'약간':1,'조금':1,
      '했다':1,'했는데':1,'해서':1,'했음':1,'하는':1,'했다가':1,'있다':1,'있었다':1,'없다':1,'같다':1,'같았다':1,
      '하는데':1,'하고':1,'해서인지':1,'했다.':1,'것':1,'거':1,'게':1,'더':1,'또':1,'잘':1,'못':1,'수':1,'한':1,
      '오전':1,'오후':1,'저녁':1,'아침':1,'점심':1,'밤':1
    };
    const freq = {};
    dayEntries.forEach(function (e) {
      const tokens = (e.text || '')
        .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, ' ')
        .split(/\s+/)
        .map(function (t) { return t.trim(); })
        .filter(function (t) { return t.length >= 2 && !stop[t]; });
      tokens.forEach(function (t) {
        freq[t] = (freq[t] || 0) + 1;
      });
    });
    const topics = Object.keys(freq)
      .sort(function (a, b) { return freq[b] - freq[a] || b.length - a.length; })
      .slice(0, 3);

    return { topCats: topCats, mood: mood, topics: topics, catCounts: catCounts };
  }

  function buildNarrative(dateKey, dayEntries) {
    const label = formatDateKeyLabel(dateKey);
    if (dayEntries.length === 0) {
      return { text: '아직 이 날의 기록이 없어요. 한 줄을 남기면 하루 정리가 만들어져요.', plain: '' };
    }

    const count = dayEntries.length;
    const analysis = analyzeDay(dayEntries);
    const topCats = analysis.topCats;
    const mood = analysis.mood;
    const topics = analysis.topics;

    const opening = label + '에는 총 ' + count + '개의 순간을 기록했어요.';

    let catLine = '';
    if (topCats.length === 1) {
      catLine = '하루의 중심은 ' + topCats[0].label + ' 쪽에 있었어요.';
    } else if (topCats.length > 1) {
      catLine = '주로 ' + topCats[0].label + '과(와) ' + topCats[1].label + ' 이야기가 많았어요.';
    }

    let topicLine = '';
    if (topics.length > 0) {
      topicLine = '이야기 키워드는 ' + topics.map(function (t) { return "'" + t + "'"; }).join(', ') + ' 쪽이 눈에 띄어요.';
    }

    let moodLine = '';
    if (mood.id === 'good') moodLine = '전반적으로 기분 좋은 흐름이 느껴지는 하루였어요.';
    else if (mood.id === 'tired') moodLine = '조금 피곤하거나 지친 기색이 남아 있는 하루였어요.';
    else if (mood.id === 'bad') moodLine = '마음이 무거운 순간들이 있었던 하루였어요.';
    else moodLine = '전반적으로 담담하게 흘러간 하루로 정리돼요.';

    const text = [opening, catLine, topicLine, moodLine].filter(Boolean).join(' ');
    return { text: text, plain: text, analysis: analysis };
  }

  function cleanSentence(text) {
    var t = (text || '').trim();
    if (!t) return '';
    // remove trailing punctuation duplicates/spaces
    t = t.replace(/\s+/g, ' ');
    return t;
  }

  function endSentence(text) {
    var t = cleanSentence(text);
    if (!t) return '';
    if (/[\.!?…다요음함됨임]$/.test(t)) return t;
    return t + '.';
  }

  function softPhrase(text) {
    var t = cleanSentence(text);
    t = t.replace(/[.!?]+$/g, '');
    return t;
  }

  function buildDiaryText(dateKey, dayEntries) {
    if (!dayEntries || dayEntries.length === 0) {
      return { text: '기록이 모이면 적어주신 한마디를 바탕으로 오늘의 일기를 써드려요.', placeholder: true };
    }

    var analysis = analyzeDay(dayEntries);
    var mood = analysis.mood;
    var topCats = analysis.topCats;
    var topics = analysis.topics;
    var count = dayEntries.length;
    var first = dayEntries[0];
    var last = dayEntries[dayEntries.length - 1];

    var opening = '오늘은 하루 동안 ' + count + '개의 순간을 남겼다.';
    if (mood.id === 'good') opening = '오늘은 전반적으로 기분 좋은 순간들이 이어진 하루였다.';
    else if (mood.id === 'tired') opening = '오늘은 조금 피곤함이 남았지만, 하루의 순간들을 차분히 남겨본 날이었다.';
    else if (mood.id === 'bad') opening = '오늘은 마음이 무거운 순간들도 있었지만, 솔직한 기록을 남긴 하루였다.';
    else opening = '오늘은 담담한 흐름 속에서 ' + count + '개의 순간을 남긴 하루였다.';

    var parts = [];
    parts.push(opening);

    // Build body from actual notes (preserve user's words)
    var maxNotes = Math.min(dayEntries.length, 4);
    var noteSentences = [];
    for (var i = 0; i < maxNotes; i++) {
      noteSentences.push(endSentence(dayEntries[i].text));
    }
    if (dayEntries.length > maxNotes) {
      parts.push(noteSentences.join(' ') + ' 그 밖에도 작은 순간들이 더 있었다.');
    } else {
      parts.push(noteSentences.join(' '));
    }

    // Theme / topic line
    var themeLine = '';
    if (topCats.length === 1) {
      themeLine = '하루를 돌아보니 ' + topCats[0].label + '에 관한 이야기가 중심에 있었다.';
    } else if (topCats.length > 1) {
      themeLine = '하루를 돌아보니 ' + topCats[0].label + '과(와) ' + topCats[1].label + '에 관한 이야기가 많았다.';
    }
    if (topics.length > 0) {
      var topicText = topics.slice(0, 2).join(', ');
      if (themeLine) {
        themeLine = themeLine.replace(/이었다\.$/, '') + ', 특히 ' + topicText + ' 쪽이 기억에 남는다.';
      } else {
        themeLine = '특히 ' + topicText + ' 쪽이 기억에 남는 하루였다.';
      }
    }
    if (themeLine) parts.push(themeLine);

    // Closing
    var closing = '';
    if (mood.id === 'good') closing = '이런 좋은 흐름을 기억해 두고 싶다.';
    else if (mood.id === 'tired') closing = '오늘은 무리하지 말고 충분히 쉬어 주면 좋겠다.';
    else if (mood.id === 'bad') closing = '힘들었던 마음도 이렇게 적어 두니 조금은 정리되는 느낌이다.';
    else closing = '별일 아닌 듯한 기록이지만, 오늘의 나를 담백하게 보여주는 하루였다.';
    parts.push(closing);

    return { text: parts.join('\n\n'), placeholder: false, analysis: analysis };
  }

  function buildReportPlainText(dateKey, dayEntries) {
    const label = formatDateKeyLabel(dateKey);
    const narrative = buildNarrative(dateKey, dayEntries);
    if (dayEntries.length === 0) {
      return '[' + label + ' 총 정리]\n기록이 없습니다.';
    }
    const analysis = narrative.analysis || analyzeDay(dayEntries);
    const diary = buildDiaryText(dateKey, dayEntries);
    const lines = [];
    lines.push('[' + label + ' 총 정리]');
    lines.push(narrative.text);
    lines.push('감정: ' + (analysis.mood ? (analysis.mood.icon + ' ' + analysis.mood.label) : '담담함'));
    lines.push('주제: ' + (analysis.topCats && analysis.topCats.length ? analysis.topCats.map(function(c){return c.label;}).join(', ') : '-'));
    lines.push('');
    lines.push('오늘의 일기');
    lines.push(diary.text);
    lines.push('');
    lines.push('오늘의 기록');
    dayEntries.forEach(function (e) {
      const cat = getCategoryById(e.category);
      lines.push('- [' + cat.label + '] ' + e.text);
    });
    lines.push('');
    lines.push('분류별 모아보기');
    const grouped = {};
    dayEntries.forEach(function (e) {
      if (!grouped[e.category]) grouped[e.category] = [];
      grouped[e.category].push(e);
    });
    CATEGORIES.forEach(function (cat) {
      const items = grouped[cat.id];
      if (!items || items.length === 0) return;
      lines.push('[' + cat.label + ']');
      items.forEach(function (e) { lines.push('- ' + e.text); });
    });
    return lines.join('\n');
  }

  function renderDailyReport() {
    if (!reportDateEl) return;
    // keep picker in sync
    if (reportDateEl.value !== reportDateKey) {
      reportDateEl.value = reportDateKey;
    }

    const dayEntries = getEntriesForDate(reportDateKey);
    const label = formatDateKeyLabel(reportDateKey);

    reportDateLabelEl.textContent = label;
    reportCountEl.textContent = dayEntries.length + '개 기록';

    const narrative = buildNarrative(reportDateKey, dayEntries);
    reportNarrativeEl.textContent = narrative.text;

    const analysis = (narrative && narrative.analysis) ? narrative.analysis : (dayEntries.length ? analyzeDay(dayEntries) : null);
    if (reportMoodPillEl) {
      if (analysis && analysis.mood) {
        const m = analysis.mood;
        reportMoodPillEl.textContent = '감정 · ' + (m.id === 'neutral' ? '😌 담담함' : (m.icon + ' ' + m.label));
      } else {
        reportMoodPillEl.textContent = '감정 · -';
      }
    }
    if (reportTopicPillEl) {
      if (analysis && analysis.topCats && analysis.topCats.length) {
        const names = analysis.topCats.slice(0, 2).map(function (c) { return c.label; });
        reportTopicPillEl.textContent = '주제 · ' + names.join(', ');
      } else {
        reportTopicPillEl.textContent = '주제 · -';
      }
    }
    if (reportDiaryEl) {
      const diary = buildDiaryText(reportDateKey, dayEntries);
      reportDiaryEl.textContent = diary.text;
      reportDiaryEl.classList.toggle('placeholder', !!diary.placeholder);
    }

    // timeline (시간 없이 내용 중심으로)
    if (dayEntries.length === 0) {
      reportTimelineEl.innerHTML = '<li class="report-empty">기록이 모이면 여기에 정리돼요.</li>';
    } else {
      reportTimelineEl.innerHTML = dayEntries.map(function (e) {
        const cat = getCategoryById(e.category);
        return '<li class="report-timeline-item">' +
          '<span class="report-bullet" aria-hidden="true"></span>' +
          '<div class="report-tl-body">' +
            '<span class="report-tl-text">' + escapeHtml(e.text) + '</span>' +
            '<span class="report-tl-cat" style="background:' + cat.soft + ';color:' + cat.color + ';border:1px solid ' + cat.border + ';">' + escapeHtml(cat.label) + '</span>' +
          '</div>' +
        '</li>';
      }).join('');
    }

    // category groups
    if (dayEntries.length === 0) {
      reportCatsEl.innerHTML = '<p class="report-empty">기록이 모이면 분류별로 묶어 보여드려요.</p>';
    } else {
      const grouped = {};
      dayEntries.forEach(function (e) {
        if (!grouped[e.category]) grouped[e.category] = [];
        grouped[e.category].push(e);
      });
      const html = CATEGORIES.filter(function (cat) { return grouped[cat.id] && grouped[cat.id].length; }).map(function (cat) {
        const items = grouped[cat.id];
        const itemsHtml = items.map(function (e) {
          return '<li>' + escapeHtml(e.text) + '</li>';
        }).join('');
        return '<div class="report-cat-group">' +
          '<div class="report-cat-head">' +
            '<span class="report-cat-name"><span class="dot" style="background:' + cat.color + '"></span>' + escapeHtml(cat.label) + '</span>' +
            '<span class="report-cat-count">' + items.length + '개</span>' +
          '</div>' +
          '<ul class="report-cat-items">' + itemsHtml + '</ul>' +
        '</div>';
      }).join('');
      reportCatsEl.innerHTML = html || '<p class="report-empty">기록이 모이면 분류별로 묶어 보여드려요.</p>';
    }
  }

  function renderFilters() {
    countAllEl.textContent = String(entries.length);

    const counts = {};
    entries.forEach(function (e) {
      counts[e.category] = (counts[e.category] || 0) + 1;
    });

    categoryFiltersEl.innerHTML = CATEGORIES.map(function (cat) {
      const count = counts[cat.id] || 0;
      const active = activeFilter === cat.id ? ' active' : '';
      return '<button type="button" class="filter-chip' + active + '" data-filter="' + escapeHtml(cat.id) + '">' +
        '<span class="filter-dot" style="--dot:' + cat.color + '"></span>' +
        escapeHtml(cat.label) + ' <span class="filter-count">' + count + '</span>' +
      '</button>';
    }).join('');

    // sync "all" chip active state
    const allChip = document.querySelector('.filter-chip[data-filter="all"]');
    if (allChip) {
      allChip.classList.toggle('active', activeFilter === 'all');
    }
  }

  function renderEntries() {
    const list = getFilteredEntries();
    const groups = groupEntries(list);

    // meta
    if (entries.length === 0) {
      resultMetaEl.textContent = '아직 기록이 없어요.';
    } else if (searchQuery && list.length === 0) {
      resultMetaEl.textContent = '"' + searchQuery + '"에 대한 기록이 없어요.';
    } else if (activeFilter !== 'all') {
      const cat = getCategoryById(activeFilter);
      resultMetaEl.textContent = cat.label + ' 분류 ' + list.length + '개를 모아봤어요.';
    } else if (searchQuery) {
      resultMetaEl.textContent = '총 ' + list.length + '개의 기록을 찾았어요.';
    } else {
      resultMetaEl.textContent = '전체 ' + list.length + '개의 기록을 ' + (groupMode === 'date' ? '날짜별로' : '분류별로') + ' 정리했어요.';
    }

    if (list.length === 0) {
      entriesContainer.innerHTML = '';
      entriesContainer.appendChild(emptyTemplate.content.cloneNode(true));
      // Adjust empty message for search/filter cases
      const emptyTitle = entriesContainer.querySelector('.empty-title');
      const emptyDesc = entriesContainer.querySelector('.empty-desc');
      if (entries.length > 0 && (searchQuery || activeFilter !== 'all')) {
        emptyTitle.textContent = '맞는 기록이 없어요';
        emptyDesc.innerHTML = '검색어나 분류 필터를 바꿔보세요.<br/>다른 조건으로는 기록이 있을 수 있어요.';
      }
      return;
    }

    entriesContainer.innerHTML = groups.map(function (group) {
      const countLabel = group.items.length + '개';
      const dotStyle = group.dotColor ? ' style="background:' + group.dotColor + '"' : '';
      const dot = group.dotColor ? '<span class="group-dot"' + dotStyle + '></span>' : '';

      const itemsHtml = group.items.map(function (entry) {
        const cat = getCategoryById(entry.category);
        const mood = getMoodById(entry.mood);
        const moodHtml = (mood && mood.id !== 'neutral')
          ? '<span class="mood-badge">' + escapeHtml(mood.icon + ' ' + mood.label) + '</span>'
          : '';

        // 시간은 표시하지 않고, 분류별 보기에서만 날짜 힌트를 보여준다
        const timeLabel = (groupMode === 'category')
          ? escapeHtml(formatShortDate(entry.dateKey))
          : '';

        const timeCol = timeLabel
          ? '<div class="entry-time-col">' +
              '<span class="entry-time">' + timeLabel + '</span>' +
            '</div>'
          : '';

        return '<article class="entry-card" data-id="' + escapeHtml(entry.id) + '">' +
          timeCol +
          '<div class="entry-body">' +
            '<p class="entry-text">' + escapeHtml(entry.text) + '</p>' +
            '<div class="entry-tags">' +
              '<span class="cat-badge" style="--cat-soft:' + cat.soft + ';--cat-color:' + cat.color + ';--cat-border:' + cat.border + ';">' +
                '<span class="cat-badge-dot"></span>' + escapeHtml(cat.label) +
              '</span>' +
              moodHtml +
            '</div>' +
          '</div>' +
          '<div class="entry-actions">' +
            '<button type="button" class="icon-btn btn-delete" data-id="' + escapeHtml(entry.id) + '" aria-label="이 기록 삭제" title="삭제">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7l1 12h10l1-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9 7V5h6v2M5 7h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
            '</button>' +
          '</div>' +
        '</article>';
      }).join('');

      return '<section class="entry-group">' +
        '<div class="group-header">' +
          '<h3 class="group-title">' + dot + escapeHtml(group.label) + '</h3>' +
          '<span class="group-meta">' + countLabel + '</span>' +
        '</div>' +
        '<div class="entry-list">' + itemsHtml + '</div>' +
      '</section>';
    }).join('');
  }

  function formatShortDate(dateKey) {
    const d = parseDateKey(dateKey);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  // ---------------------------
  // Actions
  // ---------------------------
  function addEntry(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const now = new Date();
    const entry = {
      id: uid(),
      text: trimmed,
      createdAt: now.toISOString(),
      dateKey: toDateKey(now),
      time: formatTime(now),
      category: detectCategory(trimmed),
      mood: detectMood(trimmed)
    };

    entries.push(entry);
    saveEntries();
    // 새로 기록한 날의 정리본을 바로 보여준다
    reportDateKey = entry.dateKey;
    render();

    // feedback
    const cat = getCategoryById(entry.category);
    const mood = getMoodById(entry.mood);
    let msg = '"' + cat.label + '"로 정리했어요.';
    if (mood.id !== 'neutral') msg = '"' + cat.label + '"로 정리했어요 ' + mood.icon;
    showToast(msg);
  }

  function deleteEntry(id) {
    const before = entries.length;
    entries = entries.filter(function (e) { return e.id !== id; });
    if (entries.length === before) return;
    saveEntries();
    // 삭제 후 해당 날짜에 기록이 없으면 오늘로 돌아감(오늘도 없으면 그대로 유지)
    const remaining = getEntriesForDate(reportDateKey);
    if (remaining.length === 0) {
      const todayKey = toDateKey(new Date());
      const hasToday = entries.some(function (e) { return e.dateKey === todayKey; });
      reportDateKey = hasToday ? todayKey : (entries.length ? entries.slice().sort(function(a,b){return new Date(b.createdAt)-new Date(a.createdAt);})[0].dateKey : todayKey);
    }
    render();
    showToast('기록을 삭제했어요.');
  }

  function clearAll() {
    if (entries.length === 0) {
      showToast('삭제할 기록이 없어요.');
      return;
    }
    const ok = window.confirm('모든 기록을 삭제할까요? 이 작업은 되돌릴 수 없어요.');
    if (!ok) return;
    entries = [];
    saveEntries();
    render();
    showToast('모든 기록을 삭제했어요.');
  }

  // ---------------------------
  // Mood hint (live)
  // ---------------------------
  function updateMoodHint(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      moodHint.classList.remove('active');
      moodHintText.textContent = '입력하면 분위기를 감지해요';
      moodHint.querySelector('.mood-hint-dot').style.background = '#CFCAC2';
      return;
    }
    const cat = getCategoryById(detectCategory(trimmed));
    const mood = getMoodById(detectMood(trimmed));
    moodHint.classList.add('active');
    moodHint.querySelector('.mood-hint-dot').style.background = cat.color;

    if (mood.id !== 'neutral') {
      moodHintText.textContent = cat.label + ' · ' + mood.icon + ' ' + mood.label;
    } else {
      moodHintText.textContent = cat.label + '으로 정리될 거예요';
    }
  }

  // ---------------------------
  // Event wiring
  // ---------------------------
  function bindEvents() {
    // Form submit
    entryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const text = entryInput.value;
      if (!text.trim()) return;
      addEntry(text);
      entryInput.value = '';
      charCountEl.textContent = '0';
      charCountEl.classList.remove('near');
      updateMoodHint('');
      entryInput.focus();
    });

    // Enter to submit (Shift+Enter for newline)
    entryInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        entryForm.requestSubmit();
      }
    });

    // Input updates
    entryInput.addEventListener('input', function () {
      const len = entryInput.value.length;
      charCountEl.textContent = String(len);
      charCountEl.classList.toggle('near', len >= 170);
      updateMoodHint(entryInput.value);
    });

    // Quick tags
    document.querySelectorAll('.quick-tag').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const text = btn.getAttribute('data-text') || btn.textContent;
        entryInput.value = text;
        entryInput.dispatchEvent(new Event('input'));
        entryInput.focus();
        // place cursor at end
        entryInput.selectionStart = entryInput.selectionEnd = entryInput.value.length;
      });
    });

    // Filter chips (delegation)
    document.addEventListener('click', function (e) {
      const chip = e.target.closest('.filter-chip');
      if (chip) {
        activeFilter = chip.getAttribute('data-filter') || 'all';
        renderFilters();
        renderEntries();
        return;
      }

      const delBtn = e.target.closest('.btn-delete');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        if (id) deleteEntry(id);
        return;
      }
    });

    // View toggle
    document.querySelectorAll('.view-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.getAttribute('data-group');
        if (!mode) return;
        groupMode = mode;
        document.querySelectorAll('.view-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-group') === mode);
        });
        renderEntries();
      });
    });

    // Search
    searchInput.addEventListener('input', function () {
      searchQuery = searchInput.value.trim();
      renderEntries();
    });

    // Report date picker
    if (reportDateEl) {
      // default to today
      reportDateEl.value = reportDateKey;
      reportDateEl.addEventListener('change', function () {
        reportDateKey = reportDateEl.value || toDateKey(new Date());
        renderDailyReport();
      });
    }

    // Copy report
    if (copyReportBtn) {
      copyReportBtn.addEventListener('click', function () {
        const dayEntries = getEntriesForDate(reportDateKey);
        const text = buildReportPlainText(reportDateKey, dayEntries);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast('하루 정리본을 복사했어요.');
          }).catch(function () {
            fallbackCopy(text);
          });
        } else {
          fallbackCopy(text);
        }
      });
    }

    // Clear all
    clearAllBtn.addEventListener('click', clearAll);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('하루 정리본을 복사했어요.');
    } catch (e) {
      showToast('복사에 실패했어요.');
    }
    document.body.removeChild(ta);
  }

  // ---------------------------
  // Init
  // ---------------------------
  function init() {
    renderHeader();
    bindEvents();
    render();

    // Refresh date label at midnight boundary (lightweight)
    scheduleMidnightRefresh();
  }

  function scheduleMidnightRefresh() {
    var now = new Date();
    var next = new Date(now);
    next.setHours(24, 0, 5, 0); // 5s after midnight
    var ms = next.getTime() - now.getTime();
    setTimeout(function () {
      var newToday = toDateKey(new Date());
      // if user was looking at "today" (previous), follow to new today
      // (simple approach: if reportDateKey was the previous today, update it)
      renderHeader();
      renderSummary();
      // keep report date as-is unless it was empty default; just re-render
      renderDailyReport();
      renderEntries();
      scheduleMidnightRefresh();
    }, ms);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
