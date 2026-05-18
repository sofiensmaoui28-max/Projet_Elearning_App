import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-page">
      <div class="auth-left">
        <div class="auth-brand">
          <span class="logo-icon">✦</span>
          <h1>EduPlatform</h1>
          <p>La plateforme d'apprentissage en ligne pour les etudiants et instructeurs.</p>
        </div>
        <div class="auth-stats">
          <div class="stat"><span class="stat-num">500+</span><span class="stat-label">Cours</span></div>
          <div class="stat"><span class="stat-num">10k+</span><span class="stat-label">Etudiants</span></div>
          <div class="stat"><span class="stat-num">200+</span><span class="stat-label">Instructeurs</span></div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card">
          <div class="auth-header">
            <h2>Bon retour 👋</h2>
            <p>Connectez-vous a votre compte</p>
          </div>

          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" formControlName="email" class="form-control"
                     placeholder="votre@email.com"
                     [class.error]="f['email'].invalid && f['email'].touched" />
              @if (f['email'].invalid && f['email'].touched) {
                <span class="form-error">Email invalide</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Mot de passe</label>
              <div class="input-pw">
                <input [type]="showPw() ? 'text' : 'password'" formControlName="password"
                       class="form-control" placeholder="••••••••"
                       [class.error]="f['password'].invalid && f['password'].touched" />
                <button type="button" class="pw-toggle" (click)="showPw.set(!showPw())">
                  {{ showPw() ? '🙈' : '👁' }}
                </button>
              </div>
              @if (f['password'].invalid && f['password'].touched) {
                <span class="form-error">Mot de passe requis</span>
              }
            </div>

            <button type="submit" class="btn btn-primary btn-full btn-lg"
                    [disabled]="loading() || form.invalid">
              @if (loading()) { <span class="btn-spinner"></span> Connexion... }
              @else { Se connecter }
            </button>
          </form>

          <div class="auth-footer">
            <p>Pas encore de compte ?
              <a routerLink="/register">Créer un compte</a>
            </p>
          </div>

          <div class="demo-accounts">
            <p class="demo-title">Comptes de démonstration :</p>
            <div class="demo-btns">
              <button class="demo-btn" (click)="fillDemo('student')">👨‍🎓 Étudiant</button>
              <button class="demo-btn" (click)="fillDemo('instructor')">👨‍🏫 Instructeur</button>
              <button class="demo-btn" (click)="fillDemo('admin')">⚙️ Admin</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    /* Left */
    .auth-left {
      background: linear-gradient(135deg, #0d0d0f 0%, #1a1508 50%, #0d0d0f 100%);
      border-right: 1px solid var(--border-accent);
      display: flex; flex-direction: column;
      justify-content: center; padding: 60px;
      position: relative; overflow: hidden;
    }
    .auth-left::before {
      content: '✦';
      position: absolute; font-size: 400px; opacity: 0.03;
      color: var(--accent); top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      font-family: var(--font-display);
    }
    .auth-brand { position: relative; }
    .auth-brand .logo-icon { font-size: 36px; color: var(--accent); display: block; margin-bottom: 16px; }
    .auth-brand h1 { font-family: var(--font-display); font-size: 2.8rem; color: var(--text-primary); margin-bottom: 16px; }
    .auth-brand p { color: var(--text-secondary); font-size: 16px; max-width: 360px; line-height: 1.7; }

    .auth-stats { display: flex; gap: 40px; margin-top: 60px; position: relative; }
    .stat { display: flex; flex-direction: column; gap: 4px; }
    .stat-num { font-family: var(--font-display); font-size: 2rem; color: var(--accent); font-weight: 700; }
    .stat-label { font-size: 13px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }

    /* Right */
    .auth-right {
      display: flex; align-items: center; justify-content: center;
      padding: 40px 60px;
      background: var(--bg-primary);
    }
    .auth-card { width: 100%; max-width: 420px; animation: fadeUp 0.5s ease; }

    .auth-header { margin-bottom: 32px; }
    .auth-header h2 { font-size: 2rem; color: var(--text-primary); margin-bottom: 8px; }
    .auth-header p  { color: var(--text-muted); }

    .auth-form { display: flex; flex-direction: column; gap: 20px; margin-bottom: 24px; }

    .input-pw { position: relative; }
    .input-pw .form-control { padding-right: 48px; }
    .pw-toggle {
      position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; font-size: 16px; padding: 4px;
    }
    .form-control.error { border-color: var(--error); }

    .btn-spinner {
      display: inline-block; width: 16px; height: 16px;
      border: 2px solid rgba(0,0,0,0.2); border-top-color: #000;
      border-radius: 50%; animation: spin 0.7s linear infinite;
    }

    .auth-footer { text-align: center; color: var(--text-muted); font-size: 14px; margin-bottom: 24px; }
    .auth-footer a { color: var(--accent); font-weight: 500; }

    .demo-accounts {
      padding: 16px; background: var(--bg-secondary);
      border: 1px solid var(--border); border-radius: var(--radius-sm);
    }
    .demo-title { font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; }
    .demo-btns  { display: flex; gap: 8px; flex-wrap: wrap; }
    .demo-btn {
      flex: 1; padding: 8px; background: var(--bg-hover);
      border: 1px solid var(--border); border-radius: var(--radius-sm);
      color: var(--text-secondary); font-size: 12px; cursor: pointer;
      transition: all 0.2s; font-family: var(--font-body);
    }
    .demo-btn:hover { border-color: var(--border-accent); color: var(--accent); }

    @media (max-width: 768px) {
      .auth-page { grid-template-columns: 1fr; }
      .auth-left  { display: none; }
      .auth-right { padding: 40px 24px; }
    }
  `]
})
export class LoginComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);
private router = inject(Router);

  loading = signal(false);
  error   = signal('');
  showPw  = signal(false);

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  get f() { return this.form.controls; }

  fillDemo(role: 'student' | 'instructor' | 'admin') {
    const accounts = {
      student:    { email: 'med@elearning.com',   password: 'Admin123!' },
      instructor: { email: 'ali@elearning.com',   password: 'Admin123!' },
      admin:      { email: 'admin@elearning.com', password: 'Admin123!' }
    };
    this.form.patchValue(accounts[role]);
  }

onSubmit() {
  if (this.form.invalid) { this.form.markAllAsTouched(); return; }
  this.loading.set(true);
  this.error.set('');

  this.auth.login(this.form.value as any).subscribe({
    next: () => {
      this.loading.set(false);
      this.router.navigate(['/dashboard']);
    },
    error: (err) => {
      this.error.set(err.error?.message || 'Email ou mot de passe incorrect');
      this.loading.set(false);
    }
  });
}
}
