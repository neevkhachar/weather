import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { FormsModule } from '@angular/forms';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit city search after debounce', fakeAsync(() => {
    const emittedValues: string[] = [];
    component.citySearch.subscribe((val) => emittedValues.push(val));

    component.searchTerm = 'London';
    component.onSearchInput();

    // Should not emit immediately
    expect(emittedValues.length).toBe(0);

    // After debounce time
    tick(350);
    expect(emittedValues.length).toBe(1);
    expect(emittedValues[0]).toBe('London');
  }));

  it('should not emit for short search terms', fakeAsync(() => {
    const emittedValues: string[] = [];
    component.citySearch.subscribe((val) => emittedValues.push(val));

    component.searchTerm = 'A';
    component.onSearchInput();

    tick(350);
    expect(emittedValues.length).toBe(0);
  }));

  it('should not emit duplicate values', fakeAsync(() => {
    const emittedValues: string[] = [];
    component.citySearch.subscribe((val) => emittedValues.push(val));

    component.searchTerm = 'London';
    component.onSearchInput();
    tick(350);

    component.searchTerm = 'London';
    component.onSearchInput();
    tick(350);

    expect(emittedValues.length).toBe(1);
  }));

  it('should emit on enter key with valid search term', () => {
    const emittedValues: string[] = [];
    component.citySearch.subscribe((val) => emittedValues.push(val));

    component.searchTerm = 'Mumbai';
    component.onEnter();

    expect(emittedValues.length).toBe(1);
    expect(emittedValues[0]).toBe('Mumbai');
  });

  it('should not emit on enter with short search term', () => {
    const emittedValues: string[] = [];
    component.citySearch.subscribe((val) => emittedValues.push(val));

    component.searchTerm = 'M';
    component.onEnter();

    expect(emittedValues.length).toBe(0);
  });

  it('should clear search term', () => {
    component.searchTerm = 'London';
    component.clearSearch();
    expect(component.searchTerm).toBe('');
  });
});
