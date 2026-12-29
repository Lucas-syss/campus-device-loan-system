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

## Local Auth0 sign-in

Create an Auth0 Single Page Application and an RS256 API. Set the allowed callback URLs, logout URLs and web origins to `http://localhost:5173`.

Copy `web/.env.example` to `web/.env.local`. Enter the domain (hostname only), SPA client ID and API identifier as the audience. Set the same domain and audience in `loans-api/local.settings.json` under Values. Keep client secrets out of the web app.

Restart both projects. Visitors can browse the catalogue without signing in. With Auth0 configured, Sign in requests an access token for the API. GET /api/me verifies the token and returns its subject. Sign out returns to the catalogue.
