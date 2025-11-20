import { join } from 'node:path';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export class JsonDB {
  constructor(filename, defaultData = []) {
    const storageDir = join(process.cwd(), 'storage');
    this.file = join(storageDir, filename);
    this.defaultData = defaultData;
    this.adapter = new JSONFile(this.file);
    this.db = new Low(this.adapter, this.defaultData);
  }

  async init() {
    await mkdir(dirname(this.file), { recursive: true });
    await this.db.read();
    if (!this.db.data) {
      this.db.data = Array.isArray(this.defaultData)
        ? [...this.defaultData]
        : { ...this.defaultData };
      await this.db.write();
    }
  }

  async getAll() {
    await this.init();
    return this.db.data;
  }

  async findBy(predicate) {
    const data = await this.getAll();
    return data.find(predicate);
  }

  async findById(id) {
    return this.findBy((item) => item.id === id);
  }

  async create(entry) {
    await this.init();
    this.db.data.push(entry);
    await this.db.write();
    return entry;
  }

  async update(id, updates) {
    await this.init();
    const index = this.db.data.findIndex((item) => item.id === id);
    if (index === -1) {
      return null;
    }
    this.db.data[index] = { ...this.db.data[index], ...updates };
    await this.db.write();
    return this.db.data[index];
  }

  async delete(id) {
    await this.init();
    const index = this.db.data.findIndex((item) => item.id === id);
    if (index === -1) {
      return false;
    }
    this.db.data.splice(index, 1);
    await this.db.write();
    return true;
  }
}

export const usersDB = new JsonDB('users.json', []);
export const blogsDB = new JsonDB('blogs.json', []);

