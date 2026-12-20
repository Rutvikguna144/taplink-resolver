# TapLink Resolver · 0.1.0

A small, standalone NFC/QR link resolver. A printed URL stays fixed while the operator can change what opens behind it. The same URL can show a small directory of links, redirect directly, or show a pause notice. No network dependency, database, login, or analytics is needed for this local review build.

## Try it

Requires Node.js 20+.

```sh
npm test
npm start
```

Open http://127.0.0.1:8787/c/demo-cafe or http://127.0.0.1:8787/c/demo-direct. Example destinations use reserved example domains, not real shops. Copy cards.example.json to a separate file and start with CARD_CONFIG set to that local file. Change a destination in the config, save a valid JSON file and visit the original URL again. The server keeps its last accepted configuration if an edit is invalid. Use UTF-8 and slugs 1–63 characters long, lowercase letters, digits and hyphens.

## Project boundaries

This is independent code, not a mirror of the P&R business repo. It contains no business records, customer links, secrets, production storage identifiers, deployment hooks or Loyalty code. The server binds to localhost and provides no write API or operator dashboard. The resolver is separate from the Node adapter so a later release can add a hosting-specific adapter. It is not a drop-in production replacement.

Before any real hosting: establish control of the permanent host, isolate staging, preserve existing printed URLs, and validate update/rollback behavior. No claim about community adoption or usage is made.

## License and contributions

MIT. To propose a change, open an issue with a dummy card example or submit a pull request with an automated test. Do not share real customer URLs, credentials, or NFC IDs. The demo intentionally avoids tracking and does not make requests to example destinations on its own.
