import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Diagnofirmcomponent } from './diagnofirmcomponent';

describe('Diagnofirmcomponent', () => {
  let component: Diagnofirmcomponent;
  let fixture: ComponentFixture<Diagnofirmcomponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Diagnofirmcomponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Diagnofirmcomponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
