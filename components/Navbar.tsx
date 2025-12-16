
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Building2, Bell, LogOut, LayoutDashboard, FileText, Image, Search, X, RefreshCw, Settings } from 'lucide-react';
import { MockService } from '../services/mockDataService';
import { ConstructionRequest } from '../types';

interface NavbarProps {
  role: 'public' | 'officer' | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ role, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ConstructionRequest[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.length >= 2) {
      // In a real app, use a debounced API call
      const allRequests = await MockService.getAllRequests();
      const lowerQuery = query.toLowerCase();
      const filtered = allRequests.filter(req => 
        req.id.toLowerCase().includes(lowerQuery) ||
        req.applicantName.toLowerCase().includes(lowerQuery) ||
        req.projectType.toLowerCase().includes(lowerQuery)
      ).slice(0, 5); // Limit to 5 results
      setSearchResults(filtered);
      setShowResults(true);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleResultClick = (id: string) => {
    setSearchQuery('');
    setShowResults(false);
    navigate(`/manage?q=${id}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setShowResults(false);
    setSearchResults([]);
  };

  const handleResetSystem = async () => {
    if (window.confirm('ยืนยันการล้างแคชและรีเซ็ตข้อมูลระบบ? (Clear Cache & Reset System)')) {
        // Clear Browser Storage
        localStorage.clear();
        sessionStorage.clear();
        
        // Reset Mock Data
        await MockService.resetDatabase();
        
        // Force Reload
        window.location.reload();
    }
  };

  if (!role) return null;

  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center group mr-8">
              <div className="p-2 bg-blue-600 rounded-lg group-hover:bg-blue-500 transition-colors">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <span className="ml-3 text-xl font-bold text-white hidden sm:block tracking-tight">
                SmartBuild <span className="text-blue-400">Tracker</span>
              </span>
            </Link>
            
            <div className="hidden sm:flex sm:space-x-8">
              {role === 'officer' && (
                <>
                  <Link
                    to="/dashboard"
                    className={`${
                      location.pathname === '/dashboard'
                        ? 'border-blue-500 text-white'
                        : 'border-transparent text-slate-300 hover:border-slate-300 hover:text-white'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-200`}
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    ภาพรวม
                  </Link>
                  <Link
                    to="/manage"
                    className={`${
                      location.pathname === '/manage'
                        ? 'border-blue-500 text-white'
                        : 'border-transparent text-slate-300 hover:border-slate-300 hover:text-white'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-200`}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    จัดการข้อมูล
                  </Link>
                  <Link
                    to="/editor"
                    className={`${
                      location.pathname === '/editor'
                        ? 'border-blue-500 text-white'
                        : 'border-transparent text-slate-300 hover:border-slate-300 hover:text-white'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-200`}
                  >
                    <Image className="w-4 h-4 mr-2" />
                    Image Editor
                  </Link>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4 flex-1 justify-end">
            {/* Search Bar for Officer */}
            {role === 'officer' && (
              <div className="relative mx-4 w-full max-w-md hidden md:block" ref={searchRef}>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-10 py-1.5 border border-slate-700 rounded-full leading-5 bg-slate-800 text-slate-300 placeholder-slate-500 focus:outline-none focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                    placeholder="ค้นหา Tracking ID, ชื่อผู้ขอ, หรือประเภท..."
                    value={searchQuery}
                    onChange={handleSearch}
                    onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
                  />
                  {searchQuery && (
                    <button 
                      onClick={clearSearch}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Dropdown Results */}
                {showResults && searchResults.length > 0 && (
                  <div className="absolute mt-1 w-full bg-white rounded-xl shadow-lg py-1 border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100">
                      ผลการค้นหา
                    </div>
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleResultClick(result.id)}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-none group"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-slate-900 group-hover:text-blue-700">
                              {result.id}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {result.applicantName} {result.applicantLastName}
                            </p>
                          </div>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                            {result.projectType}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {showResults && searchResults.length === 0 && searchQuery.length >= 2 && (
                   <div className="absolute mt-1 w-full bg-white rounded-xl shadow-lg py-4 px-4 border border-slate-200 z-50 text-center text-sm text-slate-500">
                      ไม่พบข้อมูลที่ตรงกัน
                   </div>
                )}
              </div>
            )}

            {role === 'officer' ? (
              <div className="flex items-center gap-4 flex-shrink-0">
                <button 
                  onClick={() => navigate('/settings')}
                  className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
                  title="ตั้งค่าระบบ"
                >
                  <span className="sr-only">Settings</span>
                  <Settings className="h-5 w-5" />
                </button>
                <button 
                  onClick={handleResetSystem}
                  className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
                  title="ล้างแคชและรีเซ็ตระบบ"
                >
                  <span className="sr-only">Clear Cache</span>
                  <RefreshCw className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
                   <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs ring-2 ring-slate-800">
                     OF
                   </div>
                   <div className="hidden md:flex flex-col items-start">
                      <span className="text-sm font-medium text-white leading-none">Officer Admin</span>
                      <span className="text-xs text-slate-400 mt-1 leading-none">Civil Works Dept.</span>
                   </div>
                </div>
                <button
                  onClick={onLogout}
                  className="ml-2 inline-flex items-center px-3 py-1.5 border border-slate-600 text-xs font-medium rounded-full text-slate-300 hover:bg-slate-800 hover:text-white transition-all focus:outline-none"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1" />
                  Sign Out
                </button>
              </div>
            ) : (
               <button
                  onClick={onLogout}
                  className="ml-3 text-sm text-slate-300 hover:text-white transition-colors"
                >
                  กลับหน้าหลัก
                </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
