import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Testimonialcomponent } from './testimonialcomponent';

describe('Testimonialcomponent', () => {
  let component: Testimonialcomponent;
  let fixture: ComponentFixture<Testimonialcomponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Testimonialcomponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Testimonialcomponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
