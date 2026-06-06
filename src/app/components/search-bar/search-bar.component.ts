import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relative w-full max-w-xl mx-auto">
      <div class="relative group">
        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg class="w-5 h-5 text-blue-300/40 group-focus-within:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </div>
        <input
          id="city-search"
          type="text"
          [(ngModel)]="searchTerm"
          (input)="onSearchInput()"
          (keydown.enter)="onEnter()"
          placeholder="Search for a city..."
          class="w-full pl-12 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-blue-200/30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 focus:bg-white/[0.07] transition-all duration-300 text-sm"
          autocomplete="off"
        />
        <div class="absolute inset-y-0 right-0 pr-4 flex items-center" *ngIf="searchTerm">
          <button
            (click)="clearSearch()"
            class="p-1 rounded-lg text-blue-300/40 hover:text-white hover:bg-white/10 transition-all"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      <p class="mt-2 text-xs text-blue-200/20 text-center">Type a city name and press Enter, or wait for auto-search</p>
    </div>
  `,
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @Output() citySearch = new EventEmitter<string>();

  searchTerm = '';
  private searchSubject = new Subject<string>();
  private subscription!: Subscription;

  ngOnInit(): void {
    this.subscription = this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter((term) => term.trim().length >= 2)
      )
      .subscribe((term) => {
        this.citySearch.emit(term.trim());
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onSearchInput(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onEnter(): void {
    if (this.searchTerm.trim().length >= 2) {
      this.citySearch.emit(this.searchTerm.trim());
    }
  }

  clearSearch(): void {
    this.searchTerm = '';
  }
}
