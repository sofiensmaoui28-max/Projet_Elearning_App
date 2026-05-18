import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, CourseModule, ModuleRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ModuleService {
  private readonly API = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getModulesByCourse(courseId: number): Observable<ApiResponse<CourseModule[]>> {
    return this.http.get<ApiResponse<CourseModule[]>>(`${this.API}/courses/${courseId}/modules`);
  }

  createModule(courseId: number, req: ModuleRequest): Observable<ApiResponse<CourseModule>> {
    return this.http.post<ApiResponse<CourseModule>>(`${this.API}/courses/${courseId}/modules`, req);
  }

  updateModule(moduleId: number, req: ModuleRequest): Observable<ApiResponse<CourseModule>> {
    return this.http.put<ApiResponse<CourseModule>>(`${this.API}/modules/${moduleId}`, req);
  }

  deleteModule(moduleId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API}/modules/${moduleId}`);
  }
}