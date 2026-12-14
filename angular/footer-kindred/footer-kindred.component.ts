import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { startKindredField } from './kindred-field.js';

@Component({
  selector: 'app-footer-kindred',
  standalone: true,
  templateUrl: './footer-kindred.component.html',
  styleUrls: ['./footer-kindred.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class FooterKindredComponent implements AfterViewInit, OnDestroy {
  @ViewChild('field') field!: ElementRef<HTMLCanvasElement>;
  private stop?: () => void;
  ngAfterViewInit() { this.stop = startKindredField(this.field.nativeElement); }
  ngOnDestroy() { this.stop?.(); }
}
