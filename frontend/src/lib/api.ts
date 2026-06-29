const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "omit",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message ?? "Request failed",
      response.status,
      data.errors,
    );
  }

  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ user: { id: number; name: string; email: string }; token: string }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
    ),

  me: (token: string) =>
    request<{ id: number; name: string; email: string }>("/auth/me", {}, token),

  dashboard: (token: string) =>
    request<import("./types").DashboardData>("/dashboard", {}, token),

  tasks: (token: string, params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params)}` : "";
    return request<import("./types").PaginatedResponse<import("./types").Task>>(
      `/tasks${query}`,
      {},
      token,
    );
  },

  createTask: (
    token: string,
    body: {
      title: string;
      description?: string;
      status?: string;
      priority?: string;
      due_at?: string;
    },
  ) =>
    request<import("./types").Task>(
      "/tasks",
      { method: "POST", body: JSON.stringify(body) },
      token,
    ),

  executeTask: (token: string, taskId: string) =>
    request<import("./types").TaskExecution>(
      `/tasks/${taskId}/execute`,
      { method: "POST" },
      token,
    ),

  deleteTask: (token: string, taskId: string) =>
    request<{ message: string }>(`/tasks/${taskId}`, { method: "DELETE" }, token),

  schedules: (token: string) =>
    request<import("./types").PaginatedResponse<import("./types").Schedule>>(
      "/schedules",
      {},
      token,
    ),

  tags: (token: string) =>
    request<{ data: import("./types").Tag[] }>("/tags", {}, token),
};

export { ApiError };
