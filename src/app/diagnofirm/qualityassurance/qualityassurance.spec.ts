import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Qualityassurance } from './qualityassurance';

describe('Qualityassurance', () => {
  let component: Qualityassurance;
  let fixture: ComponentFixture<Qualityassurance>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Qualityassurance]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Qualityassurance);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
