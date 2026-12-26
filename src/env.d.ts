/// <reference types="vite/client" />

declare const __CHATINSIGHT_INVITES_ENABLED__: boolean;

interface ImportMetaEnv {
  readonly VITE_INVITE_URL?: string;
  readonly VITE_VAULT_BLOB?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
