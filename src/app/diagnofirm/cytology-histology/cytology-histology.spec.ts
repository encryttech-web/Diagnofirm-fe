import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CytologyHistology } from './cytology-histology';

describe('CytologyHistology', () => {
  let component: CytologyHistology;
  let fixture: ComponentFixture<CytologyHistology>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CytologyHistology]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CytologyHistology);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
