import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-retry',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="errorMessage"
      class="w-full max-w-xl mx-auto animate-fadeIn"
    >
      <div class="flex items-center gap-4 p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 backdrop-blur-sm">
        <div class="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-yellow-500/20">
          <svg class="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-yellow-300">Something went wrong</p>
          <p class="text-xs text-yellow-200/60 mt-0.5 truncate">{{ errorMessage }}</p>
        </div>
        <button
          (click)="onRetry()"
          class="flex-shrink-0 px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 text-sm font-medium rounded-xl border border-yellow-500/20 hover:border-yellow-500/30 transition-all duration-300 transform hover:scale-105 active:scale-95"
        >
          Retry
        </button>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fadeIn {
      animation: fadeIn 0.3s ease-out;
    }
  `],
})
export class ErrorRetryComponent {
  @Input() errorMessage: string | null = null;
  @Output() retry = new EventEmitter<void>();

  onRetry(): void {
    this.retry.emit();
  }
}
