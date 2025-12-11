import React, { useState, useEffect, useCallback, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Document, Page, pdfjs } from 'react-pdf';
import { Book, BookSettings } from '../types';
import { ChevronLeft, ZoomIn, ZoomOut, Settings, X, Moon, Sun, ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { THEMES } from '../constants';

// Set worker again just in case (though done in Uploader)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface BookViewerProps {
  book: Book;
  onClose: () => void;
  onUpdateSettings: (id: string, settings: BookSettings) => void;
}

export const BookViewer: React.FC<BookViewerProps> = ({ book, onClose, onUpdateSettings }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [scale, setScale] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState<BookSettings>(book.settings);
  
  const bookRef = useRef<any>(null);

  // Load Blob URL
  useEffect(() => {
    const url = URL.createObjectURL(book.fileData);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [book.fileData]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleFlip = useCallback((e: any) => {
    setCurrentPage(e.data);
  }, []);

  const changeTheme = (theme: 'light' | 'dark' | 'sepia') => {
    const newSettings = { ...localSettings, theme };
    setLocalSettings(newSettings);
    onUpdateSettings(book.id, newSettings);
  };

  // Dimensions
  const width = 400 * scale;
  const height = 570 * scale;

  const currentTheme = THEMES[localSettings.theme];

  return (
    <div className={`fixed inset-0 z-50 flex flex-col h-screen w-screen overflow-hidden transition-colors duration-500 ${currentTheme.bg}`}>
      
      {/* Top Toolbar */}
      <div className={`
        flex items-center justify-between px-4 py-3 shadow-md z-20 transition-transform duration-300
        ${currentTheme.panel}
        ${showControls ? 'translate-y-0' : '-translate-y-full absolute top-0 w-full'}
      `}>
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className={`p-2 rounded-full hover:bg-black/5 ${currentTheme.text}`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="hidden sm:block">
            <h2 className={`font-semibold text-sm ${currentTheme.text}`}>{book.title}</h2>
            <p className="text-xs opacity-60">Trang {currentPage + 1} / {numPages}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
            {/* Desktop Page Navigation (Fallback if flip interaction isn't enough) */}
            <div className="hidden md:flex items-center gap-1 bg-black/5 rounded-lg px-2 py-1 mr-4">
                 <button 
                    onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
                    className="p-1 hover:text-indigo-600 disabled:opacity-30"
                    disabled={currentPage === 0}
                 >
                     <ArrowLeft className="w-4 h-4" />
                 </button>
                 <span className="text-xs font-mono w-12 text-center">{currentPage + 1}</span>
                 <button 
                    onClick={() => bookRef.current?.pageFlip()?.flipNext()}
                    className="p-1 hover:text-indigo-600 disabled:opacity-30"
                 >
                     <ArrowRight className="w-4 h-4" />
                 </button>
            </div>

            <button onClick={() => setScale(s => Math.max(0.6, s - 0.1))} className="p-2 hover:bg-black/5 rounded-full">
                <ZoomOut className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono w-8 text-center">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(s => Math.min(1.5, s + 0.1))} className="p-2 hover:bg-black/5 rounded-full">
                <ZoomIn className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-black/10 mx-1" />
            <button 
                onClick={() => setShowSettings(!showSettings)} 
                className={`p-2 rounded-full ${showSettings ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-black/5'}`}
            >
                <Settings className="w-5 h-5" />
            </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div 
        className="flex-1 flex items-center justify-center overflow-auto relative p-4"
        onClick={() => {
            if(showSettings) setShowSettings(false);
            // Optional: Toggle controls on click background
            // setShowControls(!showControls); 
        }}
      >
        {fileUrl && (
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
                <div className="flex flex-col items-center">
                    <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                    <span className="text-indigo-600 font-medium animate-pulse">Đang tải sách...</span>
                </div>
            }
            className="flex items-center justify-center"
          >
            {numPages > 0 && (
                // @ts-ignore - react-pageflip types are sometimes tricky with React 18
              <HTMLFlipBook
                width={width}
                height={height}
                size="fixed"
                minWidth={300}
                maxWidth={1000}
                minHeight={400}
                maxHeight={1533}
                maxShadowOpacity={0.5}
                showCover={true}
                mobileScrollSupport={true}
                onFlip={handleFlip}
                ref={bookRef}
                className="shadow-2xl"
                style={{ margin: '0 auto' }}
              >
                {/* 
                  Map pages. 
                  Optimization: Only render pages close to current page if performance lags, 
                  but for < 50 pages rendering all is usually fine with react-pdf lazy loading.
                */}
                {Array.from(new Array(numPages), (el, index) => (
                  <div key={`page-${index}`} className={`bg-white overflow-hidden shadow-inner ${index === 0 ? 'rounded-l-sm' : ''} ${index === numPages -1 ? 'rounded-r-sm' : ''}`}>
                    <div className="relative h-full w-full flex items-center justify-center bg-white">
                        <Page 
                            pageNumber={index + 1} 
                            width={width}
                            renderAnnotationLayer={false}
                            renderTextLayer={false}
                            loading={<div className="w-full h-full flex items-center justify-center text-xs text-slate-300">Loading Page...</div>}
                        />
                        {/* Example of "Personal Note" Overlay */}
                        <div className="absolute top-2 right-2 opacity-0 hover:opacity-100 transition-opacity">
                            <button className="bg-yellow-100 text-yellow-600 p-1 rounded shadow-sm hover:bg-yellow-200" title="Thêm ghi chú">
                                <BookOpen className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-slate-400 font-mono">
                            {index + 1}
                        </div>
                    </div>
                  </div>
                ))}
              </HTMLFlipBook>
            )}
          </Document>
        )}
      </div>

      {/* Settings Sidebar */}
      {showSettings && (
        <div className="absolute right-0 top-[60px] bottom-0 w-80 bg-white/95 backdrop-blur shadow-2xl border-l border-slate-200 z-30 p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800">Cài đặt đọc</h3>
                <button onClick={() => setShowSettings(false)}>
                    <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
                </button>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block">Giao diện</label>
                    <div className="grid grid-cols-3 gap-2">
                        <button 
                            onClick={() => changeTheme('light')}
                            className={`p-3 rounded-lg border flex flex-col items-center gap-2 ${localSettings.theme === 'light' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:bg-slate-50'}`}
                        >
                            <Sun className="w-5 h-5" />
                            <span className="text-xs">Sáng</span>
                        </button>
                        <button 
                             onClick={() => changeTheme('sepia')}
                             className={`p-3 rounded-lg border flex flex-col items-center gap-2 ${localSettings.theme === 'sepia' ? 'border-amber-600 bg-amber-50 text-amber-700' : 'border-slate-200 hover:bg-slate-50'}`}
                        >
                            <BookOpen className="w-5 h-5" />
                            <span className="text-xs">Giấy</span>
                        </button>
                        <button 
                             onClick={() => changeTheme('dark')}
                             className={`p-3 rounded-lg border flex flex-col items-center gap-2 ${localSettings.theme === 'dark' ? 'border-slate-600 bg-slate-800 text-white' : 'border-slate-200 hover:bg-slate-50'}`}
                        >
                            <Moon className="w-5 h-5" />
                            <span className="text-xs">Tối</span>
                        </button>
                    </div>
                </div>

                <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block">Thông tin sách</label>
                    <div className="bg-slate-50 p-4 rounded-lg text-sm space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-500">Tổng số trang:</span>
                            <span className="font-medium text-slate-800">{numPages}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Ngày tạo:</span>
                            <span className="font-medium text-slate-800">{new Date(book.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-400 italic text-center">
                        Mẹo: Nhấp vào góc trang hoặc kéo để lật. Sử dụng phím mũi tên để điều hướng nhanh.
                    </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};