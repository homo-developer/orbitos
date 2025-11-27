import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Activity, Zap, Terminal, Settings, User, Cpu, Globe, Shield, 
  Wifi, Command, Power, RefreshCw, Lock, ChevronRight, Bell, 
  MoreVertical, CheckCircle2, AlertTriangle, XCircle, Play, Server,
  LogOut, Hash, Mail, MapPin
} from 'lucide-react';

// --- UTILS & DATA GENERATION ---
const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

// Initial Bot Data
const INITIAL_BOTS = [
  { id: 'ALPHA', name: 'Shard-Alpha', status: 'online', cpu: 45, ram: 1024, ping: 24, uptime: 12000 },
  { id: 'BETA',  name: 'Shard-Beta',  status: 'online', cpu: 32, ram: 890,  ping: 45, uptime: 8000 },
  { id: 'GAMMA', name: 'Shard-Gamma', status: 'maintenance', cpu: 0,  ram: 200,  ping: 0,  uptime: 0 },
];

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [bootSequence, setBootSequence] = useState(true);
  
  // --- GLOBAL STATE (The Brain) ---
  const [bots, setBots] = useState(INITIAL_BOTS);
  const [systemLogs, setSystemLogs] = useState([{ type: 'sys', text: 'Orbit.OS Kernel loaded.' }]);
  const [notifications, setNotifications] = useState([]);
  const [perfHistory, setPerfHistory] = useState(new Array(20).fill(30));
  const [sliderVal, setSliderVal] = useState(65);
  
  // Modal State for confirmations
  const [modal, setModal] = useState({ visible: false, title: '', message: '', onConfirm: null, confirmText: 'Confirm' });

  // --- ACTIONS ---
  const openModal = (title, message, onConfirm, confirmText = 'Confirm') => 
    setModal({ visible: true, title, message, onConfirm, confirmText });
  const closeModal = () => 
    setModal({ visible: false, title: '', message: '', onConfirm: null, confirmText: 'Confirm' });

  const addLog = (text, type = 'info') => {
    setSystemLogs(prev => [...prev, { type, text, time: new Date().toLocaleTimeString() }]);
  };

  const notify = (title, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, title, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  };

  const toggleBot = (id, action) => { // action: 'start' | 'stop'
    setBots(prev => prev.map(bot => {
      if (bot.id === id) {
        const newStatus = action === 'start' ? 'online' : 'offline';
        addLog(`Bot ${id} state changed to ${newStatus}`, action === 'start' ? 'success' : 'error');
        notify(`Shard ${id} ${action === 'start' ? 'Online' : 'Stopped'}`, action === 'start' ? 'success' : 'error');
        return { ...bot, status: newStatus, cpu: action === 'start' ? 20 : 0, ping: 0 };
      }
      return bot;
    }));
  };

  const restartAll = () => {
    addLog('Initiating Global Restart sequence...', 'warn');
    setBots(prev => prev.map(b => ({ ...b, status: 'restarting', cpu: 0 })));
    notify('System Restarting...', 'info');
    setTimeout(() => {
        setBots(prev => prev.map(b => ({ ...b, status: 'online', cpu: 10, ping: 20 })));
        addLog('Global Restart Complete', 'success');
        notify('System Restarted', 'success');
    }, 3000);
  };
  
  const initiateLockdown = () => {
      addLog('!!! EMERGENCY LOCKDOWN INITIATED !!!', 'error');
      notify('Lockdown Active', 'error');
  };

  // --- THE HEARTBEAT (Simulation Loop) ---
  useEffect(() => {
    const timer = setTimeout(() => setBootSequence(false), 2000);

    const interval = setInterval(() => {
      setBots(currentBots => 
        currentBots.map(bot => {
          if (bot.status !== 'online') return bot;
          
          const loadChange = (Math.random() - 0.5) * 10;
          const pingChange = (Math.random() - 0.5) * 5;
          
          return {
            ...bot,
            cpu: clamp(Math.floor(bot.cpu + loadChange), 5, 99),
            ping: clamp(Math.floor(bot.ping + pingChange), 10, 150),
            uptime: bot.uptime + 1
          };
        })
      );
    }, 1500);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  // Update History based on average CPU
  useEffect(() => {
    const activeBots = bots.filter(b => b.status === 'online');
    const avgCpu = activeBots.length > 0 
      ? activeBots.reduce((acc, b) => acc + b.cpu, 0) / activeBots.length 
      : 0;

    setPerfHistory(prev => [...prev.slice(1), avgCpu]);
  }, [bots]);

  return (
    <div className="min-h-screen w-full bg-[#050505] text-white flex items-center justify-center font-sans selection:bg-violet-500/30 overflow-hidden relative">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      {/* Notifications Layer */}
      <div className="absolute top-6 left-0 right-0 z-50 flex flex-col items-center gap-2 pointer-events-none">
        {notifications.map(n => (
            <div key={n.id} className={`pointer-events-auto px-4 py-2 rounded-full backdrop-blur-xl border flex items-center gap-2 shadow-2xl animate-slideDown
              ${n.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 
                n.type === 'error' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 
                n.type === 'info' ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-white/10 border-white/10 text-white'}
            `}>
                {n.type === 'success' && <CheckCircle2 size={14} />}
                {n.type === 'error' && <XCircle size={14} />}
                {n.type === 'info' && <AlertTriangle size={14} />}
                <span className="text-xs font-bold">{n.title}</span>
            </div>
        ))}
      </div>
      
      {/* Custom Modal */}
      {modal.visible && (
        <Modal 
            title={modal.title} 
            message={modal.message} 
            onConfirm={modal.onConfirm} 
            onCancel={closeModal} 
            confirmText={modal.confirmText}
        />
      )}

      {/* Main Container */}
      <div className={`
        relative w-full max-w-[390px] h-[844px] bg-[#0a0a0a]/80 backdrop-blur-2xl 
        border border-white/5 rounded-[44px] shadow-2xl overflow-hidden flex flex-col
        transition-all duration-1000 ease-out
        ${bootSequence ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}
        ring-1 ring-white/10
      `}>
        
        {/* Header */}
        <header className="px-6 pt-12 pb-4 flex justify-between items-center z-20">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Command size={20} className="text-white" />
             </div>
             <div>
               <h1 className="text-lg font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">ORBIT<span className="text-violet-500">.OS</span></h1>
               <div className="flex items-center gap-1.5">
                 <span className={`w-1.5 h-1.5 rounded-full ${bots.some(b => b.status === 'online') ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                 <span className="text-[10px] uppercase tracking-widest text-emerald-500/80 font-medium">
                    {bots.some(b => b.status === 'online') ? 'Online' : 'Offline'}
                 </span>
               </div>
             </div>
          </div>
          <button className="p-2.5 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 transition-colors relative group">
             <Bell size={18} className="text-white/70 group-hover:text-white transition-colors" />
             {notifications.length > 0 && <span className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-[#0a0a0a]"></span>}
          </button>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden pb-28 px-4 no-scrollbar z-10 space-y-6">
          {activeTab === 'dashboard' && <Dashboard bots={bots} history={perfHistory} />}
          {activeTab === 'controls' && <Controls 
            bots={bots} 
            onToggle={toggleBot} 
            onRestart={restartAll} 
            onLockdown={initiateLockdown}
            openModal={openModal}
            sliderVal={sliderVal}
            setSliderVal={setSliderVal}
          />}
          {activeTab === 'terminal' && <TerminalView logs={systemLogs} bots={bots} onCommand={addLog} onAction={toggleBot} />}
          {activeTab === 'settings' && <SettingsView />}
          {activeTab === 'profile' && <ProfileView />}
        </main>

        {/* Dock Navigation */}
        <div className="absolute bottom-8 left-0 w-full px-6 z-30">
          <nav className="h-[72px] bg-white/5 backdrop-blur-xl border border-white/10 rounded-[24px] flex items-center justify-between px-2 shadow-2xl shadow-black/50">
             <NavIcon icon={Activity} id="dashboard" active={activeTab} set={setActiveTab} />
             <NavIcon icon={Zap} id="controls" active={activeTab} set={setActiveTab} />
             
             {/* FAB Terminal Button */}
             <div className="relative -top-6">
               <button 
                 onClick={() => setActiveTab('terminal')}
                 className={`w-14 h-14 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/40 border-[4px] border-[#0a0a0a] transition-transform hover:scale-105 active:scale-95 ${activeTab === 'terminal' ? 'ring-2 ring-white' : ''}`}
               >
                 <Terminal size={24} className="text-white" />
               </button>
             </div>

             <NavIcon icon={Settings} id="settings" active={activeTab} set={setActiveTab} />
             <NavIcon icon={User} id="profile" active={activeTab} set={setActiveTab} />
          </nav>
        </div>
      </div>
    </div>
  );
};

// --- CORE COMPONENTS ---

const Modal = ({ visible, title, message, onConfirm, onCancel, confirmText }) => {
    if (!visible) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
            <div className="w-full max-w-xs p-6 rounded-3xl bg-[#0a0a0a]/95 border border-white/10 shadow-2xl space-y-4 animate-scaleUp">
                <h3 className="text-xl font-bold text-white text-center tracking-tight">{title}</h3>
                <p className="text-sm text-white/70 text-center">{message}</p>
                <div className="flex gap-3 pt-2">
                    <button 
                        onClick={onCancel}
                        className="flex-1 px-4 py-3 rounded-xl bg-white/5 text-white/70 text-sm font-medium hover:bg-white/10 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={onConfirm}
                        className="flex-1 px-4 py-3 rounded-xl bg-violet-600 text-white text-sm font-bold shadow-lg shadow-violet-500/30 hover:bg-violet-700 transition-colors"
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- VIEWS ---

const Dashboard = ({ bots, history }) => {
  const activeBots = bots.filter(b => b.status === 'online');
  const totalCpu = activeBots.reduce((acc, b) => acc + b.cpu, 0);
  const maxCpu = activeBots.length * 100;
  const avgCpu = Math.round(totalCpu / (activeBots.length || 1));
  
  // Calculate SVG Path for chart
  const getPath = (data) => {
      const max = 100;
      const points = data.map((val, i) => {
          const x = (i / (data.length - 1)) * 100;
          const y = 100 - (val / max) * 100;
          return `${x},${y}`;
      });
      return `M0,100 L0,${100 - (data[0]/max)*100} L${points.join(' L')} L100,100 Z`;
  };

  const linePath = getPath(history);

  return (
    <div className="animate-slideUp space-y-6">
      
      {/* Reactor Status Ring */}
      <div className="relative w-full aspect-square max-h-[260px] mx-auto flex items-center justify-center">
         <svg className="absolute inset-0 w-full h-full animate-spin-slow opacity-30" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="url(#grad1)" strokeWidth="0.5" strokeDasharray="4 4" />
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
         </svg>
         
         <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="none" stroke="#27272a" strokeWidth="6" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="url(#grad2)" strokeWidth="6" 
                strokeDasharray="240" 
                strokeDashoffset={240 - (240 * avgCpu / 100)} 
                strokeLinecap="round" 
                className="transition-all duration-1000 ease-out drop-shadow-[0_0_10px_rgba(139,92,246,0.5)]" 
            />
             <defs>
              <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#d946ef" />
              </linearGradient>
            </defs>
         </svg>

         <div className="flex flex-col items-center justify-center z-10 text-center">
            <span className="text-xs font-medium text-white/40 tracking-widest mb-1">AVG. SHARD LOAD</span>
            <span className="text-5xl font-bold text-white tracking-tighter tabular-nums">{avgCpu}<span className="text-2xl text-white/40">%</span></span>
            <div className={`mt-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wide transition-colors
                ${avgCpu > 80 ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' : 'bg-violet-500/10 border-violet-500/20 text-violet-300'}
            `}>
              {avgCpu > 80 ? 'HIGH STRESS' : 'STABLE'}
            </div>
         </div>
      </div>

      {/* Live Chart Card */}
      <GlassCard className="relative overflow-hidden h-32 flex flex-col justify-end p-0">
         <div className="absolute top-4 left-4 z-10">
             <div className="text-xs font-mono text-white/50">CPU History (30s)</div>
         </div>
         <svg className="w-full h-24" preserveAspectRatio="none" viewBox="0 0 100 100">
             <path d={linePath} fill="url(#chartGrad)" opacity="0.5" />
             <path d={linePath.replace('M0,100 L0', 'M0').replace('L100,100 Z', '')} fill="none" stroke="#22d3ee" strokeWidth="1" vectorEffect="non-scaling-stroke" />
             <defs>
                 <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.5" />
                     <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                 </linearGradient>
             </defs>
         </svg>
      </GlassCard>

      {/* Active Bots List */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-4 px-1">
           <h3 className="text-sm font-semibold text-white/90">Shard Status</h3>
           <MoreVertical size={16} className="text-white/40" />
        </div>
        <div className="space-y-3">
          {bots.map((bot) => (
             <div key={bot.id} className="group relative flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-all">
                <div className="flex items-center gap-3">
                   <div className={`w-2 h-10 rounded-full transition-colors ${
                       bot.status === 'online' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 
                       bot.status === 'restarting' ? 'bg-amber-500' : 'bg-rose-500'
                   }`}></div>
                   <div>
                      <div className="text-sm font-medium text-white">{bot.name} <span className="text-xs font-mono text-white/30">({bot.id})</span></div>
                      <div className="text-[11px] text-white/40 font-mono">
                          {bot.status === 'online' ? `PING: ${bot.ping}ms` : 'NO SIGNAL'}
                      </div>
                   </div>
                </div>
                <div className={`text-xs font-mono transition-colors ${
                    bot.status === 'online' ? 'text-emerald-400' : 
                    bot.status === 'restarting' ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {bot.status.toUpperCase()}
                </div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Controls = ({ bots, onToggle, onRestart, onLockdown, openModal, sliderVal, setSliderVal }) => {
  const sliderRef = useRef(null);
  
  const handleDrag = (e) => {
      const rect = sliderRef.current.getBoundingClientRect();
      let x = e.clientX - rect.left;
      
      // Handle touch events
      if (e.touches && e.touches.length > 0) {
          x = e.touches[0].clientX - rect.left;
      }

      const percent = Math.min(Math.max((x / rect.width) * 100, 0), 100);
      setSliderVal(Math.round(percent));
  };
  
  const handleRestartClick = () => {
      openModal(
          'System Restart', 
          'Are you sure you want to initiate a global restart sequence? This will briefly disrupt all connected services.',
          () => { onRestart(); openModal('Restart Initiated', 'System is stabilizing...', null, 'OK') }
      );
  };
  
  const handleLockdownClick = () => {
      openModal(
          'EMERGENCY LOCKDOWN', 
          'This action will disable all outgoing network traffic. ONLY proceed if system integrity is compromised.',
          () => { onLockdown(); openModal('Lockdown Complete', 'The network shield is active.', null, 'OK') },
          'Lock Down'
      );
  };

  return (
    <div className="animate-slideUp space-y-8 pt-4">
      {/* Bot Toggles Grid */}
      <div className="grid grid-cols-1 gap-3">
          {bots.map(bot => (
            <div key={bot.id} className="p-4 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Server size={20} className={bot.status === 'online' ? 'text-violet-400' : 'text-white/30'} />
                    <div>
                        <div className="font-bold text-sm text-white">{bot.name}</div>
                        <div className={`text-xs ${bot.status === 'online' ? 'text-emerald-400' : 'text-rose-400'} font-mono`}>{bot.status.toUpperCase()}</div>
                    </div>
                </div>
                <button 
                    onClick={() => onToggle(bot.id, bot.status === 'online' ? 'stop' : 'start')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        bot.status === 'online' 
                        ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white' 
                        : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white'
                    }`}
                    disabled={bot.status === 'restarting'}
                >
                    {bot.status === 'online' ? 'STOP' : 'START'}
                </button>
            </div>
          ))}
      </div>

      {/* Global Actions */}
      <div className="grid grid-cols-2 gap-4">
         <button onClick={handleRestartClick} className="h-24 rounded-3xl bg-white/[0.03] border border-white/5 hover:bg-amber-500/10 hover:border-amber-500/30 active:scale-95 transition-all flex flex-col items-center justify-center gap-3 group">
             <RefreshCw size={24} className="text-amber-400 group-hover:rotate-180 transition-transform duration-500" />
             <span className="text-xs font-medium text-white/60 group-hover:text-amber-400">Restart System</span>
         </button>
         
         <button onClick={handleLockdownClick} className="h-24 rounded-3xl bg-white/[0.03] border border-white/5 hover:bg-rose-500/10 hover:border-rose-500/30 active:scale-95 transition-all flex flex-col items-center justify-center gap-3 group">
             <Lock size={24} className="text-rose-400" />
             <span className="text-xs font-medium text-white/60 group-hover:text-rose-400">Lockdown</span>
         </button>
      </div>

      {/* Interactive Slider */}
      <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/5 backdrop-blur-md">
        <div className="flex justify-between mb-4">
          <span className="text-xs font-bold text-white/70 uppercase">Max Thread Allocation</span>
          <span className="text-xs font-mono text-violet-400">{sliderVal}%</span>
        </div>
        <div 
            ref={sliderRef}
            onClick={handleDrag}
            onMouseDown={(e) => { e.preventDefault(); handleDrag(e); }}
            onMouseMove={(e) => e.buttons === 1 && handleDrag(e)}
            onTouchStart={(e) => handleDrag(e)}
            onTouchMove={(e) => handleDrag(e)}
            className="h-10 w-full bg-[#050505] rounded-xl relative flex items-center px-1 shadow-inner border border-white/5 cursor-pointer select-none"
        >
           <div className="absolute left-1 top-1 bottom-1 bg-white/10 rounded-lg pointer-events-none transition-all duration-75" style={{ width: `${sliderVal}%` }}></div>
           {/* Draggable thumb */}
           <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-white to-gray-300 shadow-lg absolute flex items-center justify-center pointer-events-none" style={{ left: `calc(${sliderVal}% - 16px)` }}>
             <div className="w-1 h-3 bg-gray-400 rounded-full mx-[1px]"></div>
             <div className="w-1 h-3 bg-gray-400 rounded-full mx-[1px]"></div>
           </div>
        </div>
      </div>
    </div>
  );
};

const TerminalView = ({ logs, bots, onCommand, onAction }) => {
  const bottomRef = useRef(null);
  const [input, setInput] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (!input.trim()) return;
      
      const cmd = input.trim();
      onCommand(cmd, 'user');
      
      const args = cmd.toLowerCase().split(' ');

      setTimeout(() => {
          if (cmd === 'help') {
              onCommand('Available: status, list, clear, start <id>, stop <id>', 'sys');
          } else if (cmd === 'list' || cmd === 'status') {
              bots.forEach(b => {
                  onCommand(`[${b.id}] ${b.name}: ${b.status.toUpperCase()} | CPU: ${b.cpu}%`, b.status === 'online' ? 'success' : 'error');
              });
          } else if (args[0] === 'stop' && args[1]) {
             const target = bots.find(b => b.id === args[1].toUpperCase());
             if (target) onAction(target.id, 'stop');
             else onCommand(`Error: Bot ID ${args[1]} not found.`, 'error');
          } else if (args[0] === 'start' && args[1]) {
             const target = bots.find(b => b.id === args[1].toUpperCase());
             if (target) onAction(target.id, 'start');
             else onCommand(`Error: Bot ID ${args[1]} not found.`, 'error');
          } else if (cmd === 'clear') {
              // Note: For a true clear, the App component would need to provide a state setter for logs.
              onCommand('Console buffer cleared (visually).', 'sys');
          } else {
              onCommand(`Command not found: ${args[0]}`, 'error');
          }
      }, 300);

      setInput('');
    }
  }

  return (
    <div className="h-full flex flex-col animate-slideUp">
      <div className="flex-1 bg-[#050505] rounded-3xl border border-white/10 p-4 font-mono text-xs overflow-y-auto shadow-inner mb-4 relative" style={{ minHeight: '400px' }}>
         <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-[#050505] to-transparent pointer-events-none"></div>
         <div className="space-y-2 pt-2 pb-4">
            {logs.map((l, i) => (
              <div key={i} className="break-words leading-relaxed">
                {l.type === 'user' && <span className="text-violet-500 font-bold mr-2">➜ ~</span>}
                {l.type === 'sys' && <span className="text-gray-500 mr-2">{'>>'}</span>}
                {l.type === 'success' && <CheckCircle2 size={10} className="inline mr-2 text-emerald-500" />}
                {l.type === 'error' && <XCircle size={10} className="inline mr-2 text-rose-500" />}
                {l.type === 'info' && <Terminal size={10} className="inline mr-2 text-cyan-400" />}
                {l.type === 'warn' && <AlertTriangle size={10} className="inline mr-2 text-amber-400" />}
                <span className={`
                  ${l.type === 'user' ? 'text-white' : ''}
                  ${l.type === 'sys' ? 'text-gray-400' : ''}
                  ${l.type === 'success' ? 'text-emerald-400' : ''}
                  ${l.type === 'error' ? 'text-rose-400' : ''}
                  ${l.type === 'info' ? 'text-cyan-400' : ''}
                  ${l.type === 'warn' ? 'text-amber-400' : ''}
                `}>{l.text}</span>
              </div>
            ))}
            <div ref={bottomRef} />
         </div>
      </div>
      
      <div className="relative">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter command (e.g., status, stop ALPHA)..." 
          className="w-full h-12 bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-violet-500/50 focus:bg-white/10 transition-all font-mono"
        />
        <ChevronRight size={18} className="absolute left-3 top-3 text-white/30" />
      </div>

      <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar pb-2">
         {['status', 'help', 'stop ALPHA', 'start BETA'].map(cmd => (
           <button key={cmd} onClick={() => setInput(cmd)} className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-xs font-mono text-white/60 hover:text-white hover:bg-white/10 hover:border-white/20 whitespace-nowrap transition-all">
             {cmd}
           </button>
         ))}
      </div>
    </div>
  );
};

const SettingsView = () => {
    return (
        <div className="space-y-6 animate-slideUp pt-4">
             <h2 className="text-xl font-bold text-white mb-6">System Settings</h2>

            <div className="space-y-4">
               <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest pl-2">System Preferences</h3>
               <div className="space-y-2">
                 <SettingItem icon={Bell} label="Push Notifications" toggle initialActive={true} />
                 <SettingItem icon={Shield} label="API Access Restriction" toggle initialActive={true} />
                 <SettingItem icon={Lock} label="Require Biometric Access" toggle initialActive={false} />
               </div>
            </div>
            
            <div className="space-y-4">
               <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest pl-2 pt-4">Display & Interface</h3>
               <div className="space-y-2">
                 <SettingItem icon={Terminal} label="Neon Terminal Theme" toggle initialActive={true} />
                 <SettingItem icon={Activity} label="High Refresh Rate Mode" toggle initialActive={false} />
                 <SettingItem icon={Globe} label="Server Time Zone" value="UTC+0" />
               </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-bold text-amber-500">Update Pending</h4>
                    <p className="text-xs text-amber-500/70 mt-1">A critical firmware patch is available. Please reboot soon.</p>
                </div>
            </div>
        </div>
    )
}

const ProfileView = () => {
    return (
        <div className="space-y-6 animate-slideUp pt-4">
            <h2 className="text-xl font-bold text-white mb-6">User Profile</h2>

            {/* User Card */}
            <div className="p-6 rounded-[32px] bg-gradient-to-br from-violet-900/40 to-indigo-900/10 border border-white/10 relative overflow-hidden">
                <div className="relative z-10 flex flex-col items-center text-center gap-3">
                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border-4 border-violet-500/50 shadow-lg shadow-violet-500/20">
                        <img src="https://api.dicebear.com/9.x/micah/svg?seed=Helix" alt="User" className="w-full h-full rounded-full" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mt-2">Dr. Evelyn Reed</h3>
                    <p className="text-sm text-violet-300/80 -mt-1">Lead System Architect</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold text-white/70 uppercase flex items-center gap-1"><Command size={10} /> ORBIT-ADMIN-01</span>
                    </div>
                </div>
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-violet-500/30 rounded-full blur-2xl"></div>
            </div>
            
            {/* Contact Info */}
            <div className="space-y-4">
               <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest pl-2">Contact & Role</h3>
               <div className="space-y-2">
                 <SettingItem icon={Hash} label="User ID" value="A98Z-76C1" />
                 <SettingItem icon={Mail} label="Email" value="e.reed@orbitos.com" />
                 <SettingItem icon={MapPin} label="Location" value="Sector Gamma, LEO" />
               </div>
            </div>

            {/* Logout */}
            <button className="w-full h-14 rounded-2xl bg-rose-600/10 border border-rose-600/30 text-rose-400 text-sm font-bold flex items-center justify-center gap-3 hover:bg-rose-600/20 transition-colors">
                <LogOut size={18} />
                Logout Session
            </button>
        </div>
    )
}

const SettingItem = ({ icon: Icon, label, toggle, initialActive = false, value }) => {
    const [isOn, setIsOn] = useState(initialActive);
    return (
        <div onClick={() => toggle && setIsOn(!isOn)} className="h-14 w-full bg-white/[0.03] border border-white/5 rounded-2xl px-4 flex items-center justify-between hover:bg-white/[0.06] transition-colors cursor-pointer select-none">
            <div className="flex items-center gap-3">
                <Icon size={18} className="text-white/60" />
                <span className="text-sm font-medium text-white/80">{label}</span>
            </div>
            {toggle ? (
                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isOn ? 'bg-violet-600' : 'bg-white/10'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform ${isOn ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
            ) : (
                <div className="flex items-center gap-2 text-white/40">
                    <span className="text-xs font-mono">{value}</span>
                    <ChevronRight size={14} />
                </div>
            )}
        </div>
    );
};

/* --- SHARED --- */
const GlassCard = ({ children, className = '' }) => (
  <div className={`p-4 rounded-[28px] bg-white/[0.03] border border-white/5 backdrop-blur-md shadow-lg ${className}`}>
    {children}
  </div>
);

const NavIcon = ({ icon: Icon, id, active, set }) => {
    const isActive = active === id;
    return (
        <button 
          onClick={() => set(id)}
          className={`
             relative w-12 h-12 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-300
             ${isActive ? 'text-violet-400' : 'text-white/40 hover:text-white/70'}
          `}
        >
           <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className="transition-all" />
           {isActive && <span className="absolute -bottom-2 w-1 h-1 bg-violet-400 rounded-full shadow-[0_0_8px_rgba(167,139,250,1)]"></span>}
        </button>
    );
};

export default App;
