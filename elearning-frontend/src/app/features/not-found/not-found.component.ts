import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="flex-center" style="min-height: 80vh; flex-direction: column; gap: 20px; text-align: center;">
      <div class="num">404</div>
      <h2 style="color: var(--text-primary);">Page introuvable</h2>
      <p style="color: var(--text-muted);">La page que vous cherchez n'existe pas ou a été déplacée.</p>
      <a routerLink="/home" class="btn btn-primary">Retour à l'accueil</a>
    </div>
  `,
  styles: [`
    .num {
      font-family: var(--font-display);
      font-size: 8rem; font-weight: 900;
      color: var(--accent); opacity: 0.3;
      line-height: 1;
    }
  `]
})
export class NotFoundComponent {}
