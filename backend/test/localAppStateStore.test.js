const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { LocalJsonAppStateStore } = require('../localAppStateStore');

function createStore(directory) {
    return new LocalJsonAppStateStore({
        files: {
            catalog: path.join(directory, 'catalog.json'),
            orders: path.join(directory, 'orders.json'),
            'trash-products': path.join(directory, 'trash', 'products.json'),
            users: path.join(directory, 'userData.json')
        }
    });
}

test('initializes local JSON state from existing files and seeds only a missing catalog', async (t) => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'house-staff-local-state-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    const files = {
        catalog: path.join(directory, 'catalog.json'),
        orders: path.join(directory, 'orders.json'),
        trash: path.join(directory, 'trash', 'products.json'),
        users: path.join(directory, 'userData.json')
    };
    fs.mkdirSync(path.dirname(files.trash), { recursive: true });
    const existingOrders = [{ id: 'order-1' }];
    fs.writeFileSync(files.orders, JSON.stringify(existingOrders));
    fs.writeFileSync(files.users, '[]');
    fs.writeFileSync(files.trash, '[]');
    const store = createStore(directory);

    await store.initialize([{ id: 'seed-product' }]);

    assert.deepEqual(store.get('catalog'), [{ id: 'seed-product', favoritesCount: 0 }]);
    assert.deepEqual(store.get('orders'), existingOrders);
    assert.deepEqual(JSON.parse(fs.readFileSync(files.catalog, 'utf8')), store.get('catalog'));
    assert.deepEqual(JSON.parse(fs.readFileSync(files.orders, 'utf8')), existingOrders);
});

test('persists and refreshes local state from JSON files', async (t) => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'house-staff-local-state-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    const store = createStore(directory);
    await store.initialize();

    const updatedCatalog = [{ id: 'product-1', favoritesCount: 3 }];
    await store.set('catalog', updatedCatalog);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(directory, 'catalog.json'), 'utf8')), updatedCatalog);

    const externallyUpdatedOrders = [{ id: 'order-external' }];
    fs.writeFileSync(path.join(directory, 'orders.json'), JSON.stringify(externallyUpdatedOrders));
    assert.deepEqual(await store.refresh('orders'), externallyUpdatedOrders);
    assert.deepEqual(store.get('orders'), externallyUpdatedOrders);
});

test('supports an empty multi-key write', async (t) => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'house-staff-local-state-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    const store = createStore(directory);
    await store.initialize();

    await assert.doesNotReject(store.setMany({}));
});

test('rejects invalid local state instead of hiding file errors', async (t) => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'house-staff-local-state-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    fs.writeFileSync(path.join(directory, 'orders.json'), '{invalid json');
    const store = createStore(directory);

    await assert.rejects(store.initialize(), /contains invalid JSON/);
});
