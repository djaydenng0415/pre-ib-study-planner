import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Layers,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Edit3,
  X,
  AlertCircle,
  Check,
  LayoutDashboard,
  ClipboardList,
  FileCheck2,
  Timer,
  ArrowRight,
  ArrowLeft,
  Award,
  SlidersHorizontal,
  HelpCircle
} from 'lucide-react';

// ============================================================================
// UTILITY FUNCTIONS & CONSTANTS
// ============================================================================

const STORAGE_KEYS = {
  ONBOARDED: 'preib_planner_onboarded_v4',
  TUTORIAL_SEEN: 'preib_planner_tutorial_seen_v4',
  PROFILE: 'preib_planner_profile_v4',
  SUBJECTS: 'preib_planner_subjects_v4',
  HOMEWORK: 'preib_planner_homework_v4',
  EXAMS: 'preib_planner_exams_v4',
  REFLECTION: 'preib_planner_reflection_v4',
  THEME: 'preib_planner_theme_v4',
  POMO_SESSIONS: 'preib_planner_pomo_sessions_v4',
};

const SUBJECT_COLORS = [
  {
    id: 'blue',
    name: 'Sky Blue',
    badgeLight: 'bg-sky-100 text-sky-800 border-sky-200',
    badgeDark: 'dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/60',
    dot: 'bg-sky-500',
  },
  {
    id: 'purple',
    name: 'Lavender',
    badgeLight: 'bg-purple-100 text-purple-800 border-purple-200',
    badgeDark: 'dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800/60',
    dot: 'bg-purple-500',
  },
  {
    id: 'emerald',
    name: 'Mint Green',
    badgeLight: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    badgeDark: 'dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  {
    id: 'amber',
    name: 'Warm Amber',
    badgeLight: 'bg-amber-100 text-amber-800 border-amber-200',
    badgeDark: 'dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  {
    id: 'rose',
    name: 'Soft Rose',
    badgeLight: 'bg-rose-100 text-rose-800 border-rose-200',
    badgeDark: 'dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/60',
    dot: 'bg-rose-500',
  },
  {
    id: 'indigo',
    name: 'Indigo',
    badgeLight: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    badgeDark: 'dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/60',
    dot: 'bg-indigo-500',
  },
  {
    id: 'teal',
    name: 'Teal',
    badgeLight: 'bg-teal-100 text-teal-800 border-teal-200',
    badgeDark: 'dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800/60',
    dot: 'bg-teal-500',
  },
  {
    id: 'orange',
    name: 'Peach',
    badgeLight: 'bg-orange-100 text-orange-800 border-orange-200',
    badgeDark: 'dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800/60',
    dot: 'bg-orange-500',
  },
];

const REQUIRED_SUBJECTS = [
  { id: 'subj-chi', name: 'Chinese', colorId: 'rose' },
  { id: 'subj-eng', name: 'English', colorId: 'purple' },
  { id: 'subj-math', name: 'Math', colorId: 'blue' },
];

const CAS_SUBJECT = { id: 'subj-cas', name: 'CAS', colorId: 'emerald' };

const ELECTIVE_SUBJECTS = [
  { id: 'subj-phys', name: 'Physics', colorId: 'indigo', category: 'science', defaultSelected: true },
  { id: 'subj-chem', name: 'Chemistry', colorId: 'teal', category: 'science', defaultSelected: true },
  { id: 'subj-bio', name: 'Biology', colorId: 'emerald', category: 'science', defaultSelected: false },
  { id: 'subj-econ', name: 'Economics', colorId: 'amber', category: 'humanities', defaultSelected: true },
  { id: 'subj-hist', name: 'History', colorId: 'orange', category: 'humanities', defaultSelected: false },
  { id: 'subj-psych', name: 'Psychology', colorId: 'purple', category: 'humanities', defaultSelected: false },
  { id: 'subj-ess', name: 'ESS', colorId: 'teal', category: 'both', defaultSelected: false },
];

const validateElectiveSelection = (selectedElectives) => {
  const total = selectedElectives.length;
  const pureSciences = selectedElectives.filter((s) => s.category === 'science').length;
  const pureHumanities = selectedElectives.filter((s) => s.category === 'humanities').length;
  const essCount = selectedElectives.filter((s) => s.category === 'both').length;

  if (total < 3) {
    return {
      isValid: false,
      statusText: `${total}/3 electives selected`,
    };
  }

  if (pureSciences > 2) {
    return {
      isValid: false,
      statusText: 'Pick at least 1 Humanities (max 2 Sciences)',
    };
  }

  if (pureHumanities > 2) {
    return {
      isValid: false,
      statusText: 'Pick at least 1 Science (max 2 Humanities)',
    };
  }

  if (essCount === 1 && pureSciences === 1 && pureHumanities === 1) {
    return {
      isValid: true,
      statusText: 'Valid (ESS counts as Science or Humanities)',
    };
  }

  const finalSciences = pureSciences === 2 ? 2 : pureSciences + essCount;
  const finalHumanities = pureHumanities === 2 ? 2 : pureHumanities + essCount;
  return {
    isValid: true,
    statusText: `${finalSciences} Science${finalSciences > 1 ? 's' : ''} • ${finalHumanities} Humanities`,
  };
};

const TERM_MODES = ['First Term', 'Second Term'];
const FOCUS_DURATIONS = [15, 25, 45];

const TUTORIAL_STEPS = [
  {
    id: 'overview',
    tab: 'overview',
    title: 'Weekly Snapshot',
    description:
      'Tasks/Exams This Week automatically gathers every homework, CAS item, and exam due within the next 7 days.',
    actionHint: 'Click any card here later to jump straight to that tab.',
    interactiveKey: null,
  },
  {
    id: 'homework',
    tab: 'homework',
    title: 'Homework, Projects & CAS',
    description:
      'Keep daily assignments separate from exam prep. Filter by subject or log CAS activities in one clean list.',
    actionHint: 'Try it: Check off a task or click "+ Add Homework".',
    interactiveKey: 'homework',
  },
  {
    id: 'exams',
    tab: 'exams',
    title: 'Tests & Auto-Revision Chunker',
    description:
      'Schedule upcoming tests and break revision into 7-day, 3-day, and 1-day checkpoints inside each exam card.',
    actionHint: 'Try it: Click "Generate Study Checkpoints" on an exam card.',
    interactiveKey: 'exams',
  },
  {
    id: 'focus',
    tab: 'focus',
    title: 'Pomodoro Focus Timer',
    description:
      'Pick any active homework item or exam revision checkpoint and run a timed focus block without distractions.',
    actionHint: 'Try it: Select a task under "Focusing on" or press Start.',
    interactiveKey: 'focus',
  },
  {
    id: 'reflect',
    tab: 'reflect',
    title: 'Weekly Check-In & Subjects',
    description:
      'Jot down quick weekly reflections (great prep for IB CAS!) and edit your subjects or re-run setup anytime.',
    actionHint: 'You can replay this interactive tour anytime from the top bar.',
    interactiveKey: null,
  },
];

const HOMEWORK_TYPES = ['Homework', 'Project', 'Extracurricular/CAS'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const getRelativeDateString = (daysOffset) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getOffsetDateFromTarget = (baseDateStr, daysBefore) => {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - daysBefore);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const finalDate = date < today ? today : date;
  const fy = finalDate.getFullYear();
  const fm = String(finalDate.getMonth() + 1).padStart(2, '0');
  const fd = String(finalDate.getDate()).padStart(2, '0');
  return `${fy}-${fm}-${fd}`;
};

const getDaysFromToday = (dateString) => {
  if (!dateString) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateString.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

const formatReadableDate = (dateString) => {
  if (!dateString) return 'No date';
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const getCountdownInfo = (dateString) => {
  const diff = getDaysFromToday(dateString);
  if (diff < 0) {
    return {
      label: diff === -1 ? '1 day overdue' : `${Math.abs(diff)} days overdue`,
      badgeClass: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/80 dark:text-red-300 dark:border-red-800/70',
    };
  }
  if (diff === 0) {
    return {
      label: 'Today',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-700/70',
    };
  }
  if (diff === 1) {
    return {
      label: 'Tomorrow',
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800/70',
    };
  }
  return {
    label: `In ${diff} days`,
    badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  };
};

// Dynamic Sample Data Generator mapped to chosen subjects
const generateStarterData = (selectedSubjects) => {
  const chiSubj = selectedSubjects.find((s) => s.id === 'subj-chi') || selectedSubjects[0];
  const engSubj = selectedSubjects.find((s) => s.id === 'subj-eng') || selectedSubjects[1] || chiSubj;
  const mathSubj = selectedSubjects.find((s) => s.id === 'subj-math') || selectedSubjects[2] || chiSubj;
  const casSubj = selectedSubjects.find((s) => s.id === 'subj-cas') || CAS_SUBJECT;
  const elec1 = selectedSubjects[3] || mathSubj;
  const elec2 = selectedSubjects[4] || engSubj;

  const homework = [
    {
      id: `hw-${Date.now()}-1`,
      title: `${engSubj.name} Analytical Essay Outline`,
      subjectId: engSubj.id,
      type: 'Project',
      dueDate: getRelativeDateString(2),
      priority: 'High',
      completed: false,
      isDemo: true,
    },
    {
      id: `hw-${Date.now()}-2`,
      title: `${elec1.name} Chapter Worksheet & Reading Notes`,
      subjectId: elec1.id,
      type: 'Homework',
      dueDate: getRelativeDateString(1),
      priority: 'Medium',
      completed: false,
      isDemo: true,
    },
    {
      id: `hw-${Date.now()}-3`,
      title: 'CAS Activity Proposal & Reflection Log',
      subjectId: casSubj.id,
      type: 'Extracurricular/CAS',
      dueDate: getRelativeDateString(4),
      priority: 'Medium',
      completed: false,
      isDemo: true,
    },
    {
      id: `hw-${Date.now()}-4`,
      title: `${chiSubj.name} Reading Comprehension & Vocabulary Log`,
      subjectId: chiSubj.id,
      type: 'Homework',
      dueDate: getRelativeDateString(5),
      priority: 'Low',
      completed: true,
      isDemo: true,
    },
  ];

  const exam1Date = getRelativeDateString(4);
  const exam2Date = getRelativeDateString(9);

  const exams = [
    {
      id: `exam-${Date.now()}-1`,
      title: `${mathSubj.name} Unit Assessment`,
      subjectId: mathSubj.id,
      examDate: exam1Date,
      notes: 'Review class worksheets & practice questions.',
      completed: false,
      isDemo: true,
      checkpoints: [
        {
          id: `cp-${Date.now()}-1`,
          label: '7 days before: Review notes & key formulas',
          targetDate: getOffsetDateFromTarget(exam1Date, 7),
          completed: true,
        },
        {
          id: `cp-${Date.now()}-2`,
          label: '3 days before: Practice past questions',
          targetDate: getOffsetDateFromTarget(exam1Date, 3),
          completed: false,
        },
        {
          id: `cp-${Date.now()}-3`,
          label: '1 day before: Final recap',
          targetDate: getOffsetDateFromTarget(exam1Date, 1),
          completed: false,
        },
      ],
    },
    {
      id: `exam-${Date.now()}-2`,
      title: `${elec2.name} Topic Quiz`,
      subjectId: elec2.id,
      examDate: exam2Date,
      notes: '',
      completed: false,
      isDemo: true,
      checkpoints: [],
    },
  ];

  return { homework, exams };
};

// Custom Geometric Brand Logo for Pre-IB Planner
const BrandLogo = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="preibLogoBg" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F46E5" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
    </defs>
    {/* Rounded Squircle Base */}
    <rect width="40" height="40" rx="11" fill="url(#preibLogoBg)" />
    <rect
      x="0.75"
      y="0.75"
      width="38.5"
      height="38.5"
      rx="10.25"
      stroke="white"
      strokeOpacity="0.14"
      strokeWidth="1.5"
    />
    {/* Planner Card */}
    <rect x="9.5" y="9.5" width="21" height="21" rx="4.5" fill="white" fillOpacity="0.96" />
    {/* Top Header Strip */}
    <path
      d="M9.5 14C9.5 11.5147 11.5147 9.5 14 9.5H26C28.4853 9.5 30.5 11.5147 30.5 14V15.5H9.5V14Z"
      fill="#C7D2FE"
    />
    {/* Amber Bookmark Ribbon */}
    <path d="M23.5 9.5H27.5V17.5L25.5 16L23.5 17.5V9.5Z" fill="#F59E0B" />
    {/* Checkmark & Task Lines */}
    <path
      d="M13.5 20.5L15.2 22.2L18.5 18.8"
      stroke="#4F46E5"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="20.5" y="19.7" width="6.5" height="1.8" rx="0.9" fill="#6366F1" fillOpacity="0.55" />
    <circle cx="15" cy="26" r="1.3" fill="#10B981" />
    <rect x="18.2" y="25.1" width="8.8" height="1.8" rx="0.9" fill="#94A3B8" fillOpacity="0.6" />
  </svg>
);

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // --- Onboarding & Profile State ---
  const [isOnboarded, setIsOnboarded] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ONBOARDED);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : { name: 'Student', termMode: 'First Term', defaultFocusMins: 25 };
    } catch {
      return { name: 'Student', termMode: 'First Term', defaultFocusMins: 25 };
    }
  });

  // Onboarding Wizard Local State
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [setupName, setSetupName] = useState('');
  const [setupTerm, setSetupTerm] = useState('First Term');
  const [setupElectives, setSetupElectives] = useState(() =>
    ELECTIVE_SUBJECTS.filter((s) => s.defaultSelected)
  );
  const [setupFocusMins, setSetupFocusMins] = useState(25);

  // --- Navigation Tab State ---
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'homework' | 'exams' | 'focus' | 'reflect'

  // --- Interactive Tutorial State ---
  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const [tutorialActionDone, setTutorialActionDone] = useState({
    homework: false,
    exams: false,
    focus: false,
  });

  // --- Theme State ---
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved !== null) return JSON.parse(saved);
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(darkMode));
    } catch (e) {
      console.error('Failed to save theme', e);
    }
  }, [darkMode]);

  // --- Subjects State ---
  const [subjects, setSubjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasCas = parsed.some(
          (s) => s.id === CAS_SUBJECT.id || s.name.trim().toLowerCase() === 'cas'
        );
        return hasCas ? parsed : [...parsed, CAS_SUBJECT];
      }
      return parsed;
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    } catch (e) {
      console.error('Failed to save subjects', e);
    }
  }, [subjects]);

  // --- Homework State (Strictly separate from Exams) ---
  const [homeworkList, setHomeworkList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HOMEWORK);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HOMEWORK, JSON.stringify(homeworkList));
    } catch (e) {
      console.error('Failed to save homework', e);
    }
  }, [homeworkList]);

  // --- Exams State (Dedicated with nested revision checkpoints) ---
  const [examsList, setExamsList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXAMS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(examsList));
    } catch (e) {
      console.error('Failed to save exams', e);
    }
  }, [examsList]);

  // --- Weekly Reflection State ---
  const [reflection, setReflection] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REFLECTION);
      return saved ? JSON.parse(saved) : { wentWell: '', nextWeekFocus: '' };
    } catch {
      return { wentWell: '', nextWeekFocus: '' };
    }
  });
  const [reflectionStatus, setReflectionStatus] = useState('Saved');

  useEffect(() => {
    setReflectionStatus('Saving...');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.REFLECTION, JSON.stringify(reflection));
        setReflectionStatus('Saved');
      } catch (e) {
        console.error('Failed to save reflection', e);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [reflection]);

  // --- Pomodoro Timer State ---
  const [pomoMode, setPomoMode] = useState('focus'); // 'focus' | 'shortBreak'
  const [focusDurationMins, setFocusDurationMins] = useState(() => profile.defaultFocusMins || 25);
  const [secondsLeft, setSecondsLeft] = useState(() => (profile.defaultFocusMins || 25) * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [selectedFocusTarget, setSelectedFocusTarget] = useState('');
  const [completedSessions, setCompletedSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POMO_SESSIONS);
      return saved ? JSON.parse(saved) : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.POMO_SESSIONS, JSON.stringify(completedSessions));
    } catch (e) {
      console.error('Failed to save sessions', e);
    }
  }, [completedSessions]);

  useEffect(() => {
    let interval = null;
    if (isTimerRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (pomoMode === 'focus') {
        setCompletedSessions((prev) => prev + 1);
        showToast('Focus session complete! +1 session logged.');
      } else {
        showToast('Break finished! Ready for the next study block?');
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, secondsLeft, pomoMode]);

  const handleSwitchPomoMode = (modeKey, customFocusMins = focusDurationMins) => {
    setIsTimerRunning(false);
    setPomoMode(modeKey);
    if (modeKey === 'focus') {
      setFocusDurationMins(customFocusMins);
      setSecondsLeft(customFocusMins * 60);
    } else {
      setSecondsLeft(5 * 60);
    }
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(pomoMode === 'focus' ? focusDurationMins * 60 : 5 * 60);
  };

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const pomoTotalSeconds = (pomoMode === 'focus' ? focusDurationMins : 5) * 60;
  const pomoProgressPercent = ((pomoTotalSeconds - secondsLeft) / pomoTotalSeconds) * 100;

  // --- UI & Form States ---
  const [toastMessage, setToastMessage] = useState(null);
  const [confirmClearModal, setConfirmClearModal] = useState(false);

  // Homework Tab Filters & Form
  const [hwSubjectFilter, setHwSubjectFilter] = useState('ALL');
  const [hwStatusFilter, setHwStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'COMPLETED'
  const [isHwFormOpen, setIsHwFormOpen] = useState(false);
  const [editingHwId, setEditingHwId] = useState(null);
  const [hwForm, setHwForm] = useState({
    title: '',
    subjectId: '',
    type: 'Homework',
    dueDate: getRelativeDateString(2),
    priority: 'Medium',
  });

  // Exams Tab Form
  const [isExamFormOpen, setIsExamFormOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [examForm, setExamForm] = useState({
    title: '',
    subjectId: '',
    examDate: getRelativeDateString(7),
    notes: '',
  });

  // Subject Manager Form
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState(SUBJECT_COLORS[0].id);
  const [editingSubjectId, setEditingSubjectId] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  // --- Derived Data ---
  const subjectMap = useMemo(() => {
    const map = {};
    subjects.forEach((s) => {
      const colorObj = SUBJECT_COLORS.find((c) => c.id === s.colorId) || SUBJECT_COLORS[0];
      map[s.id] = { ...s, colorObj };
    });
    return map;
  }, [subjects]);

  // Tasks/Exams This Week (All uncompleted Homework, Projects, CAS, and Exams due within 7 days)
  const thisWeekItems = useMemo(() => {
    const weeklyExams = examsList
      .filter((ex) => !ex.completed && getDaysFromToday(ex.examDate) <= 7)
      .map((ex) => ({
        id: ex.id,
        kind: 'exam',
        title: ex.title,
        subjectId: ex.subjectId,
        date: ex.examDate,
        typeLabel: 'Exam',
      }));

    const weeklyHw = homeworkList
      .filter((hw) => !hw.completed && getDaysFromToday(hw.dueDate) <= 7)
      .map((hw) => ({
        id: hw.id,
        kind: 'homework',
        title: hw.title,
        subjectId: hw.subjectId,
        date: hw.dueDate,
        typeLabel: hw.type === 'Extracurricular/CAS' ? 'CAS' : hw.type,
      }));

    return [...weeklyExams, ...weeklyHw].sort(
      (a, b) => getDaysFromToday(a.date) - getDaysFromToday(b.date)
    );
  }, [examsList, homeworkList]);

  // Filtered Homework List
  const filteredHomework = useMemo(() => {
    return homeworkList
      .filter((hw) => {
        if (hwSubjectFilter !== 'ALL' && hw.subjectId !== hwSubjectFilter) return false;
        if (hwStatusFilter === 'ACTIVE' && hw.completed) return false;
        if (hwStatusFilter === 'COMPLETED' && !hw.completed) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return getDaysFromToday(a.dueDate) - getDaysFromToday(b.dueDate);
      });
  }, [homeworkList, hwSubjectFilter, hwStatusFilter]);

  // Sorted Exams List
  const sortedExams = useMemo(() => {
    return [...examsList].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return getDaysFromToday(a.examDate) - getDaysFromToday(b.examDate);
    });
  }, [examsList]);

  // Focus Timer Dropdown Options (Active Homework + Active Exam Revision Checkpoints)
  const focusableOptions = useMemo(() => {
    const hwOpts = homeworkList
      .filter((hw) => !hw.completed)
      .map((hw) => ({
        value: `hw:${hw.id}`,
        label: `[${hw.type}] ${hw.title}`,
      }));

    const cpOpts = [];
    examsList
      .filter((ex) => !ex.completed)
      .forEach((ex) => {
        if (ex.checkpoints && ex.checkpoints.length > 0) {
          ex.checkpoints
            .filter((cp) => !cp.completed)
            .forEach((cp) => {
              cpOpts.push({
                value: `cp:${ex.id}:${cp.id}`,
                label: `[Exam Prep: ${ex.title}] ${cp.label}`,
              });
            });
        } else {
          cpOpts.push({
            value: `ex:${ex.id}`,
            label: `[Exam Study] ${ex.title}`,
          });
        }
      });

    return { hwOpts, cpOpts };
  }, [homeworkList, examsList]);

  // Stats for Overview
  const activeHwCount = homeworkList.filter((h) => !h.completed).length;
  const completedHwCount = homeworkList.filter((h) => h.completed).length;
  const upcomingExamsCount = examsList.filter((e) => !e.completed).length;
  const hasAnyData = homeworkList.length > 0 || examsList.length > 0;
  const hasDemoData =
    homeworkList.some((h) => h.isDemo) || examsList.some((e) => e.isDemo);

  // ==========================================================================
  // ONBOARDING ACTIONS
  // ==========================================================================

  const toggleSetupElective = (elective) => {
    setSetupElectives((prev) => {
      const exists = prev.some((s) => s.id === elective.id);
      if (exists) {
        return prev.filter((s) => s.id !== elective.id);
      }
      if (prev.length >= 3) {
        showToast('Max 3 electives — unselect one first');
        return prev;
      }
      return [...prev, elective];
    });
  };

  const completeOnboarding = (withSampleData) => {
    const validation = validateElectiveSelection(setupElectives);
    if (!validation.isValid) return;

    const finalSubjects = [
      ...REQUIRED_SUBJECTS,
      ...setupElectives.map(({ id, name, colorId }) => ({ id, name, colorId })),
      CAS_SUBJECT,
    ];

    const cleanProfile = {
      name: setupName.trim() || 'Student',
      termMode: setupTerm,
      defaultFocusMins: setupFocusMins,
    };

    setProfile(cleanProfile);
    setSubjects(finalSubjects);
    setFocusDurationMins(setupFocusMins);
    setPomoMode('focus');
    setSecondsLeft(setupFocusMins * 60);
    setIsTimerRunning(false);

    if (withSampleData) {
      const starter = generateStarterData(finalSubjects);
      setHomeworkList(starter.homework);
      setExamsList(starter.exams);
    } else {
      setHomeworkList([]);
      setExamsList([]);
    }

    setIsOnboarded(true);
    setActiveTab('overview');
    try {
      localStorage.setItem(STORAGE_KEYS.ONBOARDED, JSON.stringify(true));
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(cleanProfile));
    } catch (e) {
      console.error('Failed to save onboarding state', e);
    }

    // Launch interactive walkthrough on first-time setup completion
    const hasSeenTutorial = (() => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.TUTORIAL_SEEN) || 'false');
      } catch {
        return false;
      }
    })();

    if (!hasSeenTutorial) {
      setTutorialStepIndex(0);
      setTutorialActionDone({ homework: false, exams: false, focus: false });
      setTutorialActive(true);
    }
  };

  const startTutorial = () => {
    if (homeworkList.length === 0 && examsList.length === 0 && subjects.length > 0) {
      const starter = generateStarterData(subjects);
      setHomeworkList(starter.homework);
      setExamsList(starter.exams);
    }
    setTutorialStepIndex(0);
    setTutorialActionDone({ homework: false, exams: false, focus: false });
    setActiveTab(TUTORIAL_STEPS[0].tab);
    setTutorialActive(true);
  };

  const goToTutorialStep = (nextIndex) => {
    const clamped = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, nextIndex));
    setTutorialStepIndex(clamped);
    setActiveTab(TUTORIAL_STEPS[clamped].tab);
  };

  const closeTutorial = (completed = false) => {
    setTutorialActive(false);
    // Erase all demo items once the tour finishes or is dismissed
    setHomeworkList((prev) => prev.filter((item) => !item.isDemo));
    setExamsList((prev) => prev.filter((item) => !item.isDemo));
    setSelectedFocusTarget('');
    setActiveTab('overview');
    showToast(
      completed
        ? 'Tour complete! Demo data cleared — ready for your schedule.'
        : 'Demo data cleared — ready for your schedule.'
    );
    try {
      localStorage.setItem(STORAGE_KEYS.TUTORIAL_SEEN, JSON.stringify(true));
    } catch (e) {
      console.error('Failed to save tutorial state', e);
    }
  };

  const handleRerunSetup = () => {
    setSetupName(profile.name === 'Student' ? '' : profile.name);
    setSetupTerm(TERM_MODES.includes(profile.termMode) ? profile.termMode : 'First Term');

    const matchedElectives = ELECTIVE_SUBJECTS.filter((el) =>
      subjects.some((s) => s.id === el.id || s.name.toLowerCase() === el.name.toLowerCase())
    );
    setSetupElectives(
      matchedElectives.length > 0
        ? matchedElectives.slice(0, 3)
        : ELECTIVE_SUBJECTS.filter((s) => s.defaultSelected)
    );
    setSetupFocusMins(profile.defaultFocusMins || 25);
    setOnboardingStep(1);
    setIsOnboarded(false);
    try {
      localStorage.setItem(STORAGE_KEYS.ONBOARDED, JSON.stringify(false));
    } catch (e) {
      console.error('Failed to reset onboarding flag', e);
    }
  };

  const openNewHwForm = () => {
    setEditingHwId(null);
    setHwForm({
      title: '',
      subjectId: subjects[0]?.id || '',
      type: 'Homework',
      dueDate: getRelativeDateString(2),
      priority: 'Medium',
    });
    setIsHwFormOpen(true);
  };

  const openEditHwForm = (hw) => {
    setEditingHwId(hw.id);
    setHwForm({
      title: hw.title,
      subjectId: hw.subjectId,
      type: hw.type,
      dueDate: hw.dueDate,
      priority: hw.priority,
    });
    setIsHwFormOpen(true);
  };

  const handleSaveHomework = (e) => {
    e.preventDefault();
    if (!hwForm.title.trim()) return;

    if (editingHwId) {
      setHomeworkList((prev) =>
        prev.map((item) =>
          item.id === editingHwId
            ? {
                ...item,
                title: hwForm.title.trim(),
                subjectId: hwForm.subjectId,
                type: hwForm.type,
                dueDate: hwForm.dueDate,
                priority: hwForm.priority,
              }
            : item
        )
      );
      showToast('Homework updated');
    } else {
      const newItem = {
        id: `hw-${Date.now()}`,
        title: hwForm.title.trim(),
        subjectId: hwForm.subjectId || subjects[0]?.id,
        type: hwForm.type,
        dueDate: hwForm.dueDate,
        priority: hwForm.priority,
        completed: false,
        isDemo: false,
      };
      setHomeworkList((prev) => [newItem, ...prev]);
      showToast('Added to Homework');
    }
    if (tutorialActive) {
      setTutorialActionDone((prev) => ({ ...prev, homework: true }));
    }
    setIsHwFormOpen(false);
    setEditingHwId(null);
  };

  const toggleHwComplete = (id) => {
    setHomeworkList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
    if (tutorialActive) {
      setTutorialActionDone((prev) => ({ ...prev, homework: true }));
    }
  };

  const deleteHomework = (id) => {
    setHomeworkList((prev) => prev.filter((item) => item.id !== id));
    showToast('Task removed');
  };

  // ==========================================================================
  // EXAM & AUTO-REVISION CHUNKER ACTIONS
  // ==========================================================================

  const openNewExamForm = () => {
    setEditingExamId(null);
    setExamForm({
      title: '',
      subjectId: subjects[0]?.id || '',
      examDate: getRelativeDateString(7),
      notes: '',
    });
    setIsExamFormOpen(true);
  };

  const openEditExamForm = (exam) => {
    setEditingExamId(exam.id);
    setExamForm({
      title: exam.title,
      subjectId: exam.subjectId,
      examDate: exam.examDate,
      notes: exam.notes || '',
    });
    setIsExamFormOpen(true);
  };

  const handleSaveExam = (e) => {
    e.preventDefault();
    if (!examForm.title.trim()) return;

    if (editingExamId) {
      setExamsList((prev) =>
        prev.map((ex) =>
          ex.id === editingExamId
            ? {
                ...ex,
                title: examForm.title.trim(),
                subjectId: examForm.subjectId,
                examDate: examForm.examDate,
                notes: examForm.notes.trim(),
              }
            : ex
        )
      );
      showToast('Exam updated');
    } else {
      const newExam = {
        id: `exam-${Date.now()}`,
        title: examForm.title.trim(),
        subjectId: examForm.subjectId || subjects[0]?.id,
        examDate: examForm.examDate,
        notes: examForm.notes.trim(),
        completed: false,
        isDemo: false,
        checkpoints: [],
      };
      setExamsList((prev) => [newExam, ...prev]);
      showToast('Exam scheduled');
    }
    if (tutorialActive) {
      setTutorialActionDone((prev) => ({ ...prev, exams: true }));
    }
    setIsExamFormOpen(false);
    setEditingExamId(null);
  };

  const handleGenerateExamCheckpoints = (examId) => {
    setExamsList((prev) =>
      prev.map((ex) => {
        if (ex.id !== examId) return ex;
        const checkpoints = [
          {
            id: `cp-${Date.now()}-1`,
            label: '7 days before: Review notes & key concepts',
            targetDate: getOffsetDateFromTarget(ex.examDate, 7),
            completed: false,
          },
          {
            id: `cp-${Date.now()}-2`,
            label: '3 days before: Practice past questions',
            targetDate: getOffsetDateFromTarget(ex.examDate, 3),
            completed: false,
          },
          {
            id: `cp-${Date.now()}-3`,
            label: '1 day before: Final recap',
            targetDate: getOffsetDateFromTarget(ex.examDate, 1),
            completed: false,
          },
        ];
        return { ...ex, checkpoints };
      })
    );
    if (tutorialActive) {
      setTutorialActionDone((prev) => ({ ...prev, exams: true }));
    }
    showToast('Study checkpoints created inside exam card!');
  };

  const toggleExamCheckpoint = (examId, checkpointId) => {
    setExamsList((prev) =>
      prev.map((ex) => {
        if (ex.id !== examId) return ex;
        const updatedCheckpoints = ex.checkpoints.map((cp) =>
          cp.id === checkpointId ? { ...cp, completed: !cp.completed } : cp
        );
        return { ...ex, checkpoints: updatedCheckpoints };
      })
    );
    if (tutorialActive) {
      setTutorialActionDone((prev) => ({ ...prev, exams: true }));
    }
  };

  const toggleExamComplete = (examId) => {
    setExamsList((prev) =>
      prev.map((ex) => (ex.id === examId ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const deleteExam = (examId) => {
    setExamsList((prev) => prev.filter((ex) => ex.id !== examId));
    showToast('Exam removed');
  };

  // ==========================================================================
  // SUBJECT MANAGER ACTIONS
  // ==========================================================================

  const handleSaveSubject = (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    if (editingSubjectId) {
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === editingSubjectId
            ? { ...s, name: newSubjectName.trim(), colorId: newSubjectColor }
            : s
        )
      );
      setEditingSubjectId(null);
      showToast('Subject updated');
    } else {
      const created = {
        id: `subj-${Date.now()}`,
        name: newSubjectName.trim(),
        colorId: newSubjectColor,
      };
      setSubjects((prev) => [...prev, created]);
      showToast('Subject added');
    }
    setNewSubjectName('');
    setNewSubjectColor(SUBJECT_COLORS[0].id);
  };

  const handleDeleteSubject = (subjId) => {
    if (subjects.length <= 1) {
      showToast('At least one subject is required');
      return;
    }
    const fallbackId = subjects.find((s) => s.id !== subjId)?.id;
    setSubjects((prev) => prev.filter((s) => s.id !== subjId));
    setHomeworkList((prev) =>
      prev.map((h) => (h.subjectId === subjId ? { ...h, subjectId: fallbackId } : h))
    );
    setExamsList((prev) =>
      prev.map((ex) => (ex.subjectId === subjId ? { ...ex, subjectId: fallbackId } : ex))
    );
    if (hwSubjectFilter === subjId) setHwSubjectFilter('ALL');
    showToast('Subject deleted');
  };

  // ==========================================================================
  // DEMO DATA RESET / CLEAR
  // ==========================================================================

  const handleClearAllData = () => {
    setHomeworkList([]);
    setExamsList([]);
    setConfirmClearModal(false);
    setSelectedFocusTarget('');
    showToast('Cleared');
  };

  const handleResetDemoData = () => {
    const starter = generateStarterData(subjects);
    setHomeworkList(starter.homework);
    setExamsList(starter.exams);
    showToast('Sample data loaded');
  };

  // ==========================================================================
  // TAB DEFINITIONS
  // ==========================================================================

  const NAV_TABS = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      badge: thisWeekItems.length > 0 ? thisWeekItems.length : null,
    },
    {
      id: 'homework',
      label: 'Homework',
      icon: ClipboardList,
      badge: activeHwCount > 0 ? activeHwCount : null,
    },
    {
      id: 'exams',
      label: 'Exams',
      icon: FileCheck2,
      badge: upcomingExamsCount > 0 ? upcomingExamsCount : null,
    },
    {
      id: 'focus',
      label: 'Focus Timer',
      icon: Timer,
      badge: isTimerRunning ? formatTimer(secondsLeft) : null,
    },
    {
      id: 'reflect',
      label: 'Reflect & Subjects',
      icon: BookOpen,
      badge: null,
    },
  ];

  // ==========================================================================
  // ONBOARDING VIEW (Shown before the planner on first visit)
  // ==========================================================================

  if (!isOnboarded) {
    const electiveValidation = validateElectiveSelection(setupElectives);
    const scienceElectives = ELECTIVE_SUBJECTS.filter((s) => s.category === 'science');
    const humanitiesElectives = ELECTIVE_SUBJECTS.filter((s) => s.category === 'humanities');
    const interdisciplinaryElectives = ELECTIVE_SUBJECTS.filter((s) => s.category === 'both');

    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200 font-sans antialiased flex flex-col">
          {toastMessage && (
            <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-3 rounded-xl shadow-lg text-sm font-medium">
              <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Minimal Onboarding Top Bar */}
          <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="w-8 h-8" />
              <span className="text-sm font-semibold tracking-tight">Pre-IB Planner</span>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle Light/Dark Mode"
              className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Centered 3-Step Card */}
          <div className="flex-1 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              {/* Step Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span>Step {onboardingStep} of 3</span>
                  <span>Grade 10 Setup</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        step <= onboardingStep
                          ? 'bg-zinc-900 dark:bg-zinc-100'
                          : 'bg-zinc-200 dark:bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* STEP 1: Basics & Term */}
              {onboardingStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Welcome to Pre-IB Planner</h1>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="setup-name"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                      >
                        First Name
                      </label>
                      <input
                        id="setup-name"
                        type="text"
                        value={setupName}
                        onChange={(e) => setSetupName(e.target.value)}
                        placeholder="e.g., Alex"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                        Term
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {TERM_MODES.map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setSetupTerm(mode)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                              setupTerm === mode
                                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                                : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/70 dark:text-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(2)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 transition-colors"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: What subjects do you take? */}
              {onboardingStep === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold tracking-tight">What subjects do you take?</h2>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${
                        electiveValidation.isValid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                      }`}
                    >
                      {electiveValidation.statusText}
                    </span>
                  </div>

                  {/* Required Subjects + CAS (All included) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        Required & CAS (All included)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[...REQUIRED_SUBJECTS, CAS_SUBJECT].map((subj) => {
                        const colorObj =
                          SUBJECT_COLORS.find((c) => c.id === subj.colorId) || SUBJECT_COLORS[0];
                        return (
                          <div
                            key={subj.id}
                            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${colorObj.badgeLight} ${colorObj.badgeDark}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                            <span>{subj.name}</span>
                            <Check className="w-3.5 h-3.5 opacity-80" />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Electives (2 Sciences + 1 Humanities, or 1 Science + 2 Humanities) */}
                  <div className="space-y-3 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Pick 3 Electives (2 Sciences + 1 Humanities, or 1 Science + 2 Humanities)
                    </div>

                    {/* Sciences Row */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Sciences
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {scienceElectives.map((el) => {
                          const isSelected = setupElectives.some((s) => s.id === el.id);
                          const colorObj =
                            SUBJECT_COLORS.find((c) => c.id === el.colorId) || SUBJECT_COLORS[0];
                          return (
                            <button
                              key={el.id}
                              type="button"
                              onClick={() => toggleSetupElective(el)}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                                isSelected
                                  ? `${colorObj.badgeLight} ${colorObj.badgeDark} ring-1 ring-zinc-900/20 dark:ring-white/20`
                                  : 'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                              <span>{el.name}</span>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Humanities Row */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Humanities
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {humanitiesElectives.map((el) => {
                          const isSelected = setupElectives.some((s) => s.id === el.id);
                          const colorObj =
                            SUBJECT_COLORS.find((c) => c.id === el.colorId) || SUBJECT_COLORS[0];
                          return (
                            <button
                              key={el.id}
                              type="button"
                              onClick={() => toggleSetupElective(el)}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                                isSelected
                                  ? `${colorObj.badgeLight} ${colorObj.badgeDark} ring-1 ring-zinc-900/20 dark:ring-white/20`
                                  : 'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                              <span>{el.name}</span>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interdisciplinary (Science or Humanities) */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Science / Humanities
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {interdisciplinaryElectives.map((el) => {
                          const isSelected = setupElectives.some((s) => s.id === el.id);
                          const colorObj =
                            SUBJECT_COLORS.find((c) => c.id === el.colorId) || SUBJECT_COLORS[0];
                          return (
                            <button
                              key={el.id}
                              type="button"
                              onClick={() => toggleSetupElective(el)}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                                isSelected
                                  ? `${colorObj.badgeLight} ${colorObj.badgeDark} ring-1 ring-zinc-900/20 dark:ring-white/20`
                                  : 'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                              <span>{el.name}</span>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(1)}
                      className="px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!electiveValidation.isValid}
                      onClick={() => setOnboardingStep(3)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 transition-colors"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Study Setup & Launch */}
              {onboardingStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Study Timer & Start</h2>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                      Default Pomodoro Focus Length
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {FOCUS_DURATIONS.map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setSetupFocusMins(mins)}
                          className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all ${
                            setupFocusMins === mins
                              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                              : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/70 dark:text-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {mins} min
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => completeOnboarding(true)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 shadow-xs transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Start Interactive Tour</span>
                    </button>
                    <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
                      Loads sample tasks for the tour, then clears automatically when you finish.
                    </p>
                  </div>

                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(2)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // MAIN PLANNER RENDER
  // ==========================================================================

  const currentTutorialStep = tutorialActive ? TUTORIAL_STEPS[tutorialStepIndex] : null;
  const isCurrentStepInteractiveDone =
    currentTutorialStep?.interactiveKey
      ? Boolean(tutorialActionDone[currentTutorialStep.interactiveKey])
      : false;

  const getSpotlightClass = (stepId, radiusClass = 'rounded-2xl') => {
    if (!tutorialActive || currentTutorialStep?.id !== stepId) return '';
    return `relative z-40 ring-2 ring-indigo-500 ring-offset-4 ring-offset-zinc-50 dark:ring-offset-zinc-950 ${radiusClass} transition-all`;
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200 font-sans antialiased">
        {/* Interactive Tutorial Subtle Backdrop (non-blocking so spotlighted elements remain clickable) */}
        {tutorialActive && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-zinc-950/30 dark:bg-black/55 pointer-events-none transition-opacity"
          />
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-3 rounded-xl shadow-lg text-sm font-medium">
            <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ================================================================== */}
        {/* MINIMALIST TOP HEADER & HORIZONTAL TAB NAVIGATION BAR              */}
        {/* ================================================================== */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            {/* Top Bar */}
            <div className="h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BrandLogo className="w-9 h-9" />
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight">Pre-IB Planner</h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80">
                    {profile.termMode}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={startTutorial}
                  title="Interactive Tour"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">Tour</span>
                </button>

                {hasAnyData && (
                  <button
                    onClick={() => setConfirmClearModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{hasDemoData ? 'Clear Demo Data' : 'Clear Data'}</span>
                  </button>
                )}

                <button
                  onClick={() => setDarkMode(!darkMode)}
                  aria-label="Toggle Light/Dark Mode"
                  className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Sleek Horizontal Tab Bar */}
            <nav
              aria-label="Primary Planner Views"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px"
            >
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
                      isActive
                        ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                        : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? 'text-zinc-900 dark:text-zinc-100'
                          : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                      }`}
                    />
                    <span>{tab.label}</span>
                    {tab.badge !== null && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isActive
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* ================================================================== */}
        {/* FOCUSED SINGLE-VIEW WORKSPACE CONTAINER                            */}
        {/* ================================================================== */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {/* ================================================================ */}
          {/* TAB 1: OVERVIEW                                                  */}
          {/* ================================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Personalized Greeting & Quick-Add Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Hey, {profile.name}</h2>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      setActiveTab('homework');
                      openNewHwForm();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Homework</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('exams');
                      openNewExamForm();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Exam</span>
                  </button>
                </div>
              </div>

              {/* Compact Stats Bar */}
              <div className="grid grid-cols-3 gap-3 sm:gap-5">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Due This Week
                  </span>
                  <div className="text-2xl font-bold mt-1">{thisWeekItems.length}</div>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Upcoming Exams
                  </span>
                  <div className="text-2xl font-bold mt-1">{upcomingExamsCount}</div>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Tasks Completed
                  </span>
                  <div className="text-2xl font-bold mt-1">{completedHwCount}</div>
                </div>
              </div>

              {/* Tasks/Exams This Week Section */}
              <section className={`space-y-4 ${getSpotlightClass('overview', 'rounded-2xl p-2 -m-2')}`}>
                <div className="flex items-center gap-2.5">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <h2 className="text-base font-semibold">Tasks/Exams This Week</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {thisWeekItems.length}
                  </span>
                </div>

                {thisWeekItems.length === 0 ? (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold">Nothing due in the next 7 days</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {thisWeekItems.map((item) => {
                      const subj = subjectMap[item.subjectId];
                      const countdown = getCountdownInfo(item.date);
                      return (
                        <div
                          key={`${item.kind}-${item.id}`}
                          onClick={() =>
                            setActiveTab(item.kind === 'exam' ? 'exams' : 'homework')
                          }
                          className="cursor-pointer group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 rounded-2xl p-5 shadow-2xs transition-all flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              {subj && (
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${subj.colorObj.badgeLight} ${subj.colorObj.badgeDark}`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${subj.colorObj.dot}`} />
                                  <span className="truncate max-w-[115px]">{subj.name}</span>
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border shrink-0 ${countdown.badgeClass}`}
                              >
                                {countdown.label}
                              </span>
                            </div>
                            <h3 className="text-sm font-semibold leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {item.title}
                            </h3>
                          </div>

                          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="font-medium">
                              {item.typeLabel} • {formatReadableDate(item.date)}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 2: HOMEWORK WORKSPACE (Strictly daily Homework/Projects/CAS) */}
          {/* ================================================================ */}
          {activeTab === 'homework' && (
            <div className={`space-y-6 ${getSpotlightClass('homework', 'rounded-2xl p-2 -m-2')}`}>
              {/* Top Section Header */}
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight">Homework & Projects</h2>
                <button
                  onClick={openNewHwForm}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 shadow-2xs transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Homework</span>
                </button>
              </div>

              {/* Collapsible Add / Edit Homework Form */}
              {isHwFormOpen && (
                <form
                  onSubmit={handleSaveHomework}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">
                      {editingHwId ? 'Edit Task' : 'New Homework / Project / CAS Task'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsHwFormOpen(false)}
                      className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Task Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={hwForm.title}
                        onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                        placeholder="e.g., Complete Quadratic Word Problems Worksheet"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Subject
                      </label>
                      <select
                        value={hwForm.subjectId}
                        onChange={(e) => {
                          const nextSubjectId = e.target.value;
                          const chosenSubj = subjects.find((s) => s.id === nextSubjectId);
                          const isCasSubject =
                            chosenSubj &&
                            (chosenSubj.id === CAS_SUBJECT.id ||
                              chosenSubj.name.trim().toLowerCase() === 'cas');
                          setHwForm({
                            ...hwForm,
                            subjectId: nextSubjectId,
                            type: isCasSubject ? 'Extracurricular/CAS' : hwForm.type,
                          });
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={hwForm.type}
                        onChange={(e) => {
                          const nextType = e.target.value;
                          const casSubj = subjects.find(
                            (s) =>
                              s.id === CAS_SUBJECT.id || s.name.trim().toLowerCase() === 'cas'
                          );
                          setHwForm({
                            ...hwForm,
                            type: nextType,
                            subjectId:
                              nextType === 'Extracurricular/CAS' && casSubj
                                ? casSubj.id
                                : hwForm.subjectId,
                          });
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {HOMEWORK_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Due Date
                      </label>
                      <input
                        type="date"
                        required
                        value={hwForm.dueDate}
                        onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Priority
                      </label>
                      <select
                        value={hwForm.priority}
                        onChange={(e) => setHwForm({ ...hwForm, priority: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsHwFormOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90"
                    >
                      {editingHwId ? 'Save Changes' : 'Add Task'}
                    </button>
                  </div>
                </form>
              )}

              {/* Subject Filter Pills + Status Filter Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4">
                {/* Subject Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                  <button
                    onClick={() => setHwSubjectFilter('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                      hwSubjectFilter === 'ALL'
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    All Subjects
                  </button>
                  {subjects.map((subj) => {
                    const colorObj =
                      SUBJECT_COLORS.find((c) => c.id === subj.colorId) || SUBJECT_COLORS[0];
                    const selected = hwSubjectFilter === subj.id;
                    return (
                      <button
                        key={subj.id}
                        onClick={() => setHwSubjectFilter(subj.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-all ${
                          selected
                            ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                        <span>{subj.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Status Filter Segmented Control */}
                <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 self-start md:self-auto shrink-0">
                  {[
                    { key: 'ALL', label: 'All' },
                    { key: 'ACTIVE', label: 'Active' },
                    { key: 'COMPLETED', label: 'Completed' },
                  ].map((st) => (
                    <button
                      key={st.key}
                      onClick={() => setHwStatusFilter(st.key)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        hwStatusFilter === st.key
                          ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Homework List */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden shadow-2xs">
                {filteredHomework.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 mx-auto flex items-center justify-center text-zinc-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium">No homework tasks</p>
                  </div>
                ) : (
                  filteredHomework.map((hw) => {
                    const subj = subjectMap[hw.subjectId];
                    const countdown = getCountdownInfo(hw.dueDate);
                    const priorityBadge = {
                      High: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60',
                      Medium:
                        'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60',
                      Low: 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700',
                    };

                    return (
                      <div
                        key={hw.id}
                        className={`p-4 sm:px-6 flex items-start gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors ${
                          hw.completed ? 'opacity-60' : ''
                        }`}
                      >
                        <button
                          onClick={() => toggleHwComplete(hw.id)}
                          aria-label={hw.completed ? 'Mark incomplete' : 'Mark complete'}
                          className="mt-0.5 text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors shrink-0"
                        >
                          {hw.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`text-sm font-medium leading-snug ${
                                hw.completed
                                  ? 'line-through text-zinc-500 dark:text-zinc-400'
                                  : 'text-zinc-900 dark:text-zinc-100'
                              }`}
                            >
                              {hw.title}
                            </p>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => openEditHwForm(hw)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                title="Edit"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteHomework(hw.id)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {subj && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-medium border ${subj.colorObj.badgeLight} ${subj.colorObj.badgeDark}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${subj.colorObj.dot}`} />
                                {subj.name}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-md font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80">
                              {hw.type}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md font-medium border ${
                                priorityBadge[hw.priority]
                              }`}
                            >
                              {hw.priority}
                            </span>
                            <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatReadableDate(hw.dueDate)}</span>
                              {!hw.completed && (
                                <span className="font-medium">({countdown.label})</span>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: EXAMS WORKSPACE (Dedicated cards + Auto-Revision Chunker) */}
          {/* ================================================================ */}
          {activeTab === 'exams' && (
            <div className={`space-y-6 ${getSpotlightClass('exams', 'rounded-2xl p-2 -m-2')}`}>
              {/* Top Section Header */}
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight">Tests & Exams</h2>
                <button
                  onClick={openNewExamForm}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 shadow-2xs transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Test / Exam</span>
                </button>
              </div>

              {/* Add / Edit Exam Form */}
              {isExamFormOpen && (
                <form
                  onSubmit={handleSaveExam}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">
                      {editingExamId ? 'Edit Test / Exam' : 'Schedule New Test / Exam'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsExamFormOpen(false)}
                      className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Test or Exam Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={examForm.title}
                        onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                        placeholder="e.g., Paper 1 & 2 Biology Mock Exam"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Subject
                      </label>
                      <select
                        value={examForm.subjectId}
                        onChange={(e) => setExamForm({ ...examForm, subjectId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Exam Date
                      </label>
                      <input
                        type="date"
                        required
                        value={examForm.examDate}
                        onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1.5">
                        Topics / Syllabus Notes (optional)
                      </label>
                      <input
                        type="text"
                        value={examForm.notes}
                        onChange={(e) => setExamForm({ ...examForm, notes: e.target.value })}
                        placeholder="e.g., Units 1–3, bring scientific calculator"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsExamFormOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90"
                    >
                      {editingExamId ? 'Save Exam' : 'Schedule Exam'}
                    </button>
                  </div>
                </form>
              )}

              {/* Exam Cards Grid */}
              {sortedExams.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 mx-auto flex items-center justify-center text-zinc-400">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium">No tests or exams scheduled</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sortedExams.map((exam) => {
                    const subj = subjectMap[exam.subjectId];
                    const countdown = getCountdownInfo(exam.examDate);
                    const hasCheckpoints = exam.checkpoints && exam.checkpoints.length > 0;
                    const completedCps = hasCheckpoints
                      ? exam.checkpoints.filter((c) => c.completed).length
                      : 0;

                    return (
                      <div
                        key={exam.id}
                        className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xs flex flex-col justify-between gap-5 transition-opacity ${
                          exam.completed ? 'opacity-65' : ''
                        }`}
                      >
                        {/* Top Card Metadata */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            {subj && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${subj.colorObj.badgeLight} ${subj.colorObj.badgeDark}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${subj.colorObj.dot}`} />
                                {subj.name}
                              </span>
                            )}
                            <div className="flex items-center gap-2">
                              {!exam.completed && (
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${countdown.badgeClass}`}
                                >
                                  {countdown.label}
                                </span>
                              )}
                              <button
                                onClick={() => openEditExamForm(exam)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                title="Edit exam"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteExam(exam.id)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                title="Delete exam"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h3
                              className={`text-base font-bold leading-snug ${
                                exam.completed ? 'line-through text-zinc-500' : ''
                              }`}
                            >
                              {exam.title}
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Exam Date: {formatReadableDate(exam.examDate)}</span>
                            </p>
                            {exam.notes && (
                              <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 bg-zinc-50 dark:bg-zinc-800/70 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                {exam.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Nested Auto-Revision Chunker Inside Exam Card */}
                        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                          {hasCheckpoints ? (
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                                  Revision Checkpoints
                                </span>
                                <span className="text-zinc-500 dark:text-zinc-400">
                                  {completedCps}/{exam.checkpoints.length} done
                                </span>
                              </div>
                              <div className="space-y-2">
                                {exam.checkpoints.map((cp) => (
                                  <button
                                    key={cp.id}
                                    type="button"
                                    onClick={() => toggleExamCheckpoint(exam.id, cp.id)}
                                    className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100/80 dark:bg-zinc-800/60 dark:hover:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 transition-colors"
                                  >
                                    {cp.completed ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <p
                                        className={`text-xs font-medium ${
                                          cp.completed
                                            ? 'line-through text-zinc-400'
                                            : 'text-zinc-800 dark:text-zinc-200'
                                        }`}
                                      >
                                        {cp.label}
                                      </p>
                                      <span className="text-[11px] text-zinc-400">
                                        Target: {formatReadableDate(cp.targetDate)}
                                      </span>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleGenerateExamCheckpoints(exam.id)}
                              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/60 transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Generate Study Checkpoints</span>
                            </button>
                          )}

                          {/* Mark Exam Finished Footer */}
                          <div className="pt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleExamComplete(exam.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>
                                {exam.completed ? 'Completed (Reopen)' : 'Mark Exam Completed'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 4: FOCUS TIMER (Distraction-free Pomodoro view)              */}
          {/* ================================================================ */}
          {activeTab === 'focus' && (
            <div className="max-w-xl mx-auto py-2">
              <div
                className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-10 shadow-2xs space-y-8 text-center ${getSpotlightClass(
                  'focus',
                  'rounded-3xl'
                )}`}
              >
                {/* Header & Session Counter */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <span>Focus Timer</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
                    <Award className="w-3.5 h-3.5" />
                    <span>{completedSessions} sessions</span>
                  </div>
                </div>

                {/* Duration & Break Mode Switcher */}
                <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200/70 dark:border-zinc-700/70">
                  {FOCUS_DURATIONS.map((mins) => (
                    <button
                      key={mins}
                      onClick={() => handleSwitchPomoMode('focus', mins)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                        pomoMode === 'focus' && focusDurationMins === mins
                          ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                  <button
                    onClick={() => handleSwitchPomoMode('shortBreak')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                      pomoMode === 'shortBreak'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    5m Break
                  </button>
                </div>

                {/* Big Digital Countdown Display */}
                <div className="space-y-4">
                  <div className="text-6xl sm:text-7xl font-bold tracking-tight tabular-nums font-mono">
                    {formatTimer(secondsLeft)}
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(0, pomoProgressPercent))}%` }}
                    />
                  </div>
                </div>

                {/* Active Task / Exam Checkpoint Selector */}
                <div className="text-left space-y-1.5">
                  <label
                    htmlFor="focus-target-select"
                    className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                  >
                    Focusing on
                  </label>
                  <select
                    id="focus-target-select"
                    value={selectedFocusTarget}
                    onChange={(e) => {
                      setSelectedFocusTarget(e.target.value);
                      if (tutorialActive && e.target.value) {
                        setTutorialActionDone((prev) => ({ ...prev, focus: true }));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">General Study Session</option>
                    {focusableOptions.hwOpts.length > 0 && (
                      <optgroup label="Active Homework & Projects">
                        {focusableOptions.hwOpts.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {focusableOptions.cpOpts.length > 0 && (
                      <optgroup label="Exam Revision Checkpoints">
                        {focusableOptions.cpOpts.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {/* Start / Pause & Reset Controls */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextRunning = !isTimerRunning;
                      setIsTimerRunning(nextRunning);
                      if (tutorialActive && nextRunning) {
                        setTutorialActionDone((prev) => ({ ...prev, focus: true }));
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 shadow-xs transition-colors"
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Start</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    aria-label="Reset timer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 5: REFLECT & SUBJECTS                                        */}
          {/* ================================================================ */}
          {activeTab === 'reflect' && (
            <div className={`space-y-6 ${getSpotlightClass('reflect', 'rounded-2xl p-2 -m-2')}`}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Section 1: Weekly Check-In Reflection */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold">Weekly Check-In</h2>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                      {reflectionStatus}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="refl-well"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                      >
                        What went well this week?
                      </label>
                      <textarea
                        id="refl-well"
                        rows={4}
                        value={reflection.wentWell}
                        onChange={(e) =>
                          setReflection((prev) => ({ ...prev, wentWell: e.target.value }))
                        }
                        placeholder="Write a quick note..."
                        className="w-full px-3.5 py-3 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="refl-next"
                        className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                      >
                        Top focus for next week?
                      </label>
                      <textarea
                        id="refl-next"
                        rows={4}
                        value={reflection.nextWeekFocus}
                        onChange={(e) =>
                          setReflection((prev) => ({ ...prev, nextWeekFocus: e.target.value }))
                        }
                        placeholder="Write a quick note..."
                        className="w-full px-3.5 py-3 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Pre-IB Subject Manager */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">Subjects</h2>
                    <button
                      type="button"
                      onClick={handleRerunSetup}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 transition-colors"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Re-run Setup</span>
                    </button>
                  </div>

                  {/* Add / Edit Subject Form */}
                  <form
                    onSubmit={handleSaveSubject}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 space-y-3"
                  >
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    {editingSubjectId ? 'Edit Subject' : 'Add Subject'}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                      placeholder="e.g., Computer Science or Spanish B"
                      className="flex-1 px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 shrink-0"
                    >
                      {editingSubjectId ? 'Update' : 'Add'}
                    </button>
                  </div>

                  {/* Color Swatches */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">Color:</span>
                    {SUBJECT_COLORS.map((color) => (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setNewSubjectColor(color.id)}
                        title={color.name}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform ${
                          color.dot
                        } ${
                          newSubjectColor === color.id
                            ? 'ring-2 ring-offset-2 ring-zinc-900 dark:ring-zinc-100 dark:ring-offset-zinc-900 scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        {newSubjectColor === color.id && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </form>

                {/* Subject List */}
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                  {subjects.map((subj) => {
                    const colorObj =
                      SUBJECT_COLORS.find((c) => c.id === subj.colorId) || SUBJECT_COLORS[0];
                    return (
                      <div
                        key={subj.id}
                        className="px-4 py-3 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2"
                      >
                        <span
                          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-medium border ${colorObj.badgeLight} ${colorObj.badgeDark}`}
                        >
                          <span className={`w-2 h-2 rounded-full ${colorObj.dot}`} />
                          {subj.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubjectId(subj.id);
                              setNewSubjectName(subj.name);
                              setNewSubjectColor(subj.colorId);
                            }}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            title="Edit subject"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubject(subj.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            title="Delete subject"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* ================================================================== */}
        {/* INTERACTIVE WALKTHROUGH TUTORIAL CARD                              */}
        {/* ================================================================== */}
        {tutorialActive && currentTutorialStep && (
          <div
            role="dialog"
            aria-label="Interactive Planner Tutorial"
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[410px] z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-5 shadow-2xl space-y-4"
          >
            {/* Header Row: Step Counter + Dots + Dismiss */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/70">
                  <Sparkles className="w-3 h-3" />
                  <span>
                    Tour {tutorialStepIndex + 1}/{TUTORIAL_STEPS.length}
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  {TUTORIAL_STEPS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => goToTutorialStep(idx)}
                      aria-label={`Go to tutorial step ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === tutorialStepIndex
                          ? 'w-5 bg-indigo-500'
                          : idx < tutorialStepIndex
                          ? 'w-2 bg-indigo-300 dark:bg-indigo-700'
                          : 'w-2 bg-zinc-200 dark:bg-zinc-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => closeTutorial(false)}
                aria-label="Close tutorial"
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step Title & Explanation */}
            <div className="space-y-1.5">
              <h3 className="text-base font-bold tracking-tight">{currentTutorialStep.title}</h3>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {currentTutorialStep.description}
              </p>
            </div>

            {/* Interactive Try-It Prompt Box */}
            <div
              className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                isCurrentStepInteractiveDone
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-2">
                {isCurrentStepInteractiveDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                )}
                <span>
                  {isCurrentStepInteractiveDone
                    ? 'Nice! You tried it out.'
                    : currentTutorialStep.actionHint}
                </span>
              </div>

              {/* Helper button if user started blank and has no exam yet on step 3 */}
              {currentTutorialStep.id === 'exams' && examsList.length === 0 && (
                <button
                  type="button"
                  onClick={handleResetDemoData}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shrink-0"
                >
                  Load Sample
                </button>
              )}
            </div>

            {/* Footer Navigation Controls */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => closeTutorial(false)}
                className="text-xs font-medium text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                Skip tour
              </button>

              <div className="flex items-center gap-2">
                {tutorialStepIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => goToTutorialStep(tutorialStepIndex - 1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}

                {tutorialStepIndex < TUTORIAL_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToTutorialStep(tutorialStepIndex + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 transition-colors"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => closeTutorial(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Finish Tour</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* CONFIRM CLEAR DATA MODAL                                           */}
        {/* ================================================================== */}
        {confirmClearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold">Clear all homework & exams?</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    This clears the sample data so you can enter your own Grade 10 schedule.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setConfirmClearModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAllData}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Yes, Clear All
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}