import { useState, useEffect, useRef } from 'react';
import { Play, Square, Trophy, MessageSquare, CalendarDays, Timer, ChevronLeft, ChevronRight, Heart, Trash2, Plus } from 'lucide-react';
import type { User } from '../../types';

const RTDB = 'https://foryourgoal-7f49e-default-rtdb.firebaseio.com';
const RING_LEN = 590.6;
const STUDY_TYPES = ['강의 수강', '회독', '단권화', '문제풀이', '오답정리', '기타'];

// Dark design tokens
const D = {
  bg:        '#0a090c',
  card:      '#141118',
  card2:     '#1c1820',
  border:    'rgba(255,255,255,0.07)',
  accent:    '#c4a0b4',
  accentDim: 'rgba(196,160,180,0.12)',
  accentMid: 'rgba(196,160,180,0.25)',
  text:      'rgba(255,255,255,0.90)',
  muted:     'rgba(255,255,255,0.35)',
  green:     '#6dd1a0',
  greenDim:  'rgba(109,209,160,0.1)',
  red:       'rgba(255,90,90,0.18)',
  redText:   '#ff7070',
} as const;

function card(extra?: React.CSSProperties): React.CSSProperties {
  return { background: D.card, border: `1px solid ${D.border}`, borderRadius: 18, padding: '18px 16px', ...extra };
}
function label(): React.CSSProperties {
  return { fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: D.muted, marginBottom: 14, display: 'block' };
}

function toUid(username: string) { return username.replace(/[.#$[\]/]/g, '_'); }
function dstr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function todayStr() { return dstr(new Date()); }
function fmtHMS(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s/3600), m = Math.floor(s%3600/60), ss = s%60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}
function fmtMin(sec: number) {
  const m = Math.floor(Math.max(0,sec)/60);
  if (m < 60) return m + '분';
  return `${Math.floor(m/60)}시간 ${m%60}분`;
}
function timeAgo(ts: number) {
  const s = Math.floor((Date.now()-ts)/1000);
  if (s < 60) return '방금';
  if (s < 3600) return `${Math.floor(s/60)}분 전`;
  if (s < 86400) return `${Math.floor(s/3600)}시간 전`;
  return `${Math.floor(s/86400)}일 전`;
}

async function dbGet(path: string): Promise<unknown> {
  try { const r = await fetch(`${RTDB}/${path}.json`); return r.ok ? r.json() : null; }
  catch { return null; }
}
async function dbPut(path: string, val: unknown) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(val) }); }
  catch { /* ignore */ }
}
async function dbDelete(path: string) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'DELETE' }); } catch { /* ignore */ }
}
async function dbPatch(path: string, val: unknown) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(val) }); }
  catch { /* ignore */ }
}

interface LiveEntry { name: string; running: boolean; sec: number; at: number; }
interface PlanItem { sub?: string; tx: string; type?: string; st: string; pri?: boolean; }
interface PlanData { goalMin: number; items: PlanItem[]; }
interface Post { uid: string; tx: string; at: number; likes?: Record<string, boolean>; }
interface Props { currentUser: User; }
type SubTab = 'timer' | 'planner' | 'ranking' | 'board';

// ─── Timer Panel ───────────────────────────────────────────────
interface TimerPanelProps {
  uid: string; name: string;
  running: boolean; displaySec: number; ringOffset: number;
  live: Record<string, LiveEntry>;
  onToggle: () => void;
}
function TimerPanel({ uid, running, displaySec, ringOffset, live, onToggle }: TimerPanelProps) {
  const activeMembers = Object.entries(live).filter(([,v]) => v.running && v.at && Date.now()-v.at < 70000);
  const allMembers = Object.entries(live).sort(([,a],[,b]) => (b.running?1:0)-(a.running?1:0) || b.sec-a.sec);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      {/* Ring */}
      <div style={card({ textAlign:'center', paddingTop:28, paddingBottom:24 })}>
        <span style={label()}>공부 타이머</span>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:20 }}>
          <div style={{ position:'relative', width:208, height:208 }}>
            <svg width="208" height="208" viewBox="0 0 210 210" style={{ transform:'rotate(-90deg)', filter: running ? `drop-shadow(0 0 12px ${D.accent}66)` : 'none', transition:'filter 1s' }}>
              <circle cx="105" cy="105" r="94" fill="none" strokeWidth="12" stroke="rgba(255,255,255,0.07)" />
              <circle cx="105" cy="105" r="94" fill="none" strokeWidth="12" strokeLinecap="round"
                strokeDasharray={RING_LEN} strokeDashoffset={ringOffset}
                stroke={D.accent} style={{ transition:'stroke-dashoffset 1s linear' }} />
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:4 }}>
              <span style={{ fontSize:32, fontWeight:900, letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums', color: D.text }}>
                {fmtHMS(displaySec)}
              </span>
              <span style={{ fontSize:11, fontWeight:700, color: running ? D.accent : D.muted, letterSpacing:'0.06em' }}>
                {running ? '열공 중' : '오늘 공부 시간'}
              </span>
            </div>
          </div>
          <button onClick={onToggle} style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'12px 32px', borderRadius:14,
            fontSize:13, fontWeight:800, letterSpacing:'0.04em',
            border:'none', cursor:'pointer', transition:'all 0.15s',
            background: running ? D.red : D.accent,
            color: running ? D.redText : '#1a0e14',
          }}>
            {running ? <><Square style={{ width:14, height:14 }} /> 그만하기</> : <><Play style={{ width:14, height:14 }} /> 시작하기</>}
          </button>
        </div>
      </div>

      {/* Live now */}
      <div style={card()}>
        <div style={{ display:'flex', alignItems:'center', marginBottom:12 }}>
          <span style={{ ...label(), marginBottom:0, flex:1 }}>지금 공부 중</span>
          {activeMembers.length > 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ width:7, height:7, borderRadius:'50%', background:D.green, display:'inline-block', animation:'pulse 2s infinite' }} />
              <span style={{ fontSize:11, fontWeight:800, color:D.green }}>{activeMembers.length}명</span>
            </div>
          )}
        </div>
        {allMembers.length === 0 ? (
          <p style={{ fontSize:12, color:D.muted, textAlign:'center', padding:'12px 0' }}>아직 공부 기록이 없어요</p>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {allMembers.map(([id, v]) => {
              const isMe = id === uid;
              const active = v.running && v.at && Date.now()-v.at < 70000;
              return (
                <div key={id} style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'10px 12px', borderRadius:12,
                  background: active ? D.greenDim : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${active ? 'rgba(109,209,160,0.2)' : D.border}`,
                }}>
                  <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, flexShrink:0, background:`linear-gradient(135deg, ${D.accentMid}, ${D.accent}44)`, color:D.accent, border:`1px solid ${D.accentMid}` }}>
                    {v.name.charAt(0)}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span style={{ fontSize:13, fontWeight:700, color:D.text }}>{v.name}</span>
                      {isMe && <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:20, background:D.accentDim, color:D.accent }}>나</span>}
                    </div>
                    <div style={{ fontSize:11, color:D.muted, fontVariantNumeric:'tabular-nums', marginTop:1 }}>{fmtHMS(v.sec)}</div>
                  </div>
                  {active ? (
                    <span style={{ fontSize:10, fontWeight:800, padding:'4px 8px', borderRadius:8, background:'rgba(109,209,160,0.15)', color:D.green, letterSpacing:'0.05em' }}>공부중</span>
                  ) : (
                    <span style={{ fontSize:10, fontWeight:600, color:D.muted }}>쉬는중</span>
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

// ─── Planner Panel ────────────────────────────────────────────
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
    const p = (plan || { goalMin:0, items:[] }) as PlanData;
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
      idx === i ? { ...item, st: seq[(seq.indexOf(item.st)+1) % seq.length] } : item
    );
    await save({ ...planData, items });
  }

  async function deleteItem(i: number) {
    await save({ ...planData, items: planData.items.filter((_,idx) => idx !== i) });
  }

  async function moveTomorrow(i: number) {
    const item = planData.items[i];
    if (!item) return;
    const nd = new Date(planDate); nd.setDate(nd.getDate()+1);
    const nds = dstr(nd);
    const nextData = (await dbGet(`app/planner/${uid}/${nds}`) || { goalMin:0, items:[] }) as PlanData;
    if (!nextData.items) nextData.items = [];
    nextData.items = [{ ...item, st:'', pri:true }, ...nextData.items];
    await dbPut(`app/planner/${uid}/${nds}`, nextData);
    await save({ ...planData, items: planData.items.filter((_,idx) => idx !== i) });
  }

  const stColor = (st: string) => ({ O:'#6dd1a0', T:'#f5c842', X:'rgba(255,90,90,0.9)' })[st] ?? 'rgba(255,255,255,0.15)';
  const stIcon  = (st: string) => ({ O:'⭕', T:'🔺', X:'❌' }[st] ?? '·');
  const goalSec = planData.goalMin * 60;
  const actual  = isToday ? Math.max(actualSec, currentSec) : actualSec;
  const progress = goalSec > 0 ? Math.min(100, Math.round(actual/goalSec*100)) : 0;
  const weekday = ['일','월','화','수','목','금','토'][planDate.getDay()];

  const inputStyle: React.CSSProperties = {
    background:'rgba(255,255,255,0.05)', border:`1px solid ${D.border}`, borderRadius:10,
    color:D.text, fontSize:13, padding:'8px 12px', outline:'none', width:'100%',
  };

  return (
    <div style={card()}>
      <span style={label()}>플래너</span>

      {/* Date nav */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:16, marginBottom:16 }}>
        <button onClick={() => { const d=new Date(planDate); d.setDate(d.getDate()-1); setPlanDate(d); }}
          style={{ width:32, height:32, borderRadius:10, border:`1px solid ${D.border}`, background:'transparent', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:D.accent }}>
          <ChevronLeft style={{ width:16, height:16 }} />
        </button>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:14, fontWeight:800, color:D.text }}>{planDate.getMonth()+1}월 {planDate.getDate()}일 ({weekday})</div>
          <div style={{ fontSize:11, color:D.muted, marginTop:1 }}>{isToday ? '오늘' : ds}</div>
        </div>
        <button onClick={() => { const d=new Date(planDate); d.setDate(d.getDate()+1); setPlanDate(d); }}
          style={{ width:32, height:32, borderRadius:10, border:`1px solid ${D.border}`, background:'transparent', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:D.accent }}>
          <ChevronRight style={{ width:16, height:16 }} />
        </button>
      </div>

      {/* Goal / actual */}
      <div style={{ display:'flex', gap:8, marginBottom:10 }}>
        <div style={{ flex:1, background:'rgba(255,255,255,0.03)', border:`1px solid ${D.border}`, borderRadius:12, padding:'10px 12px' }}>
          <div style={{ fontSize:10, color:D.muted, marginBottom:6, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase' }}>목표</div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <input type="number" min="0" max="24" placeholder="0"
              value={planData.goalMin ? Math.floor(planData.goalMin/60) || '' : ''}
              onChange={e => { const h=parseInt(e.target.value)||0; const m=planData.goalMin%60; const u={...planData,goalMin:h*60+m}; setPlanData(u); dbPut(`app/planner/${uid}/${ds}`,u); }}
              style={{ ...inputStyle, width:40, textAlign:'center', padding:'4px 6px' }} />
            <span style={{ fontSize:11, color:D.muted }}>h</span>
            <input type="number" min="0" max="59" placeholder="0"
              value={planData.goalMin ? planData.goalMin%60 || '' : ''}
              onChange={e => { const h=Math.floor(planData.goalMin/60); const m=parseInt(e.target.value)||0; const u={...planData,goalMin:h*60+m}; setPlanData(u); dbPut(`app/planner/${uid}/${ds}`,u); }}
              style={{ ...inputStyle, width:40, textAlign:'center', padding:'4px 6px' }} />
            <span style={{ fontSize:11, color:D.muted }}>m</span>
          </div>
        </div>
        <div style={{ flex:1, background:D.accentDim, border:`1px solid ${D.accentMid}`, borderRadius:12, padding:'10px 12px' }}>
          <div style={{ fontSize:10, color:D.accent, marginBottom:6, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase' }}>실제</div>
          <div style={{ fontSize:14, fontWeight:800, color:D.accent }}>{actual ? fmtMin(actual) : '0분'}</div>
        </div>
      </div>

      {goalSec > 0 && (
        <div style={{ height:4, borderRadius:4, background:'rgba(255,255,255,0.08)', overflow:'hidden', marginBottom:14 }}>
          <div style={{ height:'100%', borderRadius:4, background:D.accent, width:`${progress}%`, transition:'width 0.5s' }} />
        </div>
      )}

      {/* Subject chips */}
      {recentSubs.length > 0 && (
        <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
          {recentSubs.map(s => (
            <button key={s} onClick={() => setSub(s)} style={{
              fontSize:11, fontWeight:700, padding:'4px 10px', borderRadius:20, cursor:'pointer', border:'none',
              background: sub===s ? D.accent : 'rgba(255,255,255,0.07)',
              color: sub===s ? '#1a0e14' : D.muted,
            }}>{s}</button>
          ))}
        </div>
      )}

      {/* Add form */}
      <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:14 }}>
        <div style={{ display:'flex', gap:6 }}>
          <input value={sub} onChange={e => setSub(e.target.value)} placeholder="과목" maxLength={14}
            style={{ ...inputStyle, width:88, flexShrink:0 }} />
          <select value={type} onChange={e => setType(e.target.value)}
            style={{ ...inputStyle, flex:1, background:'rgba(255,255,255,0.05)' }}>
            {STUDY_TYPES.map(t => <option key={t} style={{ background:'#1a1620' }}>{t}</option>)}
          </select>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일 내용" maxLength={40}
            onKeyDown={e => e.key==='Enter' && addItem()}
            style={{ ...inputStyle, flex:1 }} />
          <button onClick={addItem} style={{ width:38, height:38, borderRadius:10, border:'none', background:D.accent, color:'#1a0e14', cursor:'pointer', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Plus style={{ width:16, height:16 }} />
          </button>
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:16 }}>불러오는 중...</div>
      ) : planData.items.length === 0 ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:16 }}>할 일을 추가해 보세요</div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {planData.items.map((item, i) => (
            <div key={i} style={{
              display:'flex', alignItems:'center', gap:8, padding:'10px 12px', borderRadius:12,
              background: item.st==='X' ? 'rgba(255,255,255,0.02)' : item.pri ? 'rgba(245,200,66,0.06)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${item.pri ? 'rgba(245,200,66,0.2)' : D.border}`,
              opacity: item.st==='X' ? 0.5 : 1,
            }}>
              <button onClick={() => cycleStatus(i)} style={{
                width:30, height:30, borderRadius:8, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:13, fontWeight:900, border:`2px solid ${stColor(item.st)}`,
                background: item.st ? stColor(item.st)+'33' : 'transparent',
                color: item.st ? stColor(item.st) : D.muted, cursor:'pointer',
              }}>{stIcon(item.st)}</button>
              <div style={{ flex:1, minWidth:0 }}>
                {(item.sub || item.type || item.pri) && (
                  <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:3 }}>
                    {item.pri && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:'rgba(245,200,66,0.15)', color:'#f5c842' }}>미룬 일</span>}
                    {item.sub && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:D.accentDim, color:D.accent }}>{item.sub}</span>}
                    {item.type && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:'rgba(100,150,255,0.12)', color:'rgba(130,170,255,0.9)' }}>{item.type}</span>}
                  </div>
                )}
                <span style={{ fontSize:13, color: item.st==='X' ? D.muted : D.text, textDecoration: item.st==='X' ? 'line-through' : 'none' }}>{item.tx}</span>
              </div>
              <button onClick={() => moveTomorrow(i)} title="내일로 미루기"
                style={{ fontSize:9, fontWeight:700, color:D.muted, background:'transparent', border:'none', cursor:'pointer', flexShrink:0, lineHeight:1.3, textAlign:'center' }}>
                내일<br/>→
              </button>
              <button onClick={() => deleteItem(i)} style={{ background:'transparent', border:'none', cursor:'pointer', color:D.muted, flexShrink:0, display:'flex', padding:2 }}>
                <Trash2 style={{ width:14, height:14 }} />
              </button>
            </div>
          ))}
        </div>
      )}

      {planData.items.length > 0 && (
        <div style={{ display:'flex', gap:16, justifyContent:'center', marginTop:12, fontSize:11, color:D.muted, fontWeight:600 }}>
          <span>⭕ 완료</span><span>🔺 부분</span><span>❌ 못함</span>
        </div>
      )}
    </div>
  );
}

// ─── Ranking Panel ────────────────────────────────────────────
function RankingPanel({ uid, currentSec }: { uid: string; currentSec: number }) {
  const [mode, setMode] = useState<'today'|'total'>('today');
  const [rows, setRows] = useState<{ uid: string; sec: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [users, study] = await Promise.all([dbGet('app/users'), dbGet('app/study')]);
      const uids = users ? Object.keys(users as Record<string,unknown>) : [];
      const studyMap = (study || {}) as Record<string,Record<string,number>>;
      const today = todayStr();
      const result = uids.map(id => {
        const us = studyMap[id] || {};
        const sec = mode==='today' ? (us[today]||0) : Object.values(us).reduce((a,b) => a+(typeof b==='number'?b:0), 0);
        return { uid: id, sec };
      }).sort((a,b) => b.sec-a.sec);
      setRows(result);
      setLoading(false);
    }
    load();
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const displayRows = rows.map(r =>
    r.uid===uid && mode==='today' ? { ...r, sec: Math.max(r.sec, currentSec) } : r
  ).sort((a,b) => b.sec-a.sec);
  const maxSec = Math.max(1, ...displayRows.map(r => r.sec));
  const medals = ['🥇','🥈','🥉'];

  return (
    <div style={card()}>
      <span style={label()}>랭킹</span>

      {/* Mode toggle */}
      <div style={{ display:'flex', gap:4, padding:4, background:'rgba(255,255,255,0.05)', borderRadius:12, marginBottom:16 }}>
        {(['today','total'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            flex:1, padding:'8px 0', fontSize:12, fontWeight:800, borderRadius:9, border:'none', cursor:'pointer',
            background: mode===m ? D.accentDim : 'transparent',
            color: mode===m ? D.accent : D.muted,
            letterSpacing:'0.04em',
          }}>{m==='today' ? '오늘' : '전체'}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:24 }}>불러오는 중...</div>
      ) : displayRows.length===0 ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:24 }}>아직 기록이 없어요</div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {displayRows.map((r, i) => (
            <div key={r.uid} style={{
              display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:12,
              background: r.uid===uid ? D.accentDim : 'rgba(255,255,255,0.03)',
              border: `1px solid ${r.uid===uid ? D.accentMid : D.border}`,
            }}>
              <div style={{ width:28, textAlign:'center', fontSize:16, flexShrink:0 }}>{medals[i] ?? (i+1)}</div>
              <div style={{ width:30, height:30, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, flexShrink:0, background:`linear-gradient(135deg, ${D.accentDim}, ${D.accentMid})`, color:D.accent, border:`1px solid ${D.accentMid}` }}>
                {r.uid.charAt(0)}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ fontSize:13, fontWeight:700, color:D.text }}>{r.uid}</span>
                  {r.uid===uid && <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:20, background:D.accentDim, color:D.accent }}>나</span>}
                </div>
                <div style={{ height:3, borderRadius:3, background:'rgba(255,255,255,0.08)', marginTop:5, overflow:'hidden' }}>
                  <div style={{ height:'100%', borderRadius:3, background:D.accent, width:`${Math.round(r.sec/maxSec*100)}%`, transition:'width 0.7s' }} />
                </div>
              </div>
              <div style={{ fontSize:13, fontWeight:900, flexShrink:0, color:D.accent, fontVariantNumeric:'tabular-nums' }}>
                {r.sec ? fmtMin(r.sec) : '0분'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Board Panel ──────────────────────────────────────────────
function BoardPanel({ uid }: { uid: string; name: string }) {
  const [posts, setPosts] = useState<Record<string, Post>>({});
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchPosts() {
    const data = await dbGet('app/posts');
    if (data && typeof data==='object') setPosts(data as Record<string,Post>);
    setLoading(false);
  }

  useEffect(() => { fetchPosts(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function addPost() {
    if (!text.trim()) return;
    const id = `p_${Date.now()}_${Math.floor(Math.random()*999)}`;
    await dbPut(`app/posts/${id}`, { uid, tx:text.trim(), at:Date.now(), likes:{} });
    setText('');
    fetchPosts();
  }

  async function likePost(id: string) {
    const post = posts[id]; if (!post) return;
    if (post.likes?.[uid]) await dbDelete(`app/posts/${id}/likes/${uid}`);
    else await dbPatch(`app/posts/${id}/likes`, { [uid]:true });
    fetchPosts();
  }

  async function deletePost(id: string) {
    if (posts[id]?.uid!==uid) return;
    await dbDelete(`app/posts/${id}`);
    fetchPosts();
  }

  const sorted = Object.entries(posts).map(([id,p]) => ({ id, ...p })).sort((a,b) => b.at-a.at);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
      {/* Post form */}
      <div style={card()}>
        <span style={label()}>게시판</span>
        <textarea value={text} onChange={e => setText(e.target.value)} maxLength={200}
          placeholder="한마디 남겨보세요"
          style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:`1px solid ${D.border}`, borderRadius:12, color:D.text, fontSize:13, padding:'10px 12px', outline:'none', resize:'none', minHeight:60, marginBottom:10, boxSizing:'border-box' }} />
        <button onClick={addPost} disabled={!text.trim()} style={{
          width:'100%', padding:'11px 0', borderRadius:12, border:'none', cursor:'pointer',
          background: text.trim() ? D.accent : 'rgba(255,255,255,0.07)',
          color: text.trim() ? '#1a0e14' : D.muted,
          fontSize:13, fontWeight:800, letterSpacing:'0.04em', transition:'all 0.15s',
        }}>남기기</button>
      </div>

      {loading ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:16 }}>불러오는 중...</div>
      ) : sorted.length===0 ? (
        <div style={{ fontSize:12, color:D.muted, textAlign:'center', padding:16 }}>첫 글을 남겨보세요</div>
      ) : sorted.map(post => {
        const likeCount = Object.keys(post.likes||{}).length;
        const liked = !!(post.likes?.[uid]);
        return (
          <div key={post.id} style={card({ padding:'14px 16px' })}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:30, height:30, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, flexShrink:0, background:`linear-gradient(135deg, ${D.accentDim}, ${D.accentMid})`, color:D.accent, border:`1px solid ${D.accentMid}` }}>
                {post.uid.charAt(0)}
              </div>
              <span style={{ fontSize:13, fontWeight:700, color:D.text, flex:1 }}>{post.uid}</span>
              <span style={{ fontSize:11, color:D.muted }}>{timeAgo(post.at)}</span>
            </div>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.75)', lineHeight:1.6, whiteSpace:'pre-wrap', wordBreak:'break-word', marginBottom:12 }}>{post.tx}</p>
            <div style={{ display:'flex', alignItems:'center' }}>
              <button onClick={() => likePost(post.id)} style={{
                display:'flex', alignItems:'center', gap:5, background:'transparent', border:'none', cursor:'pointer',
                fontSize:12, fontWeight:700, color: liked ? D.accent : D.muted,
              }}>
                <Heart style={{ width:14, height:14, fill: liked ? D.accent : 'none', color: liked ? D.accent : D.muted }} />
                {likeCount > 0 && <span>{likeCount}</span>}
              </button>
              {post.uid===uid && (
                <button onClick={() => deletePost(post.id)} style={{ marginLeft:'auto', fontSize:11, fontWeight:700, color:D.muted, background:'transparent', border:'none', cursor:'pointer' }}>
                  삭제
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────
export default function StudyRoomTab({ currentUser }: Props) {
  const uid = toUid(currentUser.username);
  const name = currentUser.username;

  const [subTab, setSubTab] = useState<SubTab>('timer');
  const [running, setRunning] = useState(false);
  const [displaySec, setDisplaySec] = useState(0);
  const [live, setLive] = useState<Record<string, LiveEntry>>({});

  const baseRef    = useRef(0);
  const startRef   = useRef(0);
  const runningRef = useRef(false);
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncRef    = useRef<ReturnType<typeof setInterval> | null>(null);

  function currentTotal() {
    return runningRef.current
      ? baseRef.current + Math.floor((Date.now()-startRef.current)/1000)
      : baseRef.current;
  }

  function stopIntervals() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current=null; }
    if (syncRef.current)  { clearInterval(syncRef.current);  syncRef.current=null; }
  }

  function persistTimer() {
    try { localStorage.setItem(`mymo_timer_${uid}`, JSON.stringify({ date:todayStr(), base:baseRef.current, running:runningRef.current, start:startRef.current })); }
    catch { /* ignore */ }
  }

  async function fetchLive() {
    const data = await dbGet('app/live');
    if (data && typeof data==='object') setLive(data as Record<string,LiveEntry>);
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`mymo_timer_${uid}`) || 'null');
      if (saved && saved.date===todayStr()) {
        baseRef.current = saved.base || 0;
        if (saved.running) {
          startRef.current = saved.start;
          runningRef.current = true;
          setRunning(true);
          timerRef.current = setInterval(() => { setDisplaySec(baseRef.current+Math.floor((Date.now()-startRef.current)/1000)); }, 1000);
          syncRef.current  = setInterval(() => { dbPut(`app/live/${uid}`, { name, running:true, sec:currentTotal(), at:Date.now() }); persistTimer(); }, 30000);
        } else { setDisplaySec(baseRef.current); }
      }
    } catch { /* ignore */ }

    fetchLive();
    const poll = setInterval(fetchLive, 15000);
    return () => {
      clearInterval(poll); stopIntervals();
      if (runningRef.current) dbPut(`app/live/${uid}`, { name, running:false, sec:currentTotal(), at:Date.now() });
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleToggleTimer() {
    if (!runningRef.current) {
      const existing = await dbGet(`app/users/${uid}`);
      if (!existing) await dbPut(`app/users/${uid}`, { name, pw:'', createdAt:Date.now() });
      startRef.current = Date.now();
      runningRef.current = true;
      setRunning(true);
      persistTimer();
      timerRef.current = setInterval(() => { setDisplaySec(baseRef.current+Math.floor((Date.now()-startRef.current)/1000)); }, 1000);
      syncRef.current  = setInterval(() => { dbPut(`app/live/${uid}`, { name, running:true, sec:currentTotal(), at:Date.now() }); persistTimer(); }, 30000);
      dbPut(`app/live/${uid}`, { name, running:true, sec:baseRef.current, at:Date.now() });
      fetchLive();
    } else {
      const total = currentTotal();
      runningRef.current = false;
      setRunning(false);
      stopIntervals();
      const today = todayStr();
      const prev = await dbGet(`app/study/${uid}/${today}`);
      const prevSec = typeof prev==='number' ? prev : 0;
      await dbPut(`app/study/${uid}/${today}`, prevSec+total);
      await dbPut(`app/live/${uid}`, { name, running:false, sec:total, at:Date.now() });
      baseRef.current = 0;
      setDisplaySec(0);
      try { localStorage.removeItem(`mymo_timer_${uid}`); } catch { /* ignore */ }
      fetchLive();
    }
  }

  const ringOffset = RING_LEN * (1 - Math.min(1, (displaySec%3600)/3600));

  const SUB_TABS: { id: SubTab; label: string; icon: React.ReactNode }[] = [
    { id:'timer',   label:'타이머',  icon:<Timer        style={{ width:14, height:14 }} /> },
    { id:'planner', label:'플래너',  icon:<CalendarDays style={{ width:14, height:14 }} /> },
    { id:'ranking', label:'랭킹',    icon:<Trophy       style={{ width:14, height:14 }} /> },
    { id:'board',   label:'게시판',  icon:<MessageSquare style={{ width:14, height:14 }} /> },
  ];

  return (
    <div style={{ background:D.bg, minHeight:'100vh', padding:'0 0 32px' }}>
      {/* Sub-tab nav */}
      <div style={{ display:'flex', borderBottom:`1px solid ${D.border}`, marginBottom:16 }}>
        {SUB_TABS.map(t => (
          <button key={t.id} onClick={() => setSubTab(t.id)} style={{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4,
            padding:'12px 4px 10px', border:'none', cursor:'pointer', background:'transparent',
            borderBottom: subTab===t.id ? `2px solid ${D.accent}` : '2px solid transparent',
            color: subTab===t.id ? D.accent : D.muted,
            fontSize:10, fontWeight:800, letterSpacing:'0.08em', textTransform:'uppercase',
            transition:'all 0.15s', marginBottom:-1,
          }}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding:'0 12px' }}>
        {/* Timer always mounted */}
        <div style={{ display: subTab==='timer' ? 'block' : 'none' }}>
          <TimerPanel uid={uid} name={name} running={running} displaySec={displaySec}
            ringOffset={ringOffset} live={live} onToggle={handleToggleTimer} />
        </div>

        {subTab==='planner' && <PlannerPanel uid={uid} currentSec={displaySec} />}
        {subTab==='ranking' && <RankingPanel uid={uid} currentSec={displaySec} />}
        {subTab==='board'   && <BoardPanel   uid={uid} name={name} />}
      </div>
    </div>
  );
}
