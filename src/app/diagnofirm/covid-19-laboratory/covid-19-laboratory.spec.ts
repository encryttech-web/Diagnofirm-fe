import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Covid19Laboratory } from './covid-19-laboratory';

describe('Covid19Laboratory', () => {
  let component: Covid19Laboratory;
  let fixture: ComponentFixture<Covid19Laboratory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Covid19Laboratory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Covid19Laboratory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
