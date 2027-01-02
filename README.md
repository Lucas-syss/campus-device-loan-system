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

### Student and staff access

In Auth0, enable RBAC and Add Permissions in the Access Token for the Loans API. Define the two API permissions below. Allow the Vue application to request them under user-delegated access. Assign each permission to its corresponding role and assign the roles to separate test users.

| Auth0 role | API permission | Check |
| --- | --- | --- |
| Student | `reserve:devices` | `GET /api/me/student` |
| Staff | `manage:loans` | `GET /api/me/staff` |

Sign out and back in after a role change. The API reads permissions from the verified access token. A valid account with neither permission can still browse the catalogue. The two checks return 200 for a matching permission, 403 for a missing permission and 401 without a valid token. They only check access. Future booking and return handlers must enforce their own permission on the server.

During local development the Auth0 SDK caches tokens in sessionStorage so a reload in the same tab can restore the account. Scripts on the same origin can read this storage. Production builds keep the SDK's default in-memory cache.

### Reserve a device

Send `POST /api/reservations` with a student bearer token and JSON such as `{"deviceModelId":"model-1"}`. The API reads the student ID from the verified token and sets the return deadline to 48 hours after reservation (UTC). A 201 response includes the reservation ID, physical device ID, model ID and both timestamps. A 409 means there is no available device for that model.

The active reservation and status are saved together on the device. Cosmos DB only accepts the update if the device version (ETag) still matches. If another request changed it first, the API tries the next available handset. The public catalogue only shows stock counts and model details.

From `loans-api`, run `npm test` for the unit tests. With the local emulator running and local settings configured, run `npm run build && node --test integration/reservation.cjs` to check two simultaneous bookings. This uses a temporary local database and removes it afterwards.

### Collections and returns

Sign in with a separate Staff account and match the device ID and short booking reference to the student's My bookings entry. Record collection changes a reserved device to on loan. The original deadline stays the same. Record return releases the device and removes the active booking. The device keeps its latest return time and booking reference.

The API requires `manage:loans` for `GET /api/staff/loans` and `POST /api/staff/loans/{bookingId}/collect` or `/return`. Use the full booking ID for API calls. A student-only token gets 403. A stale booking or invalid transition gets 409.

For a local access check, sign in as a student and then visit `http://localhost:5173/?checkAccess` in the same tab. Under My bookings, choose Check staff access. This sends a real GET to the staff list and displays the response status without showing the token. The check button is only available in development.
