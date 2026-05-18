import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../core/services/course.service';

@Component({
  selector: 'app-course-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  template: `
    <div class="container section">
      <div class="page-header-inner">
        <a routerLink="/instructor" class="back-btn">← Retour</a>
        <h1 style="color: var(--text-primary);">Créer un cours</h1>
        <p style="color: var(--text-muted);">Remplissez les informations de votre cours</p>
      </div>

      @if (error()) { <div class="alert alert-error" style="margin-bottom: 24px;">{{ error() }}</div> }
      @if (success()) { <div class="alert alert-success" style="margin-bottom: 24px;">{{ success() }}</div> }

      <div class="create-layout">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="create-form card">
          <div class="form-section">
            <h3>Informations générales</h3>
            <div class="form-group">
              <label class="form-label">Titre du cours *</label>
              <input type="text" formControlName="title" class="form-control" placeholder="Ex: Spring Boot de A à Z" />
              @if (f['title'].invalid && f['title'].touched) {
                <span class="form-error">Titre requis (max 200 caractères)</span>
              }
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-control" rows="5"
                        placeholder="Décrivez votre cours : objectifs, prérequis, ce que les étudiants vont apprendre..."></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Niveau</label>
                <select formControlName="level" class="form-control">
                  <option value="BEGINNER">Débutant</option>
                  <option value="INTERMEDIATE">Intermédiaire</option>
                  <option value="ADVANCED">Avancé</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Langue</label>
                <select formControlName="language" class="form-control">
                  <option value="Français">Français</option>
                  <option value="Arabe">Arabe</option>
                  <option value="Anglais">Anglais</option>
                </select>
              </div>
            </div>
          </div>

          <div class="divider"></div>

          <div class="form-section">
            <h3>Tarification & Publication</h3>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prix (DT) — 0 = Gratuit</label>
                <input type="number" formControlName="price" class="form-control" min="0" step="0.01" placeholder="0.00" />
              </div>
              <div class="form-group">
                <label class="form-label">URL de la vignette</label>
                <input type="url" formControlName="thumbnailUrl" class="form-control"
                       placeholder="https://..." />
              </div>
            </div>

            <div class="publish-toggle">
              <label class="toggle-label">
                <input type="checkbox" formControlName="isPublished" class="toggle-input" />
                <span class="toggle-switch"></span>
                <div>
                  <span style="font-weight: 500; color: var(--text-primary);">Publier immédiatement</span>
                  <small style="display: block; color: var(--text-muted); font-size: 12px;">
                    Si désactivé, le cours sera en brouillon
                  </small>
                </div>
              </label>
            </div>
          </div>

          <div class="form-actions">
            <a routerLink="/instructor" class="btn btn-ghost">Annuler</a>
            <button type="submit" class="btn btn-primary" [disabled]="loading() || form.invalid">
              @if (loading()) { <span class="btn-spinner"></span> Création... }
              @else { ✦ Créer le cours }
            </button>
          </div>
        </form>

        <div class="create-tips card">
          <h4>💡 Conseils</h4>
          <ul>
            <li>Un bon titre est clair et précis (50-70 caractères)</li>
            <li>La description doit expliquer ce que l'étudiant va apprendre</li>
            <li>Choisissez le bon niveau pour votre audience</li>
            <li>Une image de couverture augmente l'attractivité du cours</li>
            <li>Vous pourrez ajouter des modules après la création</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header-inner { margin-bottom: 36px; }
    .back-btn { display: inline-block; color: var(--text-muted); font-size: 14px; margin-bottom: 16px; transition: color 0.2s; }
    .back-btn:hover { color: var(--accent); }

    .create-layout { display: grid; grid-template-columns: 1fr 280px; gap: 24px; align-items: start; }
    .create-form { padding: 32px; }
    .form-section h3 { font-family: var(--font-display); font-size: 1.1rem; color: var(--text-primary); margin-bottom: 20px; }
    .form-section { display: flex; flex-direction: column; gap: 18px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    textarea.form-control { resize: vertical; min-height: 120px; }

    .publish-toggle { display: flex; align-items: center; }
    .toggle-label { display: flex; align-items: center; gap: 14px; cursor: pointer; }
    .toggle-input { display: none; }
    .toggle-switch {
      width: 48px; height: 26px; background: var(--bg-hover); border: 1px solid var(--border);
      border-radius: 13px; position: relative; flex-shrink: 0; transition: background 0.2s;
    }
    .toggle-switch::after {
      content: ''; position: absolute; width: 20px; height: 20px;
      background: var(--text-muted); border-radius: 50%;
      top: 2px; left: 2px; transition: all 0.2s;
    }
    .toggle-input:checked + .toggle-switch { background: var(--accent-dim); border-color: var(--accent); }
    .toggle-input:checked + .toggle-switch::after { left: 24px; background: var(--accent); }

    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }

    .btn-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(0,0,0,0.3); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; }

    .create-tips { padding: 24px; }
    .create-tips h4 { font-size: 15px; color: var(--text-primary); margin-bottom: 16px; }
    .create-tips ul { list-style: none; display: flex; flex-direction: column; gap: 12px; }
    .create-tips li { font-size: 13px; color: var(--text-muted); padding-left: 12px; position: relative; line-height: 1.5; }
    .create-tips li::before { content: '→'; position: absolute; left: 0; color: var(--accent); }

    @media (max-width: 900px) { .create-layout { grid-template-columns: 1fr; } .form-row { grid-template-columns: 1fr; } }
  `]
})
export class CourseCreateComponent {
  private fb            = inject(FormBuilder);
  private courseService = inject(CourseService);
  private router        = inject(Router);

  loading = signal(false);
  error   = signal('');
  success = signal('');

  form = this.fb.group({
    title:        ['', [Validators.required, Validators.maxLength(200)]],
    description:  [''],
    price:        [0, [Validators.min(0)]],
    level:        ['BEGINNER'],
    language:     ['Français'],
    thumbnailUrl: [''],
    isPublished:  [false]
  });

  get f() { return this.form.controls; }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');

    this.courseService.createCourse(this.form.value as any).subscribe({
      next: (res) => {
        this.success.set('Cours créé avec succès !');
        setTimeout(() => this.router.navigate(['/courses', res.data.id]), 1500);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la création');
        this.loading.set(false);
      }
    });
  }
}
