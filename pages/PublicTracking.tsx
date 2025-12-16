
import React, { useState } from 'react';
import { Search, AlertCircle, ArrowRight, MapPin, Sparkles, Map as MapIcon, ExternalLink, FileText } from 'lucide-react';
import { MockService } from '../services/mockDataService';
import { GeminiService, AIAnalysisResult } from '../services/geminiService';
import { ConstructionRequest } from '../types';
import StatusBadge from '../components/StatusBadge';

const PublicTracking: React.FC = () => {
  const [trackingId, setTrackingId] = useState('');
  const [result, setResult] = useState<ConstructionRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // AI Analysis State
  const [analyzing, setAnalyzing] = useState(false);
  const [aiInfo, setAiInfo] = useState<AIAnalysisResult | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);
    setAiInfo(null); // Reset AI info on new search

    try {
      const data = await MockService.getRequestById(trackingId);
      if (data) {
        setResult(data);
      } else {
        setError('ไม่พบข้อมูลหมายเลขคำขอนี้ กรุณาตรวจสอบอีกครั้ง');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeLocation = async () => {
    if (!result) return;
    
    setAnalyzing(true);
    const locationString = result.locationSubDistrict 
        ? `หมู่ ${result.locationMoo} ต.${result.locationSubDistrict} อ.${result.locationDistrict} จ.${result.locationProvince}` 
        : result.location;
        
    const info = await GeminiService.analyzeLocation(locationString, result.latitude, result.longitude);
    setAiInfo(info);
    setAnalyzing(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl tracking-tight">
          ติดตามสถานะคำขอ
        </h1>
        <p className="mt-4 text-lg text-slate-500">
          กรอกหมายเลข Tracking ID ของท่านเพื่อตรวจสอบความคืบหน้าแบบ Real-time
        </p>
      </div>

      {/* Search Input Area */}
      <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 mb-10 border border-slate-100">
        <form onSubmit={handleSearch} className="relative">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-4 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-lg transition-all"
                placeholder="ระบุเลขที่คำขอ (เช่น TRK-2024001)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-semibold rounded-xl text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-70 transition-all w-full sm:w-auto shadow-lg shadow-slate-900/20"
            >
              {loading ? 'กำลังค้นหา...' : 'ตรวจสอบสถานะ'}
              {!loading && <ArrowRight className="ml-2 w-5 h-5" />}
            </button>
          </div>
        </form>
        {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center border border-red-100 animate-fade-in-up">
                <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                {error}
            </div>
        )}
      </div>

      {/* Result Display Area */}
      {result && (
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100 animate-fade-in-up">
          <div className="bg-slate-900 px-6 py-5 flex flex-wrap gap-4 justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-white">
                ผลการค้นหา
              </h3>
              <p className="text-slate-400 text-sm">
                Tracking ID: <span className="text-white font-mono">{result.id}</span>
              </p>
            </div>
            <div className="bg-white/10 p-1 rounded-full backdrop-blur-sm">
               <StatusBadge status={result.status} size="md" />
            </div>
          </div>
          
          <div className="px-6 py-8">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
              <div className="sm:col-span-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">ประเภทคำขอ</dt>
                <dd className="text-base text-indigo-700 font-bold flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    {result.category}
                </dd>
              </div>
              <div className="sm:col-span-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">ผู้ยื่นคำขอ</dt>
                <dd className="text-base text-slate-900 font-medium">
                    {result.applicantName} {result.applicantLastName}
                </dd>
              </div>
              <div className="sm:col-span-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">วันที่ยื่นเรื่อง</dt>
                <dd className="text-base text-slate-900 font-medium">{result.submissionDate}</dd>
              </div>
              <div className="sm:col-span-1 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">สถานที่ก่อสร้าง</dt>
                <dd className="text-base text-slate-900 font-medium mb-3">
                    {result.locationSubDistrict ? 
                     `หมู่ ${result.locationMoo} ต.${result.locationSubDistrict} อ.${result.locationDistrict}` 
                     : result.location}
                </dd>
                
                {/* Map Actions */}
                <div className="flex flex-wrap items-center gap-2">
                    {result.latitude && result.longitude && (
                       <>
                         <a 
                           href={`https://www.google.com/maps?q=${result.latitude},${result.longitude}`} 
                           target="_blank" 
                           rel="noreferrer"
                           className="text-xs text-blue-700 bg-blue-50 hover:bg-blue-100 hover:text-blue-900 flex items-center font-medium px-3 py-2 rounded-lg border border-blue-200 transition-colors"
                         >
                           <MapPin className="w-3.5 h-3.5 mr-1.5" /> Google Maps
                         </a>
                         <a 
                           href={`https://map.longdo.com/?lat=${result.latitude}&lon=${result.longitude}&zoom=15`}
                           target="_blank" 
                           rel="noreferrer"
                           className="text-xs text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 flex items-center font-medium px-3 py-2 rounded-lg border border-slate-300 shadow-sm transition-colors"
                         >
                           <MapIcon className="w-3.5 h-3.5 mr-1.5" /> Longdo Map
                         </a>
                       </>
                    )}
                    <button
                        onClick={handleAnalyzeLocation}
                        disabled={analyzing}
                        className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-900 flex items-center font-medium px-3 py-2 rounded-lg border border-indigo-200 transition-colors disabled:opacity-70 ml-auto"
                    >
                        {analyzing ? (
                          <>กำลังวิเคราะห์...</>
                        ) : (
                          <><Sparkles className="w-3.5 h-3.5 mr-1.5" /> วิเคราะห์ทำเล (AI)</>
                        )}
                    </button>
                </div>
              </div>
            </dl>
            
            {/* Map Preview Iframe */}
            {result.latitude && result.longitude && (
                <div className="mt-8">
                    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center">
                        <MapIcon className="w-4 h-4 mr-2 text-slate-500" />
                        แผนที่สังเขป
                    </h4>
                    <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 h-[320px]">
                        <iframe 
                            width="100%" 
                            height="100%" 
                            frameBorder="0" 
                            scrolling="no" 
                            marginHeight={0} 
                            marginWidth={0} 
                            src={`https://maps.google.com/maps?q=${result.latitude},${result.longitude}&z=15&output=embed`}
                            title="Location Map"
                            className="w-full h-full grayscale-[20%] hover:grayscale-0 transition-all duration-500"
                        ></iframe>
                    </div>
                </div>
            )}

            {/* AI Analysis Result */}
            {aiInfo && (
                <div className="mt-8 bg-indigo-50/50 rounded-2xl border border-indigo-100 overflow-hidden animate-fade-in-up">
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-3 flex items-center justify-between">
                         <h4 className="text-sm font-bold text-white flex items-center">
                            <Sparkles className="w-4 h-4 mr-2" />
                            AI Location Insights
                        </h4>
                        <span className="text-[10px] text-indigo-100 bg-white/10 px-2 py-0.5 rounded-full">Powered by Gemini</span>
                    </div>
                    <div className="p-5">
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {aiInfo.text}
                        </p>
                        
                        {/* Grounding Sources */}
                        {aiInfo.sources.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-indigo-100/50">
                                <span className="text-xs font-semibold text-indigo-900 block mb-2 opacity-80">แหล่งข้อมูลอ้างอิง (Grounding Sources):</span>
                                <div className="flex flex-wrap gap-2">
                                    {aiInfo.sources.map((source, idx) => (
                                        <a 
                                            key={idx}
                                            href={source.uri} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center px-2.5 py-1 rounded-md bg-white border border-indigo-100 text-xs text-indigo-600 hover:text-indigo-800 hover:border-indigo-300 transition-all shadow-sm"
                                        >
                                            <ExternalLink className="w-3 h-3 mr-1.5 opacity-70" />
                                            <span className="truncate max-w-[200px]">{source.title || 'Maps Location'}</span>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {/* Timeline */}
            <div className="mt-10 pt-8 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-6">ไทม์ไลน์การดำเนินงาน</h3>
                <div className="flow-root">
                    <ul className="-mb-8">
                        {result.timeline.map((event, eventIdx) => (
                            <li key={eventIdx}>
                                <div className="relative pb-8">
                                    {eventIdx !== result.timeline.length - 1 ? (
                                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
                                    ) : null}
                                    <div className="relative flex space-x-3">
                                        <div>
                                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                                                eventIdx === 0 ? 'bg-blue-500' : 'bg-slate-200'
                                            }`}>
                                                <div className={`h-2.5 w-2.5 rounded-full ${eventIdx === 0 ? 'bg-white' : 'bg-slate-500'}`} />
                                            </span>
                                        </div>
                                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                            <div>
                                                <p className={`text-sm font-medium ${eventIdx === 0 ? 'text-slate-900' : 'text-slate-500'}`}>
                                                    {event.description} 
                                                    <span className="text-slate-400 font-normal ml-2 text-xs">โดย {event.actor}</span>
                                                </p>
                                            </div>
                                            <div className="text-right text-sm whitespace-nowrap text-slate-500">
                                                <time dateTime={event.date}>{new Date(event.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default PublicTracking;
