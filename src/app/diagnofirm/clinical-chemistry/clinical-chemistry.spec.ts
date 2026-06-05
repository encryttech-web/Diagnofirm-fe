import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClinicalChemistry } from './clinical-chemistry';

describe('ClinicalChemistry', () => {
  let component: ClinicalChemistry;
  let fixture: ComponentFixture<ClinicalChemistry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicalChemistry]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClinicalChemistry);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
