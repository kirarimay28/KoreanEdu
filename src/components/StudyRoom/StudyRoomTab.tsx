import { useState, useEffect, useRef } from 'react';
import { Play, Square, Trophy, MessageSquare, CalendarDays, Timer, ChevronLeft, ChevronRight, Heart, Trash2, Plus } from 'lucide-react';
import type { User } from '../../types';

const RTDB = 'https://foryourgoal-7f49e-default-rtdb.firebaseio.com';
const RING_LEN = 590.6;
const STUDY_TYPES = ['강의 수강', '회독', '단권화', '문제풀이', '오답정리', '기타'];

function toUid(username: string) {
  return username.replace(/[.#$[\]/]/g, '_');
}
function dstr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function todayStr() { return dstr(new Date()); }
function fmtHMS(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}
function fmtMin(sec: number) {
  const m = Math.floor(Math.max(0, sec) / 60);
  if (m < 60) return m + '분';
  return `${Math.floor(m / 60)}시간 ${m % 60}분`;
}
function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return '방금';
  if (s < 3600) return `${Math.floor(s / 60)}분 전`;
  if (s < 86400) return `${Math.floor(s / 3600)}시간 전`;
  return `${Math.floor(s / 86400)}일 전`;
}

async function dbGet(path: string): Promise<unknown> {
  try { const r = await fetch(`${RTDB}/${path}.json`); return r.ok ? r.json() : null; }
  catch { return null; }
}
async function dbPut(path: string, val: unknown) {
  try {
    await fetch(`${RTDB}/${path}.json`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val),
    });
  } catch { /* ignore */ }
}
async function dbDelete(path: string) {
  try { await fetch(`${RTDB}/${path}.json`, { method: 'DELETE' }); } catch { /* ignore */ }
}
async function dbPatch(path: string, val: unknown) {
  try {
    await fetch(`${RTDB}/${path}.json`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val),
    });
  } catch { /* ignore */ }
}

interface LiveEntry { name: string; running: boolean; sec: number; at: number; }
interface PlanItem { sub?: string; tx: string; type?: string; st: string; pri?: boolean; }
interface PlanData { goalMin: number; items: PlanItem[]; }
interface Post { uid: string; tx: string; at: number; likes?: Record<string, boolean>; }
interface Props { currentUser: User; }
type SubTab = 'timer' | 'planner' | 'ranking' | 'board';

// ─── Timer Panel ─────────────────────────────────────────────
interface TimerPanelProps {
  uid: string; name: string;
  running: boolean; displaySec: number; ringOffset: number;
  live: Record<string, LiveEntry>;
  onToggle: () => void;
}
function TimerPanel({ uid, running, displaySec, ringOffset, live, onToggle }: TimerPanelProps) {
  const activeMembers = Object.entries(live).filter(([, v]) => v.running && v.at && Date.now() - v.at < 70000);
  const allMembers = Object.entries(live).sort(([, a], [, b]) => (b.running ? 1 : 0) - (a.running ? 1 : 0) || b.sec - a.sec);

  return (
    <div className="space-y-3">
      {/* Ring timer card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-4">공부 타이머</div>
        <div className="flex flex-col items-center">
          <div className="relative w-52 h-52 mb-5">
            <svg width="208" height="208" viewBox="0 0 210 210" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="105" cy="105" r="94" fill="none" strokeWidth="14" style={{ stroke: 'var(--p-100)' }} />
              <circle
                cx="105" cy="105" r="94" fill="none" strokeWidth="14" strokeLinecap="round"
                strokeDasharray={RING_LEN} strokeDashoffset={ringOffset}
                style={{ stroke: 'var(--p-500)', transition: 'stroke-dashoffset 1s linear' }}
              />
              <defs>
                <linearGradient id="sr-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--p-400)" />
                  <stop offset="1" stopColor="var(--p-600)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black tabular-nums" style={{ color: 'var(--p-800)' }}>
                {fmtHMS(displaySec)}
              </span>
              <span className="text-xs font-semibold mt-1" style={{ color: 'var(--p-400)' }}>
                {running ? '열공 중 🔥' : '오늘 공부 시간'}
              </span>
            </div>
          </div>
          <button
            onClick={onToggle}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-bold text-white shadow-sm transition active:scale-95 ${
              running ? 'bg-red-400 hover:bg-red-500' : 'theme-gradient'
            }`}
          >
            {running ? <><Square className="w-4 h-4" /> 그만하기</> : <><Play className="w-4 h-4 ml-0.5" /> 시작하기</>}
          </button>
        </div>
      </div>

      {/* Live now */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wide flex-1">지금 공부 중</div>
          {activeMembers.length > 0 && (
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold text-emerald-500">{activeMembers.length}명</span>
            </div>
          )}
        </div>
        {allMembers.length === 0 ? (
          <p className="text-xs text-gray-400 italic">아직 공부 기록이 없어요.</p>
        ) : (
          <div className="space-y-2">
            {allMembers.map(([id, v]) => {
              const isMe = id === uid;
              const active = v.running && v.at && Date.now() - v.at < 70000;
              return (
                <div key={id} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${active ? 'bg-emerald-50 border border-emerald-100' : 'bg-gray-50'}`}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--p-200), var(--p-400))', color: 'white' }}>
                    {v.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-gray-800">{v.name}</span>
                      {isMe && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--p-100)', color: 'var(--p-600)' }}>나</span>}
                    </div>
                    <div className="text-xs text-gray-400 tabular-nums">{fmtHMS(v.sec)}</div>
                  </div>
                  {active ? (
                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700">공부중</span>
                  ) : (
                    <span className="text-[11px] text-gray-300 font-semibold">쉬는중</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Planner Panel ───────────────────────────────────────────
function PlannerPanel({ uid, currentSec }: { uid: string; currentSec: number }) {
  const [planDate, setPlanDate] = useState(() => new Date());
  const [planData, setPlanData] = useState<PlanData>({ goalMin: 0, items: [] });
  const [actualSec, setActualSec] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sub, setSub] = useState('');
  const [type, setType] = useState(STUDY_TYPES[0]);
  const [text, setText] = useState('');
  const [recentSubs, setRecentSubs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(`mymo_subs_${uid}`) || '[]'); } catch { return []; }
  });

  const ds = dstr(planDate);
  const isToday = ds === todayStr();

  async function load(d: Date) {
    setLoading(true);
    const [plan, study] = await Promise.all([
      dbGet(`app/planner/${uid}/${dstr(d)}`),
      dbGet(`app/study/${uid}/${dstr(d)}`),
    ]);
    const p = (plan || { goalMin: 0, items: [] }) as PlanData;
    if (!p.items) p.items = [];
    setPlanData(p);
    const sec = typeof study === 'number' ? study : 0;
    setActualSec(isToday ? Math.max(sec, currentSec) : sec);
    setLoading(false);
  }

  useEffect(() => { load(planDate); }, [planDate]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(data: PlanData) {
    setPlanData({ ...data });
    await dbPut(`app/planner/${uid}/${ds}`, data);
  }

  function rememberSub(s: string) {
    if (!s) return;
    const updated = [s, ...recentSubs.filter(x => x !== s)].slice(0, 6);
    setRecentSubs(updated);
    try { localStorage.setItem(`mymo_subs_${uid}`, JSON.stringify(updated)); } catch { /* ignore */ }
  }

  async function addItem() {
    if (!text.trim()) return;
    const newItem: PlanItem = { sub: sub.trim(), tx: text.trim(), type, st: '' };
    const updated = { ...planData, items: [...planData.items, newItem] };
    await save(updated);
    rememberSub(sub.trim());
    setText('');
  }

  async function cycleStatus(i: number) {
    const seq = ['', 'O', 'T', 'X'];
    const items = planData.items.map((item, idx) =>
      idx === i ? { ...item, st: seq[(seq.indexOf(item.st) + 1) % seq.length] } : item
    );
    await save({ ...planData, items });
  }

  async function deleteItem(i: number) {
    const items = planData.items.filter((_, idx) => idx !== i);
    await save({ ...planData, items });
  }

  async function moveTomorrow(i: number) {
    const item = planData.items[i];
    if (!item) return;
    const nd = new Date(planDate);
    nd.setDate(nd.getDate() + 1);
    const nds = dstr(nd);
    const nextData = (await dbGet(`app/planner/${uid}/${nds}`) || { goalMin: 0, items: [] }) as PlanData;
    if (!nextData.items) nextData.items = [];
    nextData.items = [{ ...item, st: '', pri: true }, ...nextData.items];
    await dbPut(`app/planner/${uid}/${nds}`, nextData);
    const items = planData.items.filter((_, idx) => idx !== i);
    await save({ ...planData, items });
  }

  const stIcon = (st: string) => ({ O: '⭕', T: '🔺', X: '❌' }[st] ?? '·');
  const goalSec = planData.goalMin * 60;
  const actual = isToday ? Math.max(actualSec, currentSec) : actualSec;
  const progress = goalSec > 0 ? Math.min(100, Math.round(actual / goalSec * 100)) : 0;

  const weekday = ['일', '월', '화', '수', '목', '금', '토'][planDate.getDay()];

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        {/* Date nav */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <button onClick={() => { const d = new Date(planDate); d.setDate(d.getDate() - 1); setPlanDate(d); }}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition" style={{ background: 'var(--p-50)' }}>
            <ChevronLeft className="w-4 h-4" style={{ color: 'var(--p-500)' }} />
          </button>
          <div className="text-center">
            <div className="font-bold text-gray-800 text-sm">{planDate.getMonth() + 1}월 {planDate.getDate()}일 ({weekday})</div>
            <div className="text-[11px] text-gray-400">{isToday ? '오늘' : ds}</div>
          </div>
          <button onClick={() => { const d = new Date(planDate); d.setDate(d.getDate() + 1); setPlanDate(d); }}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 transition" style={{ background: 'var(--p-50)' }}>
            <ChevronRight className="w-4 h-4" style={{ color: 'var(--p-500)' }} />
          </button>
        </div>

        {/* Goal & actual */}
        <div className="flex gap-2 mb-2">
          <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2.5">
            <div className="text-[11px] text-gray-400 mb-1">🎯 목표</div>
            <div className="flex items-center gap-1.5">
              <input type="number" min="0" max="24" placeholder="0" value={planData.goalMin ? Math.floor(planData.goalMin / 60) || '' : ''}
                onChange={e => {
                  const h = parseInt(e.target.value) || 0;
                  const m = planData.goalMin % 60;
                  const updated = { ...planData, goalMin: h * 60 + m };
                  setPlanData(updated);
                  dbPut(`app/planner/${uid}/${ds}`, updated);
                }}
                className="w-12 text-center text-sm font-bold border border-gray-200 rounded-lg px-1 py-1 focus:outline-none" />
              <span className="text-xs text-gray-400">h</span>
              <input type="number" min="0" max="59" placeholder="0" value={planData.goalMin ? planData.goalMin % 60 || '' : ''}
                onChange={e => {
                  const h = Math.floor(planData.goalMin / 60);
                  const m = parseInt(e.target.value) || 0;
                  const updated = { ...planData, goalMin: h * 60 + m };
                  setPlanData(updated);
                  dbPut(`app/planner/${uid}/${ds}`, updated);
                }}
                className="w-12 text-center text-sm font-bold border border-gray-200 rounded-lg px-1 py-1 focus:outline-none" />
              <span className="text-xs text-gray-400">m</span>
            </div>
          </div>
          <div className="flex-1 rounded-xl px-3 py-2.5" style={{ background: 'var(--p-50)' }}>
            <div className="text-[11px] mb-1" style={{ color: 'var(--p-400)' }}>⏱️ 실제</div>
            <div className="text-sm font-bold" style={{ color: 'var(--p-600)' }}>{actual ? fmtMin(actual) : '0분'}</div>
          </div>
        </div>
        {goalSec > 0 && (
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden mb-3">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--p-400), var(--p-500))' }} />
          </div>
        )}

        {/* Subject chips */}
        {recentSubs.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mb-3">
            {recentSubs.map(s => (
              <button key={s} onClick={() => setSub(s)}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition ${sub === s ? 'text-white' : 'text-gray-500 bg-gray-100 hover:bg-gray-200'}`}
                style={sub === s ? { background: 'var(--p-500)' } : {}}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Add form */}
        <div className="space-y-2 mb-3">
          <div className="flex gap-1.5">
            <input value={sub} onChange={e => setSub(e.target.value)} placeholder="과목" maxLength={14}
              className="w-24 text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-primary-300 flex-shrink-0" />
            <select value={type} onChange={e => setType(e.target.value)}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-2 py-2 focus:outline-none bg-white">
              {STUDY_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex gap-1.5">
            <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일 내용" maxLength={40}
              onKeyDown={e => e.key === 'Enter' && addItem()}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-primary-300" />
            <button onClick={addItem} className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0 theme-gradient">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Task list */}
        {loading ? (
          <div className="text-xs text-gray-400 text-center py-4">불러오는 중...</div>
        ) : planData.items.length === 0 ? (
          <div className="text-xs text-gray-400 text-center py-4">할 일을 추가해 보세요 🌱</div>
        ) : (
          <div className="space-y-2">
            {planData.items.map((item, i) => (
              <div key={i} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition ${
                item.st === 'X' ? 'bg-gray-50 border-gray-100 opacity-60' :
                item.pri ? 'border-amber-200 bg-amber-50' : 'bg-gray-50 border-gray-100'
              }`}>
                <button onClick={() => cycleStatus(i)}
                  className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-sm font-black border-2 transition ${
                    item.st === 'O' ? 'bg-emerald-400 border-emerald-400 text-white' :
                    item.st === 'T' ? 'bg-yellow-400 border-yellow-400 text-white' :
                    item.st === 'X' ? 'bg-red-400 border-red-400 text-white' :
                    'bg-white border-gray-200 text-gray-300'
                  }`}>
                  {stIcon(item.st)}
                </button>
                <div className="flex-1 min-w-0">
                  {(item.sub || item.type || item.pri) && (
                    <div className="flex gap-1 mb-0.5 flex-wrap">
                      {item.pri && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-600">⭐ 미룬 일</span>}
                      {item.sub && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: 'var(--p-50)', color: 'var(--p-600)' }}>{item.sub}</span>}
                      {item.type && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-500">{item.type}</span>}
                    </div>
                  )}
                  <span className={`text-sm ${item.st === 'X' ? 'line-through text-gray-400' : 'text-gray-800'}`}>{item.tx}</span>
                </div>
                <button onClick={() => moveTomorrow(i)} title="내일로 미루기"
                  className="text-[10px] text-gray-400 hover:text-gray-600 flex-shrink-0 px-1 py-1 rounded-lg hover:bg-gray-100 transition">
                  내일<br />→
                </button>
                <button onClick={() => deleteItem(i)} className="text-gray-300 hover:text-red-400 flex-shrink-0 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {planData.items.length > 0 && (
          <div className="flex gap-3 justify-center mt-3 text-[11px] text-gray-400 font-semibold">
            <span>⭕ 완료</span><span>🔺 부분</span><span>❌ 못함</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Ranking Panel ───────────────────────────────────────────
function RankingPanel({ uid, currentSec }: { uid: string; currentSec: number }) {
  const [mode, setMode] = useState<'today' | 'total'>('today');
  const [rows, setRows] = useState<{ uid: string; sec: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [users, study] = await Promise.all([
        dbGet('app/users'),
        dbGet('app/study'),
      ]);
      const uids = users ? Object.keys(users as Record<string, unknown>) : [];
      const studyMap = (study || {}) as Record<string, Record<string, number>>;
      const today = todayStr();
      const result = uids.map(id => {
        const us = studyMap[id] || {};
        const sec = mode === 'today'
          ? (us[today] || 0)
          : Object.values(us).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
        return { uid: id, sec };
      }).sort((a, b) => b.sec - a.sec);
      setRows(result);
      setLoading(false);
    }
    load();
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update my today sec with current timer value
  const displayRows = rows.map(r =>
    r.uid === uid && mode === 'today' ? { ...r, sec: Math.max(r.sec, currentSec) } : r
  ).sort((a, b) => b.sec - a.sec);

  const maxSec = Math.max(1, ...displayRows.map(r => r.sec));
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-4">
        {(['today', 'total'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${mode === m ? 'bg-white shadow-sm' : 'text-gray-500'}`}
            style={mode === m ? { color: 'var(--p-600)' } : {}}>
            {m === 'today' ? '오늘' : '전체'}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="text-xs text-gray-400 text-center py-6">불러오는 중...</div>
      ) : displayRows.length === 0 ? (
        <div className="text-xs text-gray-400 text-center py-6">아직 기록이 없어요</div>
      ) : (
        <div className="space-y-2">
          {displayRows.map((r, i) => (
            <div key={r.uid} className={`flex items-center gap-3 px-3 py-3 rounded-xl ${r.uid === uid ? 'border' : 'bg-gray-50'}`}
              style={r.uid === uid ? { background: 'var(--p-50)', borderColor: 'var(--p-200)' } : {}}>
              <div className="w-8 text-center text-lg flex-shrink-0">{medals[i] ?? (i + 1)}</div>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, var(--p-200), var(--p-400))', color: 'white' }}>
                {r.uid.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-gray-800">{r.uid}</span>
                  {r.uid === uid && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--p-200)', color: 'var(--p-700)' }}>나</span>}
                </div>
                <div className="h-1.5 rounded-full bg-gray-200 mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.round(r.sec / maxSec * 100)}%`, background: 'linear-gradient(90deg, var(--p-400), var(--p-500))' }} />
                </div>
              </div>
              <div className="text-sm font-black flex-shrink-0" style={{ color: 'var(--p-500)' }}>
                {r.sec ? fmtMin(r.sec) : '0분'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Board Panel ─────────────────────────────────────────────
function BoardPanel({ uid }: { uid: string; name: string }) {
  const [posts, setPosts] = useState<Record<string, Post>>({});
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchPosts() {
    const data = await dbGet('app/posts');
    if (data && typeof data === 'object') setPosts(data as Record<string, Post>);
    setLoading(false);
  }

  useEffect(() => { fetchPosts(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function addPost() {
    if (!text.trim()) return;
    const id = `p_${Date.now()}_${Math.floor(Math.random() * 999)}`;
    await dbPut(`app/posts/${id}`, { uid, tx: text.trim(), at: Date.now(), likes: {} });
    setText('');
    fetchPosts();
  }

  async function likePost(id: string) {
    const post = posts[id];
    if (!post) return;
    const liked = post.likes?.[uid];
    if (liked) await dbDelete(`app/posts/${id}/likes/${uid}`);
    else await dbPatch(`app/posts/${id}/likes`, { [uid]: true });
    fetchPosts();
  }

  async function deletePost(id: string) {
    if (posts[id]?.uid !== uid) return;
    await dbDelete(`app/posts/${id}`);
    fetchPosts();
  }

  const sorted = Object.entries(posts)
    .map(([id, p]) => ({ id, ...p }))
    .sort((a, b) => b.at - a.at);

  return (
    <div className="space-y-3">
      {/* Post form */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <textarea value={text} onChange={e => setText(e.target.value)} maxLength={200}
          placeholder="한마디 남겨보세요! 오늘도 화이팅 🎀"
          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-primary-300 resize-none min-h-[60px] mb-2" />
        <button onClick={addPost} disabled={!text.trim()}
          className="w-full py-2.5 rounded-xl text-sm font-bold text-white theme-gradient disabled:opacity-40 transition active:scale-[0.98]">
          남기기 ✏️
        </button>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="text-xs text-gray-400 text-center py-4">불러오는 중...</div>
      ) : sorted.length === 0 ? (
        <div className="text-xs text-gray-400 text-center py-4">첫 글을 남겨보세요 ✏️</div>
      ) : (
        sorted.map(post => {
          const likeCount = Object.keys(post.likes || {}).length;
          const liked = !!(post.likes?.[uid]);
          return (
            <div key={post.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, var(--p-200), var(--p-400))', color: 'white' }}>
                  {post.uid.charAt(0)}
                </div>
                <div className="font-bold text-sm text-gray-800 flex-1">{post.uid}</div>
                <div className="text-[11px] text-gray-400">{timeAgo(post.at)}</div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words mb-3">{post.tx}</p>
              <div className="flex items-center">
                <button onClick={() => likePost(post.id)}
                  className={`flex items-center gap-1 text-xs font-semibold transition active:scale-90 ${liked ? '' : 'text-gray-400 hover:text-gray-600'}`}
                  style={liked ? { color: 'var(--p-500)' } : {}}>
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                  {likeCount > 0 && <span>{likeCount}</span>}
                </button>
                {post.uid === uid && (
                  <button onClick={() => deletePost(post.id)}
                    className="ml-auto text-[11px] text-gray-300 hover:text-red-400 transition font-semibold">
                    삭제
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// ─── Main Export ─────────────────────────────────────────────
export default function StudyRoomTab({ currentUser }: Props) {
  const uid = toUid(currentUser.username);
  const name = currentUser.username;

  const [subTab, setSubTab] = useState<SubTab>('timer');
  const [running, setRunning] = useState(false);
  const [displaySec, setDisplaySec] = useState(0);
  const [live, setLive] = useState<Record<string, LiveEntry>>({});

  const baseRef = useRef(0);
  const startRef = useRef(0);
  const runningRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function currentTotal() {
    return runningRef.current
      ? baseRef.current + Math.floor((Date.now() - startRef.current) / 1000)
      : baseRef.current;
  }

  function stopIntervals() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (syncRef.current) { clearInterval(syncRef.current); syncRef.current = null; }
  }

  function persistTimer() {
    try {
      localStorage.setItem(`mymo_timer_${uid}`, JSON.stringify({
        date: todayStr(), base: baseRef.current, running: runningRef.current, start: startRef.current,
      }));
    } catch { /* ignore */ }
  }

  async function fetchLive() {
    const data = await dbGet('app/live');
    if (data && typeof data === 'object') setLive(data as Record<string, LiveEntry>);
  }

  useEffect(() => {
    // Restore timer from localStorage
    try {
      const saved = JSON.parse(localStorage.getItem(`mymo_timer_${uid}`) || 'null');
      if (saved && saved.date === todayStr()) {
        baseRef.current = saved.base || 0;
        if (saved.running) {
          startRef.current = saved.start;
          runningRef.current = true;
          setRunning(true);
          timerRef.current = setInterval(() => {
            setDisplaySec(baseRef.current + Math.floor((Date.now() - startRef.current) / 1000));
          }, 1000);
          syncRef.current = setInterval(() => {
            dbPut(`app/live/${uid}`, { name, running: true, sec: currentTotal(), at: Date.now() });
            persistTimer();
          }, 30000);
        } else {
          setDisplaySec(baseRef.current);
        }
      }
    } catch { /* ignore */ }

    fetchLive();
    const poll = setInterval(fetchLive, 15000);

    return () => {
      clearInterval(poll);
      stopIntervals();
      if (runningRef.current) {
        dbPut(`app/live/${uid}`, { name, running: false, sec: currentTotal(), at: Date.now() });
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleToggleTimer() {
    if (!runningRef.current) {
      // Ensure user registered in RTDB
      const existing = await dbGet(`app/users/${uid}`);
      if (!existing) await dbPut(`app/users/${uid}`, { name, pw: '', createdAt: Date.now() });

      startRef.current = Date.now();
      runningRef.current = true;
      setRunning(true);
      persistTimer();

      timerRef.current = setInterval(() => {
        setDisplaySec(baseRef.current + Math.floor((Date.now() - startRef.current) / 1000));
      }, 1000);
      syncRef.current = setInterval(() => {
        dbPut(`app/live/${uid}`, { name, running: true, sec: currentTotal(), at: Date.now() });
        persistTimer();
      }, 30000);

      dbPut(`app/live/${uid}`, { name, running: true, sec: baseRef.current, at: Date.now() });
      fetchLive();
    } else {
      const total = currentTotal();
      runningRef.current = false;
      setRunning(false);
      stopIntervals();

      // Accumulate study seconds
      const today = todayStr();
      const prev = await dbGet(`app/study/${uid}/${today}`);
      const prevSec = typeof prev === 'number' ? prev : 0;
      const newTotal = prevSec + total;
      await dbPut(`app/study/${uid}/${today}`, newTotal);
      await dbPut(`app/live/${uid}`, { name, running: false, sec: total, at: Date.now() });

      baseRef.current = 0;
      setDisplaySec(0);
      try { localStorage.removeItem(`mymo_timer_${uid}`); } catch { /* ignore */ }
      fetchLive();
    }
  }

  const ringOffset = RING_LEN * (1 - Math.min(1, (displaySec % 3600) / 3600));

  const SUB_TABS: { id: SubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'timer',   label: '타이머',  icon: <Timer className="w-3.5 h-3.5" /> },
    { id: 'planner', label: '플래너',  icon: <CalendarDays className="w-3.5 h-3.5" /> },
    { id: 'ranking', label: '랭킹',    icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: 'board',   label: '게시판',  icon: <MessageSquare className="w-3.5 h-3.5" /> },
  ];

  return (
    <div>
      {/* Sub-tab nav */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-4">
        {SUB_TABS.map(t => (
          <button key={t.id} onClick={() => setSubTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-bold transition-all ${
              subTab === t.id ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
            style={subTab === t.id ? { color: 'var(--p-600)' } : {}}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Timer always mounted (preserve timer state across sub-tab switches) */}
      <div style={{ display: subTab === 'timer' ? 'block' : 'none' }}>
        <TimerPanel uid={uid} name={name} running={running} displaySec={displaySec}
          ringOffset={ringOffset} live={live} onToggle={handleToggleTimer} />
      </div>

      {subTab === 'planner' && <PlannerPanel uid={uid} currentSec={displaySec} />}
      {subTab === 'ranking' && <RankingPanel uid={uid} currentSec={displaySec} />}
      {subTab === 'board'   && <BoardPanel uid={uid} name={name} />}
    </div>
  );
}
