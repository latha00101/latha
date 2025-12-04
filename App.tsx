import React, { useState, useRef, useEffect } from 'react';
import { 
  Cloud, 
  Cpu, 
  DollarSign, 
  Zap, 
  Server, 
  ArrowRight, 
  MessageSquare, 
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Send,
  RefreshCw,
  TrendingDown,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import FileUpload from './components/FileUpload';
import CostChart from './components/CostChart';
import CSPComparison from './components/CSPComparison';
import { analyzeArchitecture, chatWithArchitect } from './services/geminiService';
import { ArchitectureAnalysis, AnalysisStatus, ChatMessage } from './types';

function App() {
  const [textInput, setTextInput] = useState('');
  const [imageFile, setImageFile] = useState<{data: string, mime: string} | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [analysis, setAnalysis] = useState<ArchitectureAnalysis | null>(null);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = (data: string, mime: string) => {
    setImageFile({ data, mime });
  };

  const handleClearFile = () => {
    setImageFile(null);
  };

  const handleAnalyze = async () => {
    if (!textInput && !imageFile) return;
    
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const result = await analyzeArchitecture(textInput, imageFile?.data, imageFile?.mime);
      setAnalysis(result);
      setStatus(AnalysisStatus.COMPLETE);
      
      // Initialize chat with context
      setChatMessages([
        {
          role: 'model',
          text: `I've analyzed your architecture. I found potential savings of $${(result.currentEstimatedCost - result.optimizedEstimatedCost).toLocaleString()} per month. Check out the CSP comparison below for multi-cloud options.`,
          timestamp: Date.now()
        }
      ]);
    } catch (e) {
      console.error(e);
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const newMessage: ChatMessage = {
      role: 'user',
      text: chatInput,
      timestamp: Date.now()
    };

    setChatMessages(prev => [...prev, newMessage]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      // Build history for Gemini
      // Initial context is the analysis itself if available
      const history = [];
      
      if (analysis) {
        history.push({
          role: 'user',
          parts: [{ text: `Here is the analysis context: ${JSON.stringify(analysis)}` }]
        });
        history.push({
          role: 'model',
          parts: [{ text: "Understood. I have the analysis context." }]
        });
      }

      chatMessages.forEach(msg => {
        history.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
      history.push({ role: 'user', parts: [{ text: newMessage.text }] });

      const responseText = await chatWithArchitect(history, newMessage.text);
      
      setChatMessages(prev => [...prev, {
        role: 'model',
        text: responseText || "I couldn't generate a response.",
        timestamp: Date.now()
      }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsChatLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Cloud className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">CloudArchitect <span className="text-blue-600">AI</span></h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <span className="hidden sm:block">Powered by Gemini 2.5 Flash & 3 Pro</span>
            <div className="h-4 w-px bg-slate-300 hidden sm:block"></div>
            <a href="#" className="hover:text-blue-600 transition-colors">Documentation</a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8 grid grid-cols-1 lg:grid-cols-12">
        
        {/* Left Column: Input & Chat */}
        <div className="lg:col-span-4 space-y-6 flex flex-col h-[calc(100vh-8rem)] sticky top-24">
          
          {/* Input Section */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 shrink-0">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Server size={20} className="text-blue-500" />
              Define Architecture
            </h2>
            
            <div className="space-y-4">
              <FileUpload onFileSelect={handleFileSelect} onClear={handleClearFile} />
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description & Goals</label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="e.g., We have a 3-tier web app on AWS. We need to reduce costs by 30% and improve HA."
                  className="w-full rounded-xl border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 min-h-[100px] text-sm resize-none p-3"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={status === AnalysisStatus.ANALYZING || (!textInput && !imageFile)}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {status === AnalysisStatus.ANALYZING ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap size={20} />
                    Analyze & Optimize
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col flex-1 overflow-hidden min-h-[300px]">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <MessageSquare size={18} className="text-blue-500" />
              <h3 className="font-semibold text-slate-800">Architect Assistant</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
              {chatMessages.length === 0 && (
                <div className="text-center text-slate-400 my-auto h-full flex items-center justify-center flex-col gap-2">
                  <MessageSquare size={32} className="opacity-20" />
                  <p>Chat will activate after analysis</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-sm' 
                      : 'bg-slate-100 text-slate-700 rounded-tl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={!analysis || isChatLoading}
                  placeholder={analysis ? "Ask about implementation..." : "Waiting for analysis..."}
                  className="flex-1 rounded-xl border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!analysis || isChatLoading || !chatInput.trim()}
                  className="bg-white hover:bg-slate-50 text-blue-600 border border-slate-200 p-2.5 rounded-xl transition-colors disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 space-y-6 pb-12">
          {status === AnalysisStatus.IDLE && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 min-h-[400px]">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                <RefreshCw size={40} className="text-blue-200" />
              </div>
              <h3 className="text-xl font-bold text-slate-700 mb-2">Ready to Analyze</h3>
              <p className="max-w-md">Upload your architecture diagram or describe your current cloud setup to receive AI-powered optimization, real-time cost estimates, and multi-cloud comparisons.</p>
            </div>
          )}

          {status === AnalysisStatus.ERROR && (
             <div className="p-6 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4 text-red-700">
               <AlertTriangle className="shrink-0 mt-0.5" />
               <div>
                 <h3 className="font-semibold">Analysis Failed</h3>
                 <p className="text-sm mt-1">Something went wrong while processing your request. Please try again or check your input.</p>
               </div>
             </div>
          )}

          {(status === AnalysisStatus.COMPLETE && analysis) && (
            <>
              {/* Summary Section */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600"><Layers size={20} /></div>
                  <h3 className="text-lg font-bold text-slate-800">Executive Summary</h3>
                </div>
                <p className="text-slate-600 leading-relaxed text-sm md:text-base border-l-4 border-indigo-100 pl-4">
                  {analysis.executiveSummary}
                </p>
              </div>

              {/* CSP Comparison Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Cloud size={20} className="text-blue-500" />
                    Cloud Provider Comparison
                  </h3>
                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">
                    Est. Real-time Pricing
                  </span>
                </div>
                <CSPComparison data={analysis.cspComparison} />
              </div>

              {/* Cost & Proposed Architecture Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cost Chart */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="p-2 bg-green-100 rounded-lg text-green-600"><DollarSign size={18} /></div>
                     <h3 className="text-lg font-bold text-slate-800">Cost Optimization</h3>
                  </div>
                  <div className="flex-1 min-h-[300px]">
                    <CostChart data={analysis.costBreakdown} />
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <div>
                       <p className="text-sm text-slate-500">Current Monthly</p>
                       <p className="text-xl font-bold text-slate-700">${analysis.currentEstimatedCost.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-sm text-slate-500">Optimized Monthly</p>
                       <p className="text-xl font-bold text-green-600">${analysis.optimizedEstimatedCost.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Proposed Architecture Plan */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                   <div className="flex items-center gap-2 mb-4">
                     <div className="p-2 bg-purple-100 rounded-lg text-purple-600"><Zap size={18} /></div>
                     <h3 className="text-lg font-bold text-slate-800">Optimized Architecture</h3>
                   </div>
                   <div className="prose prose-sm prose-slate text-slate-600 overflow-y-auto pr-2 custom-scrollbar flex-1 max-h-[400px]">
                     <div className="mb-4">
                        <h4 className="font-semibold text-slate-700 mb-2">Target Architecture</h4>
                        <p className="text-sm whitespace-pre-wrap">{analysis.optimizedArchitectureDescription}</p>
                     </div>
                     <div>
                        <h4 className="font-semibold text-slate-700 mb-2">Migration Steps</h4>
                        <ul className="space-y-3 pl-0 list-none">
                          {analysis.migrationSteps.map((step, i) => (
                            <li key={i} className="flex gap-3 text-sm">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xs font-bold border border-purple-100">{i+1}</span>
                              <span className="pt-0.5">{step}</span>
                            </li>
                          ))}
                        </ul>
                     </div>
                   </div>
                </div>
              </div>

              {/* Technical Analysis */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Cpu size={20} className="text-slate-500"/>
                  Technical Deep Dive
                </h3>
                <div className="prose prose-sm prose-slate text-slate-600 max-w-none">
                  <p className="whitespace-pre-wrap">{analysis.technicalAnalysis}</p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <ArrowUpRight size={20} className="text-green-500" />
                  Key Recommendations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-colors">
                      <div className="bg-blue-100 text-blue-600 rounded-full p-1 mt-0.5 shrink-0">
                        <CheckCircle2 size={16} />
                      </div>
                      <p className="text-slate-700 text-sm font-medium leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>

            </>
          )}
        </div>

      </main>
    </div>
  );
}

export default App;