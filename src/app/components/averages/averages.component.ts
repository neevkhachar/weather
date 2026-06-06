import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherStateService } from '../../services/weather-state.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-averages',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Section Header -->
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
        <svg class="w-4 h-4 text-violet-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/>
        </svg>
        4-Day Averages
      </h3>
      <span *ngIf="averages$ | async as avg" class="text-xs text-blue-200/30">Based on {{ avg.days }} days of data</span>
    </div>

    <!-- Skeleton -->
    <div *ngIf="loading$ | async" class="animate-pulse grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div *ngFor="let i of [1,2,3,4]" class="h-28 rounded-2xl bg-white/5"></div>
    </div>

    <!-- Averages Cards -->
    <div *ngIf="(loading$ | async) === false && (averages$ | async) as avg" class="animate-slideUp">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <!-- Avg Temperature -->
        <div class="p-5 rounded-2xl bg-gradient-to-br from-orange-500/5 to-red-500/5 border border-orange-500/10 hover:border-orange-500/20 transition-all duration-300 group">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-xl bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
              <svg class="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 6.5 6.5 0 0012 2.25a6.5 6.5 0 003.362 2.964z"/>
              </svg>
            </div>
            <span class="text-xs text-blue-200/40 uppercase tracking-wider">Avg Temp</span>
          </div>
          <p class="text-3xl font-light text-white">{{ avg.avgTemp }}<span class="text-lg text-orange-300/40">°C</span></p>
        </div>

        <!-- Avg Humidity -->
        <div class="p-5 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-blue-500/5 border border-cyan-500/10 hover:border-cyan-500/20 transition-all duration-300 group">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
              <svg class="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9 9 0 01-3.15-17.46C9.77 2.28 12 6 12 6s2.23-3.72 3.15-2.46A9 9 0 0112 21z"/>
              </svg>
            </div>
            <span class="text-xs text-blue-200/40 uppercase tracking-wider">Avg Humidity</span>
          </div>
          <p class="text-3xl font-light text-white">{{ avg.avgHumidity }}<span class="text-lg text-cyan-300/40">%</span></p>
        </div>

        <!-- Avg Wind -->
        <div class="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 hover:border-emerald-500/20 transition-all duration-300 group">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
              <svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.59 4.59A2 2 0 1111 8H2m10.59 11.41A2 2 0 1014 16H2m15.73-8.27A2.5 2.5 0 1119.5 12H2"/>
              </svg>
            </div>
            <span class="text-xs text-blue-200/40 uppercase tracking-wider">Avg Wind</span>
          </div>
          <p class="text-3xl font-light text-white">{{ avg.avgWindSpeed }}<span class="text-lg text-emerald-300/40"> m/s</span></p>
        </div>

        <!-- Avg Pressure -->
        <div class="p-5 rounded-2xl bg-gradient-to-br from-violet-500/5 to-purple-500/5 border border-violet-500/10 hover:border-violet-500/20 transition-all duration-300 group">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center group-hover:bg-violet-500/20 transition-colors">
              <svg class="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 4h18M3 8h18M3 12h18M3 16h10"/>
              </svg>
            </div>
            <span class="text-xs text-blue-200/40 uppercase tracking-wider">Avg Pressure</span>
          </div>
          <p class="text-3xl font-light text-white">{{ avg.avgPressure }}<span class="text-lg text-violet-300/40"> hPa</span></p>
        </div>
      </div>
    </div>
  `,
})
export class AveragesComponent {
  averages$: Observable<any>;
  loading$: Observable<boolean>;

  constructor(private weatherState: WeatherStateService) {
    this.averages$ = this.weatherState.averages$;
    this.loading$ = this.weatherState.loading$;
  }
}
