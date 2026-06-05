import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SerologyImmunology } from './serology-immunology';

describe('SerologyImmunology', () => {
  let component: SerologyImmunology;
  let fixture: ComponentFixture<SerologyImmunology>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SerologyImmunology]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SerologyImmunology);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
