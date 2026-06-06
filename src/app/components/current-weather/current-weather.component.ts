import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherStateService } from '../../services/weather-state.service';
import { CurrentWeather } from '../../models/weather.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-current-weather',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './current-weather.component.html',
})
export class CurrentWeatherComponent {
  currentWeather$: Observable<CurrentWeather | null>;
  loading$: Observable<boolean>;

  constructor(private weatherState: WeatherStateService) {
    this.currentWeather$ = this.weatherState.currentWeather$;
    this.loading$ = this.weatherState.loading$;
  }

  getWeatherIconUrl(icon: string): string {
    return `https://openweathermap.org/img/wn/${icon}@4x.png`;
  }

  getWindDirection(deg: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  }

  formatTime(timestamp: number, timezone: number): string {
    const date = new Date((timestamp + timezone) * 1000);
    return date.toISOString().substr(11, 5);
  }
}
