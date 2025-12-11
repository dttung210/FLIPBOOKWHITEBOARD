import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Book, BookSettings } from '../types';
import { DB_NAME, STORE_NAME } from '../constants';

interface FlipbookDB extends DBSchema {
  books: {
    key: string;
    value: Book;
    indexes: { 'by-date': number };
  };
}

let dbPromise: Promise<IDBPDatabase<FlipbookDB>> | null = null;

const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<FlipbookDB>(DB_NAME, 1, {
      upgrade(db) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('by-date', 'createdAt');
      },
    });
  }
  return dbPromise;
};

export const saveBook = async (
  file: File,
  pageCount: number,
  title?: string
): Promise<Book> => {
  const db = await getDB();
  const id = crypto.randomUUID();
  
  const defaultSettings: BookSettings = {
    direction: 'ltr',
    startPage: 0,
    showShadows: true,
    theme: 'light',
  };

  const newBook: Book = {
    id,
    title: title || file.name.replace('.pdf', ''),
    fileData: file,
    pageCount,
    createdAt: Date.now(),
    settings: defaultSettings,
  };

  await db.put(STORE_NAME, newBook);
  return newBook;
};

export const getAllBooks = async (): Promise<Book[]> => {
  const db = await getDB();
  return db.getAllFromIndex(STORE_NAME, 'by-date');
};

export const getBookById = async (id: string): Promise<Book | undefined> => {
  const db = await getDB();
  return db.get(STORE_NAME, id);
};

export const deleteBook = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
};

export const updateBookSettings = async (id: string, settings: BookSettings): Promise<void> => {
    const db = await getDB();
    const book = await db.get(STORE_NAME, id);
    if(book) {
        book.settings = settings;
        await db.put(STORE_NAME, book);
    }
}