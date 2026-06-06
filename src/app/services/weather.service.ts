import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  OWMCurrentResponse,
  OWMForecastResponse,
  CurrentWeather,
  DailyForecast,
  mapCurrentWeather,
  mapForecastToDays,
} from '../models/weather.models';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private baseUrl = environment.openWeatherMapBaseUrl;
  private apiKey = environment.openWeatherMapApiKey;

  constructor(private http: HttpClient) {}

  getCurrentWeather(city: string): Observable<CurrentWeather> {
    const params = new HttpParams()
      .set('q', city)
      .set('units', 'metric')
      .set('appid', this.apiKey);

    return this.http.get<OWMCurrentResponse>(`${this.baseUrl}/weather`, { params }).pipe(
      map(mapCurrentWeather),
      catchError(this.handleError)
    );
  }

  getForecast(city: string): Observable<DailyForecast[]> {
    const params = new HttpParams()
      .set('q', city)
      .set('units', 'metric')
      .set('appid', this.apiKey);

    return this.http.get<OWMForecastResponse>(`${this.baseUrl}/forecast`, { params }).pipe(
      map(mapForecastToDays),
      catchError(this.handleError)
    );
  }

  getCurrentPosition(): Observable<GeolocationCoordinates> {
    return new Observable<GeolocationCoordinates>((observer) => {
      if (!navigator.geolocation) {
        observer.error('Geolocation not supported');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          observer.next(position.coords);
          observer.complete();
        },
        (error) => {
          observer.error(error);
        },
        { timeout: 10000, enableHighAccuracy: false }
      );
    });
  }

  getCurrentWeatherByCoords(lat: number, lon: number): Observable<CurrentWeather> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('units', 'metric')
      .set('appid', this.apiKey);

    return this.http.get<OWMCurrentResponse>(`${this.baseUrl}/weather`, { params }).pipe(
      map(mapCurrentWeather),
      catchError(this.handleError)
    );
  }

  getForecastByCoords(lat: number, lon: number): Observable<DailyForecast[]> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('units', 'metric')
      .set('appid', this.apiKey);

    return this.http.get<OWMForecastResponse>(`${this.baseUrl}/forecast`, { params }).pipe(
      map(mapForecastToDays),
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    let message = 'An unexpected error occurred';
    if (error.status === 404) {
      message = 'City not found. Please check the city name and try again.';
    } else if (error.status === 401) {
      message = 'Invalid API key. Please check your OpenWeatherMap API key.';
    } else if (error.status === 429) {
      message = 'Too many requests. Please wait a moment and try again.';
    } else if (error.status === 0) {
      message = 'Network error. Please check your internet connection.';
    }
    return throwError(() => new Error(message));
  }
}
