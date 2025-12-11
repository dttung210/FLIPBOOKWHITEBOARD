import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { pdfjs } from 'react-pdf';

// Initialize PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface UploaderProps {
  onUploadStart: () => void;
  onUploadComplete: (file: File, pageCount: number) => void;
  onUploadError: (msg: string) => void;
}

export const Uploader: React.FC<UploaderProps> = ({ onUploadStart, onUploadComplete, onUploadError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      onUploadError('Vui lòng chỉ tải lên tệp định dạng PDF.');
      return;
    }

    setIsProcessing(true);
    onUploadStart();

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument(arrayBuffer).promise;
      
      // Artificial delay for UX perception
      await new Promise(resolve => setTimeout(resolve, 800));

      onUploadComplete(file, pdf.numPages);
    } catch (err) {
      console.error(err);
      onUploadError('Không thể xử lý tệp PDF này. Tệp có thể bị hỏng.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div
        className={`
          relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' 
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 bg-white'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && inputRef.current?.click()}
      >
        <input
          type="file"
          ref={inputRef}
          className="hidden"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={isProcessing}
        />

        {isProcessing ? (
          <div className="flex flex-col items-center animate-pulse">
            <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-4" />
            <h3 className="text-xl font-semibold text-slate-700">Đang xử lý PDF...</h3>
            <p className="text-slate-500 mt-2">Đang đếm số trang và chuẩn bị sách lật.</p>
          </div>
        ) : (
          <>
            <div className={`p-4 rounded-full mb-6 ${isDragging ? 'bg-indigo-100' : 'bg-slate-100'}`}>
              <Upload className={`w-10 h-10 ${isDragging ? 'text-indigo-600' : 'text-slate-400'}`} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              Kéo thả tệp PDF vào đây
            </h3>
            <p className="text-slate-500 mb-6">
              Hoặc nhấp để chọn tệp từ máy tính của bạn
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
              <FileText className="w-4 h-4" />
              <span>Hỗ trợ PDF lên đến 50MB</span>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: '🚀', title: 'Nhanh chóng', desc: 'Chuyển đổi tức thì ngay trên trình duyệt.' },
          { icon: '🔒', title: 'Bảo mật', desc: 'Tệp không bao giờ rời khỏi thiết bị của bạn.' },
          { icon: '✨', title: 'Chân thực', desc: 'Hiệu ứng lật trang 3D mượt mà.' },
        ].map((feat, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
            <div className="text-2xl mb-2">{feat.icon}</div>
            <h4 className="font-semibold text-slate-700">{feat.title}</h4>
            <p className="text-xs text-slate-500 mt-1">{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};