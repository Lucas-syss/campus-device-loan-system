import { CosmosCatalogueRepo } from '../infra/cosmos-catalogue-repo';
import { getDatabase } from './cosmos';

let catalogueRepo: CosmosCatalogueRepo;

export function getCatalogueRepo() {
    catalogueRepo ??= new CosmosCatalogueRepo(getDatabase());
    return catalogueRepo;
}
