import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NursingPhlebotomy } from './nursing-phlebotomy';

describe('NursingPhlebotomy', () => {
  let component: NursingPhlebotomy;
  let fixture: ComponentFixture<NursingPhlebotomy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NursingPhlebotomy]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NursingPhlebotomy);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
