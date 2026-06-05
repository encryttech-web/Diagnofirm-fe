import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Caruosel } from './caruosel';

describe('Caruosel', () => {
  let component: Caruosel;
  let fixture: ComponentFixture<Caruosel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Caruosel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Caruosel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
