
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Settings, Save, RotateCcw, Tag } from 'lucide-react';
import { CategoryService } from '../services/categoryService';

const SystemConfig: React.FC = () => {
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    const data = await CategoryService.getAllCategories();
    setCategories(data);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setAdding(true);
    const success = await CategoryService.addCategory(newCategory.trim());
    if (success) {
      setNewCategory('');
      await fetchCategories();
    } else {
      alert('หมวดหมู่นี้มีอยู่แล้ว');
    }
    setAdding(false);
  };

  const handleDelete = async (category: string) => {
    if (window.confirm(`ยืนยันการลบหมวดหมู่ "${category}" ?`)) {
      await CategoryService.deleteCategory(category);
      await fetchCategories();
    }
  };

  const handleReset = async () => {
    if (window.confirm('ยืนยันการรีเซ็ตหมวดหมู่ทั้งหมดกลับเป็นค่าเริ่มต้น?')) {
        await CategoryService.resetDefaults();
        await fetchCategories();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-8 h-8 text-slate-700" />
            ตั้งค่าระบบ (System Configuration)
          </h1>
          <p className="mt-1 text-slate-500">จัดการข้อมูลหลักและหมวดหมู่ของระบบ</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-indigo-600" />
                    จัดการหัวข้อคำขอ (Request Topics)
                </h2>
                <p className="text-sm text-slate-500">เพิ่มหรือลบประเภทคำขอที่ใช้ในระบบ</p>
            </div>
            <button 
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm transition-colors"
            >
                <RotateCcw className="w-3 h-3" /> รีเซ็ตค่าเริ่มต้น
            </button>
        </div>

        <div className="p-6">
          {/* Add Form */}
          <form onSubmit={handleAdd} className="flex gap-4 mb-8">
            <div className="flex-grow">
              <label htmlFor="category" className="sr-only">New Category</label>
              <input
                type="text"
                id="category"
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 border"
                placeholder="ระบุชื่อหัวข้อคำขอใหม่ (เช่น 'ขออนุญาตรื้อถอน', 'ยื่นแบบแปลนใหม่')..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={adding || !newCategory.trim()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all"
            >
              {adding ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-1" /> เพิ่มหัวข้อ
                </>
              )}
            </button>
          </form>

          {/* List */}
          {loading ? (
             <div className="text-center py-12 text-slate-400">Loading categories...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((category, idx) => (
                    <div 
                        key={idx} 
                        className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-100 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                {idx + 1}
                            </div>
                            <span className="text-slate-700 font-medium">{category}</span>
                        </div>
                        <button
                            onClick={() => handleDelete(category)}
                            className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="ลบหัวข้อ"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
          )}
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-start">
             <div className="flex-shrink-0">
                 <Settings className="w-5 h-5 text-blue-600" />
             </div>
             <div className="ml-3">
                 <h3 className="text-sm font-medium text-blue-800">คำแนะนำระบบ</h3>
                 <p className="text-sm text-blue-700 mt-1">
                     การเพิ่มหรือลบหัวข้อตรงนี้จะมีผลกับหน้า "สร้างคำขอใหม่" และตัวกรองข้อมูลในหน้าจัดการทันที 
                     แต่จะไม่มีผลย้อนหลังกับข้อมูลเก่าที่บันทึกไปแล้ว
                 </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemConfig;
