import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { EnrollmentResponse } from '../../core/models/models';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="container section">
      <!-- Header -->
      <div class="page-header-inner">
        <h1>Mes Cours</h1>
        <p>Suivez votre progression dans chaque cours</p>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button class="tab" [class.active]="activeTab() === 'all'"
                (click)="activeTab.set('all')">
          Tous ({{ enrollments().length }})
        </button>
        <button class="tab" [class.active]="activeTab() === 'active'"
                (click)="activeTab.set('active')">
          En cours ({{ countByStatus('ACTIVE') }})
        </button>
        <button class="tab" [class.active]="activeTab() === 'completed'"
                (click)="activeTab.set('completed')">
          Complétés ({{ countByStatus('COMPLETED') }})
        </button>
      </div>

      @if (loading()) {
        <div class="flex-center" style="height:300px"><div class="spinner"></div></div>
      } @else if (filtered().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">🎓</span>
          <h3>{{ activeTab() === 'all' ? 'Aucun cours inscrit' : 'Aucun cours dans cette catégorie' }}</h3>
          <p>Découvrez notre catalogue et inscrivez-vous à votre premier cours.</p>
          <a routerLink="/courses" class="btn btn-primary">Explorer les cours</a>
        </div>
      } @else {
        <div class="courses-grid">
          @for (e of filtered(); track e.id) {
            <div class="course-card card">
              <!-- Thumbnail -->
              <div class="course-thumb">
                @if (e.courseThumbnail) {
                  <img [src]="e.courseThumbnail" [alt]="e.courseTitle" />
                } @else {
                  <div class="thumb-ph">📚</div>
                }
                <span class="status-badge" [class]="'status-' + e.status.toLowerCase()">
                  {{ statusLabel(e.status) }}
                </span>
              </div>

              <!-- Body -->
              <div class="course-body">
                <h3 class="course-title">{{ e.courseTitle }}</h3>
                <p class="course-instructor">Par {{ e.instructorName }}</p>

                <!-- Progress bar -->
                <div class="progress-section">
                  <div class="progress-header">
                    <span>Progression</span>
                    <span class="progress-pct">{{ e.progressPercent }}%</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill"
                         [style.width]="e.progressPercent + '%'"
                         [class.complete]="e.status === 'COMPLETED'"></div>
                  </div>
                  <div class="progress-modules">
                    {{ e.completedModules }} / {{ e.totalModules }} modules complétés
                  </div>
                </div>

                <div class="card-footer">
                  <span class="enrolled-date">
                    Inscrit le {{ formatDate(e.enrolledAt) }}
                  </span>
                  <a [routerLink]="['/courses', e.courseId]" class="btn btn-primary btn-sm">
                    {{ e.progressPercent > 0 ? 'Continuer →' : 'Commencer →' }}
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header-inner { margin-bottom: 32px; }
    .page-header-inner h1 { color: var(--text-primary); margin-bottom: 6px; }
    .page-header-inner p  { color: var(--text-muted); }

    .tabs { display: flex; gap: 4px; margin-bottom: 32px; background: var(--bg-card); padding: 4px; border-radius: var(--radius-sm); width: fit-content; border: 1px solid var(--border); }
    .tab { padding: 8px 20px; border-radius: 6px; border: none; background: none; color: var(--text-muted); font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s; font-family: var(--font-body); }
    .tab:hover  { color: var(--text-primary); }
    .tab.active { background: var(--accent); color: #000; font-weight: 600; }

    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px; }

    .course-card { display: flex; flex-direction: column; }
    .course-thumb { position: relative; height: 160px; overflow: hidden; background: var(--bg-hover); }
    .course-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .thumb-ph { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }

    .status-badge { position: absolute; top: 10px; right: 10px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .status-active    { background: rgba(96,165,250,0.2);  color: var(--info); }
    .status-completed { background: rgba(74,222,128,0.2);  color: var(--success); }
    .status-cancelled { background: rgba(248,113,113,0.2); color: var(--error); }

    .course-body { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 12px; }
    .course-title { font-family: var(--font-display); font-size: 1.05rem; color: var(--text-primary); line-height: 1.4; }
    .course-instructor { font-size: 13px; color: var(--text-muted); }

    .progress-section { display: flex; flex-direction: column; gap: 6px; }
    .progress-header { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); }
    .progress-pct { font-weight: 600; color: var(--accent); }
    .progress-track { height: 6px; background: var(--bg-hover); border-radius: 3px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--accent); border-radius: 3px; transition: width 0.5s ease; }
    .progress-fill.complete { background: var(--success); }
    .progress-modules { font-size: 12px; color: var(--text-muted); }

    .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border); }
    .enrolled-date { font-size: 12px; color: var(--text-muted); }

    .empty-state { text-align: center; padding: 80px 20px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .empty-icon { font-size: 64px; }
    .empty-state h3 { font-size: 1.3rem; color: var(--text-primary); }
    .empty-state p  { color: var(--text-muted); }
  `]
})
export class MyCoursesComponent implements OnInit {
  private enrollmentService = inject(EnrollmentService);

  enrollments = signal<EnrollmentResponse[]>([]);
  loading     = signal(true);
  activeTab   = signal<'all' | 'active' | 'completed'>('all');

  filtered = () => {
    const tab = this.activeTab();
    if (tab === 'all')       return this.enrollments();
    if (tab === 'active')    return this.enrollments().filter(e => e.status === 'ACTIVE');
    if (tab === 'completed') return this.enrollments().filter(e => e.status === 'COMPLETED');
    return this.enrollments();
  };

  ngOnInit() {
    this.enrollmentService.getMyEnrollments().subscribe({
      next: res => { this.enrollments.set(res.data ?? []); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  countByStatus(status: string): number {
    return this.enrollments().filter(e => e.status === status).length;
  }

  statusLabel(status: string): string {
    return { ACTIVE: 'En cours', COMPLETED: '✓ Complété', CANCELLED: 'Annulé' }[status] ?? status;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
