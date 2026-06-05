import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Topbars } from './topbars';

describe('Topbars', () => {
  let component: Topbars;
  let fixture: ComponentFixture<Topbars>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Topbars]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Topbars);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
