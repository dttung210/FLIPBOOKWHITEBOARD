import React, { useState, useEffect } from 'react';
import { Book, ViewState, ToastMessage, BookSettings } from './types';
import { getAllBooks, saveBook, deleteBook, getBookById, updateBookSettings } from './services/db';
import { Library } from './components/Library';
import { Uploader } from './components/Uploader';
import { BookViewer } from './components/BookViewer';
import { Book as BookIcon, Loader2 } from 'lucide-react';
import { APP_TITLE } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('library');
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initial Data Load
  useEffect(() => {
    loadBooks();
  }, []);

  // Fetch book details when activeBookId changes
  useEffect(() => {
    const fetchActiveBook = async () => {
        if (!activeBookId) {
            setActiveBook(null);
            return;
        }
        
        // Optimistic check: is it in the current list?
        // Note: The list might not have the full Blob if we optimize later, but for now it has.
        // But better to fetch fresh from DB to ensure Blob is valid.
        try {
            const book = await getBookById(activeBookId);
            if (book) {
                setActiveBook(book);
                setView('read');
            } else {
                showToast('error', 'Không tìm thấy sách.');
                setView('library');
            }
        } catch (e) {
            console.error(e);
            showToast('error', 'Lỗi khi mở sách.');
        }
    };
    fetchActiveBook();
  }, [activeBookId]);

  const loadBooks = async () => {
    setIsLoading(true);
    try {
      const loadedBooks = await getAllBooks();
      setBooks(loadedBooks.reverse()); // Newest first
    } catch (error) {
      console.error('Failed to load library', error);
      showToast('error', 'Không thể tải thư viện sách.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadComplete = async (file: File, pageCount: number) => {
    try {
      const newBook = await saveBook(file, pageCount);
      setBooks(prev => [newBook, ...prev]);
      showToast('success', 'Tạo sách thành công!');
      setActiveBookId(newBook.id); // Auto open
    } catch (error) {
      console.error(error);
      showToast('error', 'Lỗi khi lưu sách. Bộ nhớ có thể đã đầy.');
    }
  };

  const handleDeleteBook = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Bạn có chắc chắn muốn xóa cuốn sách này không?')) {
      try {
        await deleteBook(id);
        setBooks(prev => prev.filter(b => b.id !== id));
        showToast('info', 'Đã xóa sách.');
      } catch (error) {
        showToast('error', 'Không thể xóa sách.');
      }
    }
  };

  const handleUpdateSettings = async (id: string, settings: BookSettings) => {
      try {
          await updateBookSettings(id, settings);
          // Update local state to reflect changes without reload
          setBooks(prev => prev.map(b => b.id === id ? { ...b, settings } : b));
      } catch (e) {
          console.error(e);
      }
  }

  const showToast = (type: ToastMessage['type'], message: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // --- RENDER HELPERS ---

  if (view === 'read' && activeBook) {
    return (
        <BookViewer 
            book={activeBook} 
            onClose={() => {
                setActiveBookId(null);
                setView('library');
            }} 
            onUpdateSettings={handleUpdateSettings}
        />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView('library')}
          >
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <BookIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">{APP_TITLE}</span>
          </div>
          
          <nav className="flex items-center gap-4">
            <button 
                onClick={() => setView('library')}
                className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${view === 'library' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                Thư viện
            </button>
            <button 
                onClick={() => setView('upload')}
                className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${view === 'upload' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                Tải lên
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          </div>
        ) : (
          <>
            {view === 'library' && (
              <Library 
                books={books} 
                onSelectBook={(id) => setActiveBookId(id)}
                onDeleteBook={handleDeleteBook}
                onCreateNew={() => setView('upload')}
              />
            )}

            {view === 'upload' && (
              <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 p-4">
                 <div className="w-full max-w-4xl">
                    <div className="mb-8 text-center">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Tạo sách lật mới</h1>
                        <p className="text-slate-500">Chuyển đổi tài liệu PDF của bạn thành trải nghiệm đọc hấp dẫn.</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-xl p-1 overflow-hidden">
                        <Uploader 
                            onUploadStart={() => {}} 
                            onUploadComplete={handleUploadComplete} 
                            onUploadError={(msg) => showToast('error', msg)}
                        />
                    </div>
                 </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`
              px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-slide-up flex items-center gap-2
              ${toast.type === 'success' ? 'bg-green-600 text-white' : ''}
              ${toast.type === 'error' ? 'bg-red-600 text-white' : ''}
              ${toast.type === 'info' ? 'bg-slate-800 text-white' : ''}
            `}
          >
            {toast.message}
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes slide-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
            animation: slide-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;