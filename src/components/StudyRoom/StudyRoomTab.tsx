import { useState, useEffect, useRef } from 'react';
import { Play, Square, Trophy, MessageSquare, CalendarDays, Timer, ChevronLeft, ChevronRight, Heart, Trash2, Plus } from 'lucide-react';
import type { User } from '../../types';

const RTDB = 'https://foryourgoal-7f49e-default-rtdb.firebaseio.com';
const RING_LEN = 565.5; // 2π × 90
const STUDY_TYPES = ['강의 수강', '회독', '단권화', '문제풀이', '오답정리', '기타'];

const C = {
  bg:       '#09080b',
  line:     'rgba(255,255,255,0.08)',
  accent:   '#c4a0b4',
  accentLo: 'rgba(196,160,180,0.14)',
  accentMd: 'rgba(196,160,180,0.28)',
  text:     'rgba(255,255,255,0.92)',
  sub:      'rgba(255,255,255,0.40)',
  dim:      'rgba(255,255,255,0.18)',
  green:    '#74d4a2',
  greenLo:  'rgba(116,212,162,0.12)',
};

function toUid(u: string) { return u.replace(/[.#$[\]/]/g, '_'); }
function dstr(d: Date) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function todayStr() { return dstr(new Date()); }
function fmtHMS(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}
function fmtMin(sec: number) {
  const m = Math.floor(Math.max(0,sec)/60);
  return m < 60 ? m+'분' : `${Math.floor(m/60)}시간 ${m%60}분`;
}
function timeAgo(ts: number) {
  const s = Math.floor((Date.now()-ts)/1000);
  if (s < 60) return '방금'; if (s < 3600) return `${Math.floor(s/60)}분 전`;
  if (s < 86400) return `${Math.floor(s/3600)}시간 전`; return `${Math.floor(s/86400)}일 전`;
}

async function dbGet(path: string): Promise<unknown> {
  try { const r = await fetch(`${RTDB}/${path}.json`); return r.ok ? r.json() : null; } catch { return null; }
}
async function dbPut(path: string, val: unknown) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(val) }); } catch { /**/ }
}
async function dbDelete(path: string) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'DELETE' }); } catch { /**/ }
}
async function dbPatch(path: string, val: unknown) {
  try { await fetch(`${RTDB}/${path}.json`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(val) }); } catch { /**/ }
}

interface LiveEntry { name: string; running: boolean; sec: number; at: number; }
interface PlanItem  { sub?: string; tx: string; type?: string; st: string; pri?: boolean; }
interface PlanData  { goalMin: number; items: PlanItem[]; }
interface Post      { uid: string; tx: string; at: number; likes?: Record<string,boolean>; }
interface Props     { currentUser: User; }
type SubTab = 'timer' | 'planner' | 'ranking' | 'board';

const SEC_LABEL: React.CSSProperties = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 10, fontWeight: 700, letterSpacing: '0.16em',
  textTransform: 'uppercase', color: C.sub,
};
const HR = () => <div style={{ height:1, background:C.line }} />;

// ─── Timer ────────────────────────────────────────────────────
interface TimerPanelProps {
  uid: string; name: string;
  running: boolean; displaySec: number; ringOffset: number;
  live: Record<string,LiveEntry>;
  onToggle: () => void;
}
function TimerPanel({ uid, running, displaySec, ringOffset, live, onToggle }: TimerPanelProps) {
  const allMembers = Object.entries(live).sort(([,a],[,b]) => (b.running?1:0)-(a.running?1:0)||b.sec-a.sec);
  const activeCt   = allMembers.filter(([,v]) => v.running && v.at && Date.now()-v.at < 70000).length;

  return (
    <div>
      {/* Big timer */}
      <div style={{ padding:'32px 20px 28px', position:'relative', overflow:'hidden' }}>
        {/* Background ghost ring */}
        <svg style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-54%)', opacity:0.04, pointerEvents:'none' }} width="320" height="320" viewBox="0 0 320 320">
          <circle cx="160" cy="160" r="148" fill="none" stroke={C.accent} strokeWidth="80" />
        </svg>

        <div style={{ ...SEC_LABEL, marginBottom:20 }}>공부 타이머</div>

        {/* Giant time display */}
        <div style={{ position:'relative', textAlign:'center', marginBottom:8 }}>
          {/* SVG ring behind numbers */}
          <svg width="220" height="220" viewBox="0 0 200 200"
            style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%) rotate(-90deg)',
              filter: running ? `drop-shadow(0 0 18px ${C.accent}66)` : 'none', transition:'filter 1.2s', pointerEvents:'none' }}>
            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3"/>
            <circle cx="100" cy="100" r="90" fill="none" stroke={C.accent} strokeWidth="3"
              strokeLinecap="round" strokeDasharray={RING_LEN} strokeDashoffset={ringOffset}
              style={{ transition:'stroke-dashoffset 1s linear' }} />
          </svg>
          <div style={{
            fontFamily:"'Bebas Neue', 'Arial Narrow', Arial, sans-serif",
            fontSize:'clamp(52px, 14vw, 72px)', fontWeight:400, letterSpacing:'0.04em',
            color: running ? C.text : 'rgba(255,255,255,0.7)',
            lineHeight:1, fontVariantNumeric:'tabular-nums',
            transition:'color 0.4s',
            padding:'30px 0',
          }}>
            {fmtHMS(displaySec)}
          </div>
        </div>

        <div style={{ textAlign:'center', fontSize:12, fontWeight:600, letterSpacing:'0.08em', color: running ? C.accent : C.sub, marginBottom:28, transition:'color 0.4s' }}>
          {running ? '지금 공부 중' : '오늘 누적 시간'}
        </div>

        {/* Toggle button */}
        <div style={{ display:'flex', justifyContent:'center' }}>
          <button onClick={onToggle} style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'13px 36px', borderRadius:40,
            fontFamily:"'DM Sans', sans-serif",
            fontSize:14, fontWeight:800, letterSpacing:'0.06em',
            border: running ? `1px solid rgba(255,100,100,0.3)` : `1px solid ${C.accentMd}`,
            background: running ? 'rgba(255,80,80,0.1)' : C.accentLo,
            color: running ? '#ff8080' : C.accent,
            cursor:'pointer', transition:'all 0.15s',
          }}>
            {running ? <><Square style={{ width:13, height:13 }} />그만하기</> : <><Play style={{ width:13, height:13 }} />시작하기</>}
          </button>
        </div>
      </div>

      <HR />

      {/* Live members */}
      <div style={{ padding:'20px 20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
          <span style={SEC_LABEL}>지금 공부 중</span>
          {activeCt > 0 && (
            <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, fontWeight:800, color:C.green }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:C.green, display:'inline-block' }} />
              {activeCt}명
            </span>
          )}
        </div>
        {allMembers.length === 0 ? (
          <p style={{ fontSize:13, color:C.dim, fontStyle:'italic' }}>아직 기록이 없어요</p>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:1 }}>
            {allMembers.map(([id, v]) => {
              const isMe   = id === uid;
              const active = v.running && v.at && Date.now()-v.at < 70000;
              return (
                <div key={id} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 0', borderBottom:`1px solid ${C.line}` }}>
                  <div style={{ width:32, height:32, borderRadius:'50%', background: active ? C.accentLo : 'rgba(255,255,255,0.05)', border:`1px solid ${active ? C.accentMd : C.line}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color: active ? C.accent : C.sub, flexShrink:0 }}>
                    {v.name.charAt(0)}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span style={{ fontSize:13, fontWeight:700, color:C.text }}>{v.name}</span>
                      {isMe && <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:20, background:C.accentLo, color:C.accent, letterSpacing:'0.06em' }}>ME</span>}
                    </div>
                    <div style={{ fontSize:11, color:C.sub, fontVariantNumeric:'tabular-nums', marginTop:1 }}>{fmtHMS(v.sec)}</div>
                  </div>
                  <span style={{ fontSize:10, fontWeight:800, letterSpacing:'0.08em', color: active ? C.green : C.dim }}>
                    {active ? '공부중' : '쉬는중'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Planner ──────────────────────────────────────────────────
function PlannerPanel({ uid, currentSec }: { uid: string; currentSec: number }) {
  const [planDate, setPlanDate] = useState(() => new Date());
  const [planData, setPlanData] = useState<PlanData>({ goalMin:0, items:[] });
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
    const [plan, study] = await Promise.all([dbGet(`app/planner/${uid}/${dstr(d)}`), dbGet(`app/study/${uid}/${dstr(d)}`)]);
    const p = (plan || { goalMin:0, items:[] }) as PlanData;
    if (!p.items) p.items = [];
    setPlanData(p);
    const sec = typeof study === 'number' ? study : 0;
    setActualSec(isToday ? Math.max(sec,currentSec) : sec);
    setLoading(false);
  }
  useEffect(() => { load(planDate); }, [planDate]); // eslint-disable-line

  async function save(data: PlanData) { setPlanData({...data}); await dbPut(`app/planner/${uid}/${ds}`, data); }

  function rememberSub(s: string) {
    if (!s) return;
    const u = [s,...recentSubs.filter(x=>x!==s)].slice(0,6);
    setRecentSubs(u);
    try { localStorage.setItem(`mymo_subs_${uid}`, JSON.stringify(u)); } catch { /**/ }
  }

  async function addItem() {
    if (!text.trim()) return;
    await save({...planData, items:[...planData.items, { sub:sub.trim(), tx:text.trim(), type, st:'' }]});
    rememberSub(sub.trim()); setText('');
  }
  async function cycleStatus(i: number) {
    const seq = ['','O','T','X'];
    await save({...planData, items:planData.items.map((it,idx)=>idx===i?{...it,st:seq[(seq.indexOf(it.st)+1)%seq.length]}:it)});
  }
  async function deleteItem(i: number) { await save({...planData, items:planData.items.filter((_,idx)=>idx!==i)}); }
  async function moveTomorrow(i: number) {
    const item = planData.items[i]; if (!item) return;
    const nd = new Date(planDate); nd.setDate(nd.getDate()+1);
    const nds = dstr(nd);
    const next = (await dbGet(`app/planner/${uid}/${nds}`) || {goalMin:0,items:[]}) as PlanData;
    if (!next.items) next.items = [];
    next.items = [{...item,st:'',pri:true},...next.items];
    await dbPut(`app/planner/${uid}/${nds}`,next);
    await save({...planData, items:planData.items.filter((_,idx)=>idx!==i)});
  }

  const stColors: Record<string,string> = { O:C.green, T:'#f5c842', X:'rgba(255,90,90,0.9)' };
  const stIcon   = (st:string) => ({O:'⭕',T:'🔺',X:'❌'}[st]??'·');
  const goalSec  = planData.goalMin*60;
  const actual   = isToday ? Math.max(actualSec,currentSec) : actualSec;
  const progress = goalSec > 0 ? Math.min(100,Math.round(actual/goalSec*100)) : 0;
  const weekday  = ['일','월','화','수','목','금','토'][planDate.getDay()];

  const inp: React.CSSProperties = { background:'rgba(255,255,255,0.05)', border:`1px solid ${C.line}`, borderRadius:10, color:C.text, fontSize:13, padding:'9px 12px', outline:'none', width:'100%', fontFamily:"'DM Sans',sans-serif", boxSizing:'border-box' };

  return (
    <div>
      {/* Date nav */}
      <div style={{ padding:'24px 20px 0' }}>
        <div style={{ ...SEC_LABEL, marginBottom:16 }}>플래너</div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <button onClick={()=>{const d=new Date(planDate);d.setDate(d.getDate()-1);setPlanDate(d);}}
            style={{ background:'transparent', border:`1px solid ${C.line}`, borderRadius:10, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', color:C.sub, cursor:'pointer' }}>
            <ChevronLeft style={{width:16,height:16}}/>
          </button>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, letterSpacing:'0.06em', color:C.text, lineHeight:1 }}>
              {planDate.getMonth()+1}월 {planDate.getDate()}일 {weekday}
            </div>
            <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{isToday ? '오늘' : ds}</div>
          </div>
          <button onClick={()=>{const d=new Date(planDate);d.setDate(d.getDate()+1);setPlanDate(d);}}
            style={{ background:'transparent', border:`1px solid ${C.line}`, borderRadius:10, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', color:C.sub, cursor:'pointer' }}>
            <ChevronRight style={{width:16,height:16}}/>
          </button>
        </div>

        {/* Goal/actual */}
        <div style={{ display:'flex', gap:8, marginBottom:12 }}>
          <div style={{ flex:1, background:'rgba(255,255,255,0.03)', border:`1px solid ${C.line}`, borderRadius:12, padding:'12px 14px' }}>
            <div style={{ ...SEC_LABEL, marginBottom:8 }}>목표</div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <input type="number" min="0" max="24" placeholder="0" value={planData.goalMin?Math.floor(planData.goalMin/60)||'':''}
                onChange={e=>{const h=parseInt(e.target.value)||0,m=planData.goalMin%60,u={...planData,goalMin:h*60+m};setPlanData(u);dbPut(`app/planner/${uid}/${ds}`,u);}}
                style={{...inp,width:40,textAlign:'center',padding:'4px 6px'}}/>
              <span style={{fontSize:11,color:C.sub}}>h</span>
              <input type="number" min="0" max="59" placeholder="0" value={planData.goalMin?planData.goalMin%60||'':''}
                onChange={e=>{const h=Math.floor(planData.goalMin/60),m=parseInt(e.target.value)||0,u={...planData,goalMin:h*60+m};setPlanData(u);dbPut(`app/planner/${uid}/${ds}`,u);}}
                style={{...inp,width:40,textAlign:'center',padding:'4px 6px'}}/>
              <span style={{fontSize:11,color:C.sub}}>m</span>
            </div>
          </div>
          <div style={{ flex:1, background:C.accentLo, border:`1px solid ${C.accentMd}`, borderRadius:12, padding:'12px 14px' }}>
            <div style={{ ...SEC_LABEL, color:C.accent, marginBottom:8 }}>실제</div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, letterSpacing:'0.04em', color:C.accent }}>{actual?fmtMin(actual):'0분'}</div>
          </div>
        </div>
        {goalSec > 0 && (
          <div style={{ height:3, borderRadius:3, background:'rgba(255,255,255,0.07)', overflow:'hidden', marginBottom:14 }}>
            <div style={{ height:'100%', borderRadius:3, background:C.accent, width:`${progress}%`, transition:'width 0.5s' }}/>
          </div>
        )}
      </div>

      <HR/>

      {/* Add form */}
      <div style={{ padding:'16px 20px' }}>
        {recentSubs.length > 0 && (
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
            {recentSubs.map(s=>(
              <button key={s} onClick={()=>setSub(s)} style={{ fontSize:11, fontWeight:700, padding:'4px 10px', borderRadius:20, cursor:'pointer', border:`1px solid ${sub===s?C.accentMd:C.line}`, background:sub===s?C.accentLo:'transparent', color:sub===s?C.accent:C.sub }}>
                {s}
              </button>
            ))}
          </div>
        )}
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          <div style={{ display:'flex', gap:6 }}>
            <input value={sub} onChange={e=>setSub(e.target.value)} placeholder="과목" maxLength={14} style={{...inp,width:84,flexShrink:0}}/>
            <select value={type} onChange={e=>setType(e.target.value)} style={{...inp,flex:1}}>
              {STUDY_TYPES.map(t=><option key={t} style={{background:'#1a1620'}}>{t}</option>)}
            </select>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            <input value={text} onChange={e=>setText(e.target.value)} placeholder="할 일" maxLength={40}
              onKeyDown={e=>e.key==='Enter'&&addItem()} style={{...inp,flex:1}}/>
            <button onClick={addItem} style={{ width:38, height:38, borderRadius:10, border:'none', background:C.accent, color:'#160d13', cursor:'pointer', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Plus style={{width:16,height:16}}/>
            </button>
          </div>
        </div>
      </div>

      <HR/>

      {/* Task list */}
      <div style={{ padding:'4px 20px 20px' }}>
        {loading ? (
          <div style={{ padding:20, textAlign:'center', fontSize:12, color:C.dim }}>불러오는 중...</div>
        ) : planData.items.length === 0 ? (
          <div style={{ padding:20, textAlign:'center', fontSize:12, color:C.dim }}>할 일을 추가해보세요</div>
        ) : planData.items.map((item,i)=>(
          <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 0', borderBottom:`1px solid ${C.line}`, opacity:item.st==='X'?0.45:1 }}>
            <button onClick={()=>cycleStatus(i)} style={{ width:30, height:30, borderRadius:8, border:`2px solid ${stColors[item.st]??C.line}`, background:stColors[item.st]?stColors[item.st]+'22':'transparent', color:stColors[item.st]??C.dim, cursor:'pointer', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:900 }}>
              {stIcon(item.st)}
            </button>
            <div style={{ flex:1, minWidth:0 }}>
              {(item.sub||item.type||item.pri) && (
                <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:3 }}>
                  {item.pri && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:'rgba(245,200,66,0.12)', color:'#f5c842' }}>미룬 일</span>}
                  {item.sub && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:C.accentLo, color:C.accent }}>{item.sub}</span>}
                  {item.type && <span style={{ fontSize:9, fontWeight:800, padding:'2px 5px', borderRadius:5, background:'rgba(100,150,255,0.1)', color:'rgba(140,170,255,0.9)' }}>{item.type}</span>}
                </div>
              )}
              <span style={{ fontSize:13, color:item.st==='X'?C.dim:C.text, textDecoration:item.st==='X'?'line-through':'none' }}>{item.tx}</span>
            </div>
            <button onClick={()=>moveTomorrow(i)} style={{ fontSize:9, fontWeight:700, color:C.dim, background:'transparent', border:'none', cursor:'pointer', flexShrink:0, lineHeight:1.4, textAlign:'center' }}>내일<br/>→</button>
            <button onClick={()=>deleteItem(i)} style={{ background:'transparent', border:'none', cursor:'pointer', color:C.dim, flexShrink:0, display:'flex', padding:2 }}>
              <Trash2 style={{width:14,height:14}}/>
            </button>
          </div>
        ))}
        {planData.items.length > 0 && (
          <div style={{ display:'flex', gap:16, justifyContent:'center', marginTop:14, fontSize:11, color:C.dim, fontWeight:600 }}>
            <span>⭕ 완료</span><span>🔺 부분</span><span>❌ 못함</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Ranking ──────────────────────────────────────────────────
function RankingPanel({ uid, currentSec }: { uid: string; currentSec: number }) {
  const [mode, setMode] = useState<'today'|'total'>('today');
  const [rows, setRows] = useState<{ uid:string; sec:number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [users, study] = await Promise.all([dbGet('app/users'),dbGet('app/study')]);
      const uids = users ? Object.keys(users as Record<string,unknown>) : [];
      const studyMap = (study||{}) as Record<string,Record<string,number>>;
      const today = todayStr();
      setRows(uids.map(id=>{
        const us=studyMap[id]||{};
        return { uid:id, sec:mode==='today'?(us[today]||0):Object.values(us).reduce((a,b)=>a+(typeof b==='number'?b:0),0) };
      }).sort((a,b)=>b.sec-a.sec));
      setLoading(false);
    }
    load();
  }, [mode]); // eslint-disable-line

  const displayRows = rows.map(r=>r.uid===uid&&mode==='today'?{...r,sec:Math.max(r.sec,currentSec)}:r).sort((a,b)=>b.sec-a.sec);
  const maxSec = Math.max(1,...displayRows.map(r=>r.sec));
  const medals = ['🥇','🥈','🥉'];

  return (
    <div style={{ padding:'24px 20px' }}>
      <div style={{ ...SEC_LABEL, marginBottom:20 }}>랭킹</div>

      <div style={{ display:'flex', gap:1, marginBottom:24, borderBottom:`1px solid ${C.line}` }}>
        {(['today','total'] as const).map(m=>(
          <button key={m} onClick={()=>setMode(m)} style={{ flex:1, padding:'10px 0', fontSize:12, fontWeight:800, letterSpacing:'0.08em', background:'transparent', border:'none', cursor:'pointer', color:mode===m?C.accent:C.sub, borderBottom:`2px solid ${mode===m?C.accent:'transparent'}`, marginBottom:-1, transition:'all 0.15s' }}>
            {m==='today'?'오늘':'전체'}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign:'center', fontSize:12, color:C.dim, padding:24 }}>불러오는 중...</div>
      ) : displayRows.length===0 ? (
        <div style={{ textAlign:'center', fontSize:12, color:C.dim, padding:24 }}>아직 기록이 없어요</div>
      ) : displayRows.map((r,i)=>(
        <div key={r.uid} style={{ display:'flex', alignItems:'center', gap:12, borderBottom:`1px solid ${C.line}`, background:r.uid===uid?C.accentLo:'transparent', margin:'0 -20px', padding:'14px 20px' }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:i<3?C.accent:C.dim, width:28, flexShrink:0, textAlign:'center' }}>{medals[i]??i+1}</div>
          <div style={{ width:32, height:32, borderRadius:'50%', background:r.uid===uid?C.accentMd:'rgba(255,255,255,0.07)', border:`1px solid ${r.uid===uid?C.accentMd:C.line}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:r.uid===uid?C.accent:C.sub, flexShrink:0 }}>
            {r.uid.charAt(0)}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontSize:13, fontWeight:700, color:C.text }}>{r.uid}</span>
              {r.uid===uid && <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:20, background:C.accentLo, color:C.accent, letterSpacing:'0.06em' }}>ME</span>}
            </div>
            <div style={{ height:2, borderRadius:2, background:'rgba(255,255,255,0.07)', marginTop:6, overflow:'hidden' }}>
              <div style={{ height:'100%', borderRadius:2, background:C.accent, width:`${Math.round(r.sec/maxSec*100)}%`, transition:'width 0.7s' }}/>
            </div>
          </div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:C.accent, flexShrink:0, letterSpacing:'0.04em' }}>
            {r.sec?fmtMin(r.sec):'0분'}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Board ────────────────────────────────────────────────────
function BoardPanel({ uid }: { uid: string; name: string }) {
  const [posts, setPosts] = useState<Record<string,Post>>({});
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchPosts() {
    const data = await dbGet('app/posts');
    if (data && typeof data==='object') setPosts(data as Record<string,Post>);
    setLoading(false);
  }
  useEffect(()=>{fetchPosts();},[]); // eslint-disable-line

  async function addPost() {
    if (!text.trim()) return;
    const id = `p_${Date.now()}_${Math.floor(Math.random()*999)}`;
    await dbPut(`app/posts/${id}`,{uid,tx:text.trim(),at:Date.now(),likes:{}});
    setText(''); fetchPosts();
  }
  async function likePost(id: string) {
    const post=posts[id]; if (!post) return;
    if (post.likes?.[uid]) await dbDelete(`app/posts/${id}/likes/${uid}`);
    else await dbPatch(`app/posts/${id}/likes`,{[uid]:true});
    fetchPosts();
  }
  async function deletePost(id: string) {
    if (posts[id]?.uid!==uid) return;
    await dbDelete(`app/posts/${id}`); fetchPosts();
  }

  const sorted = Object.entries(posts).map(([id,p])=>({id,...p})).sort((a,b)=>b.at-a.at);

  return (
    <div style={{ padding:'24px 20px' }}>
      <div style={{ ...SEC_LABEL, marginBottom:16 }}>게시판</div>

      {/* Post form */}
      <div style={{ marginBottom:24 }}>
        <textarea value={text} onChange={e=>setText(e.target.value)} maxLength={200} placeholder="한마디 남겨보세요"
          style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.line}`, borderRadius:12, color:C.text, fontSize:13, padding:'12px 14px', outline:'none', resize:'none', minHeight:64, marginBottom:8, boxSizing:'border-box', fontFamily:"'DM Sans',sans-serif" }}/>
        <button onClick={addPost} disabled={!text.trim()} style={{ width:'100%', padding:'12px 0', borderRadius:12, border:'none', cursor:text.trim()?'pointer':'default', background:text.trim()?C.accent:'rgba(255,255,255,0.06)', color:text.trim()?'#160d13':C.dim, fontSize:13, fontWeight:800, letterSpacing:'0.06em', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s' }}>
          남기기
        </button>
      </div>

      <HR/>

      {loading ? (
        <div style={{ textAlign:'center', fontSize:12, color:C.dim, padding:24 }}>불러오는 중...</div>
      ) : sorted.length===0 ? (
        <div style={{ textAlign:'center', fontSize:12, color:C.dim, padding:24 }}>첫 글을 남겨보세요</div>
      ) : sorted.map(post=>{
        const likeCount=Object.keys(post.likes||{}).length;
        const liked=!!(post.likes?.[uid]);
        return (
          <div key={post.id} style={{ padding:'16px 0', borderBottom:`1px solid ${C.line}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background:C.accentLo, border:`1px solid ${C.accentMd}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:C.accent, flexShrink:0 }}>
                {post.uid.charAt(0)}
              </div>
              <span style={{ fontSize:13, fontWeight:700, color:C.text, flex:1 }}>{post.uid}</span>
              <span style={{ fontSize:11, color:C.dim }}>{timeAgo(post.at)}</span>
            </div>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.72)', lineHeight:1.65, whiteSpace:'pre-wrap', wordBreak:'break-word', marginBottom:12 }}>{post.tx}</p>
            <div style={{ display:'flex', alignItems:'center' }}>
              <button onClick={()=>likePost(post.id)} style={{ display:'flex', alignItems:'center', gap:5, background:'transparent', border:'none', cursor:'pointer', fontSize:12, fontWeight:700, color:liked?C.accent:C.dim }}>
                <Heart style={{ width:14, height:14, fill:liked?C.accent:'none', color:liked?C.accent:C.dim }}/>
                {likeCount>0&&<span>{likeCount}</span>}
              </button>
              {post.uid===uid && (
                <button onClick={()=>deletePost(post.id)} style={{ marginLeft:'auto', fontSize:11, fontWeight:700, color:C.dim, background:'transparent', border:'none', cursor:'pointer' }}>삭제</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────
export default function StudyRoomTab({ currentUser }: Props) {
  const uid  = toUid(currentUser.username);
  const name = currentUser.username;

  const [subTab,     setSubTab]     = useState<SubTab>('timer');
  const [running,    setRunning]    = useState(false);
  const [displaySec, setDisplaySec] = useState(0);
  const [live,       setLive]       = useState<Record<string,LiveEntry>>({});

  const baseRef    = useRef(0);
  const startRef   = useRef(0);
  const runningRef = useRef(false);
  const timerRef   = useRef<ReturnType<typeof setInterval>|null>(null);
  const syncRef    = useRef<ReturnType<typeof setInterval>|null>(null);

  function currentTotal() { return runningRef.current ? baseRef.current+Math.floor((Date.now()-startRef.current)/1000) : baseRef.current; }
  function stopIntervals() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current=null; }
    if (syncRef.current)  { clearInterval(syncRef.current);  syncRef.current=null; }
  }
  function persistTimer() {
    try { localStorage.setItem(`mymo_timer_${uid}`,JSON.stringify({date:todayStr(),base:baseRef.current,running:runningRef.current,start:startRef.current})); } catch { /**/ }
  }
  async function fetchLive() {
    const data = await dbGet('app/live');
    if (data && typeof data==='object') setLive(data as Record<string,LiveEntry>);
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`mymo_timer_${uid}`)||'null');
      if (saved && saved.date===todayStr()) {
        baseRef.current = saved.base||0;
        if (saved.running) {
          startRef.current=saved.start; runningRef.current=true; setRunning(true);
          timerRef.current=setInterval(()=>setDisplaySec(baseRef.current+Math.floor((Date.now()-startRef.current)/1000)),1000);
          syncRef.current =setInterval(()=>{dbPut(`app/live/${uid}`,{name,running:true,sec:currentTotal(),at:Date.now()});persistTimer();},30000);
        } else { setDisplaySec(baseRef.current); }
      }
    } catch { /**/ }
    fetchLive();
    const poll=setInterval(fetchLive,15000);
    return ()=>{ clearInterval(poll); stopIntervals(); if(runningRef.current) dbPut(`app/live/${uid}`,{name,running:false,sec:currentTotal(),at:Date.now()}); };
  }, []); // eslint-disable-line

  async function handleToggleTimer() {
    if (!runningRef.current) {
      const existing = await dbGet(`app/users/${uid}`);
      if (!existing) await dbPut(`app/users/${uid}`,{name,pw:'',createdAt:Date.now()});
      startRef.current=Date.now(); runningRef.current=true; setRunning(true); persistTimer();
      timerRef.current=setInterval(()=>setDisplaySec(baseRef.current+Math.floor((Date.now()-startRef.current)/1000)),1000);
      syncRef.current =setInterval(()=>{dbPut(`app/live/${uid}`,{name,running:true,sec:currentTotal(),at:Date.now()});persistTimer();},30000);
      dbPut(`app/live/${uid}`,{name,running:true,sec:baseRef.current,at:Date.now()}); fetchLive();
    } else {
      const total=currentTotal(); runningRef.current=false; setRunning(false); stopIntervals();
      const prev=await dbGet(`app/study/${uid}/${todayStr()}`);
      await dbPut(`app/study/${uid}/${todayStr()}`, (typeof prev==='number'?prev:0)+total);
      await dbPut(`app/live/${uid}`,{name,running:false,sec:total,at:Date.now()});
      baseRef.current=0; setDisplaySec(0);
      try { localStorage.removeItem(`mymo_timer_${uid}`); } catch { /**/ }
      fetchLive();
    }
  }

  const ringOffset = RING_LEN*(1-Math.min(1,(displaySec%3600)/3600));

  const TABS: { id:SubTab; label:string; icon:React.ReactNode }[] = [
    { id:'timer',   label:'타이머',  icon:<Timer        style={{width:14,height:14}}/> },
    { id:'planner', label:'플래너',  icon:<CalendarDays style={{width:14,height:14}}/> },
    { id:'ranking', label:'랭킹',    icon:<Trophy       style={{width:14,height:14}}/> },
    { id:'board',   label:'게시판',  icon:<MessageSquare style={{width:14,height:14}}/> },
  ];

  return (
    <div style={{ background:C.bg, minHeight:'100vh', fontFamily:"'DM Sans',sans-serif" }}>

      {/* Sub-tab nav */}
      <div style={{ display:'flex', borderBottom:`1px solid ${C.line}` }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setSubTab(t.id)} style={{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4,
            padding:'13px 4px 11px', border:'none', cursor:'pointer', background:'transparent',
            borderBottom:`2px solid ${subTab===t.id?C.accent:'transparent'}`,
            color:subTab===t.id?C.accent:C.sub,
            fontFamily:"'DM Sans',sans-serif",
            fontSize:9, fontWeight:800, letterSpacing:'0.14em', textTransform:'uppercase',
            transition:'all 0.15s', marginBottom:-1,
          }}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Timer always mounted */}
      <div style={{ display:subTab==='timer'?'block':'none' }}>
        <TimerPanel uid={uid} name={name} running={running} displaySec={displaySec} ringOffset={ringOffset} live={live} onToggle={handleToggleTimer}/>
      </div>
      {subTab==='planner' && <PlannerPanel uid={uid} currentSec={displaySec}/>}
      {subTab==='ranking' && <RankingPanel uid={uid} currentSec={displaySec}/>}
      {subTab==='board'   && <BoardPanel   uid={uid} name={name}/>}
    </div>
  );
}
