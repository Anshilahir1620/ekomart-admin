
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BASE_URL || '';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit
  ): Promise<ApiResponse<T>> {

    const cleanBaseUrl = this.baseUrl.replace(/\/$/, '');
    const cleanEndpoint = endpoint.replace(/^\//, '');

    const url = `${cleanBaseUrl}/${cleanEndpoint}`;

    try {

      const isFormData = options.body instanceof FormData;

      console.log('📤 Request:', {
        url,
        method: options.method,
        isFormData,
        body: options.body,
      });

      const response = await fetch(url, {
        ...options,
        headers: {
          ...(isFormData
            ? {}
            : { 'Content-Type': 'application/json' }),

          ...(options.headers || {}),
        },
      });

      let data = null;

      try {
        data = await response.json();
      } catch (err) {
        console.warn('Response is not JSON');
      }

      console.log('📥 Response:', {
        status: response.status,
        data,
      });

      if (!response.ok) {
        return {
          success: false,
          error: data?.detail || data?.message || `HTTP ${response.status}`,
        };
      }

      return {
        success: true,
        data,
      };

    } catch (error) {

      console.error('❌ Fetch Error:', error);

      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Network Error',
      };
    }
  }
  // ✅ GET ALL
  getAll<T>(endpoint: string) {
    return this.request<T[]>(endpoint, {
      method: 'GET',
      cache: 'no-store',
    });
  }

  // ✅ GET BY ID
  getById<T>(endpoint: string, id: number | string) {
    return this.request<T>(`${endpoint}/${id}`, {
      method: 'GET',
    });
  }

  // ✅ CREATE
  create<T>(endpoint: string, data: any) {

    const body =
      data instanceof FormData
        ? data
        : JSON.stringify(data);

    return this.request<T>(endpoint, {
      method: 'POST',
      body,
    });
  }

  // ✅ UPDATE
  update<T>(
    endpoint: string,
    id: number | string,
    data: any
  ) {

    const body =
      data instanceof FormData
        ? data
        : JSON.stringify(data);

    return this.request<T>(`${endpoint}/${id}`, {
      method: 'PUT',
      body,
    });
  }

  // ✅ DELETE
  delete<T>(endpoint: string, id: number | string) {
    return this.request<T>(`${endpoint}/${id}`, {
      method: 'DELETE',
    });
  }

  // ✅ PATCH
  patch<T>(endpoint: string, id: number | string, data: any) {
    const body =
      data instanceof FormData
        ? data
        : JSON.stringify(data);

    return this.request<T>(`${endpoint}/${id}`, {
      method: 'PATCH',
      body,
    });
  }
}

export const apiService = new ApiService();