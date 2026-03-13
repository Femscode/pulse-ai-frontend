import React, { useState, useEffect } from 'react'
import { 
  LayoutDashboard, 
  Search, 
  MessageSquare, 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  ShieldCheck, 
  Bell, 
  ChevronRight,
  User,
  ExternalLink,
  Cpu,
  Globe,
  Zap,
  Activity,
  Menu,
  X as CloseIcon,
  Twitter
} from 'lucide-react'

// Helper for conditional classes
const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ')

// UI Components
const GLASS_PANEL = "bg-dark-900/40 backdrop-blur-xl border border-white/5 shadow-2xl"
const GLOW_BORDER = "border-pulse-500/30 hover:border-pulse-500/60 transition-colors duration-300"
const BTN_PRIMARY = "bg-pulse-600 hover:bg-pulse-500 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-glow hover:shadow-glow-lg active:scale-[0.98]"

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('pulse_token'))
  const [operatorName, setOperatorName] = useState(localStorage.getItem('pulse_user_name') || 'OPERATOR_DOE')
  const [authView, setAuthView] = useState<'login' | 'register'>('login')
  
  const [reputationData, setReputationData] = useState({ 
    score: 0, 
    trend: 'Awaiting Sync', 
    risk_level: 'N/A',
    activity: 0,
    activity_trend: '0%',
    alerts: 0
  })
  const [mentions, setMentions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [xHandle, setXHandle] = useState('')
  const [isXAnalyzing, setIsXAnalyzing] = useState(false)
  const [selectedHit, setSelectedHit] = useState<any | null>(null)

  const [chatMessages, setChatMessages] = useState<{role: string, content: string}[]>([
    { role: 'assistant', content: "SYSTEM INITIALIZED. I'm your AI Reputation Advisor. Scanning digital footprint... all sectors stable. How can I assist with your brand intelligence today?" }
  ])
  const [chatInput, setChatInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [analysisResult, setAnalysisResult] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleXAnalysis = async () => {
    if (!xHandle.trim()) return
    setIsXAnalyzing(true)
    setLoading(true)
    try {
      const response = await fetch(`${BACKEND_URL}/api/analyze-x`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: xHandle }),
      })
      const data = await response.json()
      setReputationData(data.reputation)
      setMentions(data.mentions)
    } catch (error) {
      console.error("X Analysis error:", error)
    } finally {
      setIsXAnalyzing(false)
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    if (!searchQuery.trim()) return
    setIsAnalyzing(true)
    setAnalysisResult(null)
    try {
      const response = await fetch(`${BACKEND_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      })
      const data = await response.json()
      setAnalysisResult(data.analysis || "Analysis complete. Reputation parameters are within optimal range.")
    } catch (error) {
      console.error("Analysis error:", error)
      setAnalysisResult("CONNECTION_ERROR: Failed to reach analysis nodes. Verify backend status.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return

    const newMessages = [...chatMessages, { role: 'user', content: chatInput }]
    setChatMessages(newMessages)
    setChatInput('')
    setIsTyping(true)

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMessages),
      })
      const data = await response.json()
      setChatMessages([...newMessages, { role: 'assistant', content: data.reply || data.analysis || "NEURAL_LINK_TIMEOUT: Could not process request." }])
    } catch (error) {
      console.error("Chat error:", error)
      setChatMessages([...newMessages, { role: 'assistant', content: `FATAL_ERROR: AI service unreachable. Ensure local server is active on ${BACKEND_URL}.` }])
    } finally {
      setIsTyping(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      const fetchData = async () => {
        try {
          const [repRes, mentionsRes] = await Promise.all([
            fetch(`${BACKEND_URL}/api/reputation`),
            fetch(`${BACKEND_URL}/api/mentions`)
          ])
          const repData = await repRes.json()
          const mData = await mentionsRes.json()
          setReputationData(repData)
          setMentions(mData)
        } catch (error) {
          console.error("Error fetching data:", error)
        } finally {
          setLoading(false)
        }
      }
      fetchData()
    }
  }, [isAuthenticated])

  const handleLogout = () => {
    localStorage.removeItem('pulse_token');
    localStorage.removeItem('pulse_user_name');
    setIsAuthenticated(false);
    setOperatorName('OPERATOR_DOE');
    // Reset any other sensitive state if necessary
    setReputationData({ 
      score: 0, 
      trend: 'Awaiting Sync', 
      risk_level: 'N/A',
      activity: 0,
      activity_trend: '0%',
      alerts: 0
    });
    setMentions([]);
  };

  const AuthForm = () => {
    const [formData, setFormData] = useState({
      full_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: ''
    })
    const [authLoading, setAuthLoading] = useState(false)
    const [authError, setAuthError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setAuthLoading(true)
      setAuthError(null)

      const endpoint = authView === 'login' ? 'login' : 'register'
      try {
        const response = await fetch(`${BACKEND_URL}/api/auth/${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.detail || 'Authentication failed')
        
        localStorage.setItem('pulse_token', data.access_token)
        localStorage.setItem('pulse_user_name', data.full_name)
        setOperatorName(data.full_name)
        setIsAuthenticated(true)
      } catch (err: any) {
        setAuthError(err.message)
      } finally {
        setAuthLoading(false)
      }
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-6 z-50 relative">
        <div className={cn("w-full max-w-md rounded-3xl p-10 overflow-hidden animate-in fade-in zoom-in duration-500", GLASS_PANEL, GLOW_BORDER)}>
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-pulse-600 rounded-2xl flex items-center justify-center shadow-glow mx-auto mb-6">
              <Activity className="text-white" size={32} />
            </div>
            <h2 className="text-3xl font-bold text-white uppercase tracking-tighter">
              {authView === 'login' ? 'Terminal_Access' : 'Initialize_Identity'}
            </h2>
            <p className="text-slate-500 font-mono text-[10px] mt-2 uppercase tracking-widest">
              Pulse AI Neural Reputation Interface
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {authError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-xs font-mono">
                <AlertCircle size={16} />
                {authError}
              </div>
            )}

            <div className="space-y-4">
              {authView === 'register' && (
                <div className="relative group animate-in slide-in-from-top-2">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    required
                    placeholder="FULL_NAME"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-pulse-500/50 transition-all"
                  />
                </div>
              )}

              <div className="relative group">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  required
                  placeholder="EMAIL_ADDRESS"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-pulse-500/50 transition-all"
                />
              </div>

              {authView === 'register' && (
                <div className="relative group animate-in slide-in-from-top-2">
                  <Activity className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={18} />
                  <input 
                    type="tel" 
                    placeholder="PHONE_NODE (OPTIONAL)"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-pulse-500/50 transition-all"
                  />
                </div>
              )}

              <div className="relative group">
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  required
                  placeholder="SECURITY_KEY"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-pulse-500/50 transition-all"
                />
              </div>

              {authView === 'register' && (
                <div className="relative group animate-in slide-in-from-top-2">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={18} />
                  <input 
                    type="password" 
                    required
                    placeholder="CONFIRM_SECURITY_KEY"
                    value={formData.confirm_password}
                    onChange={(e) => setFormData({...formData, confirm_password: e.target.value})}
                    className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-pulse-500/50 transition-all"
                  />
                </div>
              )}
            </div>

            <button 
              type="submit"
              disabled={authLoading}
              className={cn("w-full py-4 uppercase text-xs font-mono tracking-[0.2em] mt-4", BTN_PRIMARY)}
            >
              {authLoading ? 'Authorizing...' : authView === 'login' ? 'Sync_Terminal' : 'Establish_Node'}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-widest">
                <span className="bg-dark-900 px-4 text-slate-600">External_Auth_Bridge</span>
              </div>
            </div>

            <button 
              type="button"
              className="w-full flex items-center justify-center gap-3 py-4 bg-white/5 border border-white/10 rounded-xl text-xs font-mono text-white hover:bg-white/10 transition-all uppercase tracking-widest group"
            >
              <Twitter className="text-pulse-500 group-hover:animate-pulse" size={18} />
              Login with X
            </button>
          </form>

          <div className="mt-10 text-center">
            <button 
              onClick={() => setAuthView(authView === 'login' ? 'register' : 'login')}
              className="text-[10px] font-mono text-slate-500 hover:text-pulse-400 transition-colors uppercase tracking-widest"
            >
              {authView === 'login' ? "New Operator? Create_Profile" : "Existing Operator? Login_Terminal"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-dark-950 overflow-hidden relative font-sans selection:bg-pulse-500/30">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[80%] h-[40%] bg-pulse-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>
      <AuthForm />
    </div>
  )

  return (
    <div className="flex h-screen bg-dark-950 text-slate-300 font-sans selection:bg-pulse-500/30 overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[80%] md:w-[40%] h-[40%] bg-pulse-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[80%] md:w-[40%] h-[40%] bg-purple-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:relative w-72 h-full border-r border-white/5 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0",
        GLASS_PANEL,
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pulse-600 rounded-xl flex items-center justify-center shadow-glow">
              <Activity className="text-white" size={24} />
            </div>
            <span className="text-2xl font-bold tracking-tighter text-white uppercase">Pulse<span className="text-pulse-500">.</span>AI</span>
          </div>
          <button 
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <CloseIcon size={24} />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'intelligence', label: 'Intelligence', icon: Search },
            { id: 'chat', label: 'Neural Advisor', icon: MessageSquare },
            { id: 'accounts', label: 'Digital Nodes', icon: Globe },
            { id: 'settings', label: 'System Settings', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                activeTab === item.id 
                  ? "bg-pulse-500/10 text-pulse-400" 
                  : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
              )}
            >
              {activeTab === item.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-pulse-500 shadow-glow"></div>
              )}
              <item.icon size={20} className={cn(activeTab === item.id ? "text-pulse-500" : "group-hover:text-pulse-400")} />
              <span className="font-medium tracking-wide text-sm uppercase">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6">
          <div className={cn("p-4 rounded-2xl border-pulse-500/20 bg-pulse-500/5", GLASS_PANEL)}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-dark-800 border border-white/10 flex items-center justify-center">
                <User size={20} className="text-pulse-400" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate uppercase">{operatorName}</p>
                <p className="text-[10px] text-pulse-500/70 font-mono tracking-widest uppercase">PRO_LICENSE_ACTIVE</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full py-2 bg-dark-800 hover:bg-dark-700 rounded-lg text-xs font-mono transition-colors border border-white/5 uppercase"
            >
              Terminal Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto z-10 relative">
        <header className={cn("h-20 border-b border-white/5 px-4 md:px-10 flex items-center justify-between sticky top-0 z-30", GLASS_PANEL)}>
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-slate-400 hover:text-white p-2"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-mono text-green-500 uppercase tracking-widest">System_Online</span>
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight uppercase truncate">
              {activeTab.replace('_', ' ')} <span className="hidden md:inline text-slate-600 font-mono font-normal text-xs ml-2">v2.0.4-stable</span>
            </h1>
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <button className="relative text-slate-400 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-pulse-500 rounded-full border-2 border-dark-950"></span>
            </button>
            <button className="w-10 h-10 rounded-full bg-dark-800 border border-white/10 flex items-center justify-center text-pulse-400 hover:border-pulse-500/50 transition-all shadow-glow hover:shadow-glow-lg">
              <User size={20} />
            </button>
          </div>
        </header>

        <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-6 md:space-y-10">
          {activeTab === 'dashboard' && (
            <>
              {/* X Handle Search Section */}
              <div className={cn("p-6 rounded-3xl glow-border", GLASS_PANEL)}>
                <div className="flex flex-col md:flex-row gap-4 items-center">
                  <div className="flex-1 w-full relative group">
                    <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 text-pulse-500" size={20} />
                    <input 
                      type="text" 
                      value={xHandle}
                      onChange={(e) => setXHandle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleXAnalysis()}
                      placeholder="Input X handle or link (e.g. @username or https://x.com/handle)..."
                      className="w-full bg-dark-950/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm font-mono text-white placeholder:text-dark-700 focus:outline-none focus:ring-2 focus:ring-pulse-500/50 focus:border-pulse-500 transition-all"
                    />
                  </div>
                  <button 
                    onClick={handleXAnalysis}
                    disabled={isXAnalyzing}
                    className={cn("w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 uppercase text-xs font-mono tracking-widest", BTN_PRIMARY)}
                  >
                    {isXAnalyzing ? "Scanning..." : "Sync Node"} <Zap size={14} />
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className={cn("p-6 md:p-8 rounded-3xl relative group overflow-hidden", GLASS_PANEL, GLOW_BORDER)}>
                  <div className="absolute top-0 right-0 p-4 text-pulse-500/20 group-hover:text-pulse-500/40 transition-colors">
                    <ShieldCheck size={64} />
                  </div>
                  <h3 className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">Reputation_Index</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl md:text-6xl font-bold text-white font-mono tracking-tighter">
                      {loading ? '---' : reputationData.score}
                    </span>
                    <span className="text-green-500 font-mono text-sm flex items-center">
                      <TrendingUp size={14} className="mr-1" /> +2.4%
                    </span>
                  </div>
                  <div className="mt-6 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-dark-800 rounded-full overflow-hidden">
                      <div className="h-full bg-pulse-500 shadow-glow" style={{ width: `${reputationData.score}%` }}></div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Stability: High</span>
                  </div>
                </div>

                <div className={cn("p-6 md:p-8 rounded-3xl relative group overflow-hidden", GLASS_PANEL, GLOW_BORDER)}>
                  <div className="absolute top-0 right-0 p-4 text-pulse-500/20 group-hover:text-pulse-500/40 transition-colors">
                    <Activity size={64} />
                  </div>
                  <h3 className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">Network_Activity</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl md:text-6xl font-bold text-white font-mono tracking-tighter">
                      {loading ? '---' : reputationData.activity}
                    </span>
                    <span className={cn(
                      "font-mono text-sm flex items-center",
                      reputationData.activity_trend.startsWith('+') ? "text-green-500" : 
                      reputationData.activity_trend.startsWith('-') ? "text-red-500" : "text-slate-500"
                    )}>
                      {reputationData.activity_trend.startsWith('+') ? <TrendingUp size={14} className="mr-1" /> : 
                       reputationData.activity_trend.startsWith('-') ? <TrendingDown size={14} className="mr-1" /> : null}
                      {reputationData.activity_trend}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[10px] md:text-xs mt-4 font-mono uppercase tracking-tighter">Analyzed across Twitter, LinkedIn, IG</p>
                </div>

                <div className={cn("p-6 md:p-8 rounded-3xl relative group overflow-hidden border-red-500/20 sm:col-span-2 md:col-span-1", GLASS_PANEL)}>
                  <div className="absolute top-0 right-0 p-4 text-red-500/20 group-hover:text-red-500/40 transition-colors">
                    <AlertCircle size={64} />
                  </div>
                  <h3 className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">Threat_Alerts</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl md:text-6xl font-bold text-white font-mono tracking-tighter">
                      {loading ? '---' : reputationData.alerts}
                    </span>
                  </div>
                  <div className={cn(
                    "mt-6 px-3 py-1 border rounded-lg w-fit",
                    reputationData.alerts > 0 ? "bg-red-500/10 border-red-500/20" : "bg-green-500/10 border-green-500/20"
                  )}>
                    <p className={cn(
                      "text-[10px] font-mono uppercase tracking-widest",
                      reputationData.alerts > 0 ? "text-red-500" : "text-green-500"
                    )}>
                      {reputationData.alerts > 0 ? "Immediate_Action_Required" : "System_Stable"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mentions Table */}
              <div className={cn("rounded-3xl overflow-hidden", GLASS_PANEL, GLOW_BORDER)}>
                <div className="p-6 md:p-8 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-dark-800 rounded-lg flex items-center justify-center text-pulse-400">
                      <Cpu size={16} />
                    </div>
                    <h3 className="text-lg font-bold uppercase tracking-tight">Recent_Neural_Hits</h3>
                  </div>
                  <button className="text-xs text-pulse-500 font-mono uppercase hover:text-pulse-400 flex items-center gap-1 transition-colors">
                    View_All_Nodes <ChevronRight size={14} />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[600px]">
                    <thead>
                      <tr className="border-b border-white/5 bg-dark-900/50">
                        <th className="px-8 py-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Source_Origin</th>
                        <th className="px-8 py-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Data_Payload</th>
                        <th className="px-8 py-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Sentiment_Index</th>
                        <th className="px-8 py-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Threat_Level</th>
                        <th className="px-8 py-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {loading ? (
                        [1,2,3,4,5].map(i => (
                          <tr key={i} className="animate-pulse">
                            <td colSpan={5} className="px-8 py-6 h-16 bg-white/5"></td>
                          </tr>
                        ))
                      ) : mentions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-8 py-12 text-center text-slate-600 font-mono text-sm uppercase italic">
                            No neural hits detected. Synchronize a node to begin ingestion.
                          </td>
                        </tr>
                      ) : (
                        mentions.map((mention) => (
                          <tr 
                            key={mention.id} 
                            onClick={() => setSelectedHit(mention)}
                            className="hover:bg-white/5 transition-colors group cursor-pointer"
                          >
                            <td className="px-8 py-6">
                              <span className="text-white font-bold font-mono text-xs px-2 py-1 bg-dark-800 rounded border border-white/10 uppercase tracking-tighter">
                                {mention.source}
                              </span>
                            </td>
                            <td className="px-8 py-6 max-w-md">
                              <div className="flex flex-col gap-1">
                                <p className="text-sm text-slate-300 truncate group-hover:text-white transition-colors">{mention.content}</p>
                                {mention.url && (
                                  <a 
                                    href={mention.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[10px] text-pulse-500 hover:text-pulse-400 flex items-center gap-1 font-mono uppercase tracking-tighter"
                                  >
                                    Source Node <ExternalLink size={10} />
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className={cn(
                                "text-[10px] font-mono px-2 py-1 rounded-full uppercase tracking-widest",
                                mention.sentiment === 'Positive' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                              )}>
                                {mention.sentiment}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 w-12 h-1 bg-dark-800 rounded-full overflow-hidden">
                                  <div 
                                    className={cn("h-full", mention.risk_score < 20 ? "bg-green-500" : "bg-red-500")} 
                                    style={{ width: `${mention.risk_score}%` }}
                                  ></div>
                                </div>
                                <span className="text-[10px] font-mono text-slate-500">{mention.risk_score}%</span>
                              </div>
                            </td>
                            <td className="px-8 py-6 text-xs text-slate-500 font-mono tracking-tighter uppercase whitespace-nowrap">
                              {new Date(mention.timestamp).toLocaleDateString([], { month: 'short', day: '2-digit' })} • {new Date(mention.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Neural Hit Detail Modal */}
          {selectedHit && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div 
                className="absolute inset-0 bg-dark-950/80 backdrop-blur-md"
                onClick={() => setSelectedHit(null)}
              ></div>
              <div className={cn("relative w-full max-w-2xl rounded-3xl p-8 overflow-hidden animate-in zoom-in duration-300", GLASS_PANEL, GLOW_BORDER)}>
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-pulse-500/10 rounded-2xl flex items-center justify-center text-pulse-400 border border-pulse-500/30">
                      <Cpu size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white uppercase tracking-tight">Neural_Hit_Payload</h3>
                      <p className="text-[10px] text-pulse-500 font-mono uppercase tracking-[0.2em]">{selectedHit.id}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedHit(null)}
                    className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors"
                  >
                    <CloseIcon size={24} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-slate-500 font-mono uppercase mb-1">Sentiment_Index</p>
                      <span className={cn(
                        "text-xs font-mono px-2 py-1 rounded-full uppercase tracking-widest",
                        selectedHit.sentiment === 'Positive' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                      )}>
                        {selectedHit.sentiment}
                      </span>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-slate-500 font-mono uppercase mb-1">Threat_Level</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-dark-800 rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full", selectedHit.risk_score < 20 ? "bg-green-500" : "bg-red-500")} 
                            style={{ width: `${selectedHit.risk_score}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{selectedHit.risk_score}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Inferred_Content_Payload</p>
                    <p className="text-slate-200 leading-relaxed font-sans italic border-l-2 border-pulse-500/30 pl-4">
                      "{selectedHit.content}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] uppercase">
                      <Activity size={12} />
                      Source: {selectedHit.source}
                    </div>
                    {selectedHit.url && (
                      <a 
                        href={selectedHit.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={cn("flex items-center gap-2 text-[10px] font-mono uppercase px-6 py-2", BTN_PRIMARY)}
                      >
                        Access_Source_Node <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'intelligence' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="max-w-2xl mx-auto text-center space-y-4">
                <div className="inline-block px-3 py-1 bg-pulse-500/10 border border-pulse-500/20 rounded-full text-[10px] font-mono text-pulse-400 uppercase tracking-[0.2em]">Deep_Scanning_Engine</div>
                <h2 className="text-5xl font-bold tracking-tighter text-white uppercase">Intelligence_Center</h2>
                <p className="text-slate-500 font-mono text-sm uppercase tracking-tight">
                  Global data ingestion and real-time reputation analysis.
                </p>
              </div>

              <div className="max-w-3xl mx-auto">
                <div className={cn("relative group rounded-2xl overflow-hidden p-1", GLASS_PANEL)}>
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-pulse-500 transition-colors" size={24} />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                    placeholder="IDENTIFY_TARGET_OR_TOPIC..."
                    className="w-full bg-transparent border-none py-6 pl-16 pr-32 focus:ring-0 text-xl font-mono text-white placeholder:text-dark-700 tracking-tighter"
                  />
                  <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className={cn("absolute right-3 top-1/2 -translate-y-1/2 uppercase text-xs tracking-[0.2em] py-3", BTN_PRIMARY)}
                  >
                    {isAnalyzing ? "Processing..." : "Execute_Analysis"}
                  </button>
                </div>

                {analysisResult && (
                  <div className={cn("mt-10 p-8 border-pulse-500/20 rounded-3xl animate-in fade-in zoom-in duration-500", GLASS_PANEL)}>
                    <div className="flex items-center gap-3 text-pulse-400 font-bold mb-6 font-mono uppercase tracking-widest text-xs">
                      <div className="w-2 h-2 bg-pulse-500 rounded-full animate-ping"></div>
                      Analysis_Payload_Received
                    </div>
                    <p className="text-slate-300 leading-relaxed text-lg font-sans border-l-2 border-pulse-500/30 pl-6 italic">
                      "{analysisResult}"
                    </p>
                    <div className="mt-8 pt-6 border-t border-white/5 flex gap-4">
                      <button className="text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Export_Data</button>
                      <button className="text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Neural_Archive</button>
                    </div>
                  </div>
                )}

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={cn("p-8 rounded-3xl hover:bg-white/5 transition-all cursor-pointer group", GLASS_PANEL, GLOW_BORDER)}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-pulse-500/10 text-pulse-400 rounded-xl group-hover:bg-pulse-500 group-hover:text-white transition-all shadow-glow">
                        <TrendingUp size={24} />
                      </div>
                      <h3 className="font-bold text-white uppercase tracking-tight">Trending_Vectors</h3>
                    </div>
                    <p className="text-sm text-slate-500 font-mono tracking-tighter uppercase">Identify emergent reputational trends within specified sectors.</p>
                  </div>
                  <div className={cn("p-8 rounded-3xl hover:bg-white/5 transition-all cursor-pointer group", GLASS_PANEL, GLOW_BORDER)}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-pulse-500/10 text-pulse-400 rounded-xl group-hover:bg-pulse-500 group-hover:text-white transition-all shadow-glow">
                        <ShieldCheck size={24} />
                      </div>
                      <h3 className="font-bold text-white uppercase tracking-tight">Competitor_Audit</h3>
                    </div>
                    <p className="text-sm text-slate-500 font-mono tracking-tighter uppercase">Cross-benchmark reputation indices against global adversaries.</p>
                  </div>
                </div>
              </div>

              <div className={cn("rounded-3xl p-10 mt-12 min-h-[500px] flex items-center justify-center relative overflow-hidden", GLASS_PANEL, GLOW_BORDER)}>
                <div className="text-center z-10 space-y-6">
                  <div className="w-20 h-20 bg-dark-900/80 rounded-full flex items-center justify-center mx-auto mb-4 border border-pulse-500/30 shadow-glow animate-pulse">
                    <Globe size={36} className="text-pulse-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-white font-bold uppercase tracking-[0.3em] text-sm">Interactive_Social_Graph_v2</p>
                    <p className="text-xs text-slate-500 font-mono uppercase tracking-widest italic">Input target identifier to generate node connections</p>
                  </div>
                </div>
                {/* Decorative tech grid */}
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
                  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#0ea5e9" strokeWidth="0.5"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className={cn("max-w-4xl mx-auto h-[calc(100vh-14rem)] flex flex-col rounded-3xl overflow-hidden animate-in zoom-in duration-500", GLASS_PANEL, GLOW_BORDER)}>
              <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-pulse-600 rounded-2xl flex items-center justify-center text-white shadow-glow">
                    <MessageSquare size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white uppercase tracking-tight">Neural_Pulse_Advisor</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                      <p className="text-[10px] text-green-500 font-mono uppercase tracking-widest font-bold">Encrypted_Link_Active</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <div className="text-right mr-4">
                     <p className="text-[8px] text-slate-500 font-mono uppercase tracking-widest">Processing_Core</p>
                     <p className="text-[10px] text-white font-mono uppercase tracking-tight font-bold">GPT-4_NEURAL_MESH</p>
                   </div>
                   <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 transition-colors">
                     <Settings size={16} />
                   </button>
                </div>
              </div>
              
              <div className="flex-1 p-8 overflow-y-auto space-y-8 scroll-smooth custom-scrollbar bg-dark-950/20">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={cn("flex gap-5", msg.role === 'user' && "flex-row-reverse")}>
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-all duration-300",
                      msg.role === 'assistant' 
                        ? "bg-pulse-500/10 text-pulse-400 border-pulse-500/30 shadow-glow" 
                        : "bg-dark-800 text-slate-400 border-white/5"
                    )}>
                      {msg.role === 'assistant' ? <Cpu size={20} /> : <User size={20} />}
                    </div>
                    <div className={cn(
                      "p-5 rounded-2xl max-w-[80%] relative group",
                      msg.role === 'assistant' 
                        ? "bg-white/5 border border-white/5 rounded-tl-none" 
                        : "bg-pulse-600 text-white rounded-tr-none shadow-glow"
                    )}>
                      <p className={cn(
                        "text-sm leading-relaxed",
                        msg.role === 'assistant' ? "font-sans text-slate-300" : "font-sans font-medium"
                      )}>
                        {msg.content}
                      </p>
                      <span className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink size={10} className="text-slate-500" />
                      </span>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex gap-5">
                    <div className="w-10 h-10 bg-pulse-500/10 text-pulse-400 rounded-xl flex items-center justify-center border border-pulse-500/30 shadow-glow">
                      <Cpu size={20} />
                    </div>
                    <div className="bg-white/5 border border-white/5 p-5 rounded-2xl rounded-tl-none">
                      <div className="flex gap-1.5">
                        <span className="w-1.5 h-1.5 bg-pulse-500 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-pulse-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1.5 h-1.5 bg-pulse-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-white/5 bg-white/5">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-4 relative"
                >
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="TRANSMIT_COMMAND_OR_QUERY..." 
                    className="flex-1 bg-dark-900/50 border border-white/10 rounded-xl px-6 py-4 text-sm font-mono text-white placeholder:text-dark-700 focus:outline-none focus:ring-2 focus:ring-pulse-500/50 focus:border-pulse-500 transition-all"
                  />
                  <button 
                    type="submit"
                    disabled={isTyping}
                    className={cn("flex items-center gap-2 px-8 uppercase text-[10px] font-mono tracking-widest", BTN_PRIMARY)}
                  >
                    Transmit <Zap size={14} />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
