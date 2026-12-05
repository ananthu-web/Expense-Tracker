// Entry shim: Render's start command runs `node server.js`.
// The real server is TypeScript (server.ts), compiled to dist/ by `npm run build`
// (runs automatically on `npm install` via the postinstall script).
require('./dist/server.js');
