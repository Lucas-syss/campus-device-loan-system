const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { getDatabase } = require('../dist/src/config/cosmos');
const { CosmosCatalogueRepo } = require('../dist/src/infra/cosmos-catalogue-repo');
const { reserveDevice } = require('../dist/src/app/reserve-device');
const { listDeviceModels } = require('../dist/src/app/list-device-models');

test('only one student can book the last device and staff can collect and return it', async t => {
    const settings = require('../local.settings.json').Values;
    assert.equal(settings.COSMOS_ENDPOINT, 'http://127.0.0.1:8081');
    const db = getDatabase({ ...settings, COSMOS_DATABASE: 'reservation-test-' + randomUUID() });
    await db.client.databases.create({ id: db.id });
    t.after(async () => {
        await db.delete();
        db.client.dispose();
    });

    const repo = new CosmosCatalogueRepo(db);
    const { container: models } = await db.containers.create({ id: 'device-models', partitionKey: '/id' });
    const { container: devices } = await db.containers.create({ id: 'devices', partitionKey: '/id' });
    await models.items.create({ id: 'phone', brand: 'LG', model: 'G8', category: 'Smartphone' });
    await devices.items.create({ id: 'one', deviceModelId: 'phone', status: 'available' });
    await devices.items.create({ id: 'two', deviceModelId: 'phone', status: 'on-loan' });

    const students = ['student-a', 'student-b'];
    const results = await Promise.all(students.map(id => reserveDevice(repo, 'phone', id)));
    assert.equal(results.filter(Boolean).length, 1);
    const winner = results.findIndex(Boolean);
    const { resource } = await devices.item('one', 'one').read();
    assert.equal(resource.status, 'reserved');
    assert.equal(resource.reservation.studentId, students[winner]);
    assert.equal(resource.reservation.id, results[winner].id);
    assert.equal(await reserveDevice(repo, 'phone', 'student-c'), null);

    assert.deepEqual(await repo.listBookings(students[winner]), [{ ...results[winner], status: 'reserved' }]);
    assert.deepEqual(await repo.listBookings(students[1 - winner]), []);

    const [model] = await listDeviceModels(repo);
    assert.equal(model.totalStock, 2);
    assert.equal(model.availableStock, 0);
    assert.equal('reservation' in model, false);

    const booking = results[winner];
    assert.deepEqual(await repo.listActiveLoans(), [{ ...booking, status: 'reserved' }]);
    assert.equal(await repo.updateLoan(booking.id, 'return'), false);
    const attempts = await Promise.all([
        repo.updateLoan(booking.id, 'collect'),
        repo.updateLoan(booking.id, 'collect'),
    ]);
    assert.equal(attempts.filter(Boolean).length, 1);
    assert.deepEqual(await repo.listBookings(students[winner]), [{ ...booking, status: 'on-loan' }]);
    assert.equal((await listDeviceModels(repo))[0].availableStock, 0);

    assert.equal(await repo.updateLoan(booking.id, 'return'), true);
    assert.equal(await repo.updateLoan(booking.id, 'return'), false);
    assert.deepEqual(await repo.listActiveLoans(), []);
    assert.deepEqual(await repo.listBookings(students[winner]), []);
    assert.equal((await listDeviceModels(repo))[0].availableStock, 1);

    const next = await reserveDevice(repo, 'phone', 'student-c');
    assert.equal(next.deviceId, booking.deviceId);
    assert.equal(await repo.updateLoan(booking.id, 'collect'), false);
});
