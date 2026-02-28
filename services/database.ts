const MONGO_CONNECTION_STRING = "mongodb://localhost:27017/medsage";

export class Collection {
  constructor(private storeName: string, private dbProvider: DatabaseService) {}

  async insertOne(doc: any): Promise<{ insertedId: string }> {
    const _id = Math.random().toString(36).substr(2, 9);
    const document = { ...doc, _id, created_at: new Date().toISOString() };
    await this.dbProvider.put(this.storeName, document);
    console.debug(`[MongoDB] insertOne into '${this.storeName}':`, _id);
    return { insertedId: _id };
  }

  async findOne(query: any): Promise<any | null> {
    const all = await this.dbProvider.getAll(this.storeName);
    const match = all.find(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
    console.debug(`[MongoDB] findOne in '${this.storeName}' query:`, query, match ? 'MATCH FOUND' : 'NO MATCH');
    return match || null;
  }

  async find(query: any = {}): Promise<any[]> {
    const all = await this.dbProvider.getAll(this.storeName);
    const results = all.filter(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
    console.debug(`[MongoDB] find in '${this.storeName}' query:`, query, `found ${results.length} docs`);
    return results;
  }

  async updateOne(query: any, update: any): Promise<{ modifiedCount: number }> {
    const existing = await this.findOne(query);
    if (!existing) return { modifiedCount: 0 };
    
    // Support for $set pattern
    const updatedDoc = { ...existing, ...(update.$set || update), updated_at: new Date().toISOString() };
    await this.dbProvider.put(this.storeName, updatedDoc);
    console.debug(`[MongoDB] updateOne in '${this.storeName}' query:`, query);
    return { modifiedCount: 1 };
  }

  async deleteOne(query: any): Promise<{ deletedCount: number }> {
    const existing = await this.findOne(query);
    if (!existing) return { deletedCount: 0 };
    await this.dbProvider.delete(this.storeName, existing._id || existing.user_id || existing.id);
    console.debug(`[MongoDB] deleteOne in '${this.storeName}' query:`, query);
    return { deletedCount: 1 };
  }
}

export class DatabaseService {
  private dbName = 'MedSageDB';
  private version = 2; // Incremented for schema changes

  async init(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        // Collections map to object stores
        if (!db.objectStoreNames.contains('users')) db.createObjectStore('users', { keyPath: 'user_id' });
        if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'user_id' });
        if (!db.objectStoreNames.contains('logs')) db.createObjectStore('logs', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('documents')) db.createObjectStore('documents', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('appointments')) db.createObjectStore('appointments', { keyPath: 'appointment_id' });
      };
    });
  }

  collection(name: string): Collection {
    return new Collection(name, this);
  }

  // Internal Low-level IndexedDB Methods
  async put(storeName: string, data: any): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(data);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getAll(storeName: string): Promise<any[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const request = tx.objectStore(storeName).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, key: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async connect() {
    console.log(`[Backend] Connecting to ${MONGO_CONNECTION_STRING}...`);
    await this.init();
    console.log(`[Backend] Connected to MongoDB Simulation Engine.`);
  }
}

export const db = new DatabaseService();
db.connect();
