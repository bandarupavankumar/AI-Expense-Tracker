import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OcrScanner } from './ocr-scanner';

describe('OcrScanner', () => {
  let component: OcrScanner;
  let fixture: ComponentFixture<OcrScanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OcrScanner],
    }).compileComponents();

    fixture = TestBed.createComponent(OcrScanner);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
