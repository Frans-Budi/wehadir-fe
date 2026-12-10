import { ENVIRONMENT } from "@/config/environment";

const configuredMode = ENVIRONMENT.apiMode?.toLowerCase();

export type ApiMode = "mock" | "real";

export const apiMode: ApiMode = configuredMode === "real" ? "real" : "mock";

export const isMockMode = apiMode === "mock";

export const apiBaseUrl = (ENVIRONMENT.apiBaseUrl ?? "").replace(/\/$/, "");
