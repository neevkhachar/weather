import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherStateService } from '../../services/weather-state.service';
import { DailyForecast } from '../../models/weather.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-forecast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './forecast.component.html',
})
export class ForecastComponent {
  forecast$: Observable<DailyForecast[]>;
  loading$: Observable<boolean>;

  constructor(private weatherState: WeatherStateService) {
    this.forecast$ = this.weatherState.forecast$;
    this.loading$ = this.weatherState.loading$;
  }

  getWeatherIconUrl(icon: string): string {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  getShortDay(dayName: string, date: Date): string {
    if (this.isToday(date)) return 'Today';
    return dayName.substring(0, 3);
  }

  formatDate(date: Date): string {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}`;
  }

  trackByDate(index: number, item: DailyForecast): string {
    return item.date.toISOString();
  }
}
