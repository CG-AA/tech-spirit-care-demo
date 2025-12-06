import React, { useState, useEffect, useRef } from 'react';
import { Send, Home, Gamepad2, Activity, Sparkles, Trash2, Heart, Coffee, Sun, Smile } from 'lucide-react';

// --- Constants & Configuration ---

const INITIAL_MESSAGES = [
  { id: 1, text: "嗨！今天過得還好嗎？我是你的專屬共情夥伴。", sender: 'ai', mood: 'neutral' },
];

const MOCK_TASKS = [
  { id: 1, title: "去買杯喜歡的熱飲", reward: 50, type: 'comfort', completed: false },
  { id: 2, title: "聽一首輕柔的音樂", reward: 30, type: 'relax', completed: false },
];

const DORM_ITEMS = [
  { id: 'plant', name: '小盆栽', cost: 100, icon: '🌿' },
  { id: 'lamp', name: '暖光燈', cost: 200, icon: '💡' },
  { id: 'poster', name: '風景畫', cost: 150, icon: '🖼️' },
  { id: 'rug', name: '軟地毯', cost: 120, icon: '🧶' },
];

// --- Helper Logic ---

const generateResponse = (input) => {
  const keywords = {
    tired: { text: "聽起來你的能量條快見底了。這種時候不需要加油，只需要暫停。要不要試著放下手機五分鐘？", task: "閉眼深呼吸 3 分鐘", type: 'relax' },
    sad: { text: "擁抱你。情緒像天氣一樣，會下雨也會放晴。你的感受是被允許的，我在這裡陪你。", task: "寫下一個煩惱並輕輕撕掉", type: 'vent' },
    stressed: { text: "壓力大的時候，大腦會過載。我們把問題拆解成最小的碎片好嗎？先做一件最小的事就好。", task: "整理桌面上的一個小角落", type: 'focus' },
    happy: { text: "太棒了！這種閃閃發光的時刻值得被記錄下來。你的快樂也感染了我！", task: "拍一張現在天空的照片", type: 'creative' },
  };

  let response = { text: "我聽到了。能多告訴我一點嗎？我會一直在這裡傾聽。", task: null };
  
  if (input.includes("累") || input.includes("煩")) response = keywords.tired;
  else if (input.includes("難過") || input.includes("哭")) response = keywords.sad;
  else if (input.includes("壓力") || input.includes("忙")) response = keywords.stressed;
  else if (input.includes("開心") || input.includes("爽")) response = keywords.happy;

  return response;
};

const getCurrentTime = () => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};

// --- Shared UI Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "font-bold py-3 px-6 rounded-full transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2 shadow-soft";
  const variants = {
    primary: "bg-blue-200 text-blue-800 hover:bg-blue-300",
    secondary: "bg-pink-200 text-pink-800 hover:bg-pink-300",
    outline: "bg-transparent text-gray-600 border-2 border-gray-300 hover:bg-gray-100",
    danger: "bg-red-200 text-red-800 hover:bg-red-300",
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-1'} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '', title }) => (
  <div className={`bg-white rounded-3xl p-6 mb-4 relative overflow-hidden shadow-soft transition-all duration-300 hover:shadow-md ${className}`}>
    {title && (
      <div className="absolute top-0 left-0 bg-yellow-100 text-yellow-700 text-xs font-bold px-4 py-2 rounded-br-2xl">
        {title}
      </div>
    )}
    {children}
  </div>
);

// --- Feature Components ---

const ChatView = ({ messages, isTyping, onSendMessage }) => {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  // IME Safe Key Handler
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-blue-50/50 transition-all duration-500">
      {/* Messages Area - Added extra padding bottom to clear the raised input box */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-44 custom-scrollbar">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-slideInUp`}
          >
            <div 
              className={`max-w-[80%] p-4 text-sm md:text-base rounded-3xl relative shadow-soft
                ${msg.sender === 'user' 
                  ? 'bg-blue-100 text-blue-900 rounded-br-none' 
                  : 'bg-white text-gray-700 rounded-bl-none'}`}
            >
              {msg.text}
              {msg.sender === 'ai' && (
                <div className="absolute -top-3 -left-2 bg-white p-1 rounded-full shadow-sm text-blue-300">
                  <Smile size={16} />
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-blue-400 text-sm animate-pulse pl-2">
            <Sparkles size={16} className="animate-spin-slow" /> 正在用心思考...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Block - Raised to bottom-20 to sit ABOVE the nav bar */}
      <div className="absolute bottom-20 left-0 w-full p-4 bg-white/80 backdrop-blur-md border-t border-blue-100 rounded-t-3xl shadow-soft-up transition-all duration-300 z-10">
        <div className="flex gap-2 items-center bg-gray-100 rounded-full p-1 pl-4 shadow-inner">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="說點什麼..."
            className="flex-1 bg-transparent text-gray-700 focus:outline-none placeholder-gray-400"
          />
          <Button onClick={handleSend} variant="primary" className="!p-3 !rounded-full shadow-none">
            <Send size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
};

const HomeView = ({ points, petLevel, inventory, tasks, onFeed, onBuy, onCompleteTask }) => {
  return (
    <div className="h-full overflow-y-auto p-4 pb-24 custom-scrollbar bg-green-50/50 transition-all duration-500">
      <div className="mb-8 animate-fadeIn">
        <h2 className="text-2xl font-bold text-green-800 mb-4 flex items-center gap-2">
          <Home size={24} className="text-green-500" /> 溫馨小窩
        </h2>
        
        {/* Room Visualizer */}
        <div className="bg-white rounded-3xl h-56 relative mb-6 shadow-soft flex items-center justify-center overflow-hidden group bg-no-repeat bg-cover" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100%25\' height=\'100%25\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cdefs%3E%3Cpattern id=\'a\' width=\'40\' height=\'40\' patternUnits=\'userSpaceOnUse\'%3E%3Cpath d=\'M0 40L40 0H20L0 20M40 40V20L20 40\' stroke=\'%23e5e7eb\' stroke-width=\'2\' fill=\'none\'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\'100%25\' height=\'100%25\' fill=\'url(%23a)\'/%3E%3C/svg%3E")'}}>
          {/* Pet */}
          <div 
            className="relative z-10 transition-all duration-500 cursor-pointer hover:scale-110"
            style={{ transform: `scale(${1 + petLevel * 0.1})` }}
          >
            <div className={`text-6xl filter drop-shadow-lg ${petLevel > 2 ? 'animate-bounce-slow' : 'animate-pulse-slow'}`}>
              🐶
            </div>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs bg-white text-green-600 px-3 py-1 rounded-full shadow-sm whitespace-nowrap">
              等級 {petLevel.toFixed(1)}
            </div>
          </div>

          {/* Inventory Items */}
          {inventory.map((itemId, idx) => {
            const item = DORM_ITEMS.find(i => i.id === itemId);
            // Fallback for visual positioning if inventory grows large
            const leftPos = 15 + (idx % 4) * 20; 
            const bottomPos = 15 + (Math.floor(idx / 4)) * 10;
            
            return (
              <div 
                key={itemId} // Use itemId as key for better React performance
                className="absolute text-4xl animate-float" 
                style={{ bottom: `${bottomPos}%`, left: `${leftPos}%`, animationDelay: `${idx * 0.5}s` }}
              >
                {item.icon}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full font-bold flex items-center gap-2 shadow-sm">
            <Sparkles size={16} /> {points} 點數
          </div>
          <Button onClick={onFeed} variant="outline" className="!py-2 !px-4 text-sm" disabled={points < 20}>
            餵食 (-20)
          </Button>
        </div>

        {/* Shop */}
        <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
          {DORM_ITEMS.map(item => (
            <div key={item.id} className="flex-shrink-0 w-32 bg-white rounded-2xl p-3 flex flex-col items-center gap-2 shadow-soft hover:shadow-md transition-all">
              <div className="text-4xl">{item.icon}</div>
              <div className="text-sm text-gray-700 font-bold">{item.name}</div>
              <Button 
                onClick={() => onBuy(item)} 
                disabled={inventory.includes(item.id) || points < item.cost}
                variant={inventory.includes(item.id) ? 'outline' : 'primary'}
                className="!py-1 !px-3 !text-xs w-full"
              >
                {inventory.includes(item.id) ? '已擁有' : `${item.cost} 點`}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Task List */}
      <h2 className="text-2xl font-bold text-green-800 mb-4 flex items-center gap-2 animate-fadeIn" style={{animationDelay: '0.2s'}}>
        <Activity size={24} className="text-green-500" /> 每日微任務
      </h2>
      <div className="space-y-3 animate-fadeIn" style={{animationDelay: '0.4s'}}>
        {tasks.map((task, index) => (
          <Card key={task.id} className={`${task.completed ? 'opacity-60 bg-gray-50' : 'bg-white'} transition-all duration-300 animate-slideInUp`} style={{animationDelay: `${0.1 * index}s`}}>
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   {task.isNew && <span className="bg-red-400 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-pulse">NEW</span>}
                   <h3 className={`text-gray-800 font-bold text-lg ${task.completed ? 'line-through text-gray-500' : ''}`}>{task.title}</h3>
                </div>
                <span className="text-xs text-gray-400 tracking-wider flex items-center gap-1">
                  <Sun size={12} /> {task.type}
                </span>
              </div>
              {!task.completed ? (
                <Button onClick={() => onCompleteTask(task.id, task.reward)} variant="primary" className="!py-2 !px-4 !rounded-full">
                  +{task.reward}
                </Button>
              ) : (
                <div className="text-green-500 font-bold flex items-center gap-1 animate-bounce-slow">
                  <Sparkles size={16} /> 完成!
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const MoodView = ({ moodHistory, messages, tasksCompletedCount, onForgetMessage }) => {
  return (
    <div className="h-full overflow-y-auto p-4 pb-24 custom-scrollbar bg-pink-50/50 transition-all duration-500">
      <h2 className="text-3xl font-bold text-pink-800 mb-8 flex items-center gap-2 animate-fadeIn">
        <Heart size={32} className="text-pink-400" /> 心情日記
      </h2>

      {/* Mood Graph */}
      <Card title="心情頻率" className="mb-6 animate-slideInUp">
        <div className="flex items-end justify-between h-40 gap-3 mt-6 px-2">
          {moodHistory.slice(-7).map((entry, i) => (
            <div key={i} className="flex flex-col items-center gap-2 w-full group" style={{animationDelay: `${i * 0.1}s`}}>
              <div 
                className="w-full bg-gradient-to-t from-pink-300 to-pink-100 rounded-t-full relative transition-all duration-500 group-hover:scale-105 shadow-sm"
                style={{ height: `${entry.mood * 20}%` }}
              >
                 <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-bounce-slow">
                   {['😢','😟','😐','🙂','😄'][entry.mood-1] || '😐'}
                 </div>
              </div>
              <span className="text-xs text-gray-500 font-medium">{entry.date}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Memory Shredder */}
      <Card title="放下與遺忘" className="animate-slideInUp" style={{animationDelay: '0.2s'}}>
        <div className="mb-4 text-gray-500 text-sm flex items-center gap-2">
          <Coffee size={16} /> 選擇你想放下的對話片段，讓它隨風而去。
        </div>
        <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
          {messages.filter(m => m.sender === 'user').map((msg, index) => (
            <div key={msg.id} className="flex justify-between items-center bg-white rounded-2xl p-4 shadow-sm group hover:shadow-md transition-all duration-300 animate-fadeIn" style={{animationDelay: `${0.1 * index}s`}}>
              <span className="text-gray-700 truncate text-sm max-w-[70%]">{msg.text}</span>
              <button 
                onClick={() => onForgetMessage(msg.id)}
                className="text-gray-400 hover:text-red-400 transition-colors bg-gray-100 p-2 rounded-full hover:bg-red-50"
              >
                <Trash2 size={18} className="group-hover:animate-wiggle" />
              </button>
            </div>
          ))}
          {messages.filter(m => m.sender === 'user').length === 0 && (
            <div className="text-center text-gray-400 py-6 italic flex flex-col items-center gap-2">
              <Sun size={32} className="text-yellow-300 animate-spin-slow" />
              心靈已清空，充滿陽光
            </div>
          )}
        </div>
      </Card>

       {/* Achievements */}
       <div className="grid grid-cols-2 gap-4 mt-6 animate-slideInUp" style={{animationDelay: '0.4s'}}>
         <div className="bg-pink-100/50 rounded-3xl p-4 flex flex-col items-center justify-center aspect-square text-pink-500 shadow-soft hover:shadow-md transition-all">
           <Heart size={36} className="mb-2 animate-pulse-slow" />
           <span className="text-sm font-bold">自我關懷</span>
           <span className="text-3xl font-bold mt-1">Lv. 3</span>
         </div>
         <div className="bg-blue-100/50 rounded-3xl p-4 flex flex-col items-center justify-center aspect-square text-blue-500 shadow-soft hover:shadow-md transition-all">
           <Activity size={36} className="mb-2 animate-bounce-slow" />
           <span className="text-sm font-bold">完成任務</span>
           <span className="text-3xl font-bold mt-1">{tasksCompletedCount}</span>
         </div>
       </div>
    </div>
  );
};

// --- Main Container Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [isTyping, setIsTyping] = useState(false);
  
  // -- State: Chat & Mood --
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [moodHistory, setMoodHistory] = useState([
    { date: '10/24', mood: 3 }, { date: '10/25', mood: 5 }, { date: '10/26', mood: 2 }
  ]);
  
  // -- State: Gamification --
  const [points, setPoints] = useState(120);
  const [tasks, setTasks] = useState(MOCK_TASKS);
  const [petLevel, setPetLevel] = useState(1);
  const [inventory, setInventory] = useState([]);

  // -- Handlers --

  const handleSendMessage = (text) => {
    const newMsg = { id: Date.now(), text, sender: 'user', mood: 'neutral' };
    setMessages(prev => [...prev, newMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const aiLogic = generateResponse(text);
      const aiMsg = { id: Date.now() + 1, text: aiLogic.text, sender: 'ai', mood: 'warm' };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      
      setMoodHistory(prev => [...prev, { date: getCurrentTime(), mood: Math.floor(Math.random() * 5) + 1 }]);

      if (aiLogic.task) {
        const newTask = { 
          id: Date.now() + 2, 
          title: aiLogic.task, 
          reward: 50, 
          type: aiLogic.type, 
          completed: false,
          isNew: true
        };
        setTasks(prev => [newTask, ...prev]);
      }
    }, 1500);
  };

  const completeTask = (taskId, reward) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: true } : t));
    setPoints(prev => prev + reward);
  };

  const feedPet = () => {
    if (points >= 20) {
      setPoints(prev => prev - 20);
      setPetLevel(prev => prev + 0.1);
    }
  };

  const buyItem = (item) => {
    if (points >= item.cost && !inventory.includes(item.id)) {
      setPoints(prev => prev - item.cost);
      setInventory(prev => [...prev, item.id]);
    }
  };

  const forgetMessage = (msgId) => {
    setMessages(prev => prev.filter(m => m.id !== msgId));
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full font-sans selection:bg-blue-200 selection:text-blue-800 overflow-hidden flex justify-center items-center relative">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-green-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Main Card Container */}
      <div className="w-full max-w-md bg-white/60 backdrop-blur-xl relative shadow-2xl h-[100dvh] flex flex-col rounded-3xl overflow-hidden border border-white/50 transition-all duration-500">
        
        {/* Header */}
        <header className="p-5 flex justify-between items-center bg-white/80 backdrop-blur-md z-20 shadow-sm rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-blue-400 rounded-full animate-ping absolute opacity-75"></div>
            <div className="w-4 h-4 bg-blue-500 rounded-full relative shadow-sm"></div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-1">
              心靈<span className="text-blue-500">夥伴</span> <Sparkles size={18} className="text-yellow-400 animate-spin-slow" />
            </h1>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 relative overflow-hidden">
          <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'chat' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            <ChatView 
              messages={messages} 
              isTyping={isTyping} 
              onSendMessage={handleSendMessage} 
            />
          </div>
          <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'tasks' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            <HomeView 
              points={points}
              petLevel={petLevel}
              inventory={inventory}
              tasks={tasks}
              onFeed={feedPet}
              onBuy={buyItem}
              onCompleteTask={completeTask}
            />
          </div>
          <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'feedback' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            <MoodView 
              moodHistory={moodHistory}
              messages={messages}
              tasksCompletedCount={tasks.filter(t => t.completed).length}
              onForgetMessage={forgetMessage}
            />
          </div>
        </main>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white/90 backdrop-blur-md flex justify-around items-center h-20 z-30 shadow-soft-up rounded-b-3xl px-6">
          {['chat', 'tasks', 'feedback'].map((tab) => {
            const icons = { chat: Home, tasks: Gamepad2, feedback: Activity };
            const labels = { chat: '聊天', tasks: '任務', feedback: '記錄' };
            const Icon = icons[tab];
            const isActive = activeTab === tab;
            return (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex flex-col items-center justify-center gap-1 transition-all duration-300 transform ${isActive ? 'text-blue-500 scale-110' : 'text-gray-400 hover:text-blue-300 hover:scale-105'}`}
              >
                <div className={`p-2 rounded-full transition-all duration-300 ${isActive ? 'bg-blue-100 shadow-sm' : ''}`}>
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'animate-bounce-slow' : ''} />
                </div>
                <span className="text-xs font-medium">{labels[tab]}</span>
              </button>
            );
          })}
        </nav>

      </div>
      
      {/* Global CSS */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap');
        body { font-family: 'Nunito', sans-serif; }
        .shadow-soft { box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 0 10px -1px rgba(0, 0, 0, 0.02); }
        .shadow-soft-up { box-shadow: 0 -4px 20px -2px rgba(0, 0, 0, 0.05), 0 0 10px -1px rgba(0, 0, 0, 0.02); }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 3s linear infinite; }
        @keyframes bounce-slow { 0%, 100% { transform: translateY(-5%); } 50% { transform: translateY(5%); } }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
        @keyframes pulse-slow { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.8; transform: scale(0.95); } }
        .animate-pulse-slow { animation: pulse-slow 3s ease-in-out infinite; }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        .animate-float { animation: float 3s ease-in-out infinite; }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideInUp { animation: slideInUp 0.5s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
        @keyframes wiggle { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
        .group-hover\\:animate-wiggle:hover { animation: wiggle 0.3s ease-in-out infinite; }
      `}</style>
    </div>
  );
}