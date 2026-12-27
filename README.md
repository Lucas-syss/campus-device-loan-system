# campus-device-loan-system
## Local catalogue database

Start Docker Desktop and run this once in WSL to create the Cosmos DB emulator.

```bash
docker run -d --name campus-loans-cosmos --restart unless-stopped \
  -p 127.0.0.1:8081:8081 -p 127.0.0.1:1234:1234 -p 127.0.0.1:8080:8080 \
  mcr.microsoft.com/cosmosdb/linux/azure-cosmos-emulator:vnext-latest
```

For an existing container, run `docker start campus-loans-cosmos`. Keep the container to retain its data.

From the project root, run `cd loans-api` and `npm ci`. Copy `local.settings.example.json` to `local.settings.json` or merge the three Cosmos settings into your existing file. Set `COSMOS_KEY` to the [public emulator key](https://learn.microsoft.com/en-us/azure/cosmos-db/emulator). Keep the local settings file out of Git.

Run `npm run seed` once the emulator is ready. This creates the local database and inserts missing sample records. Open [Data Explorer](http://localhost:1234) and look for `campus-loans-local` with two models in `device-models` and three handsets in `devices`.
