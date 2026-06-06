import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle city search', () => {
    spyOn<any>(component['weatherState'], 'loadWeatherForCity');
    component.onCitySearch('London');
    expect(component['weatherState'].loadWeatherForCity).toHaveBeenCalledWith('London');
  });

  it('should handle retry', () => {
    spyOn<any>(component['weatherState'], 'retry');
    component.onRetry();
    expect(component['weatherState'].retry).toHaveBeenCalled();
  });
});
