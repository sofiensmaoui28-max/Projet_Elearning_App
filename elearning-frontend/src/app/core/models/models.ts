// ===== AUTH =====
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest {
  firstName: string; lastName: string; username: string;
  email: string; password: string; role?: 'STUDENT' | 'INSTRUCTOR';
}
export interface AuthResponse {
  token: string; type: string; id: number;
  username: string; email: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  firstName: string; lastName: string;
}

// ===== API =====
export interface ApiResponse<T> { success: boolean; message: string; data: T; timestamp: string; }
export interface PageResponse<T> {
  content: T[]; totalElements: number; totalPages: number;
  size: number; number: number; first: boolean; last: boolean;
}

// ===== COURSE =====
export interface Course {
  id: number; title: string; description: string;
  instructorName: string; categoryName: string; thumbnailUrl: string;
  price: number; level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: string; isPublished: boolean; totalDuration: number;
  totalModules: number; totalEnrollments: number; createdAt: string;
}
export interface CourseRequest {
  title: string; description: string; categoryId?: number;
  thumbnailUrl?: string; price: number; level: string;
  language?: string; isPublished?: boolean;
}

// ===== MODULE =====
export interface CourseModule {
  id: number; courseId: number; courseTitle: string;
  title: string; description: string; contentUrl: string;
  contentType: 'VIDEO' | 'PDF' | 'ARTICLE' | 'QUIZ';
  durationMinutes: number; orderIndex: number;
  isFreePreview: boolean; createdAt: string;
}
export interface ModuleRequest {
  title: string; description?: string; contentUrl?: string;
  contentType?: string; durationMinutes?: number;
  orderIndex?: number; isFreePreview?: boolean;
}

// ===== ENROLLMENT =====
export interface EnrollmentResponse {
  id: number; userId: number; userFullName: string;
  courseId: number; courseTitle: string; courseThumbnail: string;
  instructorName: string; enrolledAt: string; status: string;
  completedAt: string; totalModules: number;
  completedModules: number; progressPercent: number;
}

// ===== PROGRESS =====
export interface ProgressResponse {
  id: number; enrollmentId: number; moduleId: number;
  moduleTitle: string; contentType: string; orderIndex: number;
  isCompleted: boolean; completedAt: string; watchTimeSec: number;
}

// ===== CATEGORY =====
export interface Category { id: number; name: string; description: string; iconUrl: string; }

// ===== USER =====
export interface UserProfile {
  id: number; username: string; email: string;
  firstName: string; lastName: string; role: string; avatarUrl: string;
}
