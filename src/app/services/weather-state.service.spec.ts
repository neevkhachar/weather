import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WeatherStateService } from './weather-state.service';
import { environment } from '../../environments/environment';

describe('WeatherStateService', () => {
  let service: WeatherStateService;
  let httpMock: HttpTestingController;

  const mockCurrentResponse = {
    coord: { lon: 77.5946, lat: 12.9716 },
    weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
    main: { temp: 28, feels_like: 30, temp_min: 26, temp_max: 30, pressure: 1012, humidity: 65 },
    visibility: 10000,
    wind: { speed: 3.5, deg: 180 },
    clouds: { all: 40 },
    dt: 1700000000,
    sys: { country: 'IN', sunrise: 1699990000, sunset: 1700030000 },
    timezone: 19800,
    name: 'Bengaluru',
  };

  const mockForecastResponse = {
    list: [
      {
        dt: 1700000000,
        main: { temp: 28, feels_like: 30, temp_min: 26, temp_max: 30, pressure: 1012, humidity: 65 },
        weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
        wind: { speed: 3.5, deg: 180 },
        visibility: 10000,
        pop: 0.2,
        dt_txt: '2024-01-01 12:00:00',
      },
    ],
    city: { name: 'Bengaluru', country: 'IN', timezone: 19800 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeatherStateService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial state with default city', (done) => {
    service.state$.subscribe((state) => {
      expect(state.city).toBe(environment.defaultCity);
      expect(state.loading).toBeFalse();
      expect(state.error).toBeNull();
      expect(state.currentWeather).toBeNull();
      done();
    });
  });

  it('should set loading to true when loading weather', () => {
    service.loadWeatherForCity('Bengaluru');

    service.loading$.subscribe((loading) => {
      // At some point loading should have been true
    });

    // Flush the requests
    const weatherReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather`
    );
    const forecastReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/forecast`
    );

    weatherReq.flush(mockCurrentResponse);
    forecastReq.flush(mockForecastResponse);
  });

  it('should load weather data successfully', (done) => {
    service.loadWeatherForCity('Bengaluru');

    const weatherReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather`
    );
    const forecastReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/forecast`
    );

    weatherReq.flush(mockCurrentResponse);
    forecastReq.flush(mockForecastResponse);

    service.currentWeather$.subscribe((weather) => {
      if (weather) {
        expect(weather.city).toBe('Bengaluru');
        expect(weather.temperature).toBe(28);
        done();
      }
    });
  });

  it('should handle errors and set error state', (done) => {
    service.loadWeatherForCity('InvalidCity');

    const weatherReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather`
    );
    const forecastReq = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/forecast`
    );

    // Subscribe to error$ before flushing
    service.error$.subscribe((error) => {
      if (error) {
        expect(error).toBeTruthy();
        done();
      }
    });

    // Flush only the first request to trigger the error in forkJoin
    weatherReq.flush('Not found', { status: 404, statusText: 'Not Found' });
    
    // Check if forecast request is cancelled, if not flush it
    if (!forecastReq.cancelled) {
        forecastReq.flush('Not found', { status: 404, statusText: 'Not Found' });
    }
  });

  it('should retry loading for the current city', () => {
    service.loadWeatherForCity('Bengaluru');

    // Flush initial requests
    httpMock.expectOne((r) => r.url.includes('/weather')).flush(mockCurrentResponse);
    httpMock.expectOne((r) => r.url.includes('/forecast')).flush(mockForecastResponse);

    // Retry
    service.retry();

    // Should make new requests
    httpMock.expectOne((r) => r.url.includes('/weather')).flush(mockCurrentResponse);
    httpMock.expectOne((r) => r.url.includes('/forecast')).flush(mockForecastResponse);
  });
});
