export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  sdkVersion: string;
  main: string;
  description?: string;
  author?: string;
  email?: string;
  resources?: string[];
  icon?: string;
}

export interface PluginInfo {
  author: string | null;
  email: string | null;
  description: string | null;
}

export function parseManifest(data: unknown): PluginManifest {
  if (typeof data !== "object" || data === null) {
    throw new Error("Invalid manifest: not an object");
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.id !== "string" || !obj.id) {
    throw new Error("Invalid manifest: missing or invalid 'id'");
  }
  if (typeof obj.name !== "string" || !obj.name) {
    throw new Error("Invalid manifest: missing or invalid 'name'");
  }
  if (typeof obj.version !== "string" || !obj.version) {
    throw new Error("Invalid manifest: missing or invalid 'version'");
  }
  if (typeof obj.sdkVersion !== "string" || !obj.sdkVersion) {
    throw new Error("Invalid manifest: missing or invalid 'sdkVersion'");
  }
  if (typeof obj.main !== "string" || !obj.main) {
    throw new Error("Invalid manifest: missing or invalid 'main'");
  }

  return {
    id: obj.id,
    name: obj.name,
    version: obj.version,
    sdkVersion: obj.sdkVersion,
    main: obj.main,
    description: typeof obj.description === "string" ? obj.description : undefined,
    author: typeof obj.author === "string" ? obj.author : undefined,
    email: typeof obj.email === "string" ? obj.email : undefined,
    resources: Array.isArray(obj.resources) ? obj.resources.filter((r): r is string => typeof r === "string") : undefined,
    icon: typeof obj.icon === "string" ? obj.icon : undefined,
  };
}
