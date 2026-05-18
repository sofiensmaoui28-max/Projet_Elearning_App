import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-page">
      <div class="auth-left">
        <div class="auth-brand">
          <span class="logo-icon">✦</span>
          <h1>Rejoignez-nous</h1>
          <p>Créez votre compte et commencez votre parcours d'apprentissage dès aujourd'hui.</p>
        </div>
        <div class="features">
          <div class="feature">✓ Accès illimité aux cours gratuits</div>
          <div class="feature">✓ Suivi de progression personnalisé</div>
          <div class="feature">✓ Certificats de réussite</div>
          <div class="feature">✓ Instructeurs experts certifiés</div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card">
          <div class="auth-header">
            <h2>Créer un compte</h2>
            <p>Remplissez le formulaire ci-dessous</p>
          </div>

          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }
          @if (success()) {
            <div class="alert alert-success">{{ success() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prénom</label>
                <input type="text" formControlName="firstName" class="form-control"
                       placeholder="Mohamed" [class.error]="f['firstName'].invalid && f['firstName'].touched"/>
                @if (f['firstName'].invalid && f['firstName'].touched) {
                  <span class="form-error">Requis</span>
                }
              </div>
              <div class="form-group">
                <label class="form-label">Nom</label>
                <input type="text" formControlName="lastName" class="form-control"
                       placeholder="Karoui" [class.error]="f['lastName'].invalid && f['lastName'].touched"/>
                @if (f['lastName'].invalid && f['lastName'].touched) {
                  <span class="form-error">Requis</span>
                }
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Nom d'utilisateur</label>
              <input type="text" formControlName="username" class="form-control"
                     placeholder="med_karoui" [class.error]="f['username'].invalid && f['username'].touched"/>
              @if (f['username'].invalid && f['username'].touched) {
                <span class="form-error">Minimum 3 caractères</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" formControlName="email" class="form-control"
                     placeholder="votre@email.com" [class.error]="f['email'].invalid && f['email'].touched"/>
              @if (f['email'].invalid && f['email'].touched) {
                <span class="form-error">Email invalide</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Mot de passe</label>
              <input type="password" formControlName="password" class="form-control"
                     placeholder="Minimum 6 caractères" [class.error]="f['password'].invalid && f['password'].touched"/>
              @if (f['password'].invalid && f['password'].touched) {
                <span class="form-error">Minimum 6 caractères</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Je suis</label>
              <div class="role-selector">
                <label class="role-option" [class.selected]="form.get('role')?.value === 'STUDENT'">
                  <input type="radio" formControlName="role" value="STUDENT" />
                  <span>👨‍🎓 Étudiant</span>
                  <small>J'apprends de nouvelles compétences</small>
                </label>
                <label class="role-option" [class.selected]="form.get('role')?.value === 'INSTRUCTOR'">
                  <input type="radio" formControlName="role" value="INSTRUCTOR" />
                  <span>👨‍🏫 Instructeur</span>
                  <small>Je crée et partage des cours</small>
                </label>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-full btn-lg" [disabled]="loading() || form.invalid">
              @if (loading()) { <span class="btn-spinner"></span> Création... }
              @else { Créer mon compte }
            </button>
          </form>

          <div class="auth-footer">
            <p>Déjà un compte ? <a routerLink="/login">Se connecter</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; }

    .auth-left {
      background: linear-gradient(135deg, #0d0d0f 0%, #1a1508 50%, #0d0d0f 100%);
      border-right: 1px solid var(--border-accent);
      display: flex; flex-direction: column;
      justify-content: center; padding: 60px;
      position: relative; overflow: hidden;
    }
    .auth-left::before {
      content: '✦'; position: absolute; font-size: 400px; opacity: 0.03;
      color: var(--accent); top: 50%; left: 50%; transform: translate(-50%, -50%);
    }
    .auth-brand { position: relative; margin-bottom: 48px; }
    .auth-brand .logo-icon { font-size: 36px; color: var(--accent); display: block; margin-bottom: 16px; }
    .auth-brand h1 { font-family: var(--font-display); font-size: 2.8rem; color: var(--text-primary); margin-bottom: 16px; }
    .auth-brand p  { color: var(--text-secondary); font-size: 16px; max-width: 360px; line-height: 1.7; }

    .features { display: flex; flex-direction: column; gap: 16px; position: relative; }
    .feature {
      display: flex; align-items: center; gap: 12px;
      color: var(--text-secondary); font-size: 15px;
    }

    .auth-right {
      display: flex; align-items: center; justify-content: center;
      padding: 40px 60px; background: var(--bg-primary); overflow-y: auto;
    }
    .auth-card { width: 100%; max-width: 460px; animation: fadeUp 0.5s ease; }
    .auth-header { margin-bottom: 28px; }
    .auth-header h2 { font-size: 2rem; color: var(--text-primary); margin-bottom: 8px; }
    .auth-header p  { color: var(--text-muted); }

    .auth-form { display: flex; flex-direction: column; gap: 18px; margin-bottom: 24px; }
    .form-row  { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-control.error { border-color: var(--error); }

    .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .role-option {
      display: flex; flex-direction: column; gap: 4px;
      padding: 14px; border: 1px solid var(--border);
      border-radius: var(--radius-sm); cursor: pointer;
      transition: all 0.2s; position: relative;
    }
    .role-option input { position: absolute; opacity: 0; }
    .role-option.selected { border-color: var(--accent); background: var(--accent-dim); }
    .role-option span  { font-size: 14px; font-weight: 500; color: var(--text-primary); }
    .role-option small { font-size: 12px; color: var(--text-muted); }

    .btn-spinner {
      display: inline-block; width: 16px; height: 16px;
      border: 2px solid rgba(0,0,0,0.2); border-top-color: #000;
      border-radius: 50%; animation: spin 0.7s linear infinite;
    }

    .auth-footer { text-align: center; color: var(--text-muted); font-size: 14px; }
    .auth-footer a { color: var(--accent); font-weight: 500; }

    @media (max-width: 768px) {
      .auth-page { grid-template-columns: 1fr; }
      .auth-left { display: none; }
      .auth-right { padding: 40px 24px; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class RegisterComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);
private router = inject(Router);

  loading = signal(false);
  error   = signal('');
  success = signal('');

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName:  ['', Validators.required],
    username:  ['', [Validators.required, Validators.minLength(3)]],
    email:     ['', [Validators.required, Validators.email]],
    password:  ['', [Validators.required, Validators.minLength(6)]],
    role:      ['STUDENT']
  });

  get f() { return this.form.controls; }

  onSubmit() {
  if (this.form.invalid) { this.form.markAllAsTouched(); return; }
  this.loading.set(true);
  this.error.set('');

  this.auth.register(this.form.value as any).subscribe({
    next: () => {
      this.loading.set(false);
      this.success.set('Compte créé avec succès !');
      setTimeout(() => this.router.navigate(['/dashboard']), 1000);
    },
    error: (err) => {
      this.error.set(err.error?.message || 'Erreur lors de la création du compte');
      this.loading.set(false);
    }
  });
}
}
