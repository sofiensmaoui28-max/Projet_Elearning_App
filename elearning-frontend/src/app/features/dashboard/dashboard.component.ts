import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { EnrollmentResponse } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="container section">
      <div class="dash-header">
        <div>
          <h1>Bonjour, {{ auth.currentUser()?.firstName }} 👋</h1>
          <p>Votre tableau de bord personnel</p>
        </div>
        <span class="badge badge-gold">{{ auth.currentUser()?.role }}</span>
      </div>

      <!-- Étudiant : stats + cours en cours -->
      @if (auth.isStudent()) {
        <div class="stats-row">
          <div class="stat-card card">
            <div class="stat-icon">📚</div>
            <div class="stat-num">{{ enrollments().length }}</div>
            <div class="stat-lbl">Cours inscrits</div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon">✅</div>
            <div class="stat-num">{{ completedCount() }}</div>
            <div class="stat-lbl">Complétés</div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon">⚡</div>
            <div class="stat-num">{{ avgProgress() }}%</div>
            <div class="stat-lbl">Progression moy.</div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon">🔥</div>
            <div class="stat-num">{{ inProgressCount() }}</div>
            <div class="stat-lbl">En cours</div>
          </div>
        </div>

        <!-- Cours en cours -->
        @if (inProgress().length > 0) {
          <div class="section-block">
            <div class="flex-between" style="margin-bottom:16px">
              <h2 style="color:var(--text-primary);font-size:1.3rem">Continuer l'apprentissage</h2>
              <a routerLink="/my-courses" class="btn btn-ghost btn-sm">Voir tout →</a>
            </div>
            <div class="progress-cards">
              @for (e of inProgress().slice(0,3); track e.id) {
                <a [routerLink]="['/courses', e.courseId]" class="progress-card card">
                  <div class="pc-thumb">
                    @if (e.courseThumbnail) {
                      <img [src]="e.courseThumbnail" [alt]="e.courseTitle"/>
                    } @else {
                      <div class="pc-ph">📚</div>
                    }
                  </div>
                  <div class="pc-body">
                    <h4>{{ e.courseTitle }}</h4>
                    <p>{{ e.instructorName }}</p>
                    <div class="pc-progress">
                      <div class="pc-track"><div class="pc-fill" [style.width]="e.progressPercent+'%'"></div></div>
                      <span>{{ e.progressPercent }}%</span>
                    </div>
                    <small>{{ e.completedModules }}/{{ e.totalModules }} modules</small>
                  </div>
                </a>
              }
            </div>
          </div>
        }
      }

      <!-- Actions rapides -->
      <div class="section-block">
        <h2 style="color:var(--text-primary);font-size:1.3rem;margin-bottom:16px">Actions rapides</h2>
        <div class="quick-actions">
          <a routerLink="/courses" class="qa-card card">
            <div class="qa-icon">📚</div>
            <h3>Explorer les cours</h3>
            <p>Découvrez de nouveaux cours</p>
          </a>
          @if (auth.isStudent()) {
            <a routerLink="/my-courses" class="qa-card card">
              <div class="qa-icon">🎯</div>
              <h3>Mes cours</h3>
              <p>Suivez votre progression</p>
            </a>
          }
          @if (auth.isInstructor() || auth.isAdmin()) {
            <a routerLink="/instructor" class="qa-card card">
              <div class="qa-icon">🎓</div>
              <h3>Gérer mes cours</h3>
              <p>Voir vos cours et étudiants</p>
            </a>
            <a routerLink="/instructor/create" class="qa-card card highlight">
              <div class="qa-icon">➕</div>
              <h3>Créer un cours</h3>
              <p>Partager votre expertise</p>
            </a>
          }
          <a routerLink="/profile" class="qa-card card">
            <div class="qa-icon">👤</div>
            <h3>Mon profil</h3>
            <p>{{ auth.currentUser()?.email }}</p>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:32px; }
    .dash-header h1 { color:var(--text-primary); margin-bottom:6px; }
    .dash-header p  { color:var(--text-muted); }

    .stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:32px; }
    .stat-card { padding:20px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:8px; }
    .stat-icon { font-size:28px; }
    .stat-num  { font-family:var(--font-display); font-size:2rem; font-weight:700; color:var(--accent); }
    .stat-lbl  { font-size:12px; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; }

    .section-block { margin-bottom:40px; }

    .progress-cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; }
    .progress-card  { display:flex; gap:14px; padding:16px; text-decoration:none; }
    .progress-card:hover { border-color:var(--border-accent); }
    .pc-thumb { width:70px; height:60px; border-radius:var(--radius-sm); overflow:hidden; background:var(--bg-hover); flex-shrink:0; }
    .pc-thumb img { width:100%; height:100%; object-fit:cover; }
    .pc-ph { height:100%; display:flex; align-items:center; justify-content:center; font-size:24px; }
    .pc-body { flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
    .pc-body h4 { font-size:13px; font-weight:600; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .pc-body p  { font-size:12px; color:var(--text-muted); }
    .pc-body small { font-size:11px; color:var(--text-muted); }
    .pc-progress { display:flex; align-items:center; gap:8px; }
    .pc-track { flex:1; height:4px; background:var(--bg-hover); border-radius:2px; overflow:hidden; }
    .pc-fill  { height:100%; background:var(--accent); border-radius:2px; }
    .pc-progress span { font-size:11px; font-weight:600; color:var(--accent); width:30px; }

    .quick-actions { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:16px; }
    .qa-card { padding:24px; cursor:pointer; text-decoration:none; display:block; transition:all 0.3s; }
    .qa-card:hover { transform:translateY(-3px); border-color:var(--border-accent); }
    .qa-card.highlight { border-color:var(--border-accent); background:var(--accent-dim); }
    .qa-icon { font-size:32px; margin-bottom:12px; }
    .qa-card h3 { font-size:1rem; color:var(--text-primary); margin-bottom:6px; font-family:var(--font-display); }
    .qa-card p  { font-size:13px; color:var(--text-muted); }

    @media (max-width:768px) { .stats-row { grid-template-columns:repeat(2,1fr); } }
  `]
})
export class DashboardComponent implements OnInit {
  auth              = inject(AuthService);
  enrollmentService = inject(EnrollmentService);
  enrollments       = signal<EnrollmentResponse[]>([]);

  completedCount  = () => this.enrollments().filter(e => e.status === 'COMPLETED').length;
  inProgressCount = () => this.enrollments().filter(e => e.status === 'ACTIVE' && e.progressPercent > 0).length;
  inProgress      = () => this.enrollments().filter(e => e.status === 'ACTIVE').sort((a,b) => b.progressPercent - a.progressPercent);
  avgProgress     = () => {
    const list = this.enrollments();
    if (!list.length) return 0;
    return Math.round(list.reduce((s,e) => s + e.progressPercent, 0) / list.length);
  };

  ngOnInit() {
    if (this.auth.isStudent()) {
      this.enrollmentService.getMyEnrollments().subscribe({
        next: res => this.enrollments.set(res.data ?? [])
      });
    }
  }
}
