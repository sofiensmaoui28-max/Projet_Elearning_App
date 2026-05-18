import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../core/services/course.service';
import { Course } from '../../core/models/models';

@Component({
  selector: 'app-instructor',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="container section">
      <div class="flex-between" style="margin-bottom:40px">
        <div>
          <h1 style="color:var(--text-primary)">Mes Cours</h1>
          <p style="color:var(--text-muted)">Gérez vos cours, modules et étudiants</p>
        </div>
        <a routerLink="/instructor/create" class="btn btn-primary">➕ Nouveau cours</a>
      </div>

      @if (loading()) {
        <div class="flex-center" style="height:300px"><div class="spinner"></div></div>
      } @else if (courses().length === 0) {
        <div class="empty-state">
          <span style="font-size:64px">🎓</span>
          <h3>Aucun cours créé</h3>
          <p>Commencez à partager votre expertise dès aujourd'hui.</p>
          <a routerLink="/instructor/create" class="btn btn-primary">Créer mon premier cours</a>
        </div>
      } @else {
        <div class="courses-table card">
          <div class="table-head">
            <span style="flex:3">Cours</span>
            <span style="flex:1;text-align:center">Modules</span>
            <span style="flex:1;text-align:center">Étudiants</span>
            <span style="flex:1;text-align:center">Statut</span>
            <span style="flex:1;text-align:right">Prix</span>
            <span style="flex:2;text-align:right">Actions</span>
          </div>
          @for (course of courses(); track course.id) {
            <div class="table-row">
              <div class="row-info" style="flex:3">
                <div class="row-thumb">
                  @if (course.thumbnailUrl) {
                    <img [src]="course.thumbnailUrl" [alt]="course.title"/>
                  } @else {
                    <div class="thumb-ph">📚</div>
                  }
                </div>
                <div>
                  <div class="row-title">{{ course.title }}</div>
                  <div class="row-meta">
                    <span class="level-badge level-{{ course.level.toLowerCase() }}">{{ course.level }}</span>
                    <span style="font-size:11px;color:var(--text-muted)">{{ course.language }}</span>
                  </div>
                </div>
              </div>
              <div style="flex:1;text-align:center;color:var(--text-secondary);font-size:14px">{{ course.totalModules }}</div>
              <div style="flex:1;text-align:center;color:var(--text-secondary);font-size:14px">{{ course.totalEnrollments }}</div>
              <div style="flex:1;text-align:center">
                <span class="badge" [class]="course.isPublished ? 'badge-green' : 'badge-muted'">
                  {{ course.isPublished ? '✓ Publié' : '⏸ Brouillon' }}
                </span>
              </div>
              <div style="flex:1;text-align:right;font-family:var(--font-display);font-weight:700;color:var(--accent);font-size:15px">
                {{ course.price === 0 ? 'Gratuit' : course.price + ' DT' }}
              </div>
              <div class="row-actions" style="flex:2;justify-content:flex-end">
                <a [routerLink]="['/courses', course.id]" class="btn btn-ghost btn-sm">👁 Voir</a>
                <a [routerLink]="['/instructor/modules', course.id]" class="btn btn-outline btn-sm">📦 Modules</a>
                <a [routerLink]="['/instructor/students', course.id]" class="btn btn-outline btn-sm">👥</a>
                <button class="btn btn-danger btn-sm" (click)="delete(course)">🗑</button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .empty-state { text-align:center; padding:80px 20px; display:flex; flex-direction:column; align-items:center; gap:16px; }
    .empty-state h3 { color:var(--text-primary); font-size:1.3rem; }
    .empty-state p  { color:var(--text-muted); }

    .courses-table { overflow:hidden; }
    .table-head { display:flex; align-items:center; padding:12px 20px; font-size:11px; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.06em; border-bottom:1px solid var(--border); background:var(--bg-hover); }
    .table-row { display:flex; align-items:center; padding:14px 20px; border-bottom:1px solid var(--border); gap:12px; transition:background 0.2s; }
    .table-row:last-child { border-bottom:none; }
    .table-row:hover { background:var(--bg-hover); }

    .row-info { display:flex; align-items:center; gap:12px; min-width:0; }
    .row-thumb { width:56px; height:42px; border-radius:6px; overflow:hidden; background:var(--bg-hover); flex-shrink:0; }
    .row-thumb img { width:100%; height:100%; object-fit:cover; }
    .thumb-ph { height:100%; display:flex; align-items:center; justify-content:center; font-size:18px; }
    .row-title { font-size:14px; font-weight:500; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:4px; }
    .row-meta  { display:flex; align-items:center; gap:8px; }

    .level-badge { padding:2px 8px; border-radius:20px; font-size:10px; font-weight:600; }
    .level-beginner     { background:rgba(74,222,128,0.2);  color:var(--success); }
    .level-intermediate { background:rgba(96,165,250,0.2);  color:var(--info); }
    .level-advanced     { background:rgba(248,113,113,0.2); color:var(--error); }

    .row-actions { display:flex; gap:6px; flex-wrap:wrap; }

    @media (max-width:900px) { .table-head { display:none; } .table-row { flex-wrap:wrap; } }
  `]
})
export class InstructorComponent implements OnInit {
  private courseService = inject(CourseService);
  courses = signal<Course[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.courseService.getMyCourses().subscribe({
      next: res => { this.courses.set(res.data ?? []); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  delete(course: Course) {
    if (!confirm(`Supprimer "${course.title}" ?`)) return;
    this.courseService.deleteCourse(course.id).subscribe({
      next: () => this.courses.update(list => list.filter(c => c.id !== course.id)),
      error: e  => alert(e.error?.message || 'Erreur')
    });
  }
}
