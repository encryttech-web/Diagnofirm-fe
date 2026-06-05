import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SampleProcessing } from './sample-processing';

describe('SampleProcessing', () => {
  let component: SampleProcessing;
  let fixture: ComponentFixture<SampleProcessing>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SampleProcessing]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SampleProcessing);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
