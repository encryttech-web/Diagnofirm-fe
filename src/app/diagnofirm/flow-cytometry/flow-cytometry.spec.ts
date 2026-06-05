import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlowCytometry } from './flow-cytometry';

describe('FlowCytometry', () => {
  let component: FlowCytometry;
  let fixture: ComponentFixture<FlowCytometry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlowCytometry]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FlowCytometry);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
