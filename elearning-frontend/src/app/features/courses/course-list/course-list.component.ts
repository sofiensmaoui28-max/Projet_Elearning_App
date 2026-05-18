import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../core/services/course.service';
import { Course } from '../../../core/models/models';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <div class="page">
      <!-- Header -->
      <div class="page-header">
        <div class="container">
          <h1>Catalogue des cours</h1>
          <p>Découvrez notre sélection de cours en ligne</p>
        </div>
      </div>

      <div class="container" style="padding-top: 40px; padding-bottom: 80px;">
        <!-- Search & Filter bar -->
        <div class="toolbar">
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="onSearch($event)"
                   placeholder="Rechercher un cours..." class="search-input" />
            @if (searchQuery) {
              <button class="clear-btn" (click)="clearSearch()">✕</button>
            }
          </div>
          <div class="filter-group">
            <select [(ngModel)]="selectedLevel" (ngModelChange)="filterByLevel($event)" class="filter-select">
              <option value="">Tous les niveaux</option>
              <option value="BEGINNER">Débutant</option>
              <option value="INTERMEDIATE">Intermédiaire</option>
              <option value="ADVANCED">Avancé</option>
            </select>
          </div>
          <div class="results-info">
            {{ total() }} cours trouvés
          </div>
        </div>

        <!-- Courses Grid -->
        @if (loading()) {
          <div class="grid-3">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="skeleton-card">
                <div class="skeleton" style="height: 180px;"></div>
                <div style="padding: 20px; display: flex; flex-direction: column; gap: 10px;">
                  <div class="skeleton" style="height: 16px; width: 65%;"></div>
                  <div class="skeleton" style="height: 14px; width: 90%;"></div>
                  <div class="skeleton" style="height: 14px; width: 50%;"></div>
                </div>
              </div>
            }
          </div>
        } @else if (courses().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">🔍</span>
            <h3>Aucun cours trouvé</h3>
            <p>Essayez un autre terme de recherche ou réinitialisez les filtres.</p>
            <button class="btn btn-outline" (click)="clearSearch()">Réinitialiser</button>
          </div>
        } @else {
          <div class="grid-3">
            @for (course of courses(); track course.id) {
              <a [routerLink]="['/courses', course.id]" class="course-card card">
                <div class="course-thumb">
                  @if (course.thumbnailUrl) {
                    <img [src]="course.thumbnailUrl" [alt]="course.title" />
                  } @else {
                    <div class="course-thumb-placeholder">📚</div>
                  }
                  <span class="level-badge" [class]="'level-' + course.level.toLowerCase()">
                    {{ levelLabel(course.level) }}
                  </span>
                  @if (course.price === 0) {
                    <span class="free-badge">Gratuit</span>
                  }
                </div>
                <div class="course-body">
                  <div class="course-category">{{ course.categoryName || 'Général' }}</div>
                  <h3 class="course-title">{{ course.title }}</h3>
<p class="course-desc">{{ (course.description || '') | slice:0:80 }}{{ (course.description || '').length > 80 ? '...' : '' }}</p>                  <p class="course-instructor">Par <strong>{{ course.instructorName }}</strong></p>
                  <div class="course-meta">
                    <span title="Modules">📦 {{ course.totalModules }}</span>
                    <span title="Inscrits">👥 {{ course.totalEnrollments }}</span>
                    <span title="Durée">⏱ {{ course.totalDuration }}min</span>
                  </div>
                  <div class="course-footer">
                    <span class="course-price">{{ course.price === 0 ? 'Gratuit' : course.price + ' DT' }}</span>
                    <span class="btn btn-primary btn-sm">Voir le cours</span>
                  </div>
                </div>
              </a>
            }
          </div>

          <!-- Pagination -->
          @if (totalPages() > 1) {
            <div class="pagination">
              <button class="page-btn" [disabled]="currentPage() === 0" (click)="goToPage(currentPage()-1)">← Précédent</button>
              @for (p of pageNumbers(); track p) {
                <button class="page-btn" [class.active]="p === currentPage()" (click)="goToPage(p)">{{ p+1 }}</button>
              }
              <button class="page-btn" [disabled]="currentPage() === totalPages()-1" (click)="goToPage(currentPage()+1)">Suivant →</button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      padding: 60px 0 40px;
      background: linear-gradient(180deg, rgba(201,168,76,0.05) 0%, transparent 100%);
      border-bottom: 1px solid var(--border);
    }
    .page-header h1 { color: var(--text-primary); margin-bottom: 8px; }
    .page-header p  { color: var(--text-muted); font-size: 16px; }

    .toolbar {
      display: flex; align-items: center; gap: 16px;
      margin-bottom: 32px; flex-wrap: wrap;
    }
    .search-box {
      flex: 1; min-width: 260px; position: relative;
      display: flex; align-items: center;
    }
    .search-icon { position: absolute; left: 14px; font-size: 16px; }
    .search-input {
      width: 100%; padding: 12px 40px 12px 40px;
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-sm); color: var(--text-primary);
      font-family: var(--font-body); font-size: 14px;
      transition: border-color 0.2s; outline: none;
    }
    .search-input:focus { border-color: var(--accent); }
    .search-input::placeholder { color: var(--text-muted); }
    .clear-btn {
      position: absolute; right: 14px;
      background: none; border: none; color: var(--text-muted);
      cursor: pointer; font-size: 14px;
    }

    .filter-select {
      padding: 12px 16px; background: var(--bg-card);
      border: 1px solid var(--border); border-radius: var(--radius-sm);
      color: var(--text-primary); font-family: var(--font-body);
      font-size: 14px; cursor: pointer; outline: none;
      transition: border-color 0.2s;
    }
    .filter-select:focus { border-color: var(--accent); }
    .results-info { font-size: 13px; color: var(--text-muted); white-space: nowrap; margin-left: auto; }

    .course-card { display: flex; flex-direction: column; text-decoration: none; }
    .course-thumb { position: relative; height: 180px; overflow: hidden; background: var(--bg-hover); }
    .course-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
    .course-card:hover .course-thumb img { transform: scale(1.05); }
    .course-thumb-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }

    .level-badge {
      position: absolute; top: 12px; left: 12px;
      padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
    }
    .level-beginner     { background: rgba(74,222,128,0.2);  color: var(--success); }
    .level-intermediate { background: rgba(96,165,250,0.2);  color: var(--info); }
    .level-advanced     { background: rgba(248,113,113,0.2); color: var(--error); }

    .free-badge {
      position: absolute; top: 12px; right: 12px;
      padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
      background: rgba(74,222,128,0.2); color: var(--success);
    }

    .course-body { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 8px; }
    .course-category { font-size: 12px; color: var(--accent); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 500; }
    .course-title { font-family: var(--font-display); font-size: 1.05rem; color: var(--text-primary); line-height: 1.4; }
    .course-desc  { font-size: 13px; color: var(--text-muted); line-height: 1.5; }
    .course-instructor { font-size: 13px; color: var(--text-muted); }
    .course-instructor strong { color: var(--text-secondary); }
    .course-meta { display: flex; gap: 14px; font-size: 12px; color: var(--text-muted); }
    .course-footer {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border);
    }
    .course-price { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--accent); }

    .empty-state {
      text-align: center; padding: 80px 20px;
      display: flex; flex-direction: column; align-items: center; gap: 16px;
    }
    .empty-icon { font-size: 64px; }
    .empty-state h3 { font-size: 1.4rem; color: var(--text-primary); }
    .empty-state p  { color: var(--text-muted); }

    .pagination { display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 48px; }
    .page-btn {
      padding: 8px 16px; background: var(--bg-card);
      border: 1px solid var(--border); border-radius: var(--radius-sm);
      color: var(--text-secondary); cursor: pointer; font-family: var(--font-body);
      font-size: 14px; transition: all 0.2s;
    }
    .page-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
    .page-btn.active { background: var(--accent); color: #000; border-color: var(--accent); font-weight: 600; }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

    .skeleton-card { border-radius: var(--radius-md); overflow: hidden; background: var(--bg-card); border: 1px solid var(--border); }
  `]
})
export class CourseListComponent implements OnInit {
  private courseService = inject(CourseService);

  courses      = signal<Course[]>([]);
  loading      = signal(true);
  total        = signal(0);
  totalPages   = signal(0);
  currentPage  = signal(0);
  pageNumbers  = signal<number[]>([]);
  searchQuery  = '';
  selectedLevel= '';
  private searchTimer: any;

  ngOnInit() { this.load(); }

  load(page = 0) {
    this.loading.set(true);
    this.courseService.getCourses(page, 9).subscribe({
      next: res => {
        const p = res.data;
        this.courses.set(p?.content ?? []);
        this.total.set(p?.totalElements ?? 0);
        this.totalPages.set(p?.totalPages ?? 0);
        this.currentPage.set(p?.number ?? 0);
        this.pageNumbers.set(Array.from({ length: p?.totalPages ?? 0 }, (_, i) => i));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch(q: string) {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      if (q.trim().length >= 2) {
        this.loading.set(true);
        this.courseService.searchCourses(q).subscribe({
          next: res => {
            this.courses.set(res.data?.content ?? []);
            this.total.set(res.data?.totalElements ?? 0);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      } else if (q.trim().length === 0) {
        this.load();
      }
    }, 400);
  }

  clearSearch() {
    this.searchQuery   = '';
    this.selectedLevel = '';
    this.load();
  }

  filterByLevel(level: string) {
    this.load();
  }

  goToPage(page: number) {
    this.load(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  levelLabel(l: string) {
    return { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé' }[l] ?? l;
  }
}
