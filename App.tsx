/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Calendar, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  LayoutDashboard, 
  Lock, 
  Moon, 
  MoreHorizontal, 
  PieChart, 
  Play, 
  Plus, 
  Search, 
  Settings as SettingsIcon, 
  Sparkles, 
  User,
  Check,
  ExternalLink,
  Bookmark,
  Home,
  Route,
  Users,
  Circle,
  BookOpen,
  Video,
  Link as LinkIcon,
  ArrowRight,
  X,
  Camera,
  Music,
  Volume2,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Screen, AppNotification, Plan, LearningStep, UserProfile } from './types';

// --- Mock Data ---

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: '1',
    title: 'Meeting in 15 mins',
    description: 'Weekly Sync: Product & Design',
    time: 'Now',
    type: 'meeting'
  },
  {
    id: '2',
    title: 'Task Completed',
    description: 'Design system documentation has been updated.',
    time: '24m ago',
    type: 'task'
  },
  {
    id: '3',
    title: 'New Feature Update',
    description: 'Dark mode support is now available in your dashboard settings.',
    time: '1h ago',
    type: 'update'
  }
];

const INITIAL_LEARNING_PATH: LearningStep[] = [
  {
    id: '1',
    title: 'Foundations',
    description: 'Mathematics, Linear Algebra, and Python Fundamentals.',
    status: 'current',
    resources: ['Math for ML', 'Python Basics']
  },
  {
    id: '2',
    title: 'LLMs & Prompt Engineering',
    description: 'Large Language Models, Transformers, and optimization techniques.',
    status: 'locked',
    tags: ['Hugging Face', 'DeepLearning.AI']
  },
  {
    id: '3',
    title: 'Image Generation',
    description: 'Stable Diffusion, GANs, and artistic style transfer.',
    status: 'locked'
  },
  {
    id: '4',
    title: 'Object Detection',
    description: 'YOLO models, R-CNN, and real-time inference systems.',
    status: 'locked'
  },
  {
    id: '5',
    title: 'Image Segmentation',
    description: 'U-Net, SAM (Segment Anything), and pixel-level classification.',
    status: 'locked',
    tags: ['Fast.ai']
  }
];

// --- Components ---

const BottomNav = ({ currentScreen, setScreen }: { currentScreen: Screen, setScreen: (s: Screen) => void }) => {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'path', label: 'Path', icon: Route },
    { id: 'explore', label: 'Social', icon: Users },
    { id: 'settings', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 flex justify-around items-center py-3 px-6 z-50 transition-colors duration-300">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setScreen(item.id as Screen)}
          className={`flex flex-col items-center gap-1 transition-colors ${
            currentScreen === item.id || (currentScreen === 'explore' && item.id === 'explore') || (currentScreen === 'path' && item.id === 'path')
              ? 'text-brand-primary' 
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <item.icon size={24} fill={currentScreen === item.id ? 'currentColor' : 'none'} strokeWidth={2} />
          <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

const Dashboard = ({ 
  setScreen, 
  tasks, 
  setTasks,
  user,
  reminders,
  setReminders,
  setEditingReminder,
  permissionStatus,
  requestPermission
}: { 
  setScreen: (s: Screen) => void,
  tasks: {id: string, title: string, time: string, completed: boolean, color: string, iconColor: string}[],
  setTasks: React.Dispatch<React.SetStateAction<{id: string, title: string, time: string, completed: boolean, color: string, iconColor: string}[]>>,
  user: UserProfile,
  reminders: Plan[],
  setReminders: React.Dispatch<React.SetStateAction<Plan[]>>,
  setEditingReminder: React.Dispatch<React.SetStateAction<Plan | null>>,
  permissionStatus: NotificationPermission,
  requestPermission: () => void
}) => {
  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const [pwaStatus, setPwaStatus] = useState('Checking...');
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isStandalone) {
      setPwaStatus('Installed');
    } else {
      setPwaStatus('Browser Mode');
      // Show guide after a short delay if not installed
      const timer = setTimeout(() => setShowInstallGuide(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = currentTime.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen pb-24 bg-brand-surface dark:bg-slate-950 transition-colors duration-300">
      <header className="sticky top-0 z-10 bg-brand-surface/80 dark:bg-slate-950/80 backdrop-blur-md px-6 py-4 flex justify-between items-center border-b border-transparent dark:border-slate-800">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Welcome back,</span>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}'s Planner</h1>
          <span className="text-[8px] text-slate-300 uppercase tracking-tighter">{pwaStatus}</span>
        </div>
        <div 
          onClick={() => setScreen('notifications')}
          className="relative p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <Bell size={24} className="text-slate-600 dark:text-slate-300" />
          <span className="absolute top-2 right-2 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-accent border-2 border-white"></span>
          </span>
        </div>
      </header>

      <main className="px-6 space-y-8 mt-4">
        {permissionStatus !== 'granted' && (
          <section className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-800 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-amber-800 dark:text-amber-300">
              <Bell size={20} />
              <p className="text-sm font-bold">Notifications Disabled</p>
            </div>
            <p className="text-xs text-amber-700 dark:text-amber-400">Enable notifications to receive your reminders on time.</p>
            <button 
              onClick={requestPermission}
              className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2 px-4 rounded-xl transition-colors self-start"
            >
              Enable Now
            </button>
          </section>
        )}

        <section>
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Today's Focus</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">{timeString}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{dateString}</p>
            </div>
            <button onClick={() => setScreen('path')} className="text-sm font-semibold text-brand-primary">View All</button>
          </div>

          <div className="space-y-4">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <motion.article 
                  layout
                  key={task.id}
                  className={`bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 group transition-all hover:shadow-md ${task.completed ? 'opacity-60' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-xl ${task.color} dark:bg-opacity-20 flex items-center justify-center ${task.iconColor}`}>
                    {task.id === '1' && <Clock size={24} />}
                    {task.id === '2' && <Bookmark size={24} />}
                    {task.id === '3' && <CheckCircle2 size={24} />}
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold text-slate-800 dark:text-slate-100 ${task.completed ? 'line-through' : ''}`}>{task.title}</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{task.time}</p>
                  </div>
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      task.completed ? 'bg-brand-primary border-brand-primary text-white' : 'border-slate-200 dark:border-slate-600'
                    }`}
                  >
                    {task.completed && <Check size={14} strokeWidth={3} />}
                  </button>
                </motion.article>
              ))
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl p-10 text-center">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 text-slate-300 dark:text-slate-600">
                  <Sparkles size={32} />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">No plans for today</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Enjoy your free time or add a quick task below!</p>
              </div>
            )}
          </div>
        </section>

        <section className="pb-12">
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Upcoming Reminders</h2>
            <button onClick={() => setScreen('calendar')} className="text-sm font-semibold text-brand-primary">View Calendar</button>
          </div>
          {reminders.length > 0 ? (
            <div className="space-y-3">
              {reminders.map(reminder => (
                <div key={reminder.id} className="bg-gradient-to-br from-brand-primary to-brand-secondary p-5 rounded-3xl text-white shadow-lg shadow-brand-primary/20">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-white/80 text-sm font-medium">{reminder.date}</p>
                      <h4 className="text-lg font-bold mt-1">{reminder.title}</h4>
                      <div className="flex items-center mt-3 space-x-2 text-xs text-white/90">
                        <span className="px-2 py-1 bg-white/20 rounded-lg capitalize">{reminder.priority} Priority</span>
                        <span>•</span>
                        <span>{reminder.time}</span>
                        <button 
                          onClick={() => {
                            setEditingReminder(reminder);
                            setScreen('new-plan');
                          }}
                          className="px-2 py-1 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => {
                            setReminders(prev => prev.filter(r => r.id !== reminder.id));
                          }}
                          className="px-2 py-1 bg-white/20 rounded-lg hover:bg-red-500/30 transition-colors text-white"
                          title="Delete Reminder"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Calendar size={20} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl p-5 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming reminders.</p>
            </div>
          )}
        </section>
      </main>

      <div className="fixed bottom-24 left-0 right-0 px-6 flex justify-center pointer-events-none">
        <button 
          onClick={() => setScreen('new-plan')}
          className="pointer-events-auto bg-slate-900 text-white flex items-center gap-2 px-8 py-4 rounded-full shadow-2xl shadow-slate-900/40 hover:scale-105 active:scale-95 transition-transform"
        >
          <Plus size={20} strokeWidth={2.5} />
          <span className="font-bold tracking-tight text-sm">Quick Add</span>
        </button>
      </div>

      <AnimatePresence>
        {showInstallGuide && pwaStatus === 'Browser Mode' && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-x-0 bottom-0 z-[60] p-4 pointer-events-none"
          >
            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-2xl pointer-events-auto border border-white/10">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold">Install PlanIt</h3>
                    <p className="text-xs text-slate-400">Get the full app experience</p>
                  </div>
                </div>
                <button onClick={() => setShowInstallGuide(false)} className="p-1 text-slate-500 hover:text-white">
                  <Plus size={20} className="rotate-45" />
                </button>
              </div>
              
              <div className="space-y-3 text-sm text-slate-300">
                <p>To remove browser bars and tabs:</p>
                <div className="bg-white/5 p-3 rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold">1</span>
                    <p>Tap the <span className="text-white font-bold">Share</span> or <span className="text-white font-bold">Menu</span> button</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold">2</span>
                    <p>Select <span className="text-white font-bold">"Add to Home Screen"</span></p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 italic">* Works best in Safari (iOS) or Chrome (Android)</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Notifications = ({ onBack, notifications, setNotifications }: { 
  onBack: () => void, 
  notifications: AppNotification[], 
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>> 
}) => {
  const clearAll = () => {
    setNotifications([]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 transition-colors duration-300">
      <header className="safe-area-top sticky top-0 z-10 px-6 py-4 flex justify-between items-end bg-slate-100/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-transparent dark:border-slate-800">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <button onClick={onBack} className="text-slate-500 dark:text-slate-400"><ChevronLeft size={20} /></button>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{dateString}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Notifications</h1>
        </div>
        {notifications.length > 0 && (
          <button onClick={clearAll} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors pb-1">
            Clear All
          </button>
        )}
      </header>

      <main className="flex-1 px-4 py-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <motion.article 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={notif.id} 
                className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-sm p-4 rounded-2xl shadow-sm flex items-start gap-4 active:scale-[0.98] transition-transform border border-transparent dark:border-slate-700"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  notif.type === 'meeting' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                  notif.type === 'task' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                  'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                }`}>
                  {notif.type === 'meeting' && <Calendar size={24} />}
                  {notif.type === 'task' && <CheckCircle2 size={24} />}
                  {notif.type === 'update' && <Sparkles size={24} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h2 className="font-bold text-slate-800 dark:text-slate-100 text-base">{notif.title}</h2>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 dark:text-slate-500">{notif.time}</span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNotification(notif.id);
                        }}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{notif.description}</p>
                </div>
              </motion.article>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center mt-20"
            >
              <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Bell size={40} className="text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-white">No New Notifications</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">Check back later for updates and alerts.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const CalendarView = ({ onBack, reminders, setReminders }: { onBack: () => void, reminders: Plan[], setReminders: React.Dispatch<React.SetStateAction<Plan[]>> }) => {
  const [currentDate] = useState(new Date());
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 p-6">
      <header className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:text-brand-primary">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white ml-2">Calendar</h1>
      </header>
      
      <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500 mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d}>{d}</div>)}
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        {emptyDays.map(d => <div key={`empty-${d}`} />)}
        {days.map(day => {
          const dateStr = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
          const dayReminders = reminders.filter(r => r.date === dateStr);
          return (
            <div key={day} className="aspect-square border border-slate-100 dark:border-slate-800 rounded-lg p-1 flex flex-col items-center justify-start relative">
              <span className="text-xs text-slate-700 dark:text-slate-300">{day}</span>
              {dayReminders.length > 0 && (
                <div className="w-2 h-2 bg-brand-primary rounded-full mt-1" />
              )}
            </div>
          );
        })}
      </div>
      
      <div className="mt-6">
        <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-2">Upcoming</h2>
        <div className="space-y-2">
          {reminders.map(r => (
            <div key={r.id} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">{r.title}</p>
                <p className="text-xs text-slate-500">{r.date} at {r.time}</p>
              </div>
              <button 
                onClick={() => {
                  setReminders(prev => prev.filter(rem => rem.id !== r.id));
                }}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Delete Reminder"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const NewPlan = ({ onBack, setReminders, editingReminder, setEditingReminder }: { 
  onBack: () => void, 
  setReminders: React.Dispatch<React.SetStateAction<Plan[]>>,
  editingReminder: Plan | null,
  setEditingReminder: React.Dispatch<React.SetStateAction<Plan | null>>
}) => {
  const [title, setTitle] = useState(editingReminder?.title || '');
  const [date, setDate] = useState(editingReminder?.date || '');
  const [time, setTime] = useState(editingReminder?.time || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(editingReminder?.priority || 'medium');
  const [remindMe, setRemindMe] = useState(editingReminder?.remindMe ?? true);
  const [repeat, setRepeat] = useState<'none' | 'daily'>(editingReminder?.repeat || 'none');

  const savePlan = () => {
    if (!title || !date || !time) return;
    if (editingReminder) {
      setReminders(prev => prev.map(p => p.id === editingReminder.id ? { ...p, title, date, time, priority, remindMe, repeat } : p));
      setEditingReminder(null);
    } else {
      const newPlan: Plan = {
        id: Date.now().toString(),
        title,
        date,
        time,
        priority,
        remindMe,
        repeat
      };
      setReminders(prev => [...prev, newPlan]);
    }
    onBack();
  };

  const handleBack = () => {
    setEditingReminder(null);
    onBack();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 transition-colors duration-300">
      <header className="px-6 pt-10 pb-6 flex items-center justify-between border-b border-transparent dark:border-slate-800">
        <button onClick={handleBack} className="p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-brand-primary">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">{editingReminder ? 'Edit Plan' : 'New Plan'}</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 px-6 space-y-8">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Plan Title</label>
          <input 
            className="w-full px-4 py-3 rounded-xl border-slate-200 dark:border-slate-700 focus:border-brand-primary focus:ring-brand-primary text-lg transition-colors outline-none border bg-white dark:bg-slate-900 text-slate-800 dark:text-white" 
            placeholder="What are you planning?" 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Date</label>
            <input className="w-full px-4 py-3 rounded-xl border-slate-200 dark:border-slate-700 focus:border-brand-primary focus:ring-brand-primary text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border outline-none" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Time</label>
            <input className="w-full px-4 py-3 rounded-xl border-slate-200 dark:border-slate-700 focus:border-brand-primary focus:ring-brand-primary text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border outline-none" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div className="space-y-3">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Priority</span>
          <div className="flex gap-3">
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`flex-1 py-3 text-center rounded-xl border-2 transition-all font-medium capitalize ${
                  priority === p 
                    ? p === 'low' ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
                      p === 'medium' ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' :
                      'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-brand-primary rounded-lg">
              <Bell size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Remind Me</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Push notification before start</p>
            </div>
          </div>
          <button 
            onClick={() => setRemindMe(!remindMe)}
            className={`relative w-14 h-8 rounded-full transition-colors ${remindMe ? 'bg-brand-primary' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`absolute top-1 bg-white w-6 h-6 rounded-full shadow-md transition-all ${remindMe ? 'left-7' : 'left-1'}`} />
          </button>
        </div>

        <div className="space-y-3">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Repeat</span>
          <div className="flex gap-3">
            {(['none', 'daily'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRepeat(r)}
                className={`flex-1 py-3 text-center rounded-xl border-2 transition-all font-medium capitalize ${
                  repeat === r 
                    ? 'border-brand-primary bg-indigo-50 dark:bg-indigo-900/20 text-brand-primary'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                }`}
              >
                {r === 'none' ? 'Once' : 'Daily'}
              </button>
            ))}
          </div>
        </div>
      </main>

      <footer className="p-6">
        <button 
          onClick={savePlan}
          className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 active:scale-[0.98] transition-all text-lg"
        >
          Save Plan
        </button>
      </footer>
    </div>
  );
};

const Settings = ({ 
  onBack, 
  user, 
  setUser, 
  theme, 
  setTheme, 
  notificationSound, 
  setNotificationSound,
  setScreen,
  permissionStatus,
  requestPermission
}: { 
  onBack: () => void,
  user: UserProfile,
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>,
  theme: 'light' | 'dark',
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>,
  notificationSound: string,
  setNotificationSound: React.Dispatch<React.SetStateAction<string>>,
  setScreen: React.Dispatch<React.SetStateAction<Screen>>,
  permissionStatus: NotificationPermission,
  requestPermission: () => void
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [showSoundPicker, setShowSoundPicker] = useState(false);

  const sounds = ['Default', 'Chime', 'Digital', 'Nature', 'Bell'];

  const handlePhotoChange = () => {
    const newSeed = Math.floor(Math.random() * 1000);
    setUser(prev => ({ ...prev, photo: `https://picsum.photos/seed/${newSeed}/200/200` }));
  };

  const saveName = () => {
    setUser(prev => ({ ...prev, name: tempName }));
    setIsEditingName(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-24 transition-colors">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-brand-primary flex items-center gap-1">
          <ChevronLeft size={24} />
          <span className="text-lg">Back</span>
        </button>
        <h1 className="text-lg font-semibold text-black dark:text-white">Settings</h1>
        <div className="w-12"></div>
      </header>

      <main className="pb-10">
        <section className="mt-8 px-4">
          <h2 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Account</h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative group">
                  <div className="w-20 h-20 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center overflow-hidden border-2 border-brand-primary">
                    <img alt="User Profile" className="w-full h-full object-cover" src={user.photo} referrerPolicy="no-referrer" />
                  </div>
                  <button 
                    onClick={handlePhotoChange}
                    className="absolute bottom-0 right-0 p-1.5 bg-brand-primary text-white rounded-full shadow-lg hover:scale-110 transition-transform"
                  >
                    <Camera size={14} />
                  </button>
                </div>
                <div className="flex-1">
                  {isEditingName ? (
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={tempName} 
                        onChange={(e) => setTempName(e.target.value)}
                        className="flex-1 bg-slate-100 dark:bg-slate-700 border-none rounded-lg px-3 py-1 text-lg font-medium dark:text-white focus:ring-2 focus:ring-brand-primary outline-none"
                        autoFocus
                      />
                      <button onClick={saveName} className="p-2 bg-brand-primary text-white rounded-lg"><Check size={20} /></button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold dark:text-white">{user.name}</p>
                      <button onClick={() => setIsEditingName(true)} className="text-slate-400 hover:text-brand-primary"><Sparkles size={16} /></button>
                    </div>
                  )}
                  <p className="text-sm text-gray-500 dark:text-slate-400">Premium Member</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 px-4">
          <h2 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Notifications & Alarms</h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm divide-y divide-gray-100 dark:divide-slate-700">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-blue-500 rounded-lg text-white">
                  <Bell size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[17px] dark:text-white">Device Notifications</span>
                  <span className="text-[10px] text-slate-400">Status: {permissionStatus}</span>
                </div>
              </div>
              {permissionStatus !== 'granted' ? (
                <button 
                  onClick={requestPermission}
                  className="px-3 py-1 bg-brand-primary text-white rounded-lg text-xs font-bold transition-colors"
                >
                  Enable
                </button>
              ) : (
                <span className="text-green-500 text-xs font-bold flex items-center gap-1">
                  <Check size={14} />
                  Always Enabled
                </span>
              )}
            </div>

            <div className="p-4 cursor-pointer active:bg-slate-50 dark:active:bg-slate-700" onClick={() => setShowSoundPicker(!showSoundPicker)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-red-500 rounded-lg text-white">
                    <Volume2 size={18} />
                  </div>
                  <span className="text-[17px] dark:text-white">Notification Sound</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      const soundUrls: Record<string, string> = {
                        'Default': 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
                        'Chime': 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
                        'Digital': 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
                        'Nature': 'https://assets.mixkit.co/active_storage/sfx/2567/2567-preview.mp3',
                        'Bell': 'https://assets.mixkit.co/active_storage/sfx/2566/2566-preview.mp3',
                        'Success': 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
                        'Alert': 'https://assets.mixkit.co/active_storage/sfx/951/951-preview.mp3'
                      };
                      const audio = new Audio(soundUrls[notificationSound] || soundUrls['Default']);
                      audio.play().catch(err => console.log(err));
                    }}
                    className="p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 hover:text-brand-primary transition-colors"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                  <span className="text-gray-500 dark:text-slate-400">{notificationSound}</span>
                  <ChevronRight size={20} className={`text-gray-400 transition-transform ${showSoundPicker ? 'rotate-90' : ''}`} />
                </div>
              </div>
              {showSoundPicker && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {['Default', 'Chime', 'Digital', 'Nature', 'Bell', 'Success', 'Alert'].map(s => (
                    <button 
                      key={s}
                      onClick={(e) => {
                        e.stopPropagation();
                        setNotificationSound(s);
                        setShowSoundPicker(false);
                      }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${notificationSound === s ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8 px-4">
          <h2 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Appearance</h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-1.5 bg-gray-500 rounded-lg text-white">
                <Sparkles size={18} />
              </div>
              <span className="text-[17px] dark:text-white">Theme</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center gap-2 p-3 border-2 rounded-lg transition-all ${theme === 'light' ? 'border-brand-primary bg-blue-50 dark:bg-blue-900/20' : 'border-transparent bg-gray-50 dark:bg-slate-700'}`}
              >
                <div className="w-full h-16 bg-white border border-gray-200 rounded-md shadow-sm relative overflow-hidden">
                  <div className="absolute top-2 left-2 w-8 h-1 bg-gray-200 rounded"></div>
                  <div className="absolute top-4 left-2 w-12 h-1 bg-gray-100 rounded"></div>
                </div>
                <span className="text-sm font-medium dark:text-white">Light</span>
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center gap-2 p-3 border-2 rounded-lg transition-all ${theme === 'dark' ? 'border-brand-primary bg-blue-50 dark:bg-blue-900/20' : 'border-transparent bg-gray-50 dark:bg-slate-700'}`}
              >
                <div className="w-full h-16 bg-slate-900 border border-gray-700 rounded-md shadow-sm relative overflow-hidden">
                  <div className="absolute top-2 left-2 w-8 h-1 bg-gray-700 rounded"></div>
                  <div className="absolute top-4 left-2 w-12 h-1 bg-gray-800 rounded"></div>
                </div>
                <span className="text-sm font-medium dark:text-white">Dark</span>
              </button>
            </div>
          </div>
        </section>

        <section className="mt-8 px-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm">
            <button className="w-full p-4 text-left text-red-500 font-medium active:bg-red-50 dark:active:bg-red-900/10 transition-colors">
              Sign Out
            </button>
          </div>
          <p className="text-center mt-6 text-xs text-gray-400">Version 2.4.1 (Build 108)</p>
        </section>
      </main>
    </div>
  );
};

const LearningPath = ({ onBack, setScreen, progress, learningPath, setSelectedModuleId }: { 
  onBack: () => void, 
  setScreen: (s: Screen) => void,
  progress: number,
  learningPath: LearningStep[],
  setSelectedModuleId: (id: string) => void
}) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24 transition-colors duration-300">
      <header className="sticky top-0 z-10 flex items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 justify-between border-b border-slate-200 dark:border-slate-800">
        <button onClick={onBack} className="text-slate-900 dark:text-white flex size-10 items-center justify-center"><ChevronLeft size={24} /></button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold">Learning Path</h2>
        <button className="flex size-10 items-center justify-center text-slate-900 dark:text-white"><Search size={24} /></button>
      </header>

      <main>
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-slate-900 m-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-900 dark:text-white text-base font-bold">Course Progress</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Keep going, you're doing great!</p>
            </div>
            <p className="text-brand-orange text-2xl font-black">{progress}%</p>
          </div>
          <div className="w-full h-3 rounded-full bg-orange-50 dark:bg-orange-900/20">
            <div className="h-full rounded-full bg-brand-orange shadow-[0_0_10px_rgba(241,90,36,0.3)]" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="px-6 py-2">
          <h3 className="text-slate-900 dark:text-white text-2xl font-extrabold leading-tight">Generative AI & Computer Vision Roadmap</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Master the future, one step at a time.</p>
        </div>

        <div className="flex flex-col px-6 py-6">
          {learningPath.map((step, index) => (
            <div key={step.id} className="relative flex gap-4 pb-8 group">
              {index !== learningPath.length - 1 && (
                <div className={`absolute left-[19px] top-10 bottom-0 w-[2px] ${step.status === 'completed' ? 'bg-brand-orange' : 'bg-slate-200 dark:bg-slate-800'}`} />
              )}
              <div className="relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-all ${
                  step.status === 'completed' ? 'bg-brand-orange text-white' :
                  step.status === 'current' ? 'bg-orange-50 dark:bg-orange-900/20 border-2 border-brand-orange text-brand-orange' :
                  'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400'
                }`}>
                  {step.status === 'completed' && <Check size={20} strokeWidth={3} />}
                  {step.status === 'current' && <Play size={18} fill="currentColor" />}
                  {step.status === 'locked' && <Lock size={18} />}
                </div>
              </div>
              <div className={`flex flex-1 flex-col gap-2 ${step.status === 'locked' ? 'opacity-60' : ''}`}>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <p className="text-slate-900 dark:text-white text-lg font-bold">{step.title}</p>
                    {step.status === 'current' && (
                      <span className="bg-orange-100 dark:bg-orange-900/40 text-brand-orange text-[10px] font-bold px-2 py-0.5 rounded uppercase">Current</span>
                    )}
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{step.description}</p>
                </div>
                
                {step.status === 'current' && (
                  <div className="flex gap-3 mt-1">
                    <button 
                      onClick={() => {
                        setSelectedModuleId(step.id);
                        setScreen('learning-materials');
                      }}
                      className="flex-1 rounded-xl bg-brand-orange py-3 text-white text-sm font-bold shadow-lg shadow-brand-orange/20 active:scale-95 transition-transform"
                    >
                      Resume Learning
                    </button>
                    <button className="flex items-center justify-center px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
                      <Bookmark size={20} fill="currentColor" />
                    </button>
                  </div>
                )}

                {step.tags && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {step.tags.map(tag => (
                      <span key={tag} className="bg-gray-100 text-slate-600 text-xs px-2.5 py-1 rounded-full font-medium">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const LearningMaterials = ({ 
  onBack, 
  onComplete,
  currentModule
}: { 
  onBack: () => void, 
  onComplete: () => void,
  currentModule: LearningStep | undefined
}) => {
  const getMaterials = () => {
    if (!currentModule) return [];

    switch (currentModule.id) {
      case '1': // Foundations
        return [
          {
            id: 'm1',
            title: 'Linear Algebra for Machine Learning',
            type: 'video',
            duration: '12 mins',
            provider: '3Blue1Brown',
            url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab',
          },
          {
            id: 'm2',
            title: 'Python for Data Science Handbook',
            type: 'book',
            duration: '45 mins read',
            provider: 'O\'Reilly',
            url: 'https://jakevdp.github.io/PythonDataScienceHandbook/',
          },
          {
            id: 'm3',
            title: 'NumPy Fundamentals Guide',
            type: 'link',
            duration: '10 mins',
            provider: 'Official Docs',
            url: 'https://numpy.org/doc/stable/user/absolute_beginners.html',
          }
        ];
      case '2': // LLMs & Prompt Engineering
        return [
          {
            id: 'm4',
            title: 'Attention Is All You Need (Paper Explained)',
            type: 'video',
            duration: '18 mins',
            provider: 'Yannic Kilcher',
            url: 'https://www.youtube.com/watch?v=iDulhoQ2pro',
          },
          {
            id: 'm5',
            title: 'Prompt Engineering Guide',
            type: 'link',
            duration: '20 mins',
            provider: 'DAIR.AI',
            url: 'https://www.promptingguide.ai/',
          },
          {
            id: 'm6',
            title: 'Hugging Face NLP Course',
            type: 'book',
            duration: '1h read',
            provider: 'Hugging Face',
            url: 'https://huggingface.co/learn/nlp-course/chapter1/1',
          }
        ];
      case '3': // Image Generation
        return [
          {
            id: 'm7',
            title: 'How Stable Diffusion Works',
            type: 'video',
            duration: '15 mins',
            provider: 'Computerphile',
            url: 'https://www.youtube.com/watch?v=1CIpzeNxIhU',
          },
          {
            id: 'm8',
            title: 'Generative Adversarial Networks (GANs)',
            type: 'link',
            duration: '25 mins',
            provider: 'Google Developers',
            url: 'https://developers.google.com/machine-learning/gan',
          }
        ];
      case '4': // Object Detection
        return [
          {
            id: 'm9',
            title: 'YOLOv8 Explained: Real-time Object Detection',
            type: 'video',
            duration: '22 mins',
            provider: 'Ultralytics',
            url: 'https://www.youtube.com/watch?v=mgZew_X6j_4',
          },
          {
            id: 'm10',
            title: 'Object Detection with OpenCV and Python',
            type: 'link',
            duration: '30 mins',
            provider: 'PyImageSearch',
            url: 'https://pyimagesearch.com/2017/09/11/object-detection-with-deep-learning-and-opencv/',
          },
          {
            id: 'm11',
            title: 'Training a Custom YOLOv8 Model',
            type: 'book',
            duration: '40 mins read',
            provider: 'Roboflow',
            url: 'https://blog.roboflow.com/how-to-train-yolov8-on-a-custom-dataset/',
          }
        ];
      case '5': // Image Segmentation
        return [
          {
            id: 'm12',
            title: 'Image Segmentation: U-Net Architecture',
            type: 'video',
            duration: '14 mins',
            provider: 'DigitalSreeni',
            url: 'https://www.youtube.com/watch?v=azM576Z2aWw',
          },
          {
            id: 'm13',
            title: 'Segment Anything Model (SAM) Guide',
            type: 'link',
            duration: '15 mins',
            provider: 'Meta AI',
            url: 'https://segment-anything.com/',
          },
          {
            id: 'm14',
            title: 'Fast.ai: Lesson 3 - Segmentation',
            type: 'book',
            duration: '1.5h read',
            provider: 'Fast.ai',
            url: 'https://course.fast.ai/Lessons/lesson3.html',
          }
        ];
      default:
        return [
          {
            id: 'm-generic',
            title: 'Introduction to Artificial Intelligence',
            type: 'video',
            duration: '10 mins',
            provider: 'Elements of AI',
            url: 'https://www.elementsofai.com/',
          }
        ];
    }
  };

  const materials = getMaterials();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24 transition-colors duration-300">
      <header className="sticky top-0 z-10 flex items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 justify-between border-b border-slate-200 dark:border-slate-800">
        <button onClick={onBack} className="text-slate-900 dark:text-white flex size-10 items-center justify-center"><ChevronLeft size={24} /></button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold">Materials</h2>
        <div className="w-10"></div>
      </header>

      <main className="p-6 space-y-6">
        <div className="bg-brand-orange/10 p-6 rounded-2xl border border-brand-orange/20">
          <h3 className="text-brand-orange font-bold text-lg mb-1">Current Module</h3>
          <p className="text-slate-700 dark:text-slate-200 font-medium">{currentModule?.title || 'Loading...'}</p>
          <div className="mt-4 flex items-center gap-2 text-brand-orange text-sm font-bold">
            <Clock size={16} />
            <span>15 mins today</span>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Free Resources</h4>
          {materials.map((item) => (
            <div 
              key={item.id} 
              onClick={() => window.open(item.url, '_blank')}
              className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 group hover:border-brand-orange/30 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-brand-orange group-hover:bg-orange-50 dark:group-hover:bg-orange-950/30 transition-colors">
                {item.type === 'video' && <Video size={24} />}
                {item.type === 'book' && <BookOpen size={24} />}
                {item.type === 'link' && <LinkIcon size={24} />}
              </div>
              <div className="flex-1">
                <h5 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{item.title}</h5>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">{item.provider} • {item.duration}</p>
              </div>
              <div className="text-slate-300 group-hover:text-brand-orange transition-colors">
                <ArrowRight size={20} />
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={onComplete}
          className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-8"
        >
          Mark Today's Session Complete
          <CheckCircle2 size={20} />
        </button>
      </main>
    </div>
  );
};

const Explore = ({ setScreen }: { setScreen: (s: Screen) => void }) => {
  const specializations = [
    {
      id: 'gen-ai',
      title: 'Generative AI',
      description: 'Master LLMs, GANs, and Diffusion models. Learn to build applications that create text, images, and code from scratch.',
      tag: 'Popular',
      tagColor: 'bg-indigo-50 text-indigo-600',
      gradient: 'from-indigo-500 to-purple-500',
      image: 'https://picsum.photos/seed/ai/600/400'
    },
    {
      id: 'cv',
      title: 'Computer Vision',
      description: 'Teach machines to see. Explore object detection, image segmentation, and facial recognition using deep learning.',
      tag: 'Advanced',
      tagColor: 'bg-emerald-50 text-emerald-600',
      gradient: 'from-emerald-400 to-cyan-500',
      image: 'https://picsum.photos/seed/vision/600/400'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24 transition-colors duration-300">
      <header className="bg-white dark:bg-slate-900 px-6 pt-12 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight dark:text-white">Explore</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Choose your specialization path</p>
          </div>
          <button className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <User size={24} className="text-slate-600 dark:text-slate-300" />
          </button>
        </div>
      </header>

      <main className="p-6 space-y-8">
        {specializations.map((spec) => (
          <article key={spec.id} className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden card-shadow flex flex-col border border-slate-50 dark:border-slate-700">
            <div className={`h-48 bg-gradient-to-br ${spec.gradient} relative overflow-hidden`}>
              <img alt={spec.title} className="w-full h-full object-cover mix-blend-overlay" src={spec.image} referrerPolicy="no-referrer" />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-xl font-bold dark:text-white">{spec.title}</h2>
                <span className={`px-2 py-1 ${spec.tagColor} text-[10px] font-bold uppercase rounded tracking-wider`}>{spec.tag}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                {spec.description}
              </p>
              <button 
                onClick={() => setScreen('path')}
                className="w-full bg-slate-900 dark:bg-slate-700 text-white font-semibold py-4 rounded-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              >
                Start Learning
                <ChevronRight size={20} />
              </button>
            </div>
          </article>
        ))}
      </main>
    </div>
  );
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [learningPath, setLearningPath] = useState<LearningStep[]>(INITIAL_LEARNING_PATH);
  const [progress, setProgress] = useState(0);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  
  // Lifted State
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [user, setUser] = useState<UserProfile>({
    name: 'WICHA',
    photo: 'https://picsum.photos/seed/user/200/200'
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('planit-theme');
    return (saved === 'dark' || saved === 'light') ? saved : 'light';
  });
  const [notificationSound, setNotificationSound] = useState('Default');
  const [reminders, setReminders] = useState<Plan[]>(() => {
    const saved = localStorage.getItem('planit-reminders');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingReminder, setEditingReminder] = useState<Plan | null>(null);
  const [permissionStatus, setPermissionStatus] = useState(Notification.permission);

  // --- Push Subscription & SW Registration ---

  // Sync reminders into Service Worker cache so it can fire notifications even when the app is closed
  const syncRemindersToSW = (currentReminders: Plan[]) => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        reg.active?.postMessage({ type: 'SYNC_REMINDERS', reminders: currentReminders });
      });
    }
  };

  // Register background sync so SW checks reminders every minute even when app is in background
  const registerBackgroundSync = () => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      navigator.serviceWorker.ready.then(reg => {
        // Schedule periodic background sync check
        const scheduleSync = () => {
          (reg as any).sync?.register('check-reminders').catch((e: any) => console.log('BG sync register:', e));
        };
        scheduleSync();
        // Re-register every 60 seconds as a fallback heartbeat
        setInterval(scheduleSync, 60_000);
      });
    }
  };

  const requestPermission = () => {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then(status => {
      setPermissionStatus(status);
      if (status === 'granted') {
        sendBrowserNotification("Notifications Enabled", { body: "You will now receive reminder alerts even when the app is in the background." });
        registerBackgroundSync();
        syncRemindersToSW(reminders);
      }
    });
  };

  // Persist reminders to localStorage AND sync to SW cache
  useEffect(() => {
    localStorage.setItem('planit-reminders', JSON.stringify(reminders));
    syncRemindersToSW(reminders);
  }, [reminders]);

  // Register SW and kick off background sync on mount
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(reg => {
        console.log('SW registered:', reg.scope);
        if (Notification.permission === 'granted') {
          registerBackgroundSync();
          syncRemindersToSW(reminders);
        }
      }).catch(err => console.error('SW registration failed:', err));
    }
  }, []);

  const playNotificationSound = (soundName?: string) => {
    const soundUrls: Record<string, string> = {
      'Default': 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
      'Chime': 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
      'Digital': 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
      'Nature': 'https://assets.mixkit.co/active_storage/sfx/2567/2567-preview.mp3',
      'Bell': 'https://assets.mixkit.co/active_storage/sfx/2566/2566-preview.mp3',
      'Success': 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
      'Alert': 'https://assets.mixkit.co/active_storage/sfx/951/951-preview.mp3'
    };

    const soundToPlay = soundName || notificationSound;
    const url = soundUrls[soundToPlay] || soundUrls['Default'];
    
    const audio = new Audio(url);
    audio.play()
      .catch(e => console.error('Audio playback failed:', e));
  };

  // Theme effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('planit-theme', theme);
  }, [theme]);

  // Notification Logic
  const lastFiredReminderRef = useRef<string | null>(null);

  const checkReminders = () => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const currentDate = `${year}-${month}-${day}`;
    
    reminders.forEach(reminder => {
      const reminderKey = `reminder-${reminder.id}-${currentTime}`;
      const isToday = reminder.date === currentDate;
      const isDaily = reminder.repeat === 'daily';

      if (reminder.remindMe && (isToday || isDaily) && reminder.time === currentTime && lastFiredReminderRef.current !== reminderKey) {
        console.log(`Triggering reminder: ${reminder.title}`);
        sendBrowserNotification(`Reminder: ${reminder.title}`, {
          body: `It's time for ${reminder.title}!`,
          icon: user.photo,
          tag: reminderKey,
          requireInteraction: true
        });
        playNotificationSound();
        lastFiredReminderRef.current = reminderKey;
      }
    });
  };

  useEffect(() => {
    const interval = setInterval(checkReminders, 1000);
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkReminders();
        // Re-sync reminders into SW whenever user returns to the app
        syncRemindersToSW(reminders);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [reminders, user.photo, notificationSound]);

  const sendBrowserNotification = (title: string, options?: NotificationOptions) => {
    if (!("Notification" in window)) return;
    
    const triggerNotification = (reg?: ServiceWorkerRegistration) => {
      if (reg && reg.showNotification) {
        reg.showNotification(title, options);
      } else {
        new Notification(title, options);
      }
    };

    if (Notification.permission === "granted") {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
          triggerNotification(registration);
        });
      } else {
        triggerNotification();
      }
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(registration => {
              triggerNotification(registration);
            });
          } else {
            triggerNotification();
          }
        }
      });
    }
  };

  const addNotification = (title: string, description: string, type: 'meeting' | 'task' | 'update') => {
    const newNotif: AppNotification = {
      id: Date.now().toString(),
      title,
      description,
      time: 'Now',
      type
    };
    
    setNotifications(prev => [newNotif, ...prev]);
    sendBrowserNotification(title, { body: description, icon: user.photo });
    playNotificationSound();
  };

  const [tasks, setTasks] = useState<{id: string, title: string, time: string, completed: boolean, color: string, iconColor: string}[]>([
    { 
      id: 'daily-learning', 
      title: 'Learning: Foundations', 
      time: '08:00 PM - 08:15 PM', 
      completed: false, 
      color: 'bg-orange-50', 
      iconColor: 'text-brand-orange' 
    }
  ]);

  const handleCompleteSession = () => {
    // Increment progress by 4% each time a session is completed
    const newProgress = progress + 4;
    
    if (newProgress >= 100) {
      // Current module finished!
      const currentIndex = learningPath.findIndex(s => s.status === 'current');
      if (currentIndex !== -1) {
        const newPath = [...learningPath];
        newPath[currentIndex].status = 'completed';
        
        // Unlock next if exists
        if (currentIndex + 1 < newPath.length) {
          newPath[currentIndex + 1].status = 'current';
          
          // Update dashboard task
          setTasks(prev => prev.map(t => 
            t.id === 'daily-learning' 
              ? { ...t, title: `Learning: ${newPath[currentIndex + 1].title}`, completed: false }
              : t
          ));
        }
        
        setLearningPath(newPath);
        setProgress(0); // Reset for next module
      }
    } else {
      setProgress(newProgress);
    }
    
    setScreen('path');
  };

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard':
        return (
          <Dashboard 
            setScreen={setScreen} 
            tasks={tasks} 
            setTasks={setTasks} 
            user={user} 
            reminders={reminders} 
            setReminders={setReminders} 
            setEditingReminder={setEditingReminder}
            permissionStatus={permissionStatus}
            requestPermission={requestPermission}
          />
        );
      case 'notifications':
        return <Notifications onBack={() => setScreen('dashboard')} notifications={notifications} setNotifications={setNotifications} />;
      case 'calendar':
        return (
          <CalendarView 
            onBack={() => setScreen('dashboard')} 
            reminders={reminders} 
            setReminders={setReminders} 
          />
        );
      case 'new-plan':
        return (
          <NewPlan 
            onBack={() => setScreen('dashboard')} 
            setReminders={setReminders} 
            editingReminder={editingReminder} 
            setEditingReminder={setEditingReminder} 
          />
        );
      case 'settings':
        return (
          <Settings 
            onBack={() => setScreen('dashboard')} 
            user={user}
            setUser={setUser}
            theme={theme}
            setTheme={setTheme}
            notificationSound={notificationSound}
            setNotificationSound={setNotificationSound}
            setScreen={setScreen}
            permissionStatus={permissionStatus}
            requestPermission={requestPermission}
          />
        );
      case 'path':
        return (
          <LearningPath 
            onBack={() => setScreen('dashboard')} 
            setScreen={setScreen}
            progress={progress}
            learningPath={learningPath}
            setSelectedModuleId={setSelectedModuleId}
          />
        );
      case 'explore':
        return <Explore setScreen={setScreen} />;
      case 'learning-materials':
        return (
          <LearningMaterials 
            onBack={() => setScreen('path')} 
            onComplete={handleCompleteSession}
            currentModule={learningPath.find(s => s.id === selectedModuleId) || learningPath.find(s => s.status === 'current')}
          />
        );
      default:
        return (
          <Dashboard 
            setScreen={setScreen} 
            tasks={tasks} 
            setTasks={setTasks} 
            user={user} 
            reminders={reminders} 
            setReminders={setReminders} 
            setEditingReminder={setEditingReminder}
            permissionStatus={permissionStatus}
            requestPermission={requestPermission}
          />
        );
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-950 shadow-2xl min-h-screen relative overflow-x-hidden transition-colors duration-300">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      
      {['dashboard', 'settings', 'path', 'explore'].includes(screen) && (
        <BottomNav currentScreen={screen} setScreen={setScreen} />
      )}
    </div>
  );
}
