import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { NotificationService } from '../services/notification.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { GlobalConstants } from '../services/global.constant';

export interface ContactModel {
  id: number;
  cont_type: string;
  cont_name:string;
  conttyp_name: string;
  cont_address: string;
  cont_city: string;
  cont_state: string;
  cont_country: string;
  cont_phno: string;
  cont_altphno: string;
  cont_wrkhrs1: string;
  cont_wrkhrs2: string;
  cont_wrkhrs3: string;
  cont_email: string;
  cont_dircts: string;
  cont_desc: string;
  cont_ord: string;
  is_active: string;
  statusvalue: string;
  created_by: string;
  created_on: string;
}

// Filter tabs: all, laboratory, depot
export type FilterTab = 'all' | 'laboratory' | 'depot';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule, ConfirmDialogModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  providers: [
    ConfirmationService,
    MessageService,
    NotificationService,
    FilterService
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Contact implements OnInit, OnDestroy {

  // ─── State ───────────────────────────────────────────────────────────────
  allContacts: ContactModel[] = [];

  /** Head office: is_active === '1' */
  //headOffice: ContactModel | null = null;
  headOffice: ContactModel[] = [];

  /** Location cards: is_active === '0' */
  locationContacts: ContactModel[] = [];

  /** Currently visible after filter + search */
  filteredContacts: ContactModel[] = [];

  activeFilter: FilterTab = 'all';
  searchQuery = '';
  isLoading = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  // ─── Derived count (non-head-office locations) ───────────────────────────
  get totalLocations(): number {
    return this.locationContacts.length;
  }

  // ─── Constructor ─────────────────────────────────────────────────────────
  constructor(
    private http: HttpClient,
    private messageService: MessageService,
    private notificationService: NotificationService
  ) {}

  // ─── Lifecycle ───────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadAllContacts();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ─── Data Loading ────────────────────────────────────────────────────────

  /**
   * Loads all contacts from the API.
   * - Head office  → is_active === '1'  (single record shown in the green banner)
   * - Location cards → is_active === '0' (shown in the grid below)
   */
  loadAllContacts(): void {
    this.isLoading = true;
    const url = GlobalConstants.Authurl + GlobalConstants.Getcontact;
    this.http.get<any>(url).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        if (response?.status === 'success') {
          const data: ContactModel[] = response['response']['ref1'] ?? [];
          this.allContacts = data;

          // Head office: first record where is_active === '1'
          // this.headOffice = data.find(c => c.is_active === '1') ?? null;
          this.headOffice = data.filter(c => c.is_active === '1');

          // Location cards: all records where is_active === '0'
          this.locationContacts = data.filter(c => c.is_active === '0');

          this.applyFilter();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'There is no data.'
          });
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load contacts. Please try again.'
        });
        console.error('getAllContacts error:', err);
      }
    });
  }

  // ─── Search ──────────────────────────────────────────────────────────────

  /**
   * Debounced live search.
   * Searches across: cont_name, cont_address, cont_city, cont_state, cont_country
   * Performed client-side on locationContacts (is_active === '0').
   */
  private setupSearch(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.applyFilter();
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery = value;
    this.searchSubject.next(value);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.applyFilter();
  }

  // ─── Filter Tabs ─────────────────────────────────────────────────────────

  /**
   * Tab filtering on locationContacts (is_active === '0'):
   *  all        → every location contact
   *  laboratory → cont_type contains 'laboratory' (case-insensitive)
   *  depot      → cont_type contains 'depot' (case-insensitive)
   */
  setFilter(tab: FilterTab): void {
    this.activeFilter = tab;
    this.searchQuery = '';
    this.applyFilter();
  }

  private applyFilter(): void {
    let results = this.locationContacts;

    // 1. Type filter
    switch (this.activeFilter) {
      case 'laboratory':
        results = results.filter(c =>
          c.conttyp_name?.toLowerCase().includes('laboratory')
        );
        break;
      case 'depot':
        results = results.filter(c =>
          c.conttyp_name?.toLowerCase().includes('depot')
        );
        break;
      default:
        // 'all' — no type filter
        break;
    }

    // 2. Search filter (name + address + city + state + country)
    const query = this.searchQuery.trim().toLowerCase();
    if (query.length > 0) {
      results = results.filter(c => {
        const searchable = [
          c.conttyp_name,
          c.cont_address,
          c.cont_city,
          c.cont_state,
          c.cont_country
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchable.includes(query);
      });
    }

    this.filteredContacts = results;
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  /**
   * Returns CSS class for badge based on cont_type:
   *  badge-lab   → Laboratory
   *  badge-depot → Depot (any city)
   */
  getBadgeClass(contact: ContactModel): string {
    const type = contact.conttyp_name?.toLowerCase() ?? '';
    if (type.includes('laboratory')) return 'badge-lab';
    return 'badge-depot';
  }

  /** Display label for badge — use cont_type as-is */
  getBadgeLabel(contact: ContactModel): string {
    return contact.conttyp_name ?? '';
  }

  /** Build full address line */
  getFullAddress(contact: ContactModel): string {
    return [contact.cont_address, contact.cont_city, contact.cont_state, contact.cont_country]
      .filter(Boolean).join(', ');
  }

  /** Working hours row — only show if at least one value exists */
  hasHours(contact: ContactModel): boolean {
    return !!(contact.cont_wrkhrs1 || contact.cont_wrkhrs2 || contact.cont_wrkhrs3);
  }

  /** Open directions link for a location card */
  openDirections(contact: ContactModel): void {
    if (contact.cont_dircts) {
      window.open(contact.cont_dircts, '_blank', 'noopener,noreferrer');
    }
  }

  /** Open directions for head office */
  // openHeadOfficeDirections(): void {
  //   if (this.headOffice?.cont_dircts) {
  //     window.open(this.headOffice.cont_dircts, '_blank', 'noopener,noreferrer');
  //   }
  // }

  openHeadOfficeDirections(): void {
  const office = this.headOffice[0];
  if (office?.cont_dircts) {
    window.open(office.cont_dircts, '_blank', 'noopener,noreferrer');
  }
}

  /** Return array of phone numbers (primary + alternate) */
  getPrimaryPhones(contact: ContactModel): string[] {
    const phones: string[] = [];
    if (contact.cont_phno) phones.push(contact.cont_phno);
    if (contact.cont_altphno) phones.push(contact.cont_altphno);
    return phones;
  }

  trackById(_: number, contact: ContactModel): number {
    return contact.id;
  }
}