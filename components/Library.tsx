import React from 'react';
import { Book } from '../types';
import { BookOpen, Trash2, Calendar, Plus } from 'lucide-react';

interface LibraryProps {
  books: Book[];
  onSelectBook: (id: string) => void;
  onDeleteBook: (id: string, e: React.MouseEvent) => void;
  onCreateNew: () => void;
}

export const Library: React.FC<LibraryProps> = ({ books, onSelectBook, onDeleteBook, onCreateNew }) => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Thư Viện Của Tôi</h1>
          <p className="text-slate-500 mt-1">Quản lý và đọc các sách lật kỹ thuật số của bạn.</p>
        </div>
        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95 font-medium"
        >
          <Plus className="w-5 h-5" />
          <span>Tạo Sách Mới</span>
        </button>
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <BookOpen className="w-10 h-10 text-slate-300" />
          </div>
          <h2 className="text-xl font-semibold text-slate-700 mb-2">Chưa có sách nào</h2>
          <p className="text-slate-500 max-w-md text-center mb-8">
            Thư viện của bạn đang trống. Hãy tải lên tệp PDF đầu tiên để trải nghiệm hiệu ứng lật trang.
          </p>
          <button
            onClick={onCreateNew}
            className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
          >
            Tạo ngay bây giờ &rarr;
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => onSelectBook(book.id)}
              className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full"
            >
              {/* Fake Cover Preview */}
              <div className="h-48 bg-slate-100 relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                <BookOpen className="w-16 h-16 text-slate-300 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm">
                  {book.pageCount} trang
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-lg text-slate-800 mb-2 line-clamp-2 leading-tight">
                  {book.title}
                </h3>
                
                <div className="mt-auto pt-4 flex items-center justify-between text-slate-400 text-xs border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(book.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                  
                  <button
                    onClick={(e) => onDeleteBook(book.id, e)}
                    className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
                    title="Xóa sách"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};