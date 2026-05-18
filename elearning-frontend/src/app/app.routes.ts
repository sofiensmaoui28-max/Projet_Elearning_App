import { Routes } from '@angular/router';
import { authGuard, guestGuard, instructorGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  { path: 'login',    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },

  { path: 'register', canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },

  { path: 'home',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },

  { path: 'courses',
    loadComponent: () => import('./features/courses/course-list/course-list.component').then(m => m.CourseListComponent) },

  { path: 'courses/:id',
    loadComponent: () => import('./features/courses/course-detail/course-detail.component').then(m => m.CourseDetailComponent) },

  { path: 'dashboard', canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },

  { path: 'my-courses', canActivate: [authGuard],
    loadComponent: () => import('./features/my-courses/my-courses.component').then(m => m.MyCoursesComponent) },

  { path: 'profile', canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },

  { path: 'instructor', canActivate: [authGuard, instructorGuard],
    loadComponent: () => import('./features/instructor/instructor.component').then(m => m.InstructorComponent) },

  { path: 'instructor/create', canActivate: [authGuard, instructorGuard],
    loadComponent: () => import('./features/courses/course-create/course-create.component').then(m => m.CourseCreateComponent) },

  { path: 'instructor/modules/:courseId', canActivate: [authGuard, instructorGuard],
    loadComponent: () => import('./features/instructor/manage-modules/manage-modules.component').then(m => m.ManageModulesComponent) },

  { path: 'instructor/students/:courseId', canActivate: [authGuard, instructorGuard],
    loadComponent: () => import('./features/instructor/course-students/course-students.component').then(m => m.CourseStudentsComponent) },

  { path: '**',
    loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent) }
];
