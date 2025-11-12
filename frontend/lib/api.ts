import {
  User,
  AuthResponse,
  Service,
  ServiceRequest,
  Conversation,
  Message,
  Review,
  PaginatedResponse,
  ApiError,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiClient {
  private getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        message: 'An error occurred',
        statusCode: response.status,
      }));
      throw error;
    }

    return response.json();
  }

  // Auth
  async register(data: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    isProvider?: boolean;
    isClient?: boolean;
  }): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify(data),
    });
    return this.handleResponse<AuthResponse>(response);
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    return this.handleResponse<AuthResponse>(response);
  }

  async getProfile(): Promise<User> {
    const response = await fetch(`${API_URL}/auth/profile`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<User>(response);
  }

  async updateProfile(data: {
    name?: string;
    phone?: string;
    bio?: string;
    avatar?: string;
  }): Promise<User> {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<User>(response);
  }

  // Services
  async getServices(params?: {
    search?: string;
    city?: string;
    tags?: string;
    pricingType?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Service>> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) query.append(key, value.toString());
      });
    }

    const response = await fetch(`${API_URL}/services?${query}`, {
      headers: this.getHeaders(false),
    });
    return this.handleResponse<PaginatedResponse<Service>>(response);
  }

  async getService(id: number): Promise<Service> {
    const response = await fetch(`${API_URL}/services/${id}`, {
      headers: this.getHeaders(false),
    });
    return this.handleResponse<Service>(response);
  }

  async getMyServices(): Promise<Service[]> {
    const response = await fetch(`${API_URL}/services/my-services`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Service[]>(response);
  }

  async createService(data: any): Promise<Service> {
    const response = await fetch(`${API_URL}/services`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Service>(response);
  }

  async updateService(id: number, data: any): Promise<Service> {
    const response = await fetch(`${API_URL}/services/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Service>(response);
  }

  async deleteService(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/services/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete service');
  }

  // Service Requests
  async createServiceRequest(data: {
    serviceId: number;
    description: string;
    scheduledAt?: string;
  }): Promise<ServiceRequest> {
    const response = await fetch(`${API_URL}/service-requests`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<ServiceRequest>(response);
  }

  async getMyRequests(): Promise<ServiceRequest[]> {
    const response = await fetch(`${API_URL}/service-requests/my-requests`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<ServiceRequest[]>(response);
  }

  async getReceivedRequests(): Promise<ServiceRequest[]> {
    const response = await fetch(`${API_URL}/service-requests/received-requests`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<ServiceRequest[]>(response);
  }

  async updateRequestStatus(id: number, status: string): Promise<ServiceRequest> {
    const response = await fetch(`${API_URL}/service-requests/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status }),
    });
    return this.handleResponse<ServiceRequest>(response);
  }

  async cancelRequest(id: number): Promise<ServiceRequest> {
    const response = await fetch(`${API_URL}/service-requests/${id}/cancel`, {
      method: 'PATCH',
      headers: this.getHeaders(),
    });
    return this.handleResponse<ServiceRequest>(response);
  }

  // Messages
  async createConversation(otherUserId: number): Promise<Conversation> {
    const response = await fetch(`${API_URL}/messages/conversations`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ otherUserId }),
    });
    return this.handleResponse<Conversation>(response);
  }

  async getConversations(): Promise<Conversation[]> {
    const response = await fetch(`${API_URL}/messages/conversations`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Conversation[]>(response);
  }

  async getMessages(conversationId: number): Promise<Message[]> {
    const response = await fetch(`${API_URL}/messages/conversations/${conversationId}/messages`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Message[]>(response);
  }

  async sendMessage(conversationId: number, content: string): Promise<Message> {
    const response = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ conversationId, content }),
    });
    return this.handleResponse<Message>(response);
  }

  async markAsRead(conversationId: number): Promise<void> {
    const response = await fetch(`${API_URL}/messages/conversations/${conversationId}/read`, {
      method: 'PATCH',
      headers: this.getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to mark as read');
  }

  // Reviews
  async createReview(data: {
    serviceRequestId: number;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Review>(response);
  }

  async getServiceReviews(serviceId: number): Promise<Review[]> {
    const response = await fetch(`${API_URL}/reviews/service/${serviceId}`, {
      headers: this.getHeaders(false),
    });
    return this.handleResponse<Review[]>(response);
  }

  async getUserReviews(userId: number): Promise<{ reviews: Review[]; avgRating: number; totalReviews: number }> {
    const response = await fetch(`${API_URL}/reviews/user/${userId}`, {
      headers: this.getHeaders(false),
    });
    return this.handleResponse(response);
  }
}

const client = new ApiClient();

export const apiClient = {
  auth: {
    register: (data: any) => client.register(data),
    login: (email: string, password: string) => client.login(email, password),
    getProfile: () => client.getProfile(),
    updateProfile: (data: any) => client.updateProfile(data),
  },
  services: {
    getAll: (params?: any) => client.getServices(params),
    search: (params?: any) => client.getServices(params),
    getById: (id: number) => client.getService(id),
    getMyServices: () => client.getMyServices(),
    create: (data: any) => client.createService(data),
    update: (id: number, data: any) => client.updateService(id, data),
    delete: (id: number) => client.deleteService(id),
  },
  serviceRequests: {
    create: (data: any) => client.createServiceRequest(data),
    getMyRequests: () => client.getMyRequests(),
    getReceivedRequests: () => client.getReceivedRequests(),
    updateStatus: (id: number, status: string) => client.updateRequestStatus(id, status),
    cancel: (id: number) => client.cancelRequest(id),
  },
  messages: {
    createConversation: (otherUserId: number) => client.createConversation(otherUserId),
    getConversations: () => client.getConversations(),
    getMessages: (conversationId: number) => client.getMessages(conversationId),
    sendMessage: (data: { conversationId: number; content: string }) =>
      client.sendMessage(data.conversationId, data.content),
    markAsRead: (conversationId: number) => client.markAsRead(conversationId),
  },
  reviews: {
    create: (data: any) => client.createReview(data),
    getServiceReviews: (serviceId: number) => client.getServiceReviews(serviceId),
    getUserReviews: (userId: number) => client.getUserReviews(userId),
  },
};

// Backward compatibility
export const api = client;
