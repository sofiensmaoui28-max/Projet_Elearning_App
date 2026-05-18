import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModuleService } from '../../../core/services/module.service';
import { CourseService } from '../../../core/services/course.service';
import { AuthService } from '../../../core/services/auth.service';
import { CourseModule, Course } from '../../../core/models/models';

@Component({
  selector: 'app-manage-modules',
  standalone: true,
  imports: [RouterLink, CommonModule, ReactiveFormsModule],
  template: `
    <div class="container section">
      <!-- Header -->
      <div class="page-top">
        <a [routerLink]="['/instructor']" class="back-link">← Retour à mes cours</a>
        @if (course()) {
          <h1>{{ course()!.title }}</h1>
          <p>Gérez les modules de votre cours</p>
        }
      </div>

      @if (successMsg()) { <div class="alert alert-success">{{ successMsg() }}</div> }
      @if (errorMsg())   { <div class="alert alert-error">{{ errorMsg() }}</div> }

      <div class="manage-layout">
        <!-- Module list -->
        <div class="modules-panel">
          <div class="panel-header">
            <h3>Modules ({{ modules().length }})</h3>
          </div>

          @if (loading()) {
            <div class="flex-center" style="height:200px"><div class="spinner"></div></div>
          } @else if (modules().length === 0) {
            <div class="empty-modules">
              <span>📦</span>
              <p>Aucun module. Ajoutez votre premier module ci-contre.</p>
            </div>
          } @else {
            <div class="module-list">
              @for (mod of modules(); track mod.id; let i = $index) {
                <div class="module-item card" [class.editing]="editingId() === mod.id">
                  <div class="module-drag">⠿</div>
                  <div class="module-badge">{{ i + 1 }}</div>
                  <div class="module-content">
                    <div class="module-header-row">
                      <span class="type-icon">{{ typeIcon(mod.contentType) }}</span>
                      <span class="mod-title">{{ mod.title }}</span>
                      @if (mod.isFreePreview) { <span class="free-chip">Aperçu</span> }
                    </div>
                    <div class="module-meta-row">
                      <span>{{ mod.contentType }}</span>
                      @if (mod.durationMinutes > 0) { <span>⏱ {{ mod.durationMinutes }} min</span> }
                      @if (mod.contentUrl) { <span class="has-url">🔗 URL</span> }
                    </div>
                  </div>
                  <div class="module-actions">
                    <button class="btn btn-ghost btn-sm" (click)="startEdit(mod)">✏️</button>
                    <button class="btn btn-danger btn-sm" (click)="deleteModule(mod)">🗑</button>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Form panel -->
        <div class="form-panel card">
          <h3 style="color:var(--text-primary);margin-bottom:20px">
            {{ editingId() ? '✏️ Modifier le module' : '➕ Nouveau module' }}
          </h3>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" style="display:flex;flex-direction:column;gap:16px">
            <div class="form-group">
              <label class="form-label">Titre *</label>
              <input type="text" formControlName="title" class="form-control" placeholder="Titre du module" />
              @if (f['title'].invalid && f['title'].touched) {
                <span class="form-error">Titre requis</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-control" rows="3" placeholder="Description du module..."></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Type de contenu</label>
              <select formControlName="contentType" class="form-control">
                <option value="VIDEO">🎬 Vidéo</option>
                <option value="PDF">📄 PDF</option>
                <option value="ARTICLE">📝 Article</option>
                <option value="QUIZ">❓ Quiz</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">URL du contenu</label>
              <input type="url" formControlName="contentUrl" class="form-control" placeholder="https://..." />
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Durée (minutes)</label>
                <input type="number" formControlName="durationMinutes" class="form-control" min="0" placeholder="0" />
              </div>
              <div class="form-group">
                <label class="form-label">Ordre</label>
                <input type="number" formControlName="orderIndex" class="form-control" min="1" placeholder="1" />
              </div>
            </div>

            <label class="toggle-row">
              <input type="checkbox" formControlName="isFreePreview" />
              <span class="toggle-box"></span>
              <span style="font-size:14px;color:var(--text-secondary)">Aperçu gratuit (visible sans inscription)</span>
            </label>

            <div class="form-actions">
              @if (editingId()) {
                <button type="button" class="btn btn-ghost" (click)="cancelEdit()">Annuler</button>
              }
              <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
                @if (saving()) { <span class="btn-spinner"></span> }
                {{ editingId() ? 'Mettre à jour' : 'Ajouter le module' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-top { margin-bottom: 32px; }
    .back-link { display: inline-block; color: var(--text-muted); font-size: 13px; margin-bottom: 12px; transition: color 0.2s; }
    .back-link:hover { color: var(--accent); }
    .page-top h1 { color: var(--text-primary); margin-bottom: 4px; font-size: 1.8rem; }
    .page-top p  { color: var(--text-muted); }

    .alert { margin-bottom: 20px; }

    .manage-layout { display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start; }

    /* Modules panel */
    .modules-panel { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden; }
    .panel-header { padding: 16px 20px; border-bottom: 1px solid var(--border); }
    .panel-header h3 { font-size: 15px; color: var(--text-primary); font-family: var(--font-display); }

    .empty-modules { padding: 48px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .empty-modules span { font-size: 40px; }
    .empty-modules p { color: var(--text-muted); font-size: 14px; }

    .module-list { display: flex; flex-direction: column; }
    .module-item {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 16px; border-radius: 0; border: none;
      border-bottom: 1px solid var(--border);
      transition: background 0.2s;
    }
    .module-item:last-child { border-bottom: none; }
    .module-item:hover { background: var(--bg-hover); transform: none; box-shadow: none; }
    .module-item.editing { background: var(--accent-dim); border-left: 3px solid var(--accent); }

    .module-drag { color: var(--text-muted); cursor: grab; font-size: 16px; flex-shrink: 0; }
    .module-badge {
      width: 26px; height: 26px; border-radius: 50%;
      background: var(--bg-hover); border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 600; color: var(--text-muted);
      flex-shrink: 0;
    }
    .module-content { flex: 1; min-width: 0; }
    .module-header-row { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    .type-icon { font-size: 14px; }
    .mod-title { font-size: 14px; font-weight: 500; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .free-chip { padding: 1px 7px; border-radius: 20px; background: var(--accent-dim); color: var(--accent); font-size: 10px; font-weight: 600; white-space: nowrap; }
    .module-meta-row { display: flex; gap: 10px; font-size: 11px; color: var(--text-muted); }
    .has-url { color: var(--info); }
    .module-actions { display: flex; gap: 6px; flex-shrink: 0; }

    /* Form panel */
    .form-panel { padding: 24px; position: sticky; top: 90px; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    .toggle-row { display: flex; align-items: center; gap: 10px; cursor: pointer; }
    .toggle-row input { display: none; }
    .toggle-box {
      width: 40px; height: 22px; background: var(--bg-hover); border: 1px solid var(--border);
      border-radius: 11px; position: relative; flex-shrink: 0; transition: background 0.2s;
    }
    .toggle-box::after { content: ''; position: absolute; width: 16px; height: 16px; background: var(--text-muted); border-radius: 50%; top: 2px; left: 2px; transition: all 0.2s; }
    .toggle-row input:checked + .toggle-box { background: var(--accent-dim); border-color: var(--accent); }
    .toggle-row input:checked + .toggle-box::after { left: 20px; background: var(--accent); }

    .form-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 4px; }
    .btn-spinner { display: inline-block; width: 13px; height: 13px; border: 2px solid rgba(0,0,0,0.3); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 4px; }

    textarea.form-control { resize: vertical; min-height: 80px; }

    @media (max-width: 900px) { .manage-layout { grid-template-columns: 1fr; } .form-panel { position: static; } }
  `]
})
export class ManageModulesComponent implements OnInit {
  private route         = inject(ActivatedRoute);
  private fb            = inject(FormBuilder);
  private moduleService = inject(ModuleService);
  private courseService = inject(CourseService);
  private auth          = inject(AuthService);

  course     = signal<Course | null>(null);
  modules    = signal<CourseModule[]>([]);
  loading    = signal(true);
  saving     = signal(false);
  editingId  = signal<number | null>(null);
  successMsg = signal('');
  errorMsg   = signal('');

  form = this.fb.group({
    title:           ['', Validators.required],
    description:     [''],
    contentType:     ['VIDEO'],
    contentUrl:      [''],
    durationMinutes: [0],
    orderIndex:      [1],
    isFreePreview:   [false]
  });

  get f() { return this.form.controls; }
  get courseId(): number { return Number(this.route.snapshot.paramMap.get('courseId')); }

  ngOnInit() {
    this.courseService.getCourseById(this.courseId).subscribe({
      next: res => this.course.set(res.data)
    });
    this.loadModules();
  }

  loadModules() {
    this.loading.set(true);
    this.moduleService.getModulesByCourse(this.courseId).subscribe({
      next: res => { this.modules.set(res.data ?? []); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.clearMessages();

    const req = this.form.value as any;
    const obs = this.editingId()
      ? this.moduleService.updateModule(this.editingId()!, req)
      : this.moduleService.createModule(this.courseId, req);

    obs.subscribe({
      next: () => {
        this.successMsg.set(this.editingId() ? 'Module mis à jour !' : 'Module ajouté !');
        this.saving.set(false);
        this.cancelEdit();
        this.loadModules();
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: err => {
        this.errorMsg.set(err.error?.message || 'Erreur');
        this.saving.set(false);
      }
    });
  }

  startEdit(mod: CourseModule) {
    this.editingId.set(mod.id);
    this.form.patchValue({
      title: mod.title, description: mod.description,
      contentType: mod.contentType, contentUrl: mod.contentUrl,
      durationMinutes: mod.durationMinutes, orderIndex: mod.orderIndex,
      isFreePreview: mod.isFreePreview
    });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset({ contentType: 'VIDEO', durationMinutes: 0, orderIndex: 1, isFreePreview: false });
  }

  deleteModule(mod: CourseModule) {
    if (!confirm(`Supprimer "${mod.title}" ?`)) return;
    this.moduleService.deleteModule(mod.id).subscribe({
      next: () => {
        this.successMsg.set('Module supprimé !');
        this.loadModules();
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: err => this.errorMsg.set(err.error?.message || 'Erreur')
    });
  }

  clearMessages() { this.successMsg.set(''); this.errorMsg.set(''); }
  typeIcon(type: string): string { return ({VIDEO:'🎬',PDF:'📄',ARTICLE:'📝',QUIZ:'❓'} as any)[type] ?? '📦'; }
}
