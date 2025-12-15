// types/config.ts

export interface AppConfig {
  username: string;
  password: string;
  ENV: string;
  CUSTOMER: string;
}

// Represents config for ONE customer in ONE environment
export type Config = AppConfig;
