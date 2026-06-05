import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Testingfacilities } from './testingfacilities';

describe('Testingfacilities', () => {
  let component: Testingfacilities;
  let fixture: ComponentFixture<Testingfacilities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Testingfacilities]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Testingfacilities);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
