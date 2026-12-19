# @hackerapi/providers

Provider interfaces and local stand-ins for external integrations.

## Exports

-   `@hackerapi/providers` - interface types.
-   `@hackerapi/providers/local` - local, no-API-key implementations.

## Local usage

```ts
import {
    LocalEmailProvider,
    LocalStorageProvider,
} from "@hackerapi/providers/local";

const emailProvider = new LocalEmailProvider();
const storageProvider = new LocalStorageProvider();
```
