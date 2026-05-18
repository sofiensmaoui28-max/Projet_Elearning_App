import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Course, CourseRequest, PageResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly API = `${environment.apiUrl}/courses`;

  constructor(private http: HttpClient) {}

  getCourses(page = 0, size = 9, sort = 'createdAt'): Observable<ApiResponse<PageResponse<Course>>> {
    const params = new HttpParams()
      .set('page', page).set('size', size).set('sort', sort);
    return this.http.get<ApiResponse<PageResponse<Course>>>(this.API, { params });
  }

  searchCourses(q: string, page = 0, size = 9): Observable<ApiResponse<PageResponse<Course>>> {
    const params = new HttpParams().set('q', q).set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Course>>>(`${this.API}/search`, { params });
  }

  getCourseById(id: number): Observable<ApiResponse<Course>> {
    return this.http.get<ApiResponse<Course>>(`${this.API}/${id}`);
  }

  getMyCourses(): Observable<ApiResponse<Course[]>> {
    return this.http.get<ApiResponse<Course[]>>(`${this.API}/instructor/my`);
  }

  createCourse(req: CourseRequest): Observable<ApiResponse<Course>> {
    return this.http.post<ApiResponse<Course>>(this.API, req);
  }

  updateCourse(id: number, req: CourseRequest): Observable<ApiResponse<Course>> {
    return this.http.put<ApiResponse<Course>>(`${this.API}/${id}`, req);
  }

  deleteCourse(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API}/${id}`);
  }
}
