import {
  Component, OnInit, ChangeDetectorRef,
  ElementRef, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../services/data.service';
import { GlobalConstants } from '../services/global.constant';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './newsletter.html',
  styleUrls: ['./newsletter.scss']
})
export class Newsletter implements OnInit {

  @ViewChild('yearTabsRef') yearTabsRef!: ElementRef<HTMLDivElement>;

  newsletters: any[] = [];
  filteredNewsletters: any[] = [];
  years: number[] = [];
  selectedYear: number = new Date().getFullYear();

  /** The single featured card shown in the first row (full-width) */
  featuredNewsletter: any = null;

  /** True when featuredNewsletter is the latest available (not current month) */
  isFallback = false;

  /** Remaining newsletters shown in the 4-column grid below */
  gridNewsletters: any[] = [];

  constructor(
    private dataService: DataService,
    private cdr: ChangeDetectorRef,
    private notification: NotificationService
  ) {}

  ngOnInit() {
    this.loadNewsletters();
  }

  loadNewsletters() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getnewsletter;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status === 'success') {
        this.newsletters = response['response']['ref1'];

        // Build unique sorted year list (descending)
        const yearSet = new Set<number>(
          this.newsletters.map(n => new Date(n.letter_date).getFullYear())
        );
        this.years = Array.from(yearSet).sort((a, b) => b - a);

        // Default to most recent year
        this.selectedYear = this.years[0] ?? new Date().getFullYear();
        this.filterByYear(this.selectedYear);

        this.cdr.detectChanges();
      } else {
        this.notification.showMessage('error', 'Error', 'Failed to load newsletters');
      }
    });
  }

  selectYear(year: number) {
    this.selectedYear = year;
    this.filterByYear(year);
  }

  filterByYear(year: number) {
    // All newsletters for the selected year, sorted newest first
    this.filteredNewsletters = this.newsletters
      .filter(n => new Date(n.letter_date).getFullYear() === year)
      .sort((a, b) => new Date(b.letter_date).getTime() - new Date(a.letter_date).getTime());

    this.splitFeatured();
    this.cdr.detectChanges();
  }

  /**
   * Splits filteredNewsletters into:
   *  - featuredNewsletter : current month's issue (or latest available as fallback)
   *  - gridNewsletters    : the remaining issues shown in 4-column grid
   */
  private splitFeatured() {
  if (this.filteredNewsletters.length === 0) {
    this.featuredNewsletter = null;
    this.gridNewsletters = [];
    this.isFallback = false;
    return;
  }

  const now = new Date();
  const currentYear = now.getFullYear();

  // Only apply featured logic for the current year tab
  if (this.selectedYear !== currentYear) {
    this.featuredNewsletter = null;
    this.isFallback = false;
    this.gridNewsletters = this.filteredNewsletters;
    return;
  }

  const currentMonth = now.getMonth(); // 0-based

  // Try to find current month's newsletter
  const currentMonthIndex = this.filteredNewsletters.findIndex(n => {
    const d = new Date(n.letter_date);
    return d.getMonth() === currentMonth;
  });

  if (currentMonthIndex !== -1) {
    // Current month found → feature it
    this.featuredNewsletter = this.filteredNewsletters[currentMonthIndex];
    this.isFallback = false;
    this.gridNewsletters = this.filteredNewsletters.filter((_, i) => i !== currentMonthIndex);
  } else {
    // No current month → feature the most recent as fallback
    this.featuredNewsletter = this.filteredNewsletters[0];
    this.isFallback = true;
    this.gridNewsletters = this.filteredNewsletters.slice(1);
  }
}

  download(item: any) {
    if (!item.letter_file) {
      this.notification.showMessage('warn', 'Unavailable', 'No file attached');
      return;
    }

    // letter_file is base64 PDF
    const byteChars = atob(item.letter_file);
    const byteArray = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteArray[i] = byteChars.charCodeAt(i);
    }
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url  = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = item.letter_filename || `newsletter-${item.version_no}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  scrollYears(direction: 'left' | 'right') {
    this.yearTabsRef.nativeElement.scrollBy({
      left: direction === 'right' ? 200 : -200,
      behavior: 'smooth'
    });
  }
}