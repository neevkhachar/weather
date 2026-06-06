import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { WeatherService } from './weather.service';
import { environment } from '../../environments/environment';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeatherService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch current weather for a city', () => {
    const mockResponse = {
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

    service.getCurrentWeather('Bengaluru').subscribe((weather) => {
      expect(weather.city).toBe('Bengaluru');
      expect(weather.temperature).toBe(28);
      expect(weather.humidity).toBe(65);
      expect(weather.description).toBe('scattered clouds');
    });

    const req = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather` && r.params.get('q') === 'Bengaluru'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch forecast for a city', () => {
    const mockItem = {
      dt: 1700000000,
      main: { temp: 28, feels_like: 30, temp_min: 26, temp_max: 30, pressure: 1012, humidity: 65 },
      weather: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
      wind: { speed: 3.5, deg: 180 },
      visibility: 10000,
      pop: 0.2,
      dt_txt: '2024-01-01 12:00:00',
    };

    const mockResponse = {
      list: [mockItem],
      city: { name: 'Bengaluru', country: 'IN', timezone: 19800 },
    };

    service.getForecast('Bengaluru').subscribe((forecast) => {
      expect(forecast).toBeTruthy();
      expect(forecast.length).toBeGreaterThan(0);
    });

    const req = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/forecast` && r.params.get('q') === 'Bengaluru'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle 404 errors gracefully', () => {
    service.getCurrentWeather('NonExistentCity').subscribe({
      error: (err) => {
        expect(err.message).toContain('City not found');
      },
    });

    const req = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather`
    );
    req.flush('Not found', { status: 404, statusText: 'Not Found' });
  });

  it('should handle 401 errors gracefully', () => {
    service.getCurrentWeather('Bengaluru').subscribe({
      error: (err) => {
        expect(err.message).toContain('Invalid API key');
      },
    });

    const req = httpMock.expectOne(
      (r) => r.url === `${environment.openWeatherMapBaseUrl}/weather`
    );
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
  });
});
