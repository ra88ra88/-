
import { openDB, IDBPDatabase } from 'idb';
import { PhotoMetadata } from '../types';

const DB_NAME = 'LuminaPhotoManager';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

export class DBService {
  private dbPromise: Promise<IDBPDatabase>;

  constructor() {
    this.dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }

  async savePhoto(photo: PhotoMetadata) {
    const db = await this.dbPromise;
    await db.put(STORE_NAME, photo);
  }

  async getAllPhotos(): Promise<PhotoMetadata[]> {
    const db = await this.dbPromise;
    return await db.getAll(STORE_NAME);
  }

  async getPhoto(id: string): Promise<PhotoMetadata | undefined> {
    const db = await this.dbPromise;
    return await db.get(STORE_NAME, id);
  }

  async deletePhoto(id: string) {
    const db = await this.dbPromise;
    await db.delete(STORE_NAME, id);
  }

  async clearAll() {
    const db = await this.dbPromise;
    await db.clear(STORE_NAME);
  }
}

export const dbService = new DBService();
