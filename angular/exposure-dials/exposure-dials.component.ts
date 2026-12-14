import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { AP, ISO, SH, DEFAULTS, DIALS, exposure, dialLabels, dialTicks, dragTurn } from './exposure';

type DialKey = 'iso' | 'sh';

@Component({
  selector: 'app-exposure-dials',
  standalone: true,
  templateUrl: './exposure-dials.component.html',
  styleUrls: ['./exposure-dials.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class ExposureDialsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('isoDial') isoDial!: ElementRef<HTMLElement>;
  @ViewChild('shDial') shDial!: ElementRef<HTMLElement>;
  readonly AP = AP; readonly ISO = ISO; readonly SH = SH; readonly DIALS = DIALS;
  readonly labels = { iso: dialLabels('iso'), sh: dialLabels('sh') };
  readonly ticks = { iso: dialTicks('iso'), sh: dialTicks('sh') };
  s = { ...DEFAULTS };
  mode: 'MATRIX' | 'SPOT' = 'MATRIX';
  locked = false; grid = false; shots = 36; flash = 0;
  live: Record<DialKey, number | null> = { iso: null, sh: null };
  private cleanups: (() => void)[] = [];
  constructor(private zone: NgZone) {}

  get x() { return exposure(this.s, this.mode); }
  box(k: DialKey) { const c = DIALS[k].size / 2; return `${-c} ${-c} ${DIALS[k].size} ${DIALS[k].size}`; }

  set(k: DialKey, i: number) {
    if (this.locked) return;
    this.s = { ...this.s, [k]: Math.max(0, Math.min(DIALS[k].values.length - 1, i)) };
  }
  keyTurn(k: DialKey, e: KeyboardEvent) {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { this.set(k, this.s[k] + 1); e.preventDefault(); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { this.set(k, this.s[k] - 1); e.preventDefault(); }
  }
  nextAperture() { if (!this.locked) this.s = { ...this.s, ap: (this.s.ap + 1) % AP.length }; }
  reset() { if (!this.locked) this.s = { ...DEFAULTS }; }
  shoot() { this.flash++; this.shots = this.shots > 1 ? this.shots - 1 : 36; }

  ngAfterViewInit() {
    const els: Record<DialKey, HTMLElement> = { iso: this.isoDial.nativeElement, sh: this.shDial.nativeElement };
    (['iso', 'sh'] as DialKey[]).forEach((k) => {
      let start = 0;
      const begin = () => (start = this.s[k]);
      els[k].addEventListener('pointerdown', begin);
      const off = dragTurn(els[k], DIALS[k].step,
        (steps, deg) => this.zone.run(() => { if (this.locked) return; this.set(k, start + steps); this.live[k] = -start * DIALS[k].step + deg; }),
        () => this.zone.run(() => (this.live[k] = null)));
      this.cleanups.push(off, () => els[k].removeEventListener('pointerdown', begin));
    });
  }
  ngOnDestroy() { this.cleanups.forEach((f) => f()); }
}
