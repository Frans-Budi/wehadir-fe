import { ENVIRONMENT } from "@/config/environment";

export const apiBaseUrl = (ENVIRONMENT.apiBaseUrl ?? "").replace(/\/$/, "");
