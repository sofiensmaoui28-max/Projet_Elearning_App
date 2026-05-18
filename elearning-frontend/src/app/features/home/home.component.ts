import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../core/services/course.service';
import { AuthService } from '../../core/services/auth.service';
import { Course } from '../../core/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <!-- HERO -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="container hero-content">
        <div class="hero-badge">
          <span>✦</span> Plateforme #1 en Tunisie
        </div>
        <h1 class="hero-title">
          Apprenez.<br/>
          <span class="accent-text">Progressez.</span><br/>
          Réussissez.
        </h1>
        <p class="hero-sub">
          Accédez à des centaines de cours en ligne créés par des experts.
          Apprenez à votre rythme, de n'importe où.
        </p>
        <div class="hero-actions">
          @if (!auth.isLoggedIn()) {
            <a routerLink="/register" class="btn btn-primary btn-lg">Commencer gratuitement</a>
            <a routerLink="/courses"  class="btn btn-outline btn-lg">Voir les cours</a>
          } @else {
            <a routerLink="/dashboard" class="btn btn-primary btn-lg">Mon Dashboard</a>
            <a routerLink="/courses"   class="btn btn-outline btn-lg">Explorer les cours</a>
          }
        </div>
        <div class="hero-stats">
          <div class="hstat"><span>500+</span> Cours</div>
          <div class="hstat-div"></div>
          <div class="hstat"><span>10k+</span> Étudiants</div>
          <div class="hstat-div"></div>
          <div class="hstat"><span>200+</span> Instructeurs</div>
          <div class="hstat-div"></div>
          <div class="hstat"><span>95%</span> Satisfaction</div>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-tag">Pourquoi nous choisir</div>
          <h2>Tout ce dont vous avez besoin pour apprendre</h2>
        </div>
        <div class="features-grid">
          @for (f of features; track f.icon) {
            <div class="feature-card">
              <div class="feature-icon">{{ f.icon }}</div>
              <h3>{{ f.title }}</h3>
              <p>{{ f.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- LATEST COURSES -->
    <section class="section" style="background: var(--bg-secondary); padding: 80px 0;">
      <div class="container">
        <div class="flex-between" style="margin-bottom: 40px;">
          <div>
            <div class="section-tag">Catalogue</div>
            <h2>Cours récents</h2>
          </div>
          <a routerLink="/courses" class="btn btn-outline">Voir tout →</a>
        </div>

        @if (loading()) {
          <div class="grid-3">
            @for (i of [1,2,3]; track i) {
              <div class="skeleton-card">
                <div class="skeleton" style="height: 180px; border-radius: var(--radius-md) var(--radius-md) 0 0;"></div>
                <div style="padding: 20px; display: flex; flex-direction: column; gap: 10px;">
                  <div class="skeleton" style="height: 18px; width: 70%;"></div>
                  <div class="skeleton" style="height: 14px; width: 90%;"></div>
                  <div class="skeleton" style="height: 14px; width: 50%;"></div>
                </div>
              </div>
            }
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
                </div>
                <div class="course-body">
                  <div class="course-category">{{ course.categoryName || 'Général' }}</div>
                  <h3 class="course-title">{{ course.title }}</h3>
                  <p class="course-instructor">Par {{ course.instructorName }}</p>
                  <div class="course-meta">
                    <span>📦 {{ course.totalModules }} modules</span>
                    <span>👥 {{ course.totalEnrollments }} inscrits</span>
                  </div>
                  <div class="course-footer">
                    <span class="course-price">
                      {{ course.price === 0 ? 'Gratuit' : course.price + ' DT' }}
                    </span>
                    <span class="btn btn-primary btn-sm">Voir →</span>
                  </div>
                </div>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- CTA -->
    @if (!auth.isLoggedIn()) {
      <section class="section cta-section">
        <div class="container flex-center" style="flex-direction: column; text-align: center; gap: 24px;">
          <h2>Prêt à commencer votre apprentissage ?</h2>
          <p style="max-width: 500px;">Rejoignez des milliers d'étudiants et commencez à apprendre dès aujourd'hui.</p>
          <a routerLink="/register" class="btn btn-primary btn-lg">Créer un compte gratuit ✦</a>
        </div>
      </section>
    }
  `,
  styles: [`
    /* Hero */
    .hero { position: relative; padding: 120px 0 80px; overflow: hidden; }
    .hero-bg {
      position: absolute; inset: 0;
      background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 70%);
    }
    .hero-content { position: relative; max-width: 700px; }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 6px 16px; border-radius: 20px;
      background: var(--accent-dim); border: 1px solid var(--border-accent);
      color: var(--accent); font-size: 13px; font-weight: 500;
      margin-bottom: 28px;
    }
    .hero-title { margin-bottom: 24px; color: var(--text-primary); }
    .accent-text { color: var(--accent); }
    .hero-sub { font-size: 18px; color: var(--text-secondary); max-width: 520px; margin-bottom: 36px; }
    .hero-actions { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 56px; }
    .hero-stats { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
    .hstat { font-size: 14px; color: var(--text-muted); }
    .hstat span { display: block; font-family: var(--font-display); font-size: 1.6rem; color: var(--accent); font-weight: 700; }
    .hstat-div { width: 1px; height: 40px; background: var(--border); }

    /* Section header */
    .section-header { text-align: center; margin-bottom: 56px; }
    .section-tag {
      display: inline-block; padding: 4px 14px; border-radius: 20px;
      background: var(--accent-dim); color: var(--accent);
      font-size: 12px; font-weight: 500; letter-spacing: 0.08em;
      text-transform: uppercase; margin-bottom: 16px;
    }
    .section-header h2 { color: var(--text-primary); }

    /* Features */
    .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px,1fr)); gap: 24px; }
    .feature-card {
      padding: 32px; background: var(--bg-card);
      border: 1px solid var(--border); border-radius: var(--radius-md);
      transition: all 0.3s;
    }
    .feature-card:hover { border-color: var(--border-accent); transform: translateY(-4px); }
    .feature-icon { font-size: 36px; margin-bottom: 16px; }
    .feature-card h3 { font-size: 1.1rem; color: var(--text-primary); margin-bottom: 10px; font-family: var(--font-display); }
    .feature-card p  { font-size: 14px; color: var(--text-muted); line-height: 1.6; }

    /* Course card */
    .course-card { display: flex; flex-direction: column; cursor: pointer; text-decoration: none; }
    .course-thumb { position: relative; height: 180px; overflow: hidden; background: var(--bg-hover); }
    .course-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
    .course-card:hover .course-thumb img { transform: scale(1.05); }
    .course-thumb-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }
    .level-badge {
      position: absolute; top: 12px; left: 12px;
      padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
    }
    .level-beginner     { background: rgba(74,222,128,0.2); color: var(--success); }
    .level-intermediate { background: rgba(96,165,250,0.2); color: var(--info); }
    .level-advanced     { background: rgba(248,113,113,0.2); color: var(--error); }

    .course-body { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 8px; }
    .course-category { font-size: 12px; color: var(--accent); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 500; }
    .course-title { font-family: var(--font-display); font-size: 1.05rem; color: var(--text-primary); line-height: 1.4; }
    .course-instructor { font-size: 13px; color: var(--text-muted); }
    .course-meta { display: flex; gap: 16px; font-size: 12px; color: var(--text-muted); margin-top: 4px; }
    .course-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border); }
    .course-price { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--accent); }

    /* CTA */
    .cta-section {
      background: linear-gradient(135deg, #0d0d0f 0%, #1a1508 50%, #0d0d0f 100%);
      border-top: 1px solid var(--border-accent);
    }
    .cta-section h2 { color: var(--text-primary); }

    .skeleton-card { border-radius: var(--radius-md); overflow: hidden; background: var(--bg-card); border: 1px solid var(--border); }
  `]
})
export class HomeComponent implements OnInit {
  private courseService = inject(CourseService);
  auth    = inject(AuthService);
  courses = signal<Course[]>([]);
  loading = signal(true);

  features = [
    { icon: '🎯', title: 'Apprentissage ciblé',   desc: 'Des cours structurés par niveaux pour progresser efficacement.' },
    { icon: '🎓', title: 'Instructeurs experts',  desc: 'Apprenez auprès de professionnels certifiés dans leurs domaines.' },
    { icon: '📱', title: 'Accès mobile',           desc: 'Accédez à vos cours partout, sur tous vos appareils.' },
    { icon: '🏆', title: 'Certificats',            desc: 'Obtenez des certificats reconnus à la fin de chaque parcours.' },
    { icon: '⚡', title: 'Progression rapide',     desc: 'Quizzes et exercices pratiques pour ancrer vos connaissances.' },
    { icon: '💬', title: 'Communauté active',      desc: 'Échangez avec d\'autres apprenants et instructeurs.' }
  ];

  ngOnInit() {
    this.courseService.getCourses(0, 6).subscribe({
      next: res => { this.courses.set(res.data?.content ?? []); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  levelLabel(l: string) {
    return { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé' }[l] ?? l;
  }
}
