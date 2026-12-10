import { useState, useEffect, useRef } from 'react';
import { registerAndSubscribe } from './pushSubscription';
import type { User, MainTab } from './types';
import AuthPage from './components/Auth/AuthPage';
import StudyTab from './components/Study/StudyTab';
import PersonalStudyTab from './components/Personal/PersonalStudyTab';
import FineTab from './components/Fine/FineTab';
import WalletTab from './components/Wallet/WalletTab';
import AttendanceTab from './components/Attendance/AttendanceTab';
import ResourceTab from './components/Resource/ResourceTab';
import MemberTab from './components/Member/MemberTab';
import VacationRequestTab from './components/Vacation/VacationRequestTab';
import VacationListTab from './components/Vacation/VacationListTab';
import QnATab from './components/QnA/QnATab';
import CalendarTab from './components/Calendar/CalendarTab';
import MessagesTab from './components/Messages/MessagesTab';
import LibraryTab from './components/Library/LibraryTab';
import TutorialTab from './components/Tutorial/TutorialTab';
import CurriculumTab from './components/Curriculum/CurriculumTab';
import EduTab from './components/Edu/EduTab';
import AssignmentTab from './components/Assignment/AssignmentTab';
import SettingsTab from './components/Settings/SettingsTab';
import VocabStudyTab from './components/Study/VocabStudyTab';
import MedievalTab from './components/Medieval/MedievalTab';
import ExamPeriodTab from './components/ExamPeriod/ExamPeriodTab';
import AdminManualTab from './components/Admin/AdminManualTab';
import MeetingTab from './components/Meeting/MeetingTab';
import AssistantTab from './components/Assistant/AssistantTab';
import DateNavigator, { getKSTToday } from './components/common/DateNavigator';
import {
  BookOpen, Wallet, CalendarCheck, CalendarDays,
  LogOut, RefreshCw, Inbox, Users, Plane, ListChecks, HelpCircle, Mail,
  BookMarked, Menu, ChevronLeft, Map, TableProperties, Settings, X, Languages, GraduationCap, ClipboardList, Scroll, BookText, Crown, NotebookPen, Bell, Bot,
} from 'lucide-react';
import AppLogo from './components/common/AppLogo';
import NameWithCrown from './components/common/NameWithCrown';
import DailyVocab from './components/common/DailyVocab';
import Avatar from './components/common/Avatar';
import { initializeData, refreshData, getPendingRequestsForUser, getUserById, subscribeExamPeriodData, getExamPeriod } from './store';
import { getTheme } from './theme';
import type { ThemeId } from './theme';
import { subscribeNotifications, markAllNotificationsRead, type AppNotification } from './notifications';
import type { ExamPeriod } from './types';
import AnnouncementBar from './components/Admin/AnnouncementBar';
import LocationNoticeBar from './components/Admin/LocationNoticeBar';
import VenueReminderBanner from './components/Admin/VenueReminderBanner';
import StudyRoomPanel from './components/StudyRoom/StudyRoomPanel';
import { LITERARY_QUOTES } from './data/literaryQuotes';
import CLCDeadlineList from './components/CLC/CLCDeadlineList';
import SnowEffect from './components/common/SnowEffect';

// ── 테마별 배경 오버레이 ──────────────────────────────────
const OVERLAY_STYLE: React.CSSProperties = {
  position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
  zIndex: 0, pointerEvents: 'none',
};

function OverlayPink() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <defs>
        <path id="petal" d="M0 0 C-1.6 -0.8 -1.8 -3.8 0 -4.8 C1.8 -3.8 1.6 -0.8 0 0Z"/>
        <path id="sparkle" d="M0 -3.4 L0.5 -0.5 L3.4 0 L0.5 0.5 L0 3.4 L-0.5 0.5 L-3.4 0 L-0.5 -0.5Z"/>
        <path id="heart" d="M0 2.4 C-0.4 1.4 -3.4 -0.6 -3.4 -2.5 C-3.4 -4.2 -1.7 -4.8 0 -3.1 C1.7 -4.8 3.4 -4.2 3.4 -2.5 C3.4 -0.6 0.4 1.4 0 2.4Z"/>
        <path id="star" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
      </defs>
      <g transform="translate(8,13)" opacity="0.22" fill="var(--p-600)">
        <use href="#petal" transform="rotate(0)"/><use href="#petal" transform="rotate(72)"/>
        <use href="#petal" transform="rotate(144)"/><use href="#petal" transform="rotate(216)"/>
        <use href="#petal" transform="rotate(288)"/><circle r="1.1" fill="var(--p-200)"/>
      </g>
      <g transform="translate(20,5) scale(0.7)" opacity="0.17" fill="var(--p-400)">
        <use href="#petal" transform="rotate(36)"/><use href="#petal" transform="rotate(108)"/>
        <use href="#petal" transform="rotate(180)"/><use href="#petal" transform="rotate(252)"/>
        <use href="#petal" transform="rotate(324)"/><circle r="1" fill="var(--p-100)"/>
      </g>
      <g transform="translate(3,28) scale(0.7)" opacity="0.18" fill="var(--p-600)"><use href="#sparkle"/></g>
      <g transform="translate(14,27) scale(0.45)" opacity="0.14" fill="var(--p-300)"><use href="#heart"/></g>
      <g transform="translate(38,5) scale(0.55)" opacity="0.20" fill="var(--p-300)"><use href="#sparkle"/></g>
      <g transform="translate(50,7) scale(0.38)" opacity="0.16" fill="var(--p-600)"><use href="#star"/></g>
      <g transform="translate(62,4) scale(0.48)" opacity="0.19" fill="var(--p-400)"><use href="#sparkle"/></g>
      <g transform="translate(91,11)" opacity="0.22" fill="var(--p-600)">
        <use href="#petal" transform="rotate(18)"/><use href="#petal" transform="rotate(90)"/>
        <use href="#petal" transform="rotate(162)"/><use href="#petal" transform="rotate(234)"/>
        <use href="#petal" transform="rotate(306)"/><circle r="1.1" fill="var(--p-200)"/>
      </g>
      <g transform="translate(78,4) scale(0.65)" opacity="0.17" fill="var(--p-400)">
        <use href="#petal" transform="rotate(0)"/><use href="#petal" transform="rotate(72)"/>
        <use href="#petal" transform="rotate(144)"/><use href="#petal" transform="rotate(216)"/>
        <use href="#petal" transform="rotate(288)"/><circle r="1" fill="var(--p-100)"/>
      </g>
      <g transform="translate(97,26) scale(0.65)" opacity="0.18" fill="var(--p-600)"><use href="#sparkle"/></g>
      <g transform="translate(83,27) scale(0.5)" opacity="0.15" fill="var(--p-300)"><use href="#heart"/></g>
      <g transform="translate(3,47) scale(0.6)" opacity="0.16" fill="var(--p-600)"><use href="#heart"/></g>
      <g transform="translate(4,60) scale(0.5)" opacity="0.14" fill="var(--p-400)"><use href="#star"/></g>
      <g transform="translate(2,72) scale(0.45)" opacity="0.13" fill="var(--p-300)"><use href="#sparkle"/></g>
      <g transform="translate(97,44) scale(0.55)" opacity="0.16" fill="var(--p-600)"><use href="#heart"/></g>
      <g transform="translate(96,58) scale(0.48)" opacity="0.14" fill="var(--p-400)"><use href="#sparkle"/></g>
      <g transform="translate(95,70) scale(0.45)" opacity="0.13" fill="var(--p-300)"><use href="#star"/></g>
      <g transform="translate(11,88) scale(0.7)" opacity="0.20" fill="var(--p-600)">
        <use href="#petal" transform="rotate(18)"/><use href="#petal" transform="rotate(90)"/>
        <use href="#petal" transform="rotate(162)"/><use href="#petal" transform="rotate(234)"/>
        <use href="#petal" transform="rotate(306)"/><circle r="1.1" fill="var(--p-200)"/>
      </g>
      <g transform="translate(87,87) scale(0.75)" opacity="0.20" fill="var(--p-400)">
        <use href="#petal" transform="rotate(0)"/><use href="#petal" transform="rotate(72)"/>
        <use href="#petal" transform="rotate(144)"/><use href="#petal" transform="rotate(216)"/>
        <use href="#petal" transform="rotate(288)"/><circle r="1" fill="var(--p-100)"/>
      </g>
      <g transform="translate(38,92) scale(0.5)" opacity="0.16" fill="var(--p-600)"><use href="#sparkle"/></g>
      <g transform="translate(50,90) scale(0.55)" opacity="0.15" fill="var(--p-300)"><use href="#heart"/></g>
      <g transform="translate(62,93) scale(0.42)" opacity="0.14" fill="var(--p-400)"><use href="#star"/></g>
      <g opacity="0.13">
        <path d="M0 87 Q6.25 83 12.5 87 Q18.75 91 25 87 Q31.25 83 37.5 87 Q43.75 91 50 87 Q56.25 83 62.5 87 Q68.75 91 75 87 Q81.25 83 87.5 87 Q93.75 91 100 87 L100 93 Q93.75 97 87.5 93 Q81.25 89 75 93 Q68.75 97 62.5 93 Q56.25 89 50 93 Q43.75 97 37.5 93 Q31.25 89 25 93 Q18.75 97 12.5 93 Q6.25 89 0 93Z" fill="var(--p-600)" fillOpacity="0.22"/>
        <path d="M0 92 Q6.25 88 12.5 92 Q18.75 96 25 92 Q31.25 88 37.5 92 Q43.75 96 50 92 Q56.25 88 62.5 92 Q68.75 96 75 92 Q81.25 88 87.5 92 Q93.75 96 100 92 L100 100 L0 100Z" fill="var(--p-600)" fillOpacity="0.40"/>
      </g>
    </svg>
  );
}

function OverlayNotebook() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      {/* 연필 아이콘들 — 모서리 */}
      <g opacity="0.18" fill="var(--p-600)">
        {/* 좌상단 연필 */}
        <g transform="translate(4,4) rotate(-35)">
          <rect x="-1.5" y="-9" width="3" height="14" rx="0.5"/>
          <rect x="-1.5" y="-9" width="3" height="2.5" rx="0.5" fillOpacity="0.7"/>
          <path d="M-1.5 5 L0 8.5 L1.5 5Z"/>
        </g>
        {/* 우상단 연필 */}
        <g transform="translate(96,6) rotate(30)">
          <rect x="-1.2" y="-8" width="2.4" height="12" rx="0.4" fillOpacity="0.8"/>
          <path d="M-1.2 4 L0 7 L1.2 4Z" fillOpacity="0.9"/>
        </g>
      </g>
      {/* 별 (★) */}
      <g fill="var(--p-500)" opacity="0.20">
        <path transform="translate(12,8) scale(0.55)" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
        <path transform="translate(88,9) scale(0.48)" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
        <path transform="translate(50,4) scale(0.38)" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
        <path transform="translate(3,50) scale(0.4)" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
        <path transform="translate(97,52) scale(0.4)" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
      </g>
      {/* 사이드 세로줄 (공책 마진선) */}
      <line x1="6" y1="0" x2="6" y2="100" stroke="var(--p-400)" strokeOpacity="0.12" strokeWidth="0.4"/>
      <line x1="94" y1="0" x2="94" y2="100" stroke="var(--p-400)" strokeOpacity="0.12" strokeWidth="0.4"/>
      {/* 점 (스프링 구멍) */}
      <g fill="none" stroke="var(--p-500)" strokeOpacity="0.15" strokeWidth="0.5">
        <circle cx="3" cy="20" r="1.2"/><circle cx="3" cy="50" r="1.2"/><circle cx="3" cy="80" r="1.2"/>
        <circle cx="97" cy="20" r="1.2"/><circle cx="97" cy="50" r="1.2"/><circle cx="97" cy="80" r="1.2"/>
      </g>
      {/* 하단 가로줄 */}
      <g stroke="var(--p-400)" strokeOpacity="0.16" strokeWidth="0.4">
        <line x1="0" y1="88" x2="100" y2="88"/>
        <line x1="0" y1="92" x2="100" y2="92"/>
        <line x1="0" y1="96" x2="100" y2="96"/>
        <line x1="0" y1="100" x2="100" y2="100"/>
      </g>
      {/* 하단 장식 (책받침) */}
      <path d="M0 96 L100 96 L100 100 L0 100Z" fill="var(--p-600)" fillOpacity="0.08"/>
    </svg>
  );
}

function OverlayChick() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <defs>
        {/* 해바라기 꽃잎 */}
        <path id="cpetal" d="M0 0 C-1.2 -0.6 -1.4 -3.2 0 -4.2 C1.4 -3.2 1.2 -0.6 0 0Z"/>
        {/* 별 */}
        <path id="cstar" d="M0 -3 L0.6 -0.9 L2.9 -0.9 L1.1 0.4 L1.8 2.6 L0 1.3 L-1.8 2.6 L-1.1 0.4 L-2.9 -0.9 L-0.6 -0.9Z"/>
        {/* 병아리 발자국 */}
        <g id="footprint">
          <ellipse cx="0" cy="0" rx="0.5" ry="0.8" transform="rotate(-20)"/>
          <ellipse cx="1" cy="-1" rx="0.4" ry="0.7" transform="translate(0.8,-0.5) rotate(30)"/>
          <ellipse cx="-0.8" cy="-1" rx="0.4" ry="0.7" transform="translate(-0.6,-0.4) rotate(-30)"/>
        </g>
      </defs>
      {/* 좌상단 해 */}
      <g transform="translate(8,8)" opacity="0.20" fill="var(--p-500)">
        {[0,45,90,135,180,225,270,315].map(r => (
          <use key={r} href="#cpetal" transform={`rotate(${r}) scale(1.1)`}/>
        ))}
        <circle r="2.8" fillOpacity="0.8"/>
      </g>
      {/* 우상단 해 */}
      <g transform="translate(92,7)" opacity="0.18" fill="var(--p-400)">
        {[0,45,90,135,180,225,270,315].map(r => (
          <use key={r} href="#cpetal" transform={`rotate(${r})`}/>
        ))}
        <circle r="2.2" fillOpacity="0.7"/>
      </g>
      {/* 상단 중앙 별들 */}
      <g fill="var(--p-500)" opacity="0.22">
        <use href="#cstar" transform="translate(35,5) scale(0.55)"/>
        <use href="#cstar" transform="translate(50,6) scale(0.42)"/>
        <use href="#cstar" transform="translate(65,5) scale(0.48)"/>
      </g>
      {/* 좌측 꽃 */}
      <g transform="translate(3,45)" opacity="0.17" fill="var(--p-600)">
        {[0,60,120,180,240,300].map(r => (
          <use key={r} href="#cpetal" transform={`rotate(${r}) scale(0.9)`}/>
        ))}
        <circle r="1.5" fill="var(--p-300)"/>
      </g>
      <g transform="translate(4,65)" opacity="0.14" fill="var(--p-400)">
        <use href="#cstar" transform="scale(0.55)"/>
      </g>
      {/* 우측 꽃 */}
      <g transform="translate(97,43)" opacity="0.17" fill="var(--p-600)">
        {[0,60,120,180,240,300].map(r => (
          <use key={r} href="#cpetal" transform={`rotate(${r}) scale(0.9)`}/>
        ))}
        <circle r="1.5" fill="var(--p-300)"/>
      </g>
      <g transform="translate(96,63)" opacity="0.14" fill="var(--p-400)">
        <use href="#cstar" transform="scale(0.5)"/>
      </g>
      {/* 병아리 발자국 - 하단 */}
      <g fill="var(--p-600)" opacity="0.16">
        <use href="#footprint" transform="translate(20,88) scale(1.4)"/>
        <use href="#footprint" transform="translate(28,93) scale(1.2) rotate(15)"/>
        <use href="#footprint" transform="translate(38,89) scale(1.3) rotate(-10)"/>
        <use href="#footprint" transform="translate(48,92) scale(1.2) rotate(8)"/>
        <use href="#footprint" transform="translate(58,88) scale(1.3) rotate(-5)"/>
        <use href="#footprint" transform="translate(68,93) scale(1.2) rotate(12)"/>
        <use href="#footprint" transform="translate(78,89) scale(1.3) rotate(-8)"/>
      </g>
      {/* 하단 물결 (귀여운 풀밭) */}
      <path d="M0 95 Q5 91 10 95 Q15 91 20 95 Q25 91 30 95 Q35 91 40 95 Q45 91 50 95 Q55 91 60 95 Q65 91 70 95 Q75 91 80 95 Q85 91 90 95 Q95 91 100 95 L100 100 L0 100Z"
        fill="var(--p-600)" fillOpacity="0.20"/>
    </svg>
  );
}

function OverlayLofi() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <defs>
        <path id="note1" d="M0 0 L0 -6 L3 -7 L3 -1Z M0 0 C0 0 -2 0.5 -2 2 C-2 3.2 -0.8 3.8 0 3.5 C0.8 3.2 1.2 2.2 0.5 1.5Z"/>
        <path id="star2" d="M0 -3 L0.6 -0.9 L2.9 -0.9 L1.1 0.4 L1.8 2.6 L0 1.3 L-1.8 2.6 L-1.1 0.4 L-2.9 -0.9 L-0.6 -0.9Z"/>
      </defs>
      {/* 상단 음표 */}
      <g fill="var(--p-600)" opacity="0.22">
        <use href="#note1" transform="translate(8,10) scale(0.9)"/>
        <use href="#note1" transform="translate(18,7) scale(0.7)"/>
        <use href="#note1" transform="translate(82,9) scale(0.8)"/>
        <use href="#note1" transform="translate(92,12) scale(0.65)"/>
        {/* 이중 음표 */}
        <g transform="translate(45,6)">
          <line x1="0" y1="0" x2="0" y2="-6" stroke="var(--p-600)" strokeOpacity="0.8" strokeWidth="0.6"/>
          <line x1="3.5" y1="-1" x2="3.5" y2="-7" stroke="var(--p-600)" strokeOpacity="0.8" strokeWidth="0.6"/>
          <line x1="0" y1="-6" x2="3.5" y2="-7" stroke="var(--p-600)" strokeOpacity="0.8" strokeWidth="0.6"/>
          <ellipse cx="0" cy="0" rx="1.8" ry="1.2" transform="rotate(-20)" fillOpacity="0.8"/>
          <ellipse cx="3.5" cy="-1" rx="1.8" ry="1.2" transform="translate(3.5,-1) rotate(-20) translate(-3.5,1)" fillOpacity="0.8"/>
        </g>
      </g>
      {/* 별 산개 */}
      <g fill="var(--p-400)" opacity="0.20">
        <use href="#star2" transform="translate(28,5) scale(0.5)"/>
        <use href="#star2" transform="translate(62,4) scale(0.45)"/>
        <use href="#star2" transform="translate(75,8) scale(0.38)"/>
        <use href="#star2" transform="translate(3,30) scale(0.42)"/>
        <use href="#star2" transform="translate(97,28) scale(0.4)"/>
        <use href="#star2" transform="translate(2,55) scale(0.35)"/>
        <use href="#star2" transform="translate(98,57) scale(0.38)"/>
      </g>
      {/* 좌측 오디오 웨이브 */}
      <g stroke="var(--p-500)" strokeOpacity="0.16" strokeWidth="0.5" fill="none">
        <path d="M0 40 Q2 36 0 32 Q-2 28 0 24"/>
        <path d="M3 42 Q5 36 3 30 Q1 24 3 18"/>
        <path d="M6 45 Q8 36 6 27 Q4 18 6 9"/>
      </g>
      {/* 우측 오디오 웨이브 */}
      <g stroke="var(--p-500)" strokeOpacity="0.16" strokeWidth="0.5" fill="none">
        <path d="M100 40 Q98 36 100 32 Q102 28 100 24"/>
        <path d="M97 42 Q95 36 97 30 Q99 24 97 18"/>
        <path d="M94 45 Q92 36 94 27 Q96 18 94 9"/>
      </g>
      {/* 하단 카세트 테이프 실루엣 */}
      <g opacity="0.17" fill="var(--p-600)">
        <rect x="30" y="90" width="40" height="10" rx="2" fillOpacity="0.4"/>
        <circle cx="40" cy="95" r="3.5" fillOpacity="0.5"/>
        <circle cx="60" cy="95" r="3.5" fillOpacity="0.5"/>
        <rect x="43" y="92" width="14" height="6" rx="1" fillOpacity="0.2"/>
        <circle cx="40" cy="95" r="1.5" fillOpacity="0.7"/>
        <circle cx="60" cy="95" r="1.5" fillOpacity="0.7"/>
        {/* 좌 카세트 */}
        <rect x="2" y="88" width="22" height="12" rx="2" fillOpacity="0.3"/>
        <circle cx="9" cy="94" r="3" fillOpacity="0.4"/>
        <circle cx="17" cy="94" r="3" fillOpacity="0.4"/>
        <circle cx="9" cy="94" r="1.2" fillOpacity="0.6"/>
        <circle cx="17" cy="94" r="1.2" fillOpacity="0.6"/>
        {/* 우 카세트 */}
        <rect x="76" y="88" width="22" height="12" rx="2" fillOpacity="0.3"/>
        <circle cx="83" cy="94" r="3" fillOpacity="0.4"/>
        <circle cx="91" cy="94" r="3" fillOpacity="0.4"/>
        <circle cx="83" cy="94" r="1.2" fillOpacity="0.6"/>
        <circle cx="91" cy="94" r="1.2" fillOpacity="0.6"/>
      </g>
      {/* 달 */}
      <path d="M4 72 C0 67 0 58 4 53 C2 56 1.5 62 4 72Z" fill="var(--p-400)" fillOpacity="0.22"/>
      <path d="M96 72 C100 67 100 58 96 53 C98 56 98.5 62 96 72Z" fill="var(--p-400)" fillOpacity="0.22"/>
    </svg>
  );
}

function OverlayMono() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      {/* 동심원 — 좌상 */}
      <g fill="none" stroke="var(--p-600)" strokeOpacity="0.10">
        <circle cx="0" cy="0" r="12" strokeWidth="0.6"/>
        <circle cx="0" cy="0" r="20" strokeWidth="0.5"/>
        <circle cx="0" cy="0" r="28" strokeWidth="0.4"/>
      </g>
      {/* 동심원 — 우상 */}
      <g fill="none" stroke="var(--p-600)" strokeOpacity="0.10">
        <circle cx="100" cy="0" r="12" strokeWidth="0.6"/>
        <circle cx="100" cy="0" r="20" strokeWidth="0.5"/>
        <circle cx="100" cy="0" r="28" strokeWidth="0.4"/>
      </g>
      {/* 필름 스트립 — 좌측 */}
      <g opacity="0.09" fill="var(--p-700)">
        <rect x="0" y="18" width="5" height="64" fillOpacity="0.5"/>
        {[22,30,38,46,54,62,70,78].map(y => (
          <rect key={y} x="0.5" y={y} width="4" height="5" rx="0.5" fillOpacity="0.0" stroke="white" strokeWidth="0.4"/>
        ))}
        <rect x="0.5" y="22" width="4" height="5" rx="0.5"/><rect x="0.5" y="32" width="4" height="5" rx="0.5"/>
        <rect x="0.5" y="42" width="4" height="5" rx="0.5"/><rect x="0.5" y="52" width="4" height="5" rx="0.5"/>
        <rect x="0.5" y="62" width="4" height="5" rx="0.5"/><rect x="0.5" y="72" width="4" height="5" rx="0.5"/>
      </g>
      {/* 필름 스트립 — 우측 */}
      <g opacity="0.09" fill="var(--p-700)">
        <rect x="95" y="18" width="5" height="64" fillOpacity="0.5"/>
        <rect x="95.5" y="22" width="4" height="5" rx="0.5"/><rect x="95.5" y="32" width="4" height="5" rx="0.5"/>
        <rect x="95.5" y="42" width="4" height="5" rx="0.5"/><rect x="95.5" y="52" width="4" height="5" rx="0.5"/>
        <rect x="95.5" y="62" width="4" height="5" rx="0.5"/><rect x="95.5" y="72" width="4" height="5" rx="0.5"/>
      </g>
      {/* 상단 점선 */}
      <line x1="0" y1="8" x2="100" y2="8" stroke="var(--p-600)" strokeOpacity="0.10" strokeWidth="0.5" strokeDasharray="3 3"/>
      <line x1="0" y1="4" x2="100" y2="4" stroke="var(--p-600)" strokeOpacity="0.07" strokeWidth="0.4"/>
      {/* 하단 굵은 선 */}
      <rect x="0" y="94" width="100" height="6" fill="var(--p-700)" fillOpacity="0.08"/>
      <line x1="0" y1="94" x2="100" y2="94" stroke="var(--p-700)" strokeOpacity="0.15" strokeWidth="0.6"/>
      {/* 중앙 격자점 */}
      <g fill="var(--p-600)" fillOpacity="0.07">
        {[20,35,50,65,80].map(x =>
          [15,30,50,70,85].map(y => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6"/>
          ))
        )}
      </g>
    </svg>
  );
}

function OverlayCeladon() {
  return (
    <svg aria-hidden="true" style={OVERLAY_STYLE} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <defs>
        {/* 연꽃 꽃잎 */}
        <path id="lotus" d="M0 0 C-1.2 -0.5 -1.5 -3.5 0 -4.5 C1.5 -3.5 1.2 -0.5 0 0Z"/>
        {/* 구름 (전통 운문) */}
        <path id="cloud" d="M0 0 Q2 -3 4 -2 Q5 -4 7 -3 Q9 -4 10 -2 Q12 -3 13 0Z"/>
      </defs>
      {/* 연꽃 — 좌상 */}
      <g transform="translate(8,8)" opacity="0.20" fill="var(--p-500)">
        {[0,60,120,180,240,300].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r})`}/>
        ))}
        <circle r="1.8" fillOpacity="0.7"/>
      </g>
      {/* 연꽃 — 우상 */}
      <g transform="translate(92,8)" opacity="0.18" fill="var(--p-500)">
        {[0,60,120,180,240,300].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r})`}/>
        ))}
        <circle r="1.5" fillOpacity="0.65"/>
      </g>
      {/* 상단 구름 */}
      <g fill="var(--p-400)" fillOpacity="0.18">
        <use href="#cloud" transform="translate(20,5) scale(0.9)"/>
        <use href="#cloud" transform="translate(55,4) scale(0.75)"/>
        <use href="#cloud" transform="translate(72,6) scale(0.8)"/>
      </g>
      {/* 좌측 작은 연꽃 */}
      <g transform="translate(3,45)" opacity="0.16" fill="var(--p-600)">
        {[0,72,144,216,288].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r}) scale(0.9)`}/>
        ))}
        <circle r="1.2"/>
      </g>
      <g transform="translate(4,65)" opacity="0.14" fill="var(--p-400)">
        {[0,72,144,216,288].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r}) scale(0.7)`}/>
        ))}
        <circle r="0.9"/>
      </g>
      {/* 우측 작은 연꽃 */}
      <g transform="translate(97,44)" opacity="0.16" fill="var(--p-600)">
        {[0,72,144,216,288].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r}) scale(0.9)`}/>
        ))}
        <circle r="1.2"/>
      </g>
      <g transform="translate(96,65)" opacity="0.14" fill="var(--p-400)">
        {[0,72,144,216,288].map(r => (
          <use key={r} href="#lotus" transform={`rotate(${r}) scale(0.7)`}/>
        ))}
        <circle r="0.9"/>
      </g>
      {/* 하단 물결 */}
      <g opacity="0.16">
        <path d="M0 88 Q5 84 10 88 Q15 84 20 88 Q25 84 30 88 Q35 84 40 88 Q45 84 50 88 Q55 84 60 88 Q65 84 70 88 Q75 84 80 88 Q85 84 90 88 Q95 84 100 88 L100 92 Q95 96 90 92 Q85 88 80 92 Q75 96 70 92 Q65 88 60 92 Q55 96 50 92 Q45 88 40 92 Q35 96 30 92 Q25 88 20 92 Q15 96 10 92 Q5 88 0 92Z"
          fill="var(--p-500)" fillOpacity="0.25"/>
        <path d="M0 93 Q5 89 10 93 Q15 89 20 93 Q25 89 30 93 Q35 89 40 93 Q45 89 50 93 Q55 89 60 93 Q65 89 70 93 Q75 89 80 93 Q85 89 90 93 Q95 89 100 93 L100 100 L0 100Z"
          fill="var(--p-600)" fillOpacity="0.35"/>
      </g>
    </svg>
  );
}

function ThemeOverlay({ theme }: { theme: ThemeId }) {
  switch (theme) {
    case 'notebook': return <OverlayNotebook />;
    case 'chick':    return <OverlayChick />;
    case 'lofi':     return <OverlayLofi />;
    case 'mono':     return <OverlayMono />;
    case 'celadon':  return <OverlayCeladon />;
    default:         return <OverlayPink />;
  }
}

function getDailyQuote(): string {
  const today = getKSTToday();
  let hash = 0;
  for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  return LITERARY_QUOTES[hash % LITERARY_QUOTES.length];
}

const SESSION_KEY = 'korean_edu_session';

const MAIN_TABS: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'study',       label: '스터디', icon: BookOpen },
  { id: 'wallet',      label: '지갑',   icon: Wallet },
  { id: 'assignment',  label: '과제',   icon: TableProperties },
  { id: 'vocab_study', label: '고어',   icon: Languages },
];

interface MenuTabDef {
  id: MainTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  adminOnly?: boolean;
  treasurerVisible?: boolean; // 방장+부방장+총무 열람 가능
  ownerOnly?: boolean; // 서연 전용
}

const MENU_TABS: MenuTabDef[] = [
  { id: 'qna',        label: '질의응답', icon: HelpCircle,   iconBg: 'bg-blue-50',    iconColor: 'text-blue-500' },
  { id: 'calendar',   label: '캘린더',   icon: CalendarDays, iconBg: 'bg-primary-50', iconColor: 'text-primary-500' },
  { id: 'attendance', label: '출석부',    icon: CalendarCheck, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500' },
  { id: 'member',     label: '멤버',     icon: Users,         iconBg: 'bg-primary-50', iconColor: 'text-primary-500' },
  { id: 'resource',   label: '자료요청', icon: Inbox,         iconBg: 'bg-primary-50',  iconColor: 'text-primary-500' },
  { id: 'vacation',   label: '결석 신청', icon: Plane,         iconBg: 'bg-amber-50',   iconColor: 'text-amber-500' },
  { id: 'vaclist',    label: '결석 명단', icon: ListChecks,    iconBg: 'bg-orange-50',  iconColor: 'text-orange-500' },
  { id: 'messages',   label: '쪽지',     icon: Mail,          iconBg: 'bg-sky-50',     iconColor: 'text-sky-500' },
  { id: 'library',    label: '도서관',   icon: BookMarked,    iconBg: 'bg-amber-50',   iconColor: 'text-amber-500' },
  { id: 'curriculum', label: '커리큘럼', icon: GraduationCap,  iconBg: 'bg-primary-50', iconColor: 'text-primary-500' },
  { id: 'edu',        label: '국교론',   icon: ClipboardList,  iconBg: 'bg-violet-50',  iconColor: 'text-violet-500' },
  { id: 'medieval',    label: '중세국어', icon: Scroll,    iconBg: 'bg-amber-50',   iconColor: 'text-amber-600' },
  { id: 'examperiod', label: '시험기간', icon: BookText,  iconBg: 'bg-primary-50', iconColor: 'text-primary-500' },
  { id: 'adminmanual', label: '방장 매뉴얼', icon: Crown,        iconBg: 'bg-amber-50',  iconColor: 'text-amber-600',  adminOnly: true },
  { id: 'meeting',     label: '회의록',     icon: NotebookPen,  iconBg: 'bg-violet-50', iconColor: 'text-violet-600', treasurerVisible: true },
  { id: 'assistant',  label: 'AI 조교',  icon: Bot,       iconBg: 'bg-primary-50', iconColor: 'text-primary-500', ownerOnly: true },
  { id: 'tutorial',   label: '튜토리얼', icon: Map,       iconBg: 'bg-teal-50',    iconColor: 'text-teal-500' },
  { id: 'settings',   label: '설정',     icon: Settings,  iconBg: 'bg-gray-100',   iconColor: 'text-gray-500' },
];

const isMenuTab = (tab: MainTab) => MENU_TABS.some(t => t.id === tab);

export default function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(getTheme);
  useEffect(() => {
    const handler = () => setCurrentTheme(getTheme());
    window.addEventListener('themechange', handler);
    return () => window.removeEventListener('themechange', handler);
  }, []);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try { const raw = localStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null; }
    catch { return null; }
  });
  const [activeTab, setActiveTab] = useState<MainTab>('study');
  const [date, setDate] = useState<string>(getKSTToday());
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sideOpen, setSideOpen] = useState(false);
  const [examPeriod, setExamPeriodState] = useState<ExamPeriod | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const dailyQuote = getDailyQuote();

  useEffect(() => {
    initializeData(() => {
      setCurrentUser(prev => prev ? (getUserById(prev.id) ?? prev) : null);
      setRefreshKey(k => k + 1);
    })
      .then(() => { setLoading(false); setCurrentUser(prev => prev ? (getUserById(prev.id) ?? prev) : null); })
      .catch(() => { setLoading(false); setLoadError(true); });
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    else localStorage.removeItem(SESSION_KEY);
  }, [currentUser]);

  useEffect(() => {
    const unsub = subscribeExamPeriodData(() => setExamPeriodState(getExamPeriod()));
    return unsub;
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = subscribeNotifications(currentUser.id, setNotifications);
    return unsub;
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!('serviceWorker' in navigator)) return;
    registerAndSubscribe(currentUser.id).catch(() => {});
  }, [currentUser?.id]);

  useEffect(() => {
    if (!showNotifPanel) return;
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifPanel(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifPanel]);

  // Lock body scroll when side panel is open
  useEffect(() => {
    document.body.style.overflow = sideOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sideOpen]);

  function handleLogin(user: User) { setCurrentUser(user); }
  function handleLogout() { setCurrentUser(null); setSideOpen(false); }

  async function handleRefresh() {
    setRefreshing(true);
    await refreshData().catch(console.error);
    setCurrentUser(prev => prev ? (getUserById(prev.id) ?? prev) : null);
    setRefreshing(false);
    setRefreshKey(k => k + 1);
  }

  function handleMenuNav(id: MainTab) {
    setActiveTab(id);
    setSideOpen(false);
  }

  function handleMainNav(id: MainTab) {
    setActiveTab(id);
  }

  const today = getKSTToday();
  const isExamPeriodActive = examPeriod !== null && today >= examPeriod.startDate && today <= examPeriod.endDate;

  if (loading) {
    return (
      <div className="min-h-screen theme-bg-wrap flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">데이터를 불러오는 중...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen theme-bg-wrap flex flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-red-500 font-semibold">서버 연결에 실패했습니다.</p>
        <p className="text-gray-500 text-sm">네트워크를 확인하고 다시 시도해 주세요.</p>
        <button
          onClick={() => {
            setLoadError(false); setLoading(true);
            initializeData().then(() => setLoading(false)).catch(() => { setLoading(false); setLoadError(true); });
          }}
          className="mt-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (!currentUser) return <AuthPage onLogin={handleLogin} />;

  const pendingCount = getPendingRequestsForUser(currentUser.id).length;
  const roleLabel = currentUser.role === 'admin' ? '방장' : currentUser.role === 'subadmin' ? '부방장' : '멤버';

  return (
    <div className="min-h-screen theme-bg-wrap">

      {/* ─── Theme overlay ─── */}
      <ThemeOverlay theme={currentTheme} />

      {/* ─── 겨울 눈 효과 ─── */}
      <SnowEffect />

      {/* ─── (legacy kept for reference, unreachable) ─── */}
      {false && <svg
        aria-hidden="true"
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Sakura petal */}
          <path id="petal" d="M0 0 C-1.6 -0.8 -1.8 -3.8 0 -4.8 C1.8 -3.8 1.6 -0.8 0 0Z"/>
          {/* 4-pointed sparkle */}
          <path id="sparkle" d="M0 -3.4 L0.5 -0.5 L3.4 0 L0.5 0.5 L0 3.4 L-0.5 0.5 L-3.4 0 L-0.5 -0.5Z"/>
          {/* Heart */}
          <path id="heart" d="M0 2.4 C-0.4 1.4 -3.4 -0.6 -3.4 -2.5 C-3.4 -4.2 -1.7 -4.8 0 -3.1 C1.7 -4.8 3.4 -4.2 3.4 -2.5 C3.4 -0.6 0.4 1.4 0 2.4Z"/>
          {/* Star (5-pointed) */}
          <path id="star" d="M0 -4 L0.9 -1.2 L3.8 -1.2 L1.5 0.5 L2.3 3.3 L0 1.6 L-2.3 3.3 L-1.5 0.5 L-3.8 -1.2 L-0.9 -1.2Z"/>
          {/* Moon crescent */}
          <path id="moon" d="M2 -4 C-2 -4 -5 -1 -5 2 C-5 5 -2 8 2 8 C0 6 -1 4 -1 2 C-1 -1 0 -3 2 -4Z"/>
          {/* Ribbon bow */}
          <path id="bow" d="M0 0 L-4 -2.5 L-4 2.5Z M0 0 L4 -2.5 L4 2.5Z"/>
        </defs>

        {/* ── Top-left cluster ── */}
        <g transform="translate(8,13)" opacity="0.22" fill="var(--p-600)">
          <use href="#petal" transform="rotate(0)"/>
          <use href="#petal" transform="rotate(72)"/>
          <use href="#petal" transform="rotate(144)"/>
          <use href="#petal" transform="rotate(216)"/>
          <use href="#petal" transform="rotate(288)"/>
          <circle r="1.1" fill="var(--p-200)"/>
        </g>
        <g transform="translate(20,5) scale(0.7)" opacity="0.17" fill="var(--p-400)">
          <use href="#petal" transform="rotate(36)"/>
          <use href="#petal" transform="rotate(108)"/>
          <use href="#petal" transform="rotate(180)"/>
          <use href="#petal" transform="rotate(252)"/>
          <use href="#petal" transform="rotate(324)"/>
          <circle r="1" fill="var(--p-100)"/>
        </g>
        <g transform="translate(3,28) scale(0.7)" opacity="0.18" fill="var(--p-600)">
          <use href="#sparkle"/>
        </g>
        <g transform="translate(14,27) scale(0.45)" opacity="0.14" fill="var(--p-300)">
          <use href="#heart"/>
        </g>

        {/* ── Top-center scatter ── */}
        <g transform="translate(38,5) scale(0.55)" opacity="0.20" fill="var(--p-300)">
          <use href="#sparkle"/>
        </g>
        <g transform="translate(50,7) scale(0.38)" opacity="0.16" fill="var(--p-600)">
          <use href="#star"/>
        </g>
        <g transform="translate(62,4) scale(0.48)" opacity="0.19" fill="var(--p-400)">
          <use href="#sparkle"/>
        </g>

        {/* ── Top-right cluster ── */}
        <g transform="translate(91,11)" opacity="0.22" fill="var(--p-600)">
          <use href="#petal" transform="rotate(18)"/>
          <use href="#petal" transform="rotate(90)"/>
          <use href="#petal" transform="rotate(162)"/>
          <use href="#petal" transform="rotate(234)"/>
          <use href="#petal" transform="rotate(306)"/>
          <circle r="1.1" fill="var(--p-200)"/>
        </g>
        <g transform="translate(78,4) scale(0.65)" opacity="0.17" fill="var(--p-400)">
          <use href="#petal" transform="rotate(0)"/>
          <use href="#petal" transform="rotate(72)"/>
          <use href="#petal" transform="rotate(144)"/>
          <use href="#petal" transform="rotate(216)"/>
          <use href="#petal" transform="rotate(288)"/>
          <circle r="1" fill="var(--p-100)"/>
        </g>
        <g transform="translate(97,26) scale(0.65)" opacity="0.18" fill="var(--p-600)">
          <use href="#sparkle"/>
        </g>
        <g transform="translate(83,27) scale(0.5)" opacity="0.15" fill="var(--p-300)">
          <use href="#heart"/>
        </g>

        {/* ── Mid-left ── */}
        <g transform="translate(3,47) scale(0.6)" opacity="0.16" fill="var(--p-600)">
          <use href="#heart"/>
        </g>
        <g transform="translate(4,60) scale(0.5)" opacity="0.14" fill="var(--p-400)">
          <use href="#star"/>
        </g>
        <g transform="translate(2,72) scale(0.45)" opacity="0.13" fill="var(--p-300)">
          <use href="#sparkle"/>
        </g>

        {/* ── Mid-right ── */}
        <g transform="translate(97,44) scale(0.55)" opacity="0.16" fill="var(--p-600)">
          <use href="#heart"/>
        </g>
        <g transform="translate(96,58) scale(0.48)" opacity="0.14" fill="var(--p-400)">
          <use href="#sparkle"/>
        </g>
        <g transform="translate(95,70) scale(0.45)" opacity="0.13" fill="var(--p-300)">
          <use href="#star"/>
        </g>

        {/* ── Bottom cluster ── */}
        <g transform="translate(11,88) scale(0.7)" opacity="0.20" fill="var(--p-600)">
          <use href="#petal" transform="rotate(18)"/>
          <use href="#petal" transform="rotate(90)"/>
          <use href="#petal" transform="rotate(162)"/>
          <use href="#petal" transform="rotate(234)"/>
          <use href="#petal" transform="rotate(306)"/>
          <circle r="1.1" fill="var(--p-200)"/>
        </g>
        <g transform="translate(87,87) scale(0.75)" opacity="0.20" fill="var(--p-400)">
          <use href="#petal" transform="rotate(0)"/>
          <use href="#petal" transform="rotate(72)"/>
          <use href="#petal" transform="rotate(144)"/>
          <use href="#petal" transform="rotate(216)"/>
          <use href="#petal" transform="rotate(288)"/>
          <circle r="1" fill="var(--p-100)"/>
        </g>
        <g transform="translate(38,92) scale(0.5)" opacity="0.16" fill="var(--p-600)">
          <use href="#sparkle"/>
        </g>
        <g transform="translate(50,90) scale(0.55)" opacity="0.15" fill="var(--p-300)">
          <use href="#heart"/>
        </g>
        <g transform="translate(62,93) scale(0.42)" opacity="0.14" fill="var(--p-400)">
          <use href="#star"/>
        </g>

        {/* ── Bottom wave bands ── */}
        <g opacity="0.13">
          <path d="M0 87 Q6.25 83 12.5 87 Q18.75 91 25 87 Q31.25 83 37.5 87 Q43.75 91 50 87 Q56.25 83 62.5 87 Q68.75 91 75 87 Q81.25 83 87.5 87 Q93.75 91 100 87 L100 93 Q93.75 97 87.5 93 Q81.25 89 75 93 Q68.75 97 62.5 93 Q56.25 89 50 93 Q43.75 97 37.5 93 Q31.25 89 25 93 Q18.75 97 12.5 93 Q6.25 89 0 93Z" fill="var(--p-600)" fillOpacity="0.22" />
          <path d="M0 92 Q6.25 88 12.5 92 Q18.75 96 25 92 Q31.25 88 37.5 92 Q43.75 96 50 92 Q56.25 88 62.5 92 Q68.75 96 75 92 Q81.25 88 87.5 92 Q93.75 96 100 92 L100 100 L0 100Z" fill="var(--p-600)" fillOpacity="0.40"/>
          <path d="M0 87 Q6.25 83 12.5 87 Q18.75 91 25 87 Q31.25 83 37.5 87 Q43.75 91 50 87 Q56.25 83 62.5 87 Q68.75 91 75 87 Q81.25 83 87.5 87 Q93.75 91 100 87" stroke="white" strokeOpacity="0.25" strokeWidth="0.4" fill="none"/>
        </g>
      </svg>}

      {/* ── Side Panel Overlay ── */}
      {sideOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-md"
            onClick={() => setSideOpen(false)}
          />

          {/* Panel — pink frosted glass */}
          <div className="relative w-[82%] max-w-[320px] h-full shadow-2xl flex flex-col z-10 overflow-hidden" style={{ background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)' }}>

            {/* Close */}
            <button
              onClick={() => setSideOpen(false)}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white/60 text-gray-500 hover:text-gray-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile header — celadon glaze with crane */}
            <div
              className="relative px-6 pt-10 pb-6 flex-shrink-0 overflow-hidden"
              style={{
                background: `
                  radial-gradient(ellipse at 22% 20%, rgba(255,255,255,0.82) 0%, rgba(224,242,238,0.4) 30%, transparent 54%),
                  radial-gradient(ellipse at 76% 82%, color-mix(in srgb, var(--p-300) 28%, transparent) 0%, transparent 50%),
                  linear-gradient(148deg, var(--p-100) 0%, var(--p-200) 30%, var(--p-300) 62%, var(--p-100) 100%)
                `,
              }}
            >
              {/* Subtle crane motif */}
              <svg className="absolute right-2 top-3 w-24 h-20 pointer-events-none" viewBox="0 0 100 84" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.2 }}>
                <ellipse cx="52" cy="50" rx="20" ry="7" transform="rotate(-10 52 50)" fill="rgba(255,255,255,1)"/>
                <path d="M33 52 C38 34 53 28 67 46" fill="rgba(255,255,255,0.8)"/>
                <path d="M33 52 C38 34 55 26 67 46" stroke="rgba(255,255,255,0.9)" strokeWidth="0.8" fill="none"/>
                <path d="M67 46 C70 38 72 30 74 23" stroke="rgba(255,255,255,1)" strokeWidth="3" strokeLinecap="round"/>
                <ellipse cx="75" cy="19" rx="5.5" ry="4.5" fill="rgba(255,255,255,1)"/>
                <ellipse cx="76" cy="14.5" rx="3" ry="1.8" fill="rgba(220,80,70,0.75)"/>
                <circle cx="77.5" cy="19.5" r="1.5" fill="rgba(30,80,76,0.7)"/>
                <path d="M80 18 L90 15" stroke="rgba(255,255,255,0.9)" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M33 55 C24 59 15 63 8 70" stroke="rgba(255,255,255,0.8)" strokeWidth="2.2" strokeLinecap="round"/>
                <path d="M34 58 C26 61 18 62 11 64" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M33 52 C40 64 54 66 66 56" fill="rgba(255,255,255,0.4)"/>
                <path d="M46 57 L44 72 M55 58 L53 73" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M44 72 L39 76 M44 72 L44 78 M44 72 L49 76" stroke="rgba(255,255,255,0.6)" strokeWidth="1" strokeLinecap="round"/>
              </svg>

              {/* App identity */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/60 shadow-sm flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-6 h-6 text-primary-700" />
                </div>
                <div>
                  <div className="logo-serif text-primary-900 text-base">나랏말</div>
                  <div className="text-primary-700 text-[11px] mt-0.5">국어 임용 스터디</div>
                </div>
              </div>

              {/* User card */}
              <div className="bg-white/50 rounded-2xl px-4 py-3.5 space-y-2.5 shadow-sm" style={{ border: '1px solid rgba(255,255,255,0.6)' }}>
                <div className="flex items-center gap-3">
                  <Avatar user={currentUser} size="md" />
                  <div className="min-w-0">
                    <NameWithCrown name={currentUser.username} className="text-sm font-bold text-primary-900" />
                    <span className="text-[11px] text-primary-600">{roleLabel}</span>
                  </div>
                </div>
                {currentUser.resolution && (
                  <p className="text-[11px] text-primary-700 leading-relaxed italic border-t border-primary-100 pt-2.5">
                    "{currentUser.resolution}"
                  </p>
                )}
              </div>
            </div>

            {/* Menu items */}
            <div className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
              {MENU_TABS.filter(tab => {
                const isPriv = currentUser.role === 'admin' || currentUser.role === 'subadmin';
                if (tab.adminOnly && !isPriv) return false;
                if (tab.treasurerVisible && !isPriv && !currentUser.isTreasurer) return false;
                if (tab.ownerOnly && currentUser.username !== '서연') return false;
                return true;
              }).map(tab => {
                const Icon = tab.icon;
                const count = tab.id === 'resource' ? pendingCount : 0;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleMenuNav(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all ${
                      isActive ? 'text-primary-800 shadow-sm' : 'text-gray-600 hover:bg-white/45'
                    }`}
                    style={isActive ? {
                      background: 'rgba(255,255,255,0.72)',
                      border: '1px solid var(--theme-border-tint)',
                      boxShadow: '0 1px 6px rgba(0,0,0,0.06), 0 0 0 1px rgba(255,255,255,0.5) inset',
                    } : {}}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all`}
                      style={isActive ? {
                        background: 'linear-gradient(135deg, var(--theme-grad-from) 0%, var(--theme-grad-to) 100%)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                      } : { background: 'rgba(255,255,255,0.55)' }}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : tab.iconColor}`} />
                    </div>
                    <span className={`flex-1 text-left text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {tab.label}
                    </span>
                    {count > 0 && (
                      <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom: refresh + logout */}
            <div className="flex-shrink-0 border-t border-white/40 px-4 py-3 space-y-0.5">
              <button
                onClick={handleRefresh}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:bg-white/60 transition text-sm font-medium"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-primary-500' : ''}`} />
                새로고침
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-red-500 hover:bg-white/60 transition text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                로그아웃
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-10" style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid var(--theme-border-tint)', boxShadow: '0 1px 16px rgba(0,0,0,0.04)' }}>
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">

          {/* Left: hamburger */}
          <button
            onClick={() => setSideOpen(true)}
            className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition flex-shrink-0"
          >
            <Menu className="w-5 h-5" />
            {(isMenuTab(activeTab) || pendingCount > 0) && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            )}
          </button>

          {/* Center: logo + quote */}
          <div className="flex-1 flex flex-col items-center min-w-0">
            <AppLogo className="h-6" />
            <p className="text-[9px] text-primary-400 italic mt-0.5 truncate max-w-full leading-none">
              {dailyQuote}
            </p>
          </div>

          {/* Right: bell + avatar */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Notification bell */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => {
                  setShowNotifPanel(v => !v);
                  if (!showNotifPanel && notifications.some(n => !n.read)) {
                    markAllNotificationsRead(notifications);
                  }
                }}
                className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition"
              >
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {showNotifPanel && (
                <div className="fixed right-2 top-14 w-[min(288px,calc(100vw-16px))] bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
                    <p className="text-xs font-bold text-gray-700">알림</p>
                    {notifications.length > 0 && (
                      <button
                        onClick={() => markAllNotificationsRead(notifications)}
                        className="text-[10px] text-primary-500 hover:text-primary-700 font-medium"
                      >
                        모두 읽음
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-8">알림이 없습니다</p>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-gray-50 last:border-0 ${!n.read ? 'bg-primary-50' : ''}`}
                        >
                          <p className="text-xs font-semibold text-gray-800">{n.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{n.body}</p>
                          <p className="text-[10px] text-gray-300 mt-1">{new Date(n.createdAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Avatar user={currentUser} size="sm" />
            <NameWithCrown name={currentUser.username} className="text-sm font-semibold text-gray-700" />
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="max-w-2xl mx-auto px-4 py-4" style={{ position: 'relative', zIndex: 1 }}>

        {/* Menu tab content */}
        {isMenuTab(activeTab) ? (
          <>
            <button
              onClick={() => handleMainNav('study')}
              className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-800 transition font-medium mb-4 px-3 py-1.5 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.55)', border: '1px solid var(--theme-border-tint)' }}
            >
              <ChevronLeft className="w-4 h-4" />
              로비로 돌아가기
            </button>
            <div key={refreshKey} className="jade-enter">
              {activeTab === 'qna'        && <QnATab currentUser={currentUser} />}
              {activeTab === 'calendar'   && <CalendarTab currentUser={currentUser} />}
              {activeTab === 'attendance' && <AttendanceTab currentUser={currentUser} />}
              {activeTab === 'resource'   && <ResourceTab currentUser={currentUser} />}
              {activeTab === 'member'     && <MemberTab currentUser={currentUser} />}
              {activeTab === 'vacation'   && <VacationRequestTab currentUser={currentUser} />}
              {activeTab === 'vaclist'    && <VacationListTab />}
              {activeTab === 'messages'   && <MessagesTab currentUser={currentUser} />}
              {activeTab === 'library'    && <LibraryTab currentUser={currentUser} />}
              {activeTab === 'curriculum' && <CurriculumTab currentUser={currentUser} />}
              {activeTab === 'edu'        && <EduTab currentUser={currentUser} />}
              {activeTab === 'medieval'    && <MedievalTab currentUser={currentUser} />}
              {activeTab === 'examperiod' && <ExamPeriodTab currentUser={currentUser} />}
              {activeTab === 'adminmanual' && <AdminManualTab />}
              {activeTab === 'meeting'    && <MeetingTab currentUser={currentUser} />}
              {activeTab === 'assistant'  && currentUser.username === '서연' && <AssistantTab currentUser={currentUser} />}
              {activeTab === 'tutorial'   && <TutorialTab />}
              {activeTab === 'settings'   && (
                <SettingsTab
                  currentUser={currentUser}
                  onUserUpdate={user => { setCurrentUser(user); }}
                  onLogout={handleLogout}
                />
              )}
            </div>
          </>

        /* Main tab content */
        ) : (
          <>
            <VenueReminderBanner currentUser={currentUser} />
            <AnnouncementBar currentUser={currentUser} />
            <LocationNoticeBar currentUser={currentUser} />
            {/* D-day 카드 */}
            {(() => {
              const target = new Date(2028, 10, 25); // 2028-11-25 (month 0-indexed)
              const now = new Date();
              const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
              const diff = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              const label = diff > 0 ? `D-${diff}` : diff === 0 ? 'D-Day' : `D+${Math.abs(diff)}`;
              return (
                <div className="mb-3 flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🎯</span>
                    <div>
                      <p className="text-xs text-gray-400 leading-none mb-0.5">임용</p>
                      <p className="text-[11px] text-gray-400">2028. 11. 25.</p>
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold" style={{ color: 'var(--p-500)' }}>{label}</span>
                </div>
              );
            })()}
            <DailyVocab date={date} />
            {currentUser && (
              <div className="mb-3">
                <CLCDeadlineList uid={currentUser.id} />
              </div>
            )}
            <div className="flex gap-2 mb-3">
              <a
                href="https://drive.google.com/drive/folders/1glzn6syR6vLhlE7TpsbRJHgrRBGtbTF1?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center gap-2 px-3 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                  <span className="text-base">📂</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800">과제 자료</p>
                  <p className="text-[11px] text-gray-400 truncate">Google Drive</p>
                </div>
              </a>
              <a
                href="https://drive.google.com/drive/folders/17YVOp3dyqZn5yIbeiBcvjS4etZuLld6s?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center gap-2 px-3 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition"
              >
                <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
                  <span className="text-base">📋</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800">임용 기출</p>
                  <p className="text-[11px] text-gray-400 truncate">Google Drive</p>
                </div>
              </a>
            </div>
            {currentUser && <StudyRoomPanel currentUser={currentUser} />}
{activeTab === 'study' && (
              <DateNavigator date={date} onChange={setDate} />
            )}

            {/* Main tab bar */}
            <div className="flex gap-0.5 mb-4 p-1 rounded-xl overflow-x-auto" style={{ background: 'rgba(255,255,255,0.45)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.55)' }}>
              {MAIN_TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleMainNav(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1 py-2 text-[11px] rounded-lg transition-all font-medium whitespace-nowrap min-w-0 ${
                      activeTab === tab.id ? 'tab-active' : 'tab-inactive'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div key={activeTab} className="jade-enter">
              {activeTab === 'study'       && <StudyTab date={date} currentUser={currentUser} isExamPeriod={isExamPeriodActive} />}
              {activeTab === 'personal'    && <PersonalStudyTab date={date} currentUser={currentUser} />}
              {activeTab === 'fine'        && <FineTab currentUser={currentUser} />}
              {activeTab === 'wallet'      && <WalletTab currentUser={currentUser} />}
              {activeTab === 'qna'         && <QnATab currentUser={currentUser} />}
              {activeTab === 'calendar'    && <CalendarTab currentUser={currentUser} />}
              {activeTab === 'assignment'  && <AssignmentTab currentUser={currentUser} isExamPeriod={isExamPeriodActive} />}
              {activeTab === 'vocab_study' && <VocabStudyTab />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
