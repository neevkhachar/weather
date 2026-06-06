import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { WeatherService } from './weather.service';
import {
  WeatherState,
  CurrentWeather,
  DailyForecast,
  ForecastAverages,
  calculateAverages,
} from '../models/weather.models';
import { environment } from '../../environments/environment';

const INITIAL_STATE: WeatherState = {
  currentWeather: null,
  forecast: [],
  averages: null,
  loading: false,
  error: null,
  city: environment.defaultCity,
};

@Injectable({
  providedIn: 'root',
})
export class WeatherStateService {
  private stateSubject = new BehaviorSubject<WeatherState>(INITIAL_STATE);
  public state$: Observable<WeatherState> = this.stateSubject.asObservable();

  // Derived selectors
  public currentWeather$: Observable<CurrentWeather | null> = this.state$.pipe(
    map((s) => s.currentWeather)
  );
  public forecast$: Observable<DailyForecast[]> = this.state$.pipe(map((s) => s.forecast));
  public averages$: Observable<ForecastAverages | null> = this.state$.pipe(map((s) => s.averages));
  public loading$: Observable<boolean> = this.state$.pipe(map((s) => s.loading));
  public error$: Observable<string | null> = this.state$.pipe(map((s) => s.error));
  public city$: Observable<string> = this.state$.pipe(map((s) => s.city));

  constructor(private weatherService: WeatherService) {}

  loadWeatherForCity(city: string): void {
    this.updateState({ loading: true, error: null, city });

    forkJoin({
      current: this.weatherService.getCurrentWeather(city),
      forecast: this.weatherService.getForecast(city),
    })
      .pipe(
        tap(({ current, forecast }) => {
          const averages = calculateAverages(forecast);
          this.updateState({
            currentWeather: current,
            forecast,
            averages,
            loading: false,
            error: null,
            city: current.city,
          });
        }),
        catchError((error) => {
          this.updateState({
            loading: false,
            error: error.message || 'Failed to load weather data',
          });
          return of(null);
        })
      )
      .subscribe();
  }

  loadWeatherByCoords(lat: number, lon: number): void {
    this.updateState({ loading: true, error: null });

    forkJoin({
      current: this.weatherService.getCurrentWeatherByCoords(lat, lon),
      forecast: this.weatherService.getForecastByCoords(lat, lon),
    })
      .pipe(
        tap(({ current, forecast }) => {
          const averages = calculateAverages(forecast);
          this.updateState({
            currentWeather: current,
            forecast,
            averages,
            loading: false,
            error: null,
            city: current.city,
          });
        }),
        catchError((error) => {
          this.updateState({
            loading: false,
            error: error.message || 'Failed to load weather data',
          });
          return of(null);
        })
      )
      .subscribe();
  }

  retry(): void {
    const currentCity = this.stateSubject.getValue().city;
    this.loadWeatherForCity(currentCity);
  }

  clearError(): void {
    this.updateState({ error: null });
  }

  private updateState(partial: Partial<WeatherState>): void {
    this.stateSubject.next({
      ...this.stateSubject.getValue(),
      ...partial,
    });
  }
}
