import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FindNearbyCenterscomponent } from './find-nearby-centerscomponent';

describe('FindNearbyCenterscomponent', () => {
  let component: FindNearbyCenterscomponent;
  let fixture: ComponentFixture<FindNearbyCenterscomponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FindNearbyCenterscomponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FindNearbyCenterscomponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
