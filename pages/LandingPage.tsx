import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck, ArrowRight, Building, Lock, X, KeyRound } from 'lucide-react';

interface LandingPageProps {
  onRoleSelect: (role: 'public' | 'officer') => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onRoleSelect }) => {
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSelect = (role: 'public' | 'officer') => {
    if (role === 'public') {
      onRoleSelect(role);
      navigate('/track');
    } else {
      setShowLoginModal(true);
      setPassword('');
      setError('');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded demo password
    if (password === 'admin') {
      onRoleSelect('officer');
      navigate('/dashboard');
      setShowLoginModal(false);
    } else {
      setError('รหัสผ่านไม่ถูกต้อง (Default: admin)');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[100px]"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full bg-indigo-600/10 blur-[120px]"></div>
      </div>

      <div className="text-center mb-16 z-10 relative">
        <div className="inline-flex items-center justify-center p-3 bg-white/5 backdrop-blur-sm rounded-2xl mb-6 border border-white/10 shadow-2xl">
           <Building className="w-8 h-8 text-blue-400 mr-3" />
           <span className="text-xl font-bold text-white tracking-wide">SmartBuild Tracker</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tight leading-tight">
          ระบบติดตามงานก่อสร้าง<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">อัจฉริยะ</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto font-light">
          เพิ่มความโปร่งใส รวดเร็ว และตรวจสอบได้ในทุกขั้นตอน<br/>
          Smart Construction Job Tracking System
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full z-10 px-4">
        {/* Public Card */}
        <div 
          onClick={() => handleSelect('public')}
          className="group relative bg-slate-800/50 backdrop-blur-md p-8 rounded-3xl border border-slate-700 hover:border-blue-500/50 transition-all duration-300 cursor-pointer hover:bg-slate-800/80 hover:shadow-2xl hover:shadow-blue-900/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowRight className="w-6 h-6 text-blue-400 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
          </div>
          <div className="flex flex-col items-start">
            <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-900/30 group-hover:scale-110 transition-transform duration-300">
              <User className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">ประชาชนทั่วไป</h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              ตรวจสอบสถานะคำขอใบอนุญาตก่อสร้าง และติดตามไทม์ไลน์การดำเนินงานได้ทันทีเพียงใช้เลข Tracking ID
            </p>
            <span className="text-blue-400 font-medium flex items-center group-hover:translate-x-2 transition-transform">
              เข้าใช้งานระบบ <ArrowRight className="ml-2 w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Officer Card */}
        <div 
          onClick={() => handleSelect('officer')}
          className="group relative bg-slate-800/50 backdrop-blur-md p-8 rounded-3xl border border-slate-700 hover:border-indigo-500/50 transition-all duration-300 cursor-pointer hover:bg-slate-800/80 hover:shadow-2xl hover:shadow-indigo-900/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowRight className="w-6 h-6 text-indigo-400 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
          </div>
          <div className="flex flex-col items-start">
            <div className="h-16 w-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-900/30 group-hover:scale-110 transition-transform duration-300">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">สำหรับเจ้าหน้าที่</h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              ระบบหลังบ้านสำหรับบริหารจัดการคำขอ ตรวจสอบเอกสาร และดูภาพรวมผ่าน Dashboard ระดับผู้บริหาร
            </p>
            <span className="text-indigo-400 font-medium flex items-center group-hover:translate-x-2 transition-transform">
              เข้าสู่ระบบเจ้าหน้าที่ <ArrowRight className="ml-2 w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
      
      <div className="mt-16 text-slate-500 text-sm z-10">
        &copy; 2024 SmartBuild Tracker System. All rights reserved.
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
            onClick={() => setShowLoginModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100 animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 right-0 pt-4 pr-4">
              <button
                onClick={() => setShowLoginModal(false)}
                className="bg-white rounded-full p-1 text-slate-400 hover:text-slate-500 focus:outline-none transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-8">
              <div className="flex flex-col items-center mb-6">
                <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4 shadow-sm">
                   <Lock className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 text-center">
                  Admin Access
                </h3>
                <p className="text-sm text-slate-500 text-center mt-1">
                  กรุณายืนยันตัวตนเพื่อเข้าถึงข้อมูล
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-xs font-semibold uppercase text-slate-500 mb-1 ml-1">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <KeyRound className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      id="password"
                      className="block w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>
                
                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-lg flex items-center animate-pulse">
                    <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all active:scale-95"
                >
                  เข้าสู่ระบบ
                </button>
              </form>
            </div>
            <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 text-center">
               <span className="text-xs text-slate-400">Secure Access Restricted</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;