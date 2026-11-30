import axios, { type AxiosInstance } from "axios";

export const SESSION_EXPIRED_EVENT = "jrs:session-expired";
export const SESSION_STARTED_EVENT = "jrs:session-started";

export interface HttpClientOptions {
  baseURL: string;
  timeoutMs?: number;
}

/** Creates an Axios client with the configured base URL and defaults. */
export function createHttpClient(options: HttpClientOptions): AxiosInstance {
  const { baseURL, timeoutMs = 10000 } = options;

  const client = axios.create({
    baseURL,
    timeout: timeoutMs,
    headers: { Accept: "application/json" },
  });

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (
        axios.isAxiosError(error)
        && error.response?.status === 401
        && typeof window !== "undefined"
        && !error.config?.url?.includes("/auth/")
        && error.config?.headers?.Authorization
      ) {
        localStorage.removeItem("jrs_token");
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
      return Promise.reject(error);
    },
  );

  return client;
}
