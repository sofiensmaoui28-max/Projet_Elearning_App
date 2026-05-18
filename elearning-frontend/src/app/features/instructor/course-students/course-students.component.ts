import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EnrollmentService } from '../../../core/services/enrollment.service';
import { CourseService } from '../../../core/services/course.service';
import { EnrollmentResponse, Course } from '../../../core/models/models';

@Component({
  selector: 'app-course-students',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="container section">
      <div class="page-top">
        <a routerLink="/instructor" class="back-link">← Retour à mes cours</a>
        @if (course()) {
          <h1>Étudiants — {{ course()!.title }}</h1>
          <p>{{ students().length }} étudiant(s) inscrit(s)</p>
        }
      </div>

      @if (loading()) {
        <div class="flex-center" style="height:300px"><div class="spinner"></div></div>
      } @else if (students().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">👥</span>
          <h3>Aucun étudiant inscrit</h3>
          <p>Partagez votre cours pour attirer des étudiants !</p>
        </div>
      } @else {
        <!-- Stats row -->
        <div class="stats-row">
          <div class="stat-card card">
            <div class="stat-num">{{ students().length }}</div>
            <div class="stat-lbl">Total inscrits</div>
          </div>
          <div class="stat-card card">
            <div class="stat-num">{{ completedCount() }}</div>
            <div class="stat-lbl">Cours complétés</div>
          </div>
          <div class="stat-card card">
            <div class="stat-num">{{ avgProgressAll() }}%</div>
            <div class="stat-lbl">Progression moyenne</div>
          </div>
          <div class="stat-card card">
            <div class="stat-num">{{ activeCount() }}</div>
            <div class="stat-lbl">En cours</div>
          </div>
        </div>

        <!-- Students table -->
        <div class="students-table card">
          <div class="table-head">
            <span style="flex:2">Étudiant</span>
            <span style="flex:1">Inscrit le</span>
            <span style="flex:1">Progression</span>
            <span style="flex:1">Statut</span>
          </div>
          @for (s of students(); track s.id) {
            <div class="table-row">
              <div class="student-cell" style="flex:2">
                <div class="student-avatar">
                  {{ s.userFullName.charAt(0) }}
                </div>
                <div>
                  <div class="student-name">{{ s.userFullName }}</div>
                  <div class="student-modules">{{ s.completedModules }}/{{ s.totalModules }} modules</div>
                </div>
              </div>
              <div style="flex:1;font-size:13px;color:var(--text-muted)">
                {{ formatDate(s.enrolledAt) }}
              </div>
              <div style="flex:1">
                <div class="prog-wrap">
                  <div class="prog-track">
                    <div class="prog-fill" [style.width]="s.progressPercent + '%'"
                         [class.done]="s.status === 'COMPLETED'"></div>
                  </div>
                  <span class="prog-pct">{{ s.progressPercent }}%</span>
                </div>
              </div>
              <div style="flex:1">
                <span class="status-chip" [class]="'chip-' + s.status.toLowerCase()">
                  {{ statusLabel(s.status) }}
                </span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-top { margin-bottom: 32px; }
    .back-link { display: inline-block; color: var(--text-muted); font-size: 13px; margin-bottom: 12px; transition: color 0.2s; }
    .back-link:hover { color: var(--accent); }
    .page-top h1 { color: var(--text-primary); margin-bottom: 4px; font-size: 1.8rem; }
    .page-top p  { color: var(--text-muted); }

    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
    .stat-card { padding: 20px; text-align: center; }
    .stat-num { font-family: var(--font-display); font-size: 2rem; font-weight: 700; color: var(--accent); }
    .stat-lbl { font-size: 12px; color: var(--text-muted); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.05em; }

    .students-table { overflow: hidden; }
    .table-head { display: flex; padding: 12px 20px; font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid var(--border); background: var(--bg-hover); }
    .table-row { display: flex; align-items: center; padding: 14px 20px; border-bottom: 1px solid var(--border); transition: background 0.2s; }
    .table-row:last-child { border-bottom: none; }
    .table-row:hover { background: var(--bg-hover); }

    .student-cell { display: flex; align-items: center; gap: 12px; }
    .student-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--accent-dim); border: 1px solid var(--border-accent); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; color: var(--accent); flex-shrink: 0; }
    .student-name    { font-size: 14px; font-weight: 500; color: var(--text-primary); }
    .student-modules { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

    .prog-wrap { display: flex; align-items: center; gap: 8px; }
    .prog-track { flex: 1; height: 6px; background: var(--bg-hover); border-radius: 3px; overflow: hidden; }
    .prog-fill  { height: 100%; background: var(--accent); border-radius: 3px; }
    .prog-fill.done { background: var(--success); }
    .prog-pct   { font-size: 12px; font-weight: 600; color: var(--text-secondary); width: 36px; }

    .status-chip { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .chip-active    { background: rgba(96,165,250,0.15);  color: var(--info); }
    .chip-completed { background: rgba(74,222,128,0.15);  color: var(--success); }
    .chip-cancelled { background: rgba(248,113,113,0.15); color: var(--error); }

    .empty-state { text-align: center; padding: 80px 20px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .empty-icon { font-size: 64px; }
    .empty-state h3 { font-size: 1.3rem; color: var(--text-primary); }
    .empty-state p  { color: var(--text-muted); }

    @media (max-width: 768px) { .stats-row { grid-template-columns: repeat(2, 1fr); } .table-head { display: none; } .table-row { flex-wrap: wrap; gap: 8px; } }
  `]
})
export class CourseStudentsComponent implements OnInit {
  private route             = inject(ActivatedRoute);
  private enrollmentService = inject(EnrollmentService);
  private courseService     = inject(CourseService);

  course   = signal<Course | null>(null);
  students = signal<EnrollmentResponse[]>([]);
  loading  = signal(true);

  get courseId() { return Number(this.route.snapshot.paramMap.get('courseId')); }

  completedCount = () => this.students().filter(s => s.status === 'COMPLETED').length;
  activeCount    = () => this.students().filter(s => s.status === 'ACTIVE').length;
  avgProgressAll = () => {
    const list = this.students();
    if (!list.length) return 0;
    return Math.round(list.reduce((sum, s) => sum + s.progressPercent, 0) / list.length);
  };

  ngOnInit() {
    this.courseService.getCourseById(this.courseId).subscribe({ next: r => this.course.set(r.data) });
    this.enrollmentService.getCourseStudents(this.courseId).subscribe({
      next: res => { this.students.set(res.data ?? []); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  statusLabel(s: string) { return ({ACTIVE:'En cours',COMPLETED:'Complété',CANCELLED:'Annulé'} as any)[s] ?? s; }
  formatDate(d: string)  { return d ? new Date(d).toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' }) : ''; }
}
