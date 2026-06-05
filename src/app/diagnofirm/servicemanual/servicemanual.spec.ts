import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Servicemanual } from './servicemanual';

describe('Servicemanual', () => {
  let component: Servicemanual;
  let fixture: ComponentFixture<Servicemanual>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Servicemanual]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Servicemanual);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
