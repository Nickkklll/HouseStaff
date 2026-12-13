const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STATE_KEYS = ['catalog', 'orders', 'trash-products', 'users'];
const defaultFiles = {
    catalog: path.join(__dirname, 'catalog.json'),
    orders: path.join(__dirname, 'orders.json'),
    'trash-products': path.join(__dirname, 'trash', 'products.json'),
    users: path.join(__dirname, 'userData.json')
};

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

class LocalJsonAppStateStore {
    constructor({ files = defaultFiles, fsImpl = fs } = {}) {
        this.files = files;
        this.fs = fsImpl;
        this.state = new Map();
        this.persistedState = new Map();
        this.writeQueues = new Map();
        this.initialized = false;
    }

    async readFile(key) {
        let contents;
        try {
            contents = await this.fs.promises.readFile(this.files[key], 'utf8');
        } catch (error) {
            if (error.code === 'ENOENT') return null;
            throw error;
        }

        let value;
        try {
            value = JSON.parse(contents);
        } catch {
            throw new Error(`Local application state file "${this.files[key]}" contains invalid JSON`);
        }
        if (!Array.isArray(value)) {
            throw new Error(`Local application state file "${this.files[key]}" must contain a JSON array`);
        }
        return value;
    }

    normalize(key, value) {
        if (!Array.isArray(value)) {
            throw new TypeError(`Local application state "${key}" must be an array`);
        }
        if (key !== 'catalog') return value;
        return value.map((product) => ({
            ...product,
            favoritesCount: Number.isInteger(product.favoritesCount) && product.favoritesCount >= 0
                ? product.favoritesCount
                : 0
        }));
    }

    async writeFile(key, value) {
        const filePath = this.files[key];
        await this.fs.promises.mkdir(path.dirname(filePath), { recursive: true });
        const temporaryPath = `${filePath}.${crypto.randomUUID()}.tmp`;
        try {
            await this.fs.promises.writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
            await this.fs.promises.rename(temporaryPath, filePath);
        } catch (error) {
            if (this.fs.existsSync(temporaryPath)) {
                await this.fs.promises.unlink(temporaryPath);
            }
            throw error;
        }
    }

    async initialize(seedCatalog = []) {
        if (!Array.isArray(seedCatalog)) {
            throw new TypeError('The catalog seed must be an array');
        }

        for (const key of STATE_KEYS) {
            const storedValue = await this.readFile(key);
            const value = this.normalize(
                key,
                storedValue === null ? (key === 'catalog' ? seedCatalog : []) : storedValue
            );
            if (storedValue === null || JSON.stringify(storedValue) !== JSON.stringify(value)) {
                await this.writeFile(key, value);
            }
            this.state.set(key, value);
            this.persistedState.set(key, clone(value));
        }
        this.initialized = true;
    }

    assertReadyKey(key) {
        if (!this.initialized) {
            throw new Error('Local application state has not been initialized');
        }
        if (!STATE_KEYS.includes(key)) {
            throw new Error(`Unknown local application state key: ${key}`);
        }
    }

    get(key) {
        this.assertReadyKey(key);
        return clone(this.state.get(key));
    }

    async refresh(key) {
        this.assertReadyKey(key);
        const pendingWrite = this.writeQueues.get(key);
        if (pendingWrite) await pendingWrite;

        const value = await this.readFile(key);
        if (value === null) {
            throw new Error(`Local application state file "${this.files[key]}" was not found`);
        }
        const snapshot = this.normalize(key, value);
        this.state.set(key, snapshot);
        this.persistedState.set(key, clone(snapshot));
        return clone(snapshot);
    }

    set(key, value) {
        this.assertReadyKey(key);
        const snapshot = clone(this.normalize(key, value));
        this.state.set(key, snapshot);

        const previousWrite = this.writeQueues.get(key) || Promise.resolve();
        const write = previousWrite
            .catch(() => undefined)
            .then(async () => {
                await this.writeFile(key, snapshot);
                this.persistedState.set(key, clone(snapshot));
            })
            .catch((error) => {
                if (this.state.get(key) === snapshot) {
                    this.state.set(key, this.persistedState.get(key));
                }
                throw error;
            });
        this.writeQueues.set(key, write);
        return write;
    }

    async setMany(values) {
        if (!this.initialized) {
            throw new Error('Local application state has not been initialized');
        }
        const entries = Object.entries(values);
        for (const [key, value] of entries) {
            this.assertReadyKey(key);
            this.normalize(key, value);
        }
        await Promise.all(entries.map(([key, value]) => this.set(key, value)));
    }
}

module.exports = { LocalJsonAppStateStore };
