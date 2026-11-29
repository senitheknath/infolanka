export type DataSourceMode = 'mock' | 'api';
export type AppEnv = 'development' | 'staging' | 'production';

export interface AppConfig {
  dataSource: DataSourceMode;
  apiBaseUrl: string;
  appEnv: AppEnv;
}

function parseDataSource(value: string | undefined): DataSourceMode {
  if (value === 'api') {
    return 'api';
  }
  return 'mock';
}

function parseAppEnv(value: string | undefined): AppEnv {
  if (value === 'staging' || value === 'production') {
    return value;
  }
  return 'development';
}

function parseHttpsUrl(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return '';
    }
    if (parsed.username || parsed.password) {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

export const env: AppConfig = Object.freeze({
  dataSource: parseDataSource(process.env.EXPO_PUBLIC_DATA_SOURCE),
  apiBaseUrl: parseHttpsUrl(process.env.EXPO_PUBLIC_API_BASE_URL),
  appEnv: parseAppEnv(process.env.EXPO_PUBLIC_APP_ENV),
});
