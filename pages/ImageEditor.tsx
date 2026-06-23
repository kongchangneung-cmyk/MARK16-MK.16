import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Wand2, Download, RefreshCw, AlertCircle, Copy } from 'lucide-react';
import { GeminiService } from '../services/geminiService';


const adultRomancePrompt = `ฉากโรแมนติกสุดหรูหราสำหรับผู้ใหญ่ในเลานจ์บนดาดฟ้าสุดหรูยามค่ำคืน แสงไฟแบบภาพยนตร์ การเล่าเรื่องที่เต็มไปด้วยอารมณ์ แฟชั่นที่สง่างาม เส้นขอบฟ้าของเมืองในฉากหลัง ความตึงเครียดทางโรแมนติกที่แฝงอยู่ระหว่างผู้ใหญ่สองคน การแสดงออกทางสีหน้าที่สมจริง ความชัดลึกตื้น ความสวยงามระดับภาพยนตร์ชั้นสูง บรรยากาศที่น่าทึ่ง สมจริงสุดๆ ความละเอียด 4K การเคลื่อนไหวของกล้องที่ราบรื่น การปรับสีแบบมืออาชีพ เกรนฟิล์ม คุณภาพระดับมาสเตอร์พีซ

ข้อความแจ้งเตือนเชิงลบ: ภาพเปลือย, เนื้อหาทางเพศที่โจ่งแจ้ง, ภาพลามกอนาจาร, ความใกล้ชิดสนิทสนมอย่างโจ่งแจ้ง, คุณภาพต่ำ, ภาพเบลอ, กายวิภาคบิดเบี้ยว, แขนขาเกิน, ลายน้ำ, ข้อความ, สีจัดเกินไป`;

const ImageEditor: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setGeneratedImage(null);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !prompt.trim()) return;

    setLoading(true);
    setError('');
    setGeneratedImage(null);

    try {
      // Extract base64 data and mime type
      const [mimeTypePrefix, base64Data] = selectedImage.split(';base64,');
      const mimeType = mimeTypePrefix.split(':')[1];

      const resultBase64 = await GeminiService.editImage(base64Data, mimeType, prompt);

      if (resultBase64) {
        setGeneratedImage(`data:image/png;base64,${resultBase64}`);
      } else {
        setError('ไม่สามารถสร้างภาพได้ กรุณาลองใหม่อีกครั้ง');
      }
    } catch (err) {
      console.error(err);
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center">
          <Wand2 className="w-8 h-8 mr-3 text-indigo-600" />
          AI Image Editor
        </h1>
        <p className="mt-2 text-slate-500">
          เครื่องมือแก้ไขภาพด้วย AI (Gemini 2.5 Flash Image) สำหรับเจ้าหน้าที่
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
              <ImageIcon className="w-5 h-5 mr-2 text-slate-500" />
              1. อัปโหลดรูปภาพ
            </h2>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer transition-all
                ${selectedImage ? 'border-slate-300 bg-slate-50' : 'border-indigo-300 bg-indigo-50 hover:bg-indigo-100/50'}`}
            >
              {selectedImage ? (
                <img src={selectedImage} alt="Original" className="h-full w-full object-contain rounded-lg p-2" />
              ) : (
                <div className="text-center p-6">
                  <Upload className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
                  <p className="text-sm font-medium text-slate-700">คลิกเพื่ออัปโหลดรูปภาพ</p>
                  <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 5MB</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
              <Wand2 className="w-5 h-5 mr-2 text-slate-500" />
              2. คำสั่ง AI (Prompt)
            </h2>
            
            <div className="space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="เช่น 'Add safety helmet to the worker', 'Make it look like sunset', 'Remove debris'"
                className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-slate-700 placeholder:text-slate-400"
              />

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">ตัวอย่าง Prompt โรแมนติกสำหรับผู้ใหญ่ (18+)</p>
                    <p className="mt-1 text-amber-800">
                      เน้นบรรยากาศโรแมนติก/ดราม่าสำหรับผู้ใหญ่โดยหลีกเลี่ยงภาพเปลือยหรือเนื้อหาทางเพศอย่างโจ่งแจ้ง
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrompt(adultRomancePrompt)}
                    className="inline-flex shrink-0 items-center rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-700 transition-colors"
                  >
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                    ใช้ตัวอย่าง
                  </button>
                </div>
                <p className="mt-3 line-clamp-3 text-amber-800">{adultRomancePrompt}</p>
              </div>
              
              <button
                onClick={handleEdit}
                disabled={!selectedImage || !prompt.trim() || loading}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    กำลังประมวลผล...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 mr-2" />
                    Generate Image
                  </>
                )}
              </button>
            </div>
            
            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Output Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full min-h-[500px] flex flex-col">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
            <ImageIcon className="w-5 h-5 mr-2 text-slate-500" />
            ผลลัพธ์
          </h2>
          
          <div className="flex-grow flex items-center justify-center bg-slate-50 rounded-xl border border-slate-200 overflow-hidden relative">
            {loading ? (
              <div className="text-center animate-in fade-in zoom-in duration-300">
                 <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                       <Wand2 className="w-8 h-8 text-indigo-600 animate-pulse" />
                    </div>
                 </div>
                 <h3 className="text-lg font-semibold text-slate-800">กำลังสร้างภาพด้วย AI...</h3>
                 <p className="text-slate-500 mt-2 text-sm max-w-xs mx-auto">
                    ระบบกำลังประมวลผลคำสั่งของคุณ กรุณารอสักครู่ (อาจใช้เวลา 10-20 วินาที)
                 </p>
                 <div className="mt-6 flex justify-center space-x-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                 </div>
              </div>
            ) : generatedImage ? (
              <img src={generatedImage} alt="Generated" className="max-w-full max-h-[600px] object-contain animate-in fade-in duration-500" />
            ) : (
              <div className="text-center text-slate-400">
                <Wand2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>ภาพที่สร้างเสร็จแล้วจะปรากฏที่นี่</p>
              </div>
            )}
          </div>
          
          {generatedImage && !loading && (
            <div className="mt-6 flex justify-end animate-in slide-in-from-bottom-2 duration-300">
              <a 
                href={generatedImage} 
                download="generated-image.png"
                className="inline-flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                ดาวน์โหลดรูปภาพ
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;