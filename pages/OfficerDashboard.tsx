import React, { useEffect, useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { MockService } from '../services/mockDataService';
import { GeminiService, AIReport } from '../services/geminiService';
import { KPIStats, ConstructionRequest, RequestStatus } from '../types';
import { FileText, Clock, CheckSquare, FileCheck, Download, Sparkles, TrendingUp, AlertTriangle, Info, ArrowUpRight, User, Calendar, Map as MapIcon, Layers, ZoomIn, X, Minus, Plus } from 'lucide-react';

// Modern Blue/Slate Palette
const COLORS = ['#0f172a', '#3b82f6', '#f59e0b', '#ef4444']; 

// Mock interactive map component with Clustering and Smooth Zoom
const MockInteractiveMap: React.FC<{ requests: ConstructionRequest[] }> = ({ requests }) => {
    const [mapType, setMapType] = useState<'street' | 'satellite'>('street');
    const [selectedRequest, setSelectedRequest] = useState<ConstructionRequest | null>(null);
    const [viewState, setViewState] = useState({ zoom: 1, x: 50, y: 50 }); // x, y in percentages

    // Filter and normalize coordinates
    const points = useMemo(() => {
        return requests.filter(r => r.latitude && r.longitude).map(r => ({
            ...r,
            // Normalize for a hypothetical map box centered on Roi Et
            x: Math.min(Math.max((parseFloat(r.longitude) - 103.63) * 4000, 5), 95), 
            y: Math.min(Math.max((16.07 - parseFloat(r.latitude)) * 4000, 5), 95)
        }));
    }, [requests]);

    // Clustering Logic
    const mapElements = useMemo(() => {
        if (viewState.zoom > 1.5) {
            // High zoom: Show individual points
            return points.map(p => ({ type: 'point', data: p, x: p.x, y: p.y }));
        }

        // Low zoom: Cluster points
        const gridSize = 15; // Grid cell size in %
        const clusters: Record<string, typeof points> = {};
        
        points.forEach(p => {
            const gx = Math.floor(p.x / gridSize);
            const gy = Math.floor(p.y / gridSize);
            const key = `${gx}-${gy}`;
            if (!clusters[key]) clusters[key] = [];
            clusters[key].push(p);
        });

        return Object.values(clusters).map(group => {
            if (group.length === 1) {
                return { type: 'point', data: group[0], x: group[0].x, y: group[0].y };
            }
            // Average position of cluster
            const avgX = group.reduce((sum, p) => sum + p.x, 0) / group.length;
            const avgY = group.reduce((sum, p) => sum + p.y, 0) / group.length;
            
            // Determine dominant status for color (optional)
            return { type: 'cluster', count: group.length, items: group, x: avgX, y: avgY };
        });
    }, [points, viewState.zoom]);

    const handlePointClick = (e: React.MouseEvent, request: ConstructionRequest, x: number, y: number) => {
        e.stopPropagation();
        setSelectedRequest(request);
        setViewState({ zoom: 2.5, x, y });
    };

    const handleClusterClick = (e: React.MouseEvent, x: number, y: number) => {
        e.stopPropagation();
        setViewState({ zoom: 2, x, y });
    };

    const handleReset = () => {
        setSelectedRequest(null);
        setViewState({ zoom: 1, x: 50, y: 50 });
    };

    const handleZoomIn = () => setViewState(prev => ({ ...prev, zoom: Math.min(prev.zoom + 0.5, 4) }));
    const handleZoomOut = () => setViewState(prev => ({ ...prev, zoom: Math.max(prev.zoom - 0.5, 1) }));

    const getStatusColor = (status: RequestStatus) => {
        switch (status) {
            case RequestStatus.APPROVED: return 'bg-emerald-500 border-emerald-200';
            case RequestStatus.PENDING: return 'bg-amber-500 border-amber-200';
            case RequestStatus.REJECTED: return 'bg-rose-500 border-rose-200';
            default: return 'bg-blue-500 border-blue-200';
        }
    };

    return (
        <div className="relative w-full h-[500px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 group shadow-inner">
            {/* Map Background Layer */}
            <div className={`absolute inset-0 transition-colors duration-500 ${
                mapType === 'satellite' ? 'bg-slate-900' : 'bg-slate-100'
            }`}>
                 {/* Grid Lines for Street Mode */}
                 {mapType === 'street' && (
                     <div className="absolute inset-0 opacity-10 pointer-events-none" 
                          style={{ 
                              backgroundImage: 'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)', 
                              backgroundSize: '40px 40px' 
                          }}>
                     </div>
                 )}
                 {/* Satellite texture simulation */}
                 {mapType === 'satellite' && (
                     <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
                 )}
            </div>

            {/* Controls Container */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-1 border border-slate-200 flex flex-col gap-1">
                    <button 
                        onClick={() => setMapType('street')}
                        className={`p-2 rounded text-xs font-medium flex items-center justify-center w-8 h-8 transition-colors ${mapType === 'street' ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-slate-100 text-slate-600'}`}
                        title="Street Map"
                    >
                        <MapIcon className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => setMapType('satellite')}
                        className={`p-2 rounded text-xs font-medium flex items-center justify-center w-8 h-8 transition-colors ${mapType === 'satellite' ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-slate-100 text-slate-600'}`}
                        title="Satellite"
                    >
                        <Layers className="w-4 h-4" />
                    </button>
                </div>
                
                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-1 border border-slate-200 flex flex-col gap-1">
                    <button onClick={handleZoomIn} className="p-2 hover:bg-slate-100 rounded text-slate-600 w-8 h-8 flex items-center justify-center"><Plus className="w-4 h-4" /></button>
                    <button onClick={handleZoomOut} className="p-2 hover:bg-slate-100 rounded text-slate-600 w-8 h-8 flex items-center justify-center"><Minus className="w-4 h-4" /></button>
                </div>
                
                <button 
                    onClick={handleReset}
                    className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-2 border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                    Reset
                </button>
            </div>

            {/* Legend */}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md rounded-lg shadow-lg border border-slate-200 p-3 z-20 max-w-[150px]">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">Map Legend</h4>
                <div className="space-y-1.5">
                    <div className="flex items-center text-xs text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-2"></span>
                        รอตรวจสอบ
                    </div>
                    <div className="flex items-center text-xs text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-2"></span>
                        กำลังดำเนินการ
                    </div>
                    <div className="flex items-center text-xs text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2"></span>
                        อนุมัติแล้ว
                    </div>
                    <div className="flex items-center text-xs text-slate-700">
                        <div className="w-4 h-4 rounded-full bg-slate-800 text-white flex items-center justify-center text-[8px] font-bold mr-1.5">5</div>
                        กลุ่ม (Cluster)
                    </div>
                </div>
            </div>

            {/* Interactive Layer */}
            <div 
                className="absolute inset-0 transition-transform duration-700 ease-in-out will-change-transform"
                style={{ 
                    transform: `scale(${viewState.zoom})`, 
                    transformOrigin: `${viewState.x}% ${viewState.y}%` 
                }}
                onClick={() => setViewState(prev => ({ ...prev, zoom: 1 }))} // Click background to zoom out logic
            >
                {mapElements.map((el, i) => {
                    if (el.type === 'cluster') {
                        return (
                            <div 
                                key={`cluster-${i}`}
                                className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group/cluster z-10"
                                style={{ left: `${el.x}%`, top: `${el.y}%` }}
                                onClick={(e) => handleClusterClick(e, el.x, el.y)}
                            >
                                <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-lg group-hover/cluster:scale-110 transition-transform">
                                    {el.count}
                                </div>
                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover/cluster:opacity-100 transition-opacity whitespace-nowrap">
                                    Click to zoom
                                </div>
                            </div>
                        );
                    } else {
                        const p = el.data as ConstructionRequest & { x: number; y: number };
                        const isSelected = selectedRequest?.id === p.id;
                        return (
                            <div 
                                key={p.id}
                                className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group/marker ${isSelected ? 'z-50 scale-125' : 'z-0 hover:scale-125 hover:z-40'}`}
                                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                                onClick={(e) => handlePointClick(e, p, p.x, p.y)}
                            >
                                <div className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${getStatusColor(p.status)} ${isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : ''}`}></div>
                                {mapType !== 'satellite' && !isSelected && (
                                     <span className="absolute left-1/2 -translate-x-1/2 -top-6 text-[10px] font-bold text-slate-700 bg-white/90 px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover/marker:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">
                                        {p.id}
                                     </span>
                                )}
                            </div>
                        );
                    }
                })}
            </div>

            {/* Popup Details */}
            {selectedRequest && (
                <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white/95 backdrop-blur rounded-xl shadow-xl border border-slate-200 p-4 z-30 animate-in slide-in-from-bottom-4 fade-in duration-300">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 mb-1">
                                {selectedRequest.id}
                            </span>
                            <h4 className="font-bold text-slate-900 line-clamp-1 text-sm">{selectedRequest.applicantName} {selectedRequest.applicantLastName}</h4>
                        </div>
                        <button onClick={handleReset} className="text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full p-1 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="space-y-2 mb-3">
                         <div className="flex items-center text-xs text-slate-600">
                            <MapIcon className="w-3 h-3 mr-1.5 text-slate-400" />
                            <span className="truncate">{selectedRequest.location}</span>
                         </div>
                         <div className="flex items-center text-xs text-slate-600">
                            <FileText className="w-3 h-3 mr-1.5 text-slate-400" />
                            <span className="truncate">{selectedRequest.category}</span>
                         </div>
                    </div>
                    
                    <button 
                        onClick={() => window.open(`https://www.google.com/maps?q=${selectedRequest.latitude},${selectedRequest.longitude}`, '_blank')}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center justify-center transition-colors shadow-sm shadow-indigo-200"
                    >
                        <ArrowUpRight className="w-3 h-3 mr-1.5" />
                        Open Google Maps
                    </button>
                </div>
            )}
        </div>
    );
};

const OfficerDashboard: React.FC = () => {
  const [stats, setStats] = useState<KPIStats | null>(null);
  const [data, setData] = useState<ConstructionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  
  // AI State
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<AIReport | null>(null);

  // Filters state (Visual only for this demo)
  const [filterRegion, setFilterRegion] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      const [kpis, requests] = await Promise.all([
        MockService.getKPIs(),
        MockService.getAllRequests()
      ]);
      setStats(kpis);
      setData(requests);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Prepare Chart Data
  const typeData = data.reduce((acc: any[], curr) => {
    const found = acc.find(a => a.name === curr.category); // Changed to Category
    if (found) found.value++;
    else acc.push({ name: curr.category, value: 1 });
    return acc;
  }, []);

  const statusData = [
    { name: 'รอตรวจสอบ', value: data.filter(r => r.status === RequestStatus.PENDING).length },
    { name: 'ดำเนินการ', value: data.filter(r => r.status === RequestStatus.IN_PROGRESS).length },
    { name: 'อนุมัติ', value: data.filter(r => r.status === RequestStatus.APPROVED).length },
    { name: 'ตีกลับ', value: data.filter(r => r.status === RequestStatus.REJECTED).length },
  ];

  const handleExport = () => {
    const csvContent = [
      'Category,Name,Value', // Header
      ...statusData.map(item => `Status,${item.name},${item.value}`),
      ...typeData.map((item: any) => `Category,${item.name},${item.value}`),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dashboard_stats_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAIAnalysis = async () => {
    if (!stats) return;
    setAiAnalyzing(true);
    setAiReport(null); // Reset previous report
    
    // Convert chart data to simple object for AI
    const statusDist = statusData.reduce((acc, curr) => ({ ...acc, [curr.name]: curr.value }), {});
    
    try {
        const report = await GeminiService.generateDashboardInsights(stats, statusDist);
        setAiReport(report);
    } catch (error) {
        console.error("AI Analysis failed", error);
    } finally {
        setAiAnalyzing(false);
    }
  };

  if (loading || !stats) {
    return <div className="p-12 text-center text-slate-500">Loading Dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Filter Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ภาพรวมระบบ (System Overview)</h1>
          <p className="text-sm text-slate-500 mt-1">ข้อมูลอัปเดตล่าสุด: {new Date().toLocaleDateString('th-TH')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
            <button
                onClick={handleAIAnalysis}
                disabled={aiAnalyzing}
                className="inline-flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 px-4 py-2 transition-all disabled:opacity-70"
            >
                {aiAnalyzing ? (
                   <>
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                     กำลังวิเคราะห์...
                   </>
                ) : (
                   <>
                     <Sparkles className="h-4 w-4 mr-2" />
                     AI Analysis
                   </>
                )}
            </button>
            <button
                onClick={handleExport}
                className="inline-flex items-center justify-center bg-white border border-slate-200 rounded-lg shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 px-4 py-2 transition-all"
            >
                <Download className="h-4 w-4 mr-2 text-slate-500" />
                Export CSV
            </button>
            <div className="h-full w-px bg-slate-200 mx-1 hidden md:block"></div>
            <select className="bg-slate-50 border-slate-200 rounded-lg shadow-sm text-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 border text-slate-700 font-medium">
                <option>ช่วง 30 วันล่าสุด</option>
                <option>ปีงบประมาณ 2567</option>
            </select>
            <select 
                value={filterRegion} 
                onChange={(e) => setFilterRegion(e.target.value)}
                className="bg-slate-50 border-slate-200 rounded-lg shadow-sm text-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 border text-slate-700 font-medium"
            >
                <option value="all">ทุกพื้นที่</option>
                <option value="bkk">กรุงเทพฯ</option>
                <option value="north">ภาคเหนือ</option>
            </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
            title="คำขอทั้งหมด" 
            value={stats.total} 
            icon={<FileText className="h-6 w-6 text-blue-600" />} 
            color="bg-blue-50 border-blue-100"
        />
        <KPICard 
            title="รออนุมัติ/ตรวจสอบ" 
            value={stats.pending} 
            icon={<Clock className="h-6 w-6 text-amber-600" />} 
            color="bg-amber-50 border-amber-100"
        />
        <KPICard 
            title="อนุมัติแล้ว" 
            value={stats.approved} 
            icon={<CheckSquare className="h-6 w-6 text-emerald-600" />} 
            color="bg-emerald-50 border-emerald-100"
        />
        <KPICard 
            title="ออกใบอนุญาตแล้ว" 
            value={stats.issued} 
            icon={<FileCheck className="h-6 w-6 text-indigo-600" />} 
            color="bg-indigo-50 border-indigo-100"
            subtext="Updated just now"
        />
      </div>

      {/* AI Report Section */}
      {aiReport && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           {/* Insights Row */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-3">
                 <div className="flex items-center mb-4">
                    <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
                    <h2 className="text-xl font-bold text-slate-900">AI Performance Insights</h2>
                 </div>
                 <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 text-white shadow-lg mb-6">
                    <p className="text-slate-300 mb-2 text-xs uppercase tracking-wider font-semibold">Executive Summary</p>
                    <p className="text-lg leading-relaxed font-light">
                        "{aiReport.summary}"
                    </p>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {aiReport.insights.map((insight, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-3">
                                <div className={`p-2 rounded-lg ${
                                    insight.type === 'positive' ? 'bg-emerald-100 text-emerald-600' :
                                    insight.type === 'negative' ? 'bg-rose-100 text-rose-600' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                    {insight.type === 'positive' ? <TrendingUp className="w-5 h-5" /> :
                                     insight.type === 'negative' ? <AlertTriangle className="w-5 h-5" /> :
                                     <Info className="w-5 h-5" />}
                                </div>
                                <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${
                                    insight.impact === 'High' ? 'bg-slate-900 text-white' : 
                                    'bg-slate-100 text-slate-600'
                                }`}>
                                    {insight.impact} Impact
                                </span>
                            </div>
                            <h4 className="font-bold text-slate-800 mb-1">{insight.title}</h4>
                            <p className="text-sm text-slate-500">{insight.description}</p>
                        </div>
                    ))}
                 </div>
              </div>
           </div>

           {/* Action Plan */}
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center">
                        <CheckSquare className="w-4 h-4 mr-2 text-slate-500" />
                        AI Action Plan
                    </h3>
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded font-medium">Recommended Actions</span>
                </div>
                <div className="divide-y divide-slate-100">
                    {aiReport.actionPlan.map((action, idx) => (
                        <div key={idx} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`w-2 h-2 rounded-full ${
                                        action.priority === 'High' ? 'bg-rose-500' : 
                                        action.priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}></span>
                                    <p className="text-sm font-semibold text-slate-900">{action.task}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0">
                                <div className="flex items-center bg-slate-100 px-3 py-1.5 rounded-full">
                                    <User className="w-3 h-3 mr-1.5" />
                                    {action.assignedTo}
                                </div>
                                <div className="flex items-center bg-slate-100 px-3 py-1.5 rounded-full">
                                    <Calendar className="w-3 h-3 mr-1.5" />
                                    {action.deadlineSuggestion}
                                </div>
                                <button className="text-indigo-600 hover:text-indigo-800 p-1">
                                    <ArrowUpRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
           </div>
        </div>
      )}

      {/* 12-Column Grid Layout for Charts & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Interactive Map Area - Spans 8 cols on LG */}
        <div className="lg:col-span-8 bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-h-[400px]">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
             <MapIcon className="w-5 h-5 mr-2 text-slate-500" />
             แผนที่แสดงตำแหน่งโครงการ (Interactive DataMap)
          </h3>
          <MockInteractiveMap requests={data} />
        </div>

        {/* Pie Chart - Spans 4 cols on LG */}
        <div className="lg:col-span-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">สัดส่วนสถานะคำขอ</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#1e293b' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart - Spans 6 cols */}
        <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <h3 className="text-lg font-bold text-slate-800 mb-6">แยกตามประเภทคำขอ</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={typeData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                 <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} interval={0} angle={-15} textAnchor="end" height={60} axisLine={false} tickLine={false} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                 <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 />
                 <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Stacked Bar Chart (Budget) - Spans 6 cols */}
        <div className="lg:col-span-6 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <h3 className="text-lg font-bold text-slate-800 mb-6">งบประมาณรายพื้นที่ (ล้านบาท)</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={data.slice(0, 10)}>
                 <defs>
                    <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                 <XAxis dataKey="location" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                 <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 />
                 <Area type="monotone" dataKey="budget" stroke="#6366f1" fillOpacity={1} fill="url(#colorBudget)" strokeWidth={2} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon, color, subtext }: any) => (
  <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-slate-100 p-6 transition-all hover:shadow-md">
    <div className="flex items-center">
      <div className={`flex-shrink-0 rounded-lg p-3 ${color} shadow-sm`}>
        {icon}
      </div>
      <div className="ml-5 w-0 flex-1">
        <dl>
          <dt className="text-sm font-medium text-slate-500 truncate mb-1">{title}</dt>
          <dd>
            <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
          </dd>
          {subtext && <p className="text-xs text-emerald-600 mt-2 font-medium flex items-center">
             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
             {subtext}
          </p>}
        </dl>
      </div>
    </div>
  </div>
);

export default OfficerDashboard;