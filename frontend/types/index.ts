export interface User {
  id: number;
  email: string;
  name?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  isProvider: boolean;
  isClient: boolean;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export enum PricingType {
  FIXED = 'FIXED',
  HOURLY = 'HOURLY',
  QUOTE = 'QUOTE',
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY',
}

export enum RequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface ServiceTag {
  tag: Tag;
}

export interface ServiceImage {
  id: number;
  url: string;
  order: number;
}

export interface ServiceArea {
  id: number;
  city: string;
  state?: string;
  country: string;
  radius?: number;
}

export interface Availability {
  id: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface Service {
  id: number;
  title: string;
  description: string;
  pricingType: PricingType;
  basePrice?: number;
  isActive: boolean;
  userId: number;
  user: User;
  tags: ServiceTag[];
  images: ServiceImage[];
  areas: ServiceArea[];
  availability: Availability[];
  createdAt: string;
  updatedAt: string;
  avgRating?: number;
  reviewCount?: number;
}

export interface ServiceRequest {
  id: number;
  description: string;
  status: RequestStatus;
  scheduledAt?: string;
  completedAt?: string;
  clientId: number;
  providerId: number;
  serviceId: number;
  client: User;
  provider: User;
  service: Service;
  review?: Review;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: number;
  participants: User[];
  messages: Message[];
  lastMessage?: Message;
  unreadCount?: number;
  otherParticipant?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  content: string;
  senderId: number;
  sender: User;
  conversationId: number;
  isRead: boolean;
  createdAt: string;
}

export interface Review {
  id: number;
  rating: number;
  comment?: string;
  serviceRequestId: number;
  reviewerId: number;
  reviewer: User;
  reviewedUserId: number;
  service: {
    id: number;
    title: string;
  };
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}
