import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Virology } from './virology';

describe('Virology', () => {
  let component: Virology;
  let fixture: ComponentFixture<Virology>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Virology]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Virology);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
