import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { EnrollmentResponse } from '../../core/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container section">
      <div class="profile-layout">

        <!-- Left: Info card -->
        <div class="profile-card card">
          <div class="avatar-large">
            {{ auth.currentUser()?.firstName?.charAt(0) }}{{ auth.currentUser()?.lastName?.charAt(0) }}
          </div>
          <h2 class="profile-name">
            {{ auth.currentUser()?.firstName }} {{ auth.currentUser()?.lastName }}
          </h2>
          <p class="profile-email">{{ auth.currentUser()?.email }}</p>
          <span class="badge badge-gold profile-role">{{ auth.currentUser()?.role }}</span>

          <div class="divider" style="margin: 24px 0;"></div>

          <div class="profile-stats">
            @if (auth.isStudent()) {
              <div class="stat-item">
                <span class="stat-value">{{ enrollments().length }}</span>
                <span class="stat-label">Cours inscrits</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ completedCount() }}</span>
                <span class="stat-label">Cours complétés</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ avgProgress() }}%</span>
                <span class="stat-label">Progression moy.</span>
              </div>
            }
          </div>

          <div class="profile-actions">
            <a routerLink="/my-courses" class="btn btn-outline btn-full">📚 Mes cours</a>
            <button class="btn btn-danger btn-full btn-sm" (click)="auth.logout()">🚪 Déconnexion</button>
          </div>
        </div>

        <!-- Right: Details -->
        <div class="profile-right">
          <div class="card" style="padding: 28px;">
            <h3 style="color: var(--text-primary); margin-bottom: 24px;">Informations du compte</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Prénom</span>
                <span class="info-value">{{ auth.currentUser()?.firstName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Nom</span>
                <span class="info-value">{{ auth.currentUser()?.lastName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email</span>
                <span class="info-value">{{ auth.currentUser()?.email }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Nom d'utilisateur</span>
                <span class="info-value">{{ auth.currentUser()?.username }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Rôle</span>
                <span class="info-value">{{ auth.currentUser()?.role }}</span>
              </div>
            </div>
          </div>

          <!-- Mes cours récents -->
          @if (auth.isStudent() && enrollments().length > 0) {
            <div class="card" style="padding: 28px; margin-top: 20px;">
              <div class="flex-between" style="margin-bottom: 20px;">
                <h3 style="color: var(--text-primary);">Cours récents</h3>
                <a routerLink="/my-courses" class="btn btn-ghost btn-sm">Voir tout</a>
              </div>
              <div style="display: flex; flex-direction: column; gap: 12px;">
                @for (e of enrollments().slice(0, 4); track e.id) {
                  <a [routerLink]="['/courses', e.courseId]" class="recent-course">
                    <div class="recent-info">
                      <span class="recent-title">{{ e.courseTitle }}</span>
                      <span class="recent-instructor">{{ e.instructorName }}</span>
                    </div>
                    <div class="recent-progress">
                      <div class="mini-track">
                        <div class="mini-fill" [style.width]="e.progressPercent + '%'"></div>
                      </div>
                      <span class="mini-pct">{{ e.progressPercent }}%</span>
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-layout { display: grid; grid-template-columns: 300px 1fr; gap: 24px; align-items: start; }

    .profile-card { padding: 32px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; position: sticky; top: 90px; }
    .avatar-large {
      width: 90px; height: 90px; border-radius: 50%;
      background: var(--accent-dim); border: 2px solid var(--border-accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 28px; font-weight: 700; color: var(--accent);
      font-family: var(--font-display);
    }
    .profile-name  { font-size: 1.3rem; color: var(--text-primary); }
    .profile-email { font-size: 13px; color: var(--text-muted); }
    .profile-role  { margin-top: 4px; }

    .profile-stats { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .stat-item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px 8px; background: var(--bg-hover); border-radius: var(--radius-sm); }
    .stat-value { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--accent); }
    .stat-label { font-size: 11px; color: var(--text-muted); text-align: center; text-transform: uppercase; letter-spacing: 0.04em; }

    .profile-actions { width: 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }

    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .info-item { display: flex; flex-direction: column; gap: 6px; }
    .info-label { font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
    .info-value { font-size: 15px; color: var(--text-primary); font-weight: 500; }

    .recent-course { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px; border-radius: var(--radius-sm); text-decoration: none; transition: background 0.2s; }
    .recent-course:hover { background: var(--bg-hover); }
    .recent-info { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
    .recent-title { font-size: 14px; font-weight: 500; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .recent-instructor { font-size: 12px; color: var(--text-muted); }
    .recent-progress { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .mini-track { width: 80px; height: 4px; background: var(--bg-hover); border-radius: 2px; overflow: hidden; }
    .mini-fill  { height: 100%; background: var(--accent); border-radius: 2px; }
    .mini-pct   { font-size: 12px; color: var(--accent); font-weight: 600; width: 32px; text-align: right; }

    @media (max-width: 768px) {
      .profile-layout { grid-template-columns: 1fr; }
      .profile-card { position: static; }
      .info-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  auth              = inject(AuthService);
  enrollmentService = inject(EnrollmentService);

  enrollments  = signal<EnrollmentResponse[]>([]);

  completedCount = () => this.enrollments().filter(e => e.status === 'COMPLETED').length;
  avgProgress    = () => {
    const list = this.enrollments();
    if (!list.length) return 0;
    return Math.round(list.reduce((sum, e) => sum + e.progressPercent, 0) / list.length);
  };

  ngOnInit() {
    if (this.auth.isStudent()) {
      this.enrollmentService.getMyEnrollments().subscribe({
        next: res => this.enrollments.set(res.data ?? [])
      });
    }
  }
}
