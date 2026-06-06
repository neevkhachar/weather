import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header.component';
import { Observable } from 'rxjs';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { CurrentWeatherComponent } from '../current-weather/current-weather.component';
import { ForecastComponent } from '../forecast/forecast.component';
import { AveragesComponent } from '../averages/averages.component';
import { LoadingBarComponent } from '../loading-bar/loading-bar.component';
import { ErrorRetryComponent } from '../error-retry/error-retry.component';
import { WeatherStateService } from '../../services/weather-state.service';
import { WeatherService } from '../../services/weather.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    SearchBarComponent,
    CurrentWeatherComponent,
    ForecastComponent,
    AveragesComponent,
    LoadingBarComponent,
    ErrorRetryComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  error$: Observable<string | null>;

  constructor(
    private weatherState: WeatherStateService,
    private weatherService: WeatherService
  ) {
    this.error$ = this.weatherState.error$;
  }

  ngOnInit(): void {
    this.initializeLocation();
  }

  onCitySearch(city: string): void {
    this.weatherState.loadWeatherForCity(city);
  }

  onRetry(): void {
    this.weatherState.retry();
  }

  private initializeLocation(): void {
    // Try to get user's current location
    this.weatherService.getCurrentPosition().subscribe({
      next: (coords) => {
        this.weatherState.loadWeatherByCoords(coords.latitude, coords.longitude);
      },
      error: () => {
        // Fall back to default city
        this.weatherState.loadWeatherForCity(environment.defaultCity);
      },
    });
  }
}
