import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../services/loading.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-loading-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="loading$ | async"
      class="fixed top-0 left-0 right-0 z-[100] h-1"
    >
      <div class="h-full bg-blue-600 rounded-r-full animate-loading-bar shadow-lg shadow-blue-500/50"></div>
    </div>
  `,
  styles: [`
    @keyframes loadingBar {
      0% { width: 0%; }
      20% { width: 30%; }
      50% { width: 60%; }
      80% { width: 85%; }
      100% { width: 95%; }
    }
    .animate-loading-bar {
      animation: loadingBar 2s ease-in-out infinite;
    }
  `],
})
export class LoadingBarComponent {
  loading$: Observable<boolean>;

  constructor(private loadingService: LoadingService) {
    this.loading$ = this.loadingService.loading$;
  }
}
