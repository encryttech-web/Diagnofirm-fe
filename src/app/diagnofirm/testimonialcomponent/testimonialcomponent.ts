import {
  ChangeDetectorRef,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  OnInit
} from '@angular/core';

import { CommonModule }  from '@angular/common';
import { FormsModule }   from '@angular/forms';
import { RouterModule }  from '@angular/router';

import { ConfirmationService, FilterService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { HttpService }          from '@/layout/service/http.service';
import { ToastvalueService }    from '@/diagnofirm/services/toastvalue.service';
import { ConfigService }        from '@/diagnofirm/services/config.service';
import { NotificationService }  from '@/diagnofirm/services/notification.service';
import { DataService }          from '@/diagnofirm/services/data.service';
import { NavigationService }    from '@/diagnofirm/services/navigation.service';
import { GlobalConstants }      from '@/diagnofirm/services/global.constant';
import { CustomerService }      from '@/pages/service/customer.service';
import { ProductService }       from '@/pages/service/product.service';

@Component({
  selector:    'app-testimonial',
  standalone:  true,
  imports:     [CommonModule, FormsModule, RouterModule, ToastModule],
  providers:   [
    MessageService,
    ConfirmationService,
    FilterService,
    CustomerService,
    ProductService,
    NotificationService
  ],
  templateUrl: './testimonialcomponent.html',
  styleUrls:   ['./testimonialcomponent.scss'],
  schemas:     [CUSTOM_ELEMENTS_SCHEMA]
})
export class TestimonialComponent implements OnInit {

  // ─── Feedback list ─────────────────────────────────────
  feedbacklist:   any[]   = [];
  filteredList:   any[]   = [];
  feedbackLoading = true;

  // ─── Stats (derived from list) ─────────────────────────
  totalCount        = 0;
  avgRating         = 0;
  recommendPercent  = 0;

  // ─── Filter ────────────────────────────────────────────
  activeFilter = 'all';

  // ─── Form visibility ───────────────────────────────────
  showForm  = false;
  submitted = false;
  formLoading = false;

  // ─── Form fields (match SP param names exactly) ────────
  usr_id       = '';
  user_name    = '';
  user_email   = '';
  user_role    = '';
  fedbck_desc  = '';
  start_rating = '0';
  fedbck_ord   = '';
  userid       = 'WEBSITE';   // createdby
  checked      = true;        // status toggle

  // ─── Star UI ───────────────────────────────────────────
  hoverRating  = 0;
  ratingLabels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  // =========================
  // PAGINATION
  // =========================
  currentPageIndex: number = 1;
  itemsPerPage: number = 15;

  get paginatedList(): any[] {
    const start = (this.currentPageIndex - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return (this.filteredList || []).slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil((this.filteredList?.length || 0) / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPageIndex = page;
    const el = document.querySelector('.reviews-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ─── Constructor ───────────────────────────────────────
  constructor(
    private HTTPSERVICE:         HttpService,
    private cdr:                 ChangeDetectorRef,
    private toasterService:      ToastvalueService,
    private CONFIGSERVICE:       ConfigService,
    private notificationService: NotificationService,
    private dataService:         DataService,
    private navService:          NavigationService,
    private messageService:      MessageService
  ) {}

  // ─── Lifecycle ─────────────────────────────────────────
  ngOnInit(): void {
    this.loadFeedback();
  }

  // ═══════════════════════════════════════════════════════
  //  LOAD FEEDBACK LIST
  // ═══════════════════════════════════════════════════════
  loadFeedback(): void {
    this.feedbackLoading = true;

    const url = GlobalConstants.Authurl + GlobalConstants.Getfeedback;

    this.dataService.getData(url).subscribe({
      next: (response: any) => {
        this.feedbackLoading = false;

        if (response.status === 'success') {
          this.feedbacklist = (response['response']['ref1'] ?? []).map(
            (x: any) => ({ ...x, isOpen: false })
          );
          this.applyFilter();
          this.calcStats();
          this.cdr.detectChanges();
        } else {
          this.notificationService.showMessage('error', 'Error', 'No feedback data found');
        }
      },
      error: () => {
        this.feedbackLoading = false;
        this.notificationService.showMessage('error', 'Error', 'Failed to load feedback');
        this.cdr.detectChanges();
      }
    });
  }

  // ═══════════════════════════════════════════════════════
  //  ADD FEEDBACK
  // ═══════════════════════════════════════════════════════
  feedbackadd(): void {
    this.submitted = true;

    if (!this.isFormValid()) {
      this.messageService.add({
        severity: 'warn',
        summary:  'Validation Error',
        detail:   'Please fill all required fields correctly.',
        life:     4000
      });
      return;
    }

    this.formLoading = true;

    const Payload = {
      userid:       this.usr_id    || null,
      username:     this.user_name,
      useremail:    this.user_email.trim().toLowerCase(),
      userrole:     this.user_role  || null,
      feedbackdesc: this.fedbck_desc,
      starrating:   this.start_rating,
      feedbackord:  this.fedbck_ord || null,
      createdby:    this.userid,
      status:       this.checked ? '1' : '0'
    };

    const url = GlobalConstants.Authurl + GlobalConstants.Addfeedback;

    this.dataService.addData(url, Payload).subscribe({
      next: (response: any) => {
        this.formLoading = false;

        const result = response?.['response']?.['ref1']?.[0]
                    ?? response?.['ref1']?.[0]
                    ?? response;

        if (response.status === 'success') {
          this.messageService.add({
            severity: 'success',
            summary:  'Thank You!',
            detail:   'Your testimonial has been submitted successfully.',
            life:     5000
          });
          this.resetForm();
          this.loadFeedback();

        } else if (response.status === 'failed') {
          const msg = result?.message ?? '';
          if (msg === 'already exists') {
            this.messageService.add({
              severity: 'info',
              summary:  'Already Submitted',
              detail:   'A testimonial with this email already exists.',
              life:     5000
            });
          } else {
            this.showGenericError();
          }
        } else {
          this.showGenericError();
        }

        this.cdr.detectChanges();
      },
      error: () => {
        this.formLoading = false;
        this.showGenericError();
        this.cdr.detectChanges();
      }
    });
  }

  // ═══════════════════════════════════════════════════════
  //  FILTER TABS
  // ═══════════════════════════════════════════════════════
  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilter();
    this.currentPageIndex = 1; // reset to page 1 on filter change
  }

  private applyFilter(): void {
    if (this.activeFilter === 'all') {
      this.filteredList = [...this.feedbacklist];
    } else {
      this.filteredList = this.feedbacklist.filter(
        (f) => String(f.starrating) === this.activeFilter
      );
    }
    this.currentPageIndex = 1; // reset to page 1 whenever list changes
  }

  // ═══════════════════════════════════════════════════════
  //  STATS CALCULATION
  // ═══════════════════════════════════════════════════════
  private calcStats(): void {
    const list = this.feedbacklist;
    this.totalCount = list.length;

    if (list.length === 0) {
      this.avgRating        = 0;
      this.recommendPercent = 0;
      return;
    }

    const sum = list.reduce((acc, f) => acc + (+f.start_rating || 0), 0);
    this.avgRating = sum / list.length;

    const recommended = list.filter((f) => +f.start_rating >= 4).length;
    this.recommendPercent = Math.round((recommended / list.length) * 100);
  }

  // ═══════════════════════════════════════════════════════
  //  FORM HELPERS
  // ═══════════════════════════════════════════════════════
  scrollToForm(): void {
    this.showForm = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      const el = document.getElementById('testimonial-form');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  cancelForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  isFormValid(): boolean {
    return (
      !!this.user_name.trim()            &&
      !!this.user_email.trim()           &&
      this.isValidEmail(this.user_email) &&
      +this.start_rating > 0             &&
      !!this.fedbck_desc.trim()
    );
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  }

  private resetForm(): void {
    this.user_name    = '';
    this.user_email   = '';
    this.user_role    = '';
    this.fedbck_desc  = '';
    this.start_rating = '0';
    this.fedbck_ord   = '';
    this.submitted    = false;
    this.hoverRating  = 0;
  }

  private showGenericError(): void {
    this.messageService.add({
      severity: 'error',
      summary:  'Submission Failed',
      detail:   'Something went wrong. Please try again later.',
      life:     5000
    });
  }
}
