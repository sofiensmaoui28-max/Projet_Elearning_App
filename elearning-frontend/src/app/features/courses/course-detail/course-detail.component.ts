import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../core/services/course.service';
import { ModuleService } from '../../../core/services/module.service';
import { EnrollmentService } from '../../../core/services/enrollment.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course, CourseModule, EnrollmentResponse } from '../../../core/models/models';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="page">
      @if (loading()) {
        <div class="flex-center" style="height:60vh"><div class="spinner"></div></div>
      } @else if (!course()) {
        <div class="flex-center" style="height:60vh;flex-direction:column;gap:16px">
          <span style="font-size:64px">😕</span>
          <h2 style="color:var(--text-primary)">Cours introuvable</h2>
          <a routerLink="/courses" class="btn btn-outline">Retour au catalogue</a>
        </div>
      } @else {
        <div class="detail-hero">
          <div class="container detail-layout">
            <div class="detail-info">
              <div class="breadcrumb">
                <a routerLink="/courses">Cours</a><span>›</span>
                <span>{{ course()!.categoryName || 'Général' }}</span>
              </div>
              <span class="level-badge level-{{ course()!.level.toLowerCase() }}">{{ levelLabel(course()!.level) }}</span>
              <h1>{{ course()!.title }}</h1>
              <p class="detail-desc">{{ course()!.description }}</p>
              <div class="detail-meta">
                <span>👨‍🏫 {{ course()!.instructorName }}</span>
                <span>📦 {{ modules().length }} modules</span>
                <span>👥 {{ course()!.totalEnrollments }} inscrits</span>
                <span>⏱ {{ course()!.totalDuration }} min</span>
                <span>🌐 {{ course()!.language }}</span>
              </div>
            </div>

            <div class="enroll-card card">
              @if (course()!.thumbnailUrl) {
                <img [src]="course()!.thumbnailUrl" [alt]="course()!.title" class="card-img"/>
              } @else {
                <div class="card-img-ph">📚</div>
              }
              <div class="card-body">
                <div class="card-price">{{ course()!.price === 0 ? 'Gratuit' : course()!.price + ' DT' }}</div>

                @if (!auth.isLoggedIn()) {
                  <a routerLink="/register" class="btn btn-primary btn-full btn-lg">Créer un compte pour s'inscrire</a>
                  <a routerLink="/login" class="btn btn-outline btn-full" style="margin-top:8px">Se connecter</a>
                } @else if (enrollment()) {
                  <div class="enrolled-badge">✓ Vous êtes inscrit</div>
                  <div class="progress-bar-wrap">
                    <div class="progress-bar-track">
                      <div class="progress-bar-fill" [style.width]="enrollment()!.progressPercent + '%'"></div>
                    </div>
                    <span class="progress-label">{{ enrollment()!.progressPercent }}% — {{ enrollment()!.completedModules }}/{{ enrollment()!.totalModules }} modules</span>
                  </div>
                  <button class="btn btn-ghost btn-full btn-sm" style="margin-top:4px" (click)="unenroll()">Se désinscrire</button>
                } @else {
                  @if (enrollError()) { <div class="alert alert-error">{{ enrollError() }}</div> }
                  <button class="btn btn-primary btn-full btn-lg" [disabled]="enrollLoading()" (click)="enroll()">
                    @if (enrollLoading()) { <span class="btn-spinner"></span> Inscription... }
                    @else { S'inscrire maintenant }
                  </button>
                }

                <ul class="course-includes">
                  <li>✓ Accès illimité au contenu</li>
                  <li>✓ {{ modules().length }} modules</li>
                  <li>✓ Certificat de réussite</li>
                  <li>✓ Support instructeur</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div class="container" style="padding:48px 24px">
          <h2 style="color:var(--text-primary);margin-bottom:24px">
            Contenu du cours
            <span style="font-size:14px;color:var(--text-muted);font-weight:400;font-family:var(--font-body)">— {{ modules().length }} modules</span>
          </h2>
          @if (modulesLoading()) {
            <div class="flex-center" style="height:100px"><div class="spinner"></div></div>
          } @else if (modules().length === 0) {
            <div style="text-align:center;padding:40px;color:var(--text-muted)">Aucun module disponible.</div>
          } @else {
            <div class="modules-list card">
              @for (mod of modules(); track mod.id; let i = $index) {
                <div class="module-row" [class.locked]="!mod.isFreePreview && !enrollment()" [class.completed]="isModuleCompleted(mod.id)">
                  <div class="module-num">{{ i + 1 }}</div>
                  <div class="module-type-icon">{{ typeIcon(mod.contentType) }}</div>
                  <div class="module-info">
                    <span class="module-title">{{ mod.title }}</span>
                    @if (mod.description) { <span class="module-desc">{{ mod.description }}</span> }
                  </div>
                  <div class="module-meta">
                    @if (mod.isFreePreview) { <span class="free-tag">Gratuit</span> }
                    @if (mod.durationMinutes > 0) { <span class="duration">⏱ {{ mod.durationMinutes }}min</span> }
                    @if (isModuleCompleted(mod.id)) { <span class="done-tag">✓</span> }
                    @else if (!mod.isFreePreview && !enrollment()) { <span>🔒</span> }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-hero { padding:60px 0 80px; background:linear-gradient(180deg,rgba(201,168,76,0.05) 0%,transparent 60%); border-bottom:1px solid var(--border); }
    .detail-layout { display:grid; grid-template-columns:1fr 360px; gap:48px; align-items:start; }
    .breadcrumb { display:flex; gap:8px; color:var(--text-muted); font-size:13px; margin-bottom:16px; }
    .breadcrumb a { color:var(--accent); }
    .level-badge { display:inline-block; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:600; margin-bottom:16px; }
    .level-beginner { background:rgba(74,222,128,0.2); color:var(--success); }
    .level-intermediate { background:rgba(96,165,250,0.2); color:var(--info); }
    .level-advanced { background:rgba(248,113,113,0.2); color:var(--error); }
    h1 { color:var(--text-primary); margin-bottom:16px; }
    .detail-desc { color:var(--text-secondary); font-size:16px; line-height:1.7; margin-bottom:24px; }
    .detail-meta { display:flex; gap:20px; flex-wrap:wrap; font-size:14px; color:var(--text-muted); }
    .enroll-card { overflow:hidden; position:sticky; top:90px; }
    .card-img { width:100%; height:200px; object-fit:cover; }
    .card-img-ph { height:200px; display:flex; align-items:center; justify-content:center; font-size:64px; background:var(--bg-hover); }
    .card-body { padding:24px; display:flex; flex-direction:column; gap:14px; }
    .card-price { font-family:var(--font-display); font-size:2rem; font-weight:700; color:var(--accent); }
    .enrolled-badge { display:flex; align-items:center; gap:8px; padding:10px 14px; border-radius:var(--radius-sm); background:rgba(74,222,128,0.1); border:1px solid rgba(74,222,128,0.3); color:var(--success); font-size:14px; font-weight:500; }
    .progress-bar-wrap { display:flex; flex-direction:column; gap:6px; }
    .progress-bar-track { height:6px; background:var(--bg-hover); border-radius:3px; overflow:hidden; }
    .progress-bar-fill { height:100%; background:var(--accent); border-radius:3px; transition:width 0.5s ease; }
    .progress-label { font-size:12px; color:var(--text-muted); }
    .course-includes { list-style:none; display:flex; flex-direction:column; gap:8px; margin-top:4px; }
    .course-includes li { font-size:13px; color:var(--text-secondary); }
    .btn-spinner { display:inline-block; width:14px; height:14px; border:2px solid rgba(0,0,0,0.3); border-top-color:#000; border-radius:50%; animation:spin 0.7s linear infinite; }
    .modules-list { overflow:hidden; }
    .module-row { display:flex; align-items:center; gap:14px; padding:16px 20px; border-bottom:1px solid var(--border); transition:background 0.2s; }
    .module-row:last-child { border-bottom:none; }
    .module-row:hover:not(.locked) { background:var(--bg-hover); }
    .module-row.completed { background:rgba(74,222,128,0.04); }
    .module-row.locked { opacity:0.6; }
    .module-num { width:28px; height:28px; border-radius:50%; background:var(--bg-hover); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:600; color:var(--text-muted); flex-shrink:0; }
    .module-row.completed .module-num { background:rgba(74,222,128,0.15); border-color:var(--success); color:var(--success); }
    .module-type-icon { font-size:18px; flex-shrink:0; }
    .module-info { flex:1; display:flex; flex-direction:column; gap:3px; min-width:0; }
    .module-title { font-size:14px; font-weight:500; color:var(--text-primary); }
    .module-desc { font-size:12px; color:var(--text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .module-meta { display:flex; align-items:center; gap:8px; flex-shrink:0; }
    .duration { font-size:12px; color:var(--text-muted); }
    .free-tag { font-size:11px; padding:2px 8px; border-radius:20px; background:var(--accent-dim); color:var(--accent); }
    .done-tag { width:22px; height:22px; border-radius:50%; background:rgba(74,222,128,0.15); color:var(--success); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; }
    @media (max-width:900px) { .detail-layout { grid-template-columns:1fr; } .enroll-card { position:static; } }
  `]
})
export class CourseDetailComponent implements OnInit {
  private route             = inject(ActivatedRoute);
  private courseService     = inject(CourseService);
  private moduleService     = inject(ModuleService);
  private enrollmentService = inject(EnrollmentService);
  auth = inject(AuthService);

  course         = signal<Course | null>(null);
  modules        = signal<CourseModule[]>([]);
  enrollment     = signal<EnrollmentResponse | null>(null);
  progressMap    = signal<Map<number, boolean>>(new Map());
  loading        = signal(true);
  modulesLoading = signal(true);
  enrollLoading  = signal(false);
  enrollError    = signal('');

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.courseService.getCourseById(id).subscribe({
      next: res => {
        this.course.set(res.data);
        this.loading.set(false);
        this.loadModules(id);
        if (this.auth.isLoggedIn()) this.checkEnrollment(id);
      },
      error: () => this.loading.set(false)
    });
  }

  loadModules(courseId: number) {
    this.moduleService.getModulesByCourse(courseId).subscribe({
      next: res => { this.modules.set(res.data ?? []); this.modulesLoading.set(false); },
      error: ()  => this.modulesLoading.set(false)
    });
  }

  checkEnrollment(courseId: number) {
    this.enrollmentService.getMyEnrollments().subscribe({
      next: res => {
        const found = (res.data ?? []).find(e => e.courseId === courseId) ?? null;
        this.enrollment.set(found);
        if (found) this.loadProgress(found.id);
      }
    });
  }

  loadProgress(enrollmentId: number) {
    this.enrollmentService.getProgress(enrollmentId).subscribe({
      next: res => {
        const map = new Map<number, boolean>();
        (res.data ?? []).forEach(p => map.set(p.moduleId, p.isCompleted));
        this.progressMap.set(map);
      }
    });
  }

  enroll() {
    this.enrollLoading.set(true); this.enrollError.set('');
    this.enrollmentService.enroll(this.course()!.id).subscribe({
      next: res => { this.enrollment.set(res.data); this.enrollLoading.set(false); this.loadProgress(res.data.id); },
      error: err => { this.enrollError.set(err.error?.message || 'Erreur lors de l\'inscription'); this.enrollLoading.set(false); }
    });
  }

  unenroll() {
    if (!confirm('Se désinscrire de ce cours ?')) return;
    this.enrollmentService.unenroll(this.course()!.id).subscribe({
      next: () => { this.enrollment.set(null); this.progressMap.set(new Map()); }
    });
  }

  isModuleCompleted(moduleId: number): boolean { return this.progressMap().get(moduleId) ?? false; }
  typeIcon(type: string): string { return ({VIDEO:'🎬',PDF:'📄',ARTICLE:'📝',QUIZ:'❓'} as any)[type] ?? '📦'; }
  levelLabel(l: string): string { return ({BEGINNER:'Débutant',INTERMEDIATE:'Intermédiaire',ADVANCED:'Avancé'} as any)[l] ?? l; }
}
