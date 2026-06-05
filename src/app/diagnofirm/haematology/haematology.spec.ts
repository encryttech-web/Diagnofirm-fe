import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Haematology } from './haematology';

describe('Haematology', () => {
  let component: Haematology;
  let fixture: ComponentFixture<Haematology>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Haematology]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Haematology);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
