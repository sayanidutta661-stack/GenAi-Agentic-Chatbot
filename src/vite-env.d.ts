/// <reference types="vite/client" />

declare const __APP_IS_PRODUCTION_BUILD__: boolean | undefined;
declare const __APP_API_BASE_URL__: string | undefined;

interface WindowConfig {
  apiBaseUrl?: string;
}

interface Window {
  __UPTOSKILLS_CONFIG__?: WindowConfig;
}
