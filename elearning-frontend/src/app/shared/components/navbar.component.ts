import { Component, inject, signal, HostListener,ElementRef } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled()">
      <div class="nav-inner">
        <a routerLink="/home" class="logo">
          <span class="logo-icon">✦</span>
          <span class="logo-text">EduPlatform</span>
        </a>

        <div class="nav-links hide-mobile">
          <a routerLink="/home"    routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Accueil</a>
          <a routerLink="/courses" routerLinkActive="active">Cours</a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            @if (auth.isInstructor() || auth.isAdmin()) {
              <a routerLink="/instructor" routerLinkActive="active">Mes Cours</a>
            }
          }
        </div>

        <div class="nav-actions">
          @if (!auth.isLoggedIn()) {
            <a routerLink="/login"    class="btn btn-ghost btn-sm hide-mobile">Connexion</a>
            <a routerLink="/register" class="btn btn-primary btn-sm">S'inscrire</a>
          } @else {
            <div class="user-menu" (click)="menuOpen.set(!menuOpen())">
              <div class="avatar">
                {{ auth.currentUser()?.firstName?.charAt(0) }}{{ auth.currentUser()?.lastName?.charAt(0) }}
              </div>
              <span class="hide-mobile user-name">{{ auth.currentUser()?.firstName }}</span>
              <span class="chevron">▾</span>
              @if (menuOpen()) {
                <div class="dropdown" (click)="$event.stopPropagation()">
                  <div class="dropdown-header">
                    <strong>{{ auth.currentUser()?.firstName }} {{ auth.currentUser()?.lastName }}</strong>
                    <small>{{ auth.currentUser()?.email }}</small>
                    <span class="badge badge-gold" style="margin-top:6px">{{ auth.currentUser()?.role }}</span>
                  </div>
                  <div class="divider"></div>
                  <a routerLink="/dashboard" class="dropdown-item" (click)="menuOpen.set(false)">
                    📊 Dashboard
                  </a>
                  @if (auth.isInstructor() || auth.isAdmin()) {
                    <a routerLink="/instructor" class="dropdown-item" (click)="menuOpen.set(false)">
                      🎓 Mes Cours
                    </a>
                  }
                  <div class="divider"></div>
                  <button class="dropdown-item danger" (click)="logout()">
                    🚪 Déconnexion
                  </button>
                </div>
              }
            </div>
          }

          <button class="burger hide-desktop" (click)="mobileOpen.set(!mobileOpen())">
            {{ mobileOpen() ? '✕' : '☰' }}
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      @if (mobileOpen()) {
        <div class="mobile-menu">
          <a routerLink="/home"      (click)="mobileOpen.set(false)">Accueil</a>
          <a routerLink="/courses"   (click)="mobileOpen.set(false)">Cours</a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/dashboard" (click)="mobileOpen.set(false)">Dashboard</a>
            @if (auth.isInstructor() || auth.isAdmin()) {
              <a routerLink="/instructor" (click)="mobileOpen.set(false)">Mes Cours</a>
            }
            <button class="btn btn-danger btn-sm btn-full" style="margin-top:8px" (click)="logout()">Déconnexion</button>
          } @else {
            <a routerLink="/login"    class="btn btn-outline btn-full" (click)="mobileOpen.set(false)">Connexion</a>
            <a routerLink="/register" class="btn btn-primary btn-full" (click)="mobileOpen.set(false)">S'inscrire</a>
          }
        </div>
      }
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky; top: 0; z-index: 100;
      background: rgba(13,13,15,0.85);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
      transition: all 0.3s ease;
    }
    .navbar.scrolled { border-bottom-color: var(--border-accent); box-shadow: var(--shadow-glow); }

    .nav-inner {
      max-width: 1200px; margin: 0 auto; padding: 0 24px;
      height: 70px; display: flex; align-items: center; justify-content: space-between;
    }

    .logo { display: flex; align-items: center; gap: 10px; }
    .logo-icon { font-size: 20px; color: var(--accent); }
    .logo-text { font-family: var(--font-display); font-size: 20px; font-weight: 700; color: var(--text-primary); }

    .nav-links { display: flex; align-items: center; gap: 32px; }
    .nav-links a { color: var(--text-secondary); font-size: 14px; font-weight: 500; transition: color 0.2s; }
    .nav-links a:hover, .nav-links a.active { color: var(--accent); }

    .nav-actions { display: flex; align-items: center; gap: 12px; }

    .user-menu {
      position: relative; display: flex; align-items: center; gap: 8px;
      cursor: pointer; padding: 6px 12px; border-radius: var(--radius-sm);
      transition: background 0.2s;
    }
    .user-menu:hover { background: var(--bg-hover); }

    .avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: var(--accent-dim); border: 1px solid var(--border-accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 600; color: var(--accent);
    }
    .user-name { font-size: 14px; font-weight: 500; color: var(--text-primary); }
    .chevron { font-size: 11px; color: var(--text-muted); }

    .dropdown {
      position: absolute; top: calc(100% + 8px); right: 0;
      min-width: 220px; background: var(--bg-card);
      border: 1px solid var(--border-accent); border-radius: var(--radius-md);
      padding: 8px; box-shadow: var(--shadow-card);
      animation: fadeUp 0.2s ease;
    }
    .dropdown-header { padding: 12px; display: flex; flex-direction: column; gap: 4px; }
    .dropdown-header strong { font-size: 14px; color: var(--text-primary); }
    .dropdown-header small  { font-size: 12px; color: var(--text-muted); }
    .dropdown-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: var(--radius-sm);
      font-size: 14px; color: var(--text-secondary);
      cursor: pointer; transition: all 0.2s;
      background: none; border: none; width: 100%; text-align: left;
      font-family: var(--font-body);
    }
    .dropdown-item:hover { background: var(--bg-hover); color: var(--text-primary); }
    .dropdown-item.danger:hover { background: rgba(248,113,113,0.1); color: var(--error); }

    .burger {
      background: none; border: none; color: var(--text-primary);
      font-size: 20px; cursor: pointer; padding: 8px;
    }
    .mobile-menu {
      display: flex; flex-direction: column; gap: 8px;
      padding: 16px 24px 24px; border-top: 1px solid var(--border);
      animation: fadeIn 0.2s ease;
    }
    .mobile-menu a { color: var(--text-secondary); padding: 10px 0; font-size: 15px; }

    .hide-mobile  { display: flex; }
    .hide-desktop { display: none; }

    @media (max-width: 768px) {
      .hide-mobile  { display: none !important; }
      .hide-desktop { display: flex !important; }
    }
  `]
})
export class NavbarComponent {
  auth      = inject(AuthService);
  scrolled  = signal(false);
  menuOpen  = signal(false);
  mobileOpen= signal(false);
  elRef      = inject(ElementRef);
  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 20); }

  @HostListener('document:click', ['$event'])
onDocumentClick(event: MouseEvent) {
  if (!this.elRef.nativeElement.contains(event.target)) {
    this.menuOpen.set(false);
  }
}
  logout() {
    this.menuOpen.set(false);
    this.mobileOpen.set(false);
    this.auth.logout();
  }
}
