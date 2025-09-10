type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  params?: Record<string, string | number | boolean>;
  body?: Record<string, unknown> | FormData;
  token?: string;
}

const BASE_URL = "https://your-api-domain.com";

interface RequestOptions {
  method?: HttpMethod;
  params?: Record<string, string | number | boolean>;
  body?: Record<string, unknown> | FormData;
  token?: string;
  onProgress?: (percent: number) => void;
}

export async function handleRequest<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", params, body, token, onProgress } = options;
  const queryString = params
    ? "?" + new URLSearchParams(params as Record<string, string>).toString()
    : "";
  const url = `${BASE_URL}${endpoint}${queryString}`;

  // If FormData and progress callback exists, use XMLHttpRequest
  if (body instanceof FormData && onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url);

      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300)
          resolve(JSON.parse(xhr.response));
        else reject(xhr.statusText);
      };

      xhr.onerror = () => reject("Upload failed");
      xhr.send(body);
    });
  }

  // Otherwise fallback to fetch
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const fetchOptions: RequestInit = {
    method,
    headers,
    body:
      body && !(body instanceof FormData) ? JSON.stringify(body) : undefined,
  };
  const response = await fetch(url, fetchOptions);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error: ${response.status}`);
  }
  return response.json() as Promise<T>;
}
