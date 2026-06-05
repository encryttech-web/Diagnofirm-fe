import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Organs } from './organs';

describe('Organs', () => {
  let component: Organs;
  let fixture: ComponentFixture<Organs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Organs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Organs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
