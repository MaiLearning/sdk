export interface PluginAPI {
  pluginId: string;

  storage: {
    get<T>(key: string): Promise<T | undefined>;
    set<T>(key: string, value: T): Promise<void>;
    remove(key: string): Promise<void>;
  };

  notify(message: string): void;

  fetch(input: RequestInfo, init?: RequestInit): Promise<Response>;
}
