import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, EnrollmentResponse, ProgressResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private readonly API = `${environment.apiUrl}/enrollments`;

  constructor(private http: HttpClient) {}

  enroll(courseId: number): Observable<ApiResponse<EnrollmentResponse>> {
    return this.http.post<ApiResponse<EnrollmentResponse>>(`${this.API}/${courseId}`, {});
  }

  unenroll(courseId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API}/${courseId}`);
  }

  getMyEnrollments(): Observable<ApiResponse<EnrollmentResponse[]>> {
    return this.http.get<ApiResponse<EnrollmentResponse[]>>(`${this.API}/my`);
  }

  checkEnrollment(courseId: number): Observable<ApiResponse<{enrolled: boolean, courseId: number}>> {
    return this.http.get<ApiResponse<{enrolled: boolean, courseId: number}>>(`${this.API}/check/${courseId}`);
  }

  getProgress(enrollmentId: number): Observable<ApiResponse<ProgressResponse[]>> {
    return this.http.get<ApiResponse<ProgressResponse[]>>(`${this.API}/${enrollmentId}/progress`);
  }

  markModuleComplete(enrollmentId: number, moduleId: number): Observable<ApiResponse<ProgressResponse>> {
    return this.http.patch<ApiResponse<ProgressResponse>>(
      `${this.API}/${enrollmentId}/progress/${moduleId}/complete`, {});
  }

  updateWatchTime(enrollmentId: number, moduleId: number, seconds: number): Observable<ApiResponse<ProgressResponse>> {
    return this.http.patch<ApiResponse<ProgressResponse>>(
      `${this.API}/${enrollmentId}/progress/${moduleId}/watch-time`, { seconds });
  }

  getCourseStudents(courseId: number): Observable<ApiResponse<EnrollmentResponse[]>> {
    return this.http.get<ApiResponse<EnrollmentResponse[]>>(`${this.API}/course/${courseId}/students`);
  }
}