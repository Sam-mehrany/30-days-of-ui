import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Input, OnDestroy, QueryList, ViewChild, ViewChildren, ViewEncapsulation } from '@angular/core';
import { FOLDERS, GAP, countUp, cardPosition } from './folders';

@Component({
  selector: 'app-glass-folder-fan',
  standalone: true,
  templateUrl: './glass-folder-fan.component.html',
  styleUrls: ['./glass-folder-fan.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class GlassFolderFanComponent implements AfterViewInit, OnDestroy {
  @Input() set initial(i: number) { this.sel = i; this.pct = FOLDERS[i].pct; }
  @ViewChild('root') root!: ElementRef<HTMLElement>;
  @ViewChildren('folder') folderEls!: QueryList<ElementRef<HTMLElement>>;
  readonly folders = FOLDERS;
  readonly gap = GAP;
  sel = 5;
  pct = FOLDERS[5].pct;
  pos = { x: 280, y: 120 };
  swapping = false;
  private stopCount = () => {};
  constructor(private cd: ChangeDetectorRef) {}

  get current() { return FOLDERS[this.sel]; }

  ngAfterViewInit() { this.place(); this.cd.detectChanges(); }
  ngOnDestroy() { this.stopCount(); }

  @HostListener('window:resize') place() {
    const el = this.folderEls?.get(this.sel)?.nativeElement;
    if (el) this.pos = cardPosition(this.root.nativeElement, el);
  }

  select(i: number) {
    if (i < 0 || i >= FOLDERS.length) return;
    this.sel = i;
    this.swapping = false; this.cd.detectChanges(); this.swapping = true;
    this.stopCount();
    this.stopCount = countUp(this.pct, FOLDERS[i].pct, (v) => { this.pct = v; this.cd.detectChanges(); });
    setTimeout(() => { this.place(); this.cd.detectChanges(); }, 20);
  }

  onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') { this.select(this.sel + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { this.select(this.sel - 1); e.preventDefault(); }
  }
}
