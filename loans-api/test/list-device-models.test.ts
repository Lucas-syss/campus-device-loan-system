import { expect, it } from 'vitest';
import { listDeviceModels } from '../src/app/list-device-models';
import type { CatalogueRepo } from '../src/domain/catalogue-repo';

const phone = { id: 'm1', brand: 'LG', model: 'G8', category: 'Smartphone' };

it('shows stock per model without exposing database fields or handset IDs', async () => {
    const repo: CatalogueRepo = {
        listModels: async () => [{ ...phone, _etag: 'private' }],
        listDevices: async () => [
            { id: 'a', deviceModelId: 'm1', status: 'available' },
            { id: 'b', deviceModelId: 'm1', status: 'reserved' },
            { id: 'c', deviceModelId: 'm2', status: 'available' },
        ],
    };

    expect(await listDeviceModels(repo)).toEqual([
        { ...phone, totalStock: 2, availableStock: 1 },
    ]);
});

it('keeps models with no physical devices in the catalogue', async () => {
    const repo = {
        listModels: async () => [phone],
        listDevices: async () => [],
    };

    expect(await listDeviceModels(repo)).toEqual([
        { ...phone, totalStock: 0, availableStock: 0 },
    ]);
});

it('propagates a failed inventory read instead of showing zero stock', async () => {
    const repo = {
        listModels: async () => [phone],
        listDevices: async () => { throw new Error('Inventory unavailable'); },
    };

    await expect(listDeviceModels(repo)).rejects.toThrow('Inventory unavailable');
});
