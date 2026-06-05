import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClinicalMicrobiology } from './clinical-microbiology';

describe('ClinicalMicrobiology', () => {
  let component: ClinicalMicrobiology;
  let fixture: ComponentFixture<ClinicalMicrobiology>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicalMicrobiology]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClinicalMicrobiology);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
