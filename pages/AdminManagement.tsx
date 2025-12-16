
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  getPaginationRowModel, 
  getSortedRowModel, 
  flexRender, 
  createColumnHelper,
  SortingState
} from '@tanstack/react-table';
import { 
  Plus, Edit2, Search, X, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, History, FileText, MapPin, AlertTriangle, MessageSquare, LayoutTemplate, Filter
} from 'lucide-react';
import { ConstructionRequest, RequestStatus, ApplicantType } from '../types';
import { MockService } from '../services/mockDataService';
import { CategoryService } from '../services/categoryService';
import StatusBadge from '../components/StatusBadge';

const AdminManagement: React.FC = () => {
  const [requests, setRequests] = useState<ConstructionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  
  // Filters
  const [globalFilter, setGlobalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilterValue, setStatusFilterValue] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<Partial<ConstructionRequest>>({});
  const [activeTab, setActiveTab] = useState<'applicant' | 'project' | 'address' | 'history'>('applicant');
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Table State
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isColumnsOpen, setIsColumnsOpen] = useState(false);
  const columnsDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
    fetchCategories();

    const handleClickOutside = (event: MouseEvent) => {
      if (columnsDropdownRef.current && !columnsDropdownRef.current.contains(event.target as Node)) {
        setIsColumnsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const data = await MockService.getAllRequests();
    setRequests(data);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const cats = await CategoryService.getAllCategories();
    setAvailableCategories(cats);
  };

  const handleCreate = () => {
    setIsEditing(false);
    setCurrentRequest({
      category: categoryFilter !== 'all' ? categoryFilter : (availableCategories[0] || 'ขออนุญาตก่อสร้าง (อ.1)'),
      applicantType: ApplicantType.PERSON,
      status: RequestStatus.PENDING,
      budget: 0,
      timeline: []
    });
    setActiveTab('applicant');
    setIsModalOpen(true);
  };

  const handleEdit = (request: ConstructionRequest) => {
    setIsEditing(true);
    setCurrentRequest({ ...request });
    setActiveTab('applicant');
    setIsModalOpen(true);
  };

  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmDialog(true);
  };

  const executeSave = async () => {
    setShowConfirmDialog(false);
    setSaving(true);
    
    if (isEditing && currentRequest.id) {
      await MockService.updateRequest(currentRequest.id, currentRequest);
    } else {
      await MockService.createRequest(currentRequest);
    }
    
    await fetchData();
    setSaving(false);
    setIsModalOpen(false);
  };

  // Filtered Data
  const filteredData = useMemo(() => {
    return requests.filter(req => {
      // Status Filter
      const s = statusFilterValue === 'all' || req.status === statusFilterValue;
      
      // Category Filter
      const c = categoryFilter === 'all' || req.category === categoryFilter;
      
      // Global Search
      const q = globalFilter.toLowerCase().trim();
      const search = !q || 
        req.id.toLowerCase().includes(q) || 
        req.applicantName.toLowerCase().includes(q) ||
        (req.applicantLastName && req.applicantLastName.toLowerCase().includes(q)) ||
        req.category.toLowerCase().includes(q) ||
        req.projectType.toLowerCase().includes(q) ||
        req.identificationNumber.includes(q) ||
        req.locationDistrict.toLowerCase().includes(q) ||
        req.locationProvince.toLowerCase().includes(q);

      return s && c && search;
    });
  }, [requests, statusFilterValue, categoryFilter, globalFilter]);

  const columnHelper = createColumnHelper<ConstructionRequest>();
  const columns = useMemo(() => [
    columnHelper.accessor('id', {
      header: 'Tracking ID',
      cell: info => <span className="font-mono font-medium text-slate-700">{info.getValue()}</span>,
    }),
    columnHelper.accessor('category', {
      header: 'ประเภทคำขอ',
    }),
    columnHelper.accessor('applicantName', {
      header: 'ชื่อผู้ยื่น',
      cell: info => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900">{info.getValue()} {info.row.original.applicantLastName}</span>
          <span className="text-xs text-slate-500">{info.row.original.applicantType}</span>
        </div>
      )
    }),
    columnHelper.accessor('projectType', {
        header: 'ประเภทโครงการ',
    }),
    columnHelper.accessor('location', {
        header: 'สถานที่',
        cell: info => <span className="truncate max-w-[150px] block" title={info.getValue()}>{info.getValue()}</span>
    }),
    columnHelper.accessor('submissionDate', {
      header: 'วันที่ยื่น',
      cell: info => new Date(info.getValue()).toLocaleDateString('th-TH')
    }),
    columnHelper.accessor('status', {
      header: 'สถานะ',
      cell: info => <StatusBadge status={info.getValue()} size="sm" />
    }),
    columnHelper.display({
      id: 'actions',
      header: 'จัดการ',
      cell: props => (
        <button
          onClick={() => handleEdit(props.row.original)}
          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title="แก้ไขข้อมูล"
        >
          <Edit2 className="w-4 h-4" />
        </button>
      )
    })
  ], []);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
        pagination: {
            pageSize: 10,
        }
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">จัดการข้อมูลคำขอ (Data Management)</h1>
          <p className="text-sm text-slate-500">จัดการข้อมูล ใบอนุญาต และคำสั่งทางปกครอง</p>
        </div>
        <button 
          onClick={handleCreate}
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          สร้างคำขอใหม่
        </button>
      </div>

      {/* Category Menu Bar (Scrollable Tabs) */}
      <div className="mb-6 relative group">
        {/* Fade indicators for scroll on larger screens */}
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-[#f3f4f6] to-transparent z-10 pointer-events-none hidden sm:block rounded-l-xl"></div>
        <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-[#f3f4f6] to-transparent z-10 pointer-events-none hidden sm:block rounded-r-xl"></div>

        <div 
          className="flex overflow-x-auto pb-2 pt-1 gap-3 -mx-4 px-4 sm:mx-0 sm:px-0 items-center scroll-smooth hide-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            <style>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>

            <button
                onClick={() => setCategoryFilter('all')}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 flex-shrink-0 flex items-center gap-2 border select-none ${
                  categoryFilter === 'all' 
                    ? 'bg-slate-800 text-white border-slate-800 shadow-md shadow-slate-200 transform scale-105' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-white hover:shadow-sm'
                }`}
            >
                <LayoutTemplate className={`w-4 h-4 ${categoryFilter === 'all' ? 'text-indigo-300' : 'text-slate-400'}`} />
                ทั้งหมด
            </button>
            
            <div className="w-px h-6 bg-slate-300 mx-1 flex-shrink-0 hidden sm:block"></div>
            
            {availableCategories.map((category) => (
              <button
                key={category}
                onClick={() => setCategoryFilter(category)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 flex-shrink-0 border select-none ${
                  categoryFilter === category
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200 transform scale-105'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-white hover:shadow-sm'
                }`}
              >
                {category}
              </button>
            ))}
            
            {/* Spacer for mobile right padding */}
            <div className="w-2 flex-shrink-0 sm:hidden"></div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full md:w-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-10 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
            placeholder="ค้นหา ID, ชื่อ, บัตรประชาชน, หรือพื้นที่..."
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
          />
          {globalFilter && (
            <button
              onClick={() => setGlobalFilter('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto items-center">
          <select 
            value={statusFilterValue}
            onChange={e => setStatusFilterValue(e.target.value)}
            className="block pl-3 pr-8 py-2 text-sm border-slate-200 rounded-lg bg-slate-50 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 w-full sm:w-auto cursor-pointer hover:bg-slate-100 transition-colors"
          >
            <option value="all">สถานะ: ทั้งหมด</option>
            {Object.values(RequestStatus).map(s => (
                <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Column Toggle Dropdown */}
          <div className="relative" ref={columnsDropdownRef}>
            <button 
                onClick={() => setIsColumnsOpen(!isColumnsOpen)}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[40px] w-full sm:w-auto transition-colors"
                title="เลือกคอลัมน์"
            >
                <Filter className="w-4 h-4" />
                <span className="hidden xl:inline">คอลัมน์</span>
            </button>
            {isColumnsOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-100 z-50 py-2 animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-3 py-2 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
                        แสดงข้อมูล
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                        {table.getAllLeafColumns().map(column => {
                            if (column.id === 'actions') return null;
                            return (
                                <label key={column.id} className="flex items-center px-4 py-2 hover:bg-slate-50 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={column.getIsVisible()}
                                        onChange={column.getToggleVisibilityHandler()}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                    />
                                    <span className="ml-3 text-sm text-slate-700 truncate">
                                        {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <ChevronUp className="w-3 h-3 ml-1" />,
                          desc: <ChevronDown className="w-3 h-3 ml-1" />,
                        }[header.column.getIsSorted() as string] ?? null}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {loading ? (
                <tr>
                    <td colSpan={columns.length} className="px-6 py-10 text-center text-slate-500">
                        Loading data...
                    </td>
                </tr>
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                    <td colSpan={columns.length} className="px-6 py-10 text-center text-slate-500">
                        ไม่พบข้อมูล
                    </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
           <div className="text-sm text-slate-500">
             Page <span className="font-medium">{table.getState().pagination.pageIndex + 1}</span> of <span className="font-medium">{table.getPageCount()}</span>
           </div>
           <div className="flex gap-2">
              <button
                className="p-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                className="p-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                className="p-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                className="p-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
           </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
                <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center z-10">
                    <h3 className="text-lg font-bold text-slate-900">
                        {isEditing ? 'แก้ไขข้อมูลคำขอ' : 'สร้างคำขอใหม่'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <form onSubmit={handleSaveClick} className="p-6">
                    {/* Tabs */}
                    <div className="flex border-b border-slate-200 space-x-6 overflow-x-auto mb-6">
                        <button 
                            type="button"
                            onClick={() => setActiveTab('applicant')}
                            className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'applicant' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            ข้อมูลผู้ยื่น
                        </button>
                        <button 
                            type="button"
                            onClick={() => setActiveTab('project')}
                            className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'project' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            รายละเอียดโครงการ
                        </button>
                        <button 
                            type="button"
                            onClick={() => setActiveTab('address')}
                            className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center ${activeTab === 'address' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <MapPin className="w-3.5 h-3.5 mr-1.5" />
                            ที่ตั้งโครงการ
                        </button>
                        {isEditing && (
                          <button 
                              type="button"
                              onClick={() => setActiveTab('history')}
                              className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center ${activeTab === 'history' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                          >
                              <History className="w-3.5 h-3.5 mr-1.5" />
                              ประวัติการแก้ไข
                          </button>
                        )}
                    </div>

                    {/* Form Content */}
                    <div className="space-y-4 mb-8">
                        {activeTab === 'applicant' && (
                            <div className="grid grid-cols-1 gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทคำขอ</label>
                                        <select 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.category || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, category: e.target.value})}
                                        >
                                            {availableCategories.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทผู้ยื่น</label>
                                        <select 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.applicantType || ApplicantType.PERSON}
                                            onChange={e => setCurrentRequest({...currentRequest, applicantType: e.target.value})}
                                        >
                                            {Object.values(ApplicantType).map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ / ชื่อบริษัท</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.applicantName || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, applicantName: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">นามสกุล (ถ้ามี)</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.applicantLastName || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, applicantLastName: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">เลขบัตรประชาชน / เลขนิติบุคคล</label>
                                    <input 
                                        type="text" 
                                        className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={currentRequest.identificationNumber || ''}
                                        onChange={e => setCurrentRequest({...currentRequest, identificationNumber: e.target.value})}
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'project' && (
                             <div className="grid grid-cols-1 gap-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทโครงการ</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.projectType || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, projectType: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">งบประมาณ</label>
                                        <input 
                                            type="number" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.budget || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, budget: Number(e.target.value)})}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">สถานะ</label>
                                    <select 
                                        className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={currentRequest.status || RequestStatus.PENDING}
                                        onChange={e => setCurrentRequest({...currentRequest, status: e.target.value as RequestStatus})}
                                    >
                                        {Object.values(RequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                             </div>
                        )}

                        {activeTab === 'address' && (
                             <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">เลขที่โฉนด</label>
                                    <input 
                                        type="text" 
                                        className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                        value={currentRequest.landDeedNo || ''}
                                        onChange={e => setCurrentRequest({...currentRequest, landDeedNo: e.target.value})}
                                        placeholder="เลขที่โฉนดที่ดิน"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">หมู่ที่</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.locationMoo || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, locationMoo: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">ตำบล/แขวง</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.locationSubDistrict || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, locationSubDistrict: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">อำเภอ/เขต</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.locationDistrict || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, locationDistrict: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">จังหวัด</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                            value={currentRequest.locationProvince || ''}
                                            onChange={e => setCurrentRequest({...currentRequest, locationProvince: e.target.value})}
                                        />
                                    </div>
                                </div>
                                
                                <div className="border-t border-slate-100 pt-4 mt-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">พิกัดแผนที่ (Latitude, Longitude)</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="relative">
                                            <input 
                                                type="text" 
                                                placeholder="Latitude (e.g. 16.0538)"
                                                className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                                value={currentRequest.latitude || ''}
                                                onChange={e => setCurrentRequest({...currentRequest, latitude: e.target.value})}
                                            />
                                        </div>
                                        <div className="relative">
                                            <input 
                                                type="text" 
                                                placeholder="Longitude (e.g. 103.6525)"
                                                className="w-full border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                                value={currentRequest.longitude || ''}
                                                onChange={e => setCurrentRequest({...currentRequest, longitude: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-2">
                                        * สามารถคัดลอกพิกัดจาก Google Maps ได้โดยคลิกขวาที่จุดที่ต้องการ
                                    </p>
                                </div>
                             </div>
                        )}

                        {activeTab === 'history' && currentRequest.timeline && (
                          <div className="relative border-l border-slate-200 ml-3 space-y-6 pt-2 pb-2">
                             {currentRequest.timeline.map((event, idx) => (
                                <div key={idx} className="mb-6 ml-6 relative">
                                   <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 border-white ${idx === 0 ? 'bg-indigo-500 ring-2 ring-indigo-100' : 'bg-slate-300'}`}></div>
                                   <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between mb-1">
                                      <span className="text-sm font-semibold text-slate-900">{event.description}</span>
                                      <span className="text-xs text-slate-500 sm:ml-2">{new Date(event.date).toLocaleDateString('th-TH')}</span>
                                   </div>
                                   <div className="flex items-center gap-2 text-xs">
                                      <span className="text-slate-500">โดย: {event.actor}</span>
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                                         {event.status}
                                      </span>
                                   </div>
                                </div>
                             ))}
                          </div>
                        )}
                    </div>
                    
                    {/* Collapsible Officer Note Section */}
                    <div className="border border-indigo-100 rounded-xl bg-indigo-50/50 mb-6 overflow-hidden">
                       <button 
                          type="button" 
                          onClick={() => setIsNoteOpen(!isNoteOpen)}
                          className="w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-indigo-900 hover:bg-indigo-50 transition-colors"
                       >
                           <div className="flex items-center">
                              <MessageSquare className="w-4 h-4 mr-2 text-indigo-600" />
                              บันทึกข้อความเจ้าหน้าที่ (Officer Note)
                              {currentRequest.note && (
                                <span className="ml-2 w-2 h-2 rounded-full bg-indigo-500"></span>
                              )}
                           </div>
                           {isNoteOpen ? <ChevronUp className="w-4 h-4 text-indigo-400" /> : <ChevronDown className="w-4 h-4 text-indigo-400" />}
                       </button>
                       {isNoteOpen && (
                           <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-200">
                               <textarea
                                   className="w-full p-3 text-sm border border-indigo-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-700"
                                   placeholder="เพิ่มบันทึกช่วยจำ หรือรายละเอียดเพิ่มเติมสำหรับเจ้าหน้าที่..."
                                   rows={3}
                                   value={currentRequest.note || ''}
                                   onChange={e => setCurrentRequest({...currentRequest, note: e.target.value})}
                               ></textarea>
                           </div>
                       )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button 
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center"
                        >
                            {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px]" onClick={() => setShowConfirmDialog(false)}></div>
             <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm relative z-10 animate-in zoom-in-95 duration-200 border border-slate-100">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 mb-4 mx-auto">
                   <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 text-center mb-2">ยืนยันการบันทึก?</h3>
                <p className="text-sm text-slate-500 text-center mb-6">คุณต้องการบันทึกการเปลี่ยนแปลงข้อมูลใช่หรือไม่?</p>
                <div className="flex gap-3">
                   <button onClick={() => setShowConfirmDialog(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">ยกเลิก</button>
                   <button onClick={executeSave} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">ยืนยัน</button>
                </div>
             </div>
          </div>
      )}
    </div>
  );
};

export default AdminManagement;
