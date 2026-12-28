import type { CatalogueRepo } from '../domain/catalogue-repo';
import { countDevices } from './count-devices';
import { countAvailableDevices } from './count-available-devices';

export async function listDeviceModels(repo: CatalogueRepo) {
    const [models, devices] = await Promise.all([
        repo.listModels(),
        repo.listDevices(),
    ]);

    return models.map(model => ({
        id: model.id,
        brand: model.brand,
        model: model.model,
        category: model.category,
        totalStock: countDevices(devices, model.id),
        availableStock: countAvailableDevices(devices, model.id),
    }));
}
