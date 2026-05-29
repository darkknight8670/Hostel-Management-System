import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve('.data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class JsonCollection {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error(`Error reading database file: ${this.filePath}`, e);
      return [];
    }
  }

  write(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error writing database file: ${this.filePath}`, e);
    }
  }

  async find(query = {}) {
    const items = this.read();
    return items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined) {
          // Handle simple equality or $or / arrays
          if (Array.isArray(item[key])) {
            if (!item[key].includes(query[key])) return false;
          } else if (item[key] !== query[key]) {
            return false;
          }
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = this.read();
    return items.find(item => {
      for (let key in query) {
        if (query[key] !== undefined) {
          if (Array.isArray(item[key])) {
            if (!item[key].includes(query[key])) return false;
          } else if (item[key] !== query[key]) {
            return false;
          }
        }
      }
      return true;
    }) || null;
  }

  async findById(id) {
    const items = this.read();
    return items.find(item => item._id === id) || null;
  }

  async create(data) {
    const items = this.read();
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11) + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this.write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    const current = items[index];
    let updated = { ...current };
    
    // Support mongoose style $push
    if (update.$push) {
      for (let key in update.$push) {
        if (!Array.isArray(updated[key])) updated[key] = [];
        updated[key].push(update.$push[key]);
      }
    }
    
    // Support mongoose style $pull
    if (update.$pull) {
      for (let key in update.$pull) {
        if (Array.isArray(updated[key])) {
          updated[key] = updated[key].filter(val => val !== update.$pull[key]);
        }
      }
    }
    
    // Support mongoose style $set
    if (update.$set) {
      Object.assign(updated, update.$set);
    }
    
    // Support raw fields in updates
    const plainUpdate = { ...update };
    delete plainUpdate.$push;
    delete plainUpdate.$pull;
    delete plainUpdate.$set;
    
    Object.assign(updated, plainUpdate);
    updated.updatedAt = new Date().toISOString();
    
    items[index] = updated;
    this.write(items);
    return updated;
  }

  async findByIdAndDelete(id) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = items.splice(index, 1)[0];
    this.write(items);
    return deleted;
  }

  async deleteMany(query = {}) {
    const items = this.read();
    const remaining = items.filter(item => {
      for (let key in query) {
        if (item[key] === query[key]) return false;
      }
      return true;
    });
    this.write(remaining);
    return { deletedCount: items.length - remaining.length };
  }

  async countDocuments(query = {}) {
    const items = await this.find(query);
    return items.length;
  }
}

export const getCollection = (name) => new JsonCollection(name);
