import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GlobalConstants } from '@/diagnofirm/services/global.constant';
import { ConfigService } from '@/diagnofirm/services/config.service';
import { DataService } from '@/diagnofirm/services/data.service';
import { NotificationService } from '@/diagnofirm/services/notification.service';
import { NavigationService } from '@/diagnofirm/services/navigation.service';
import { ToastvalueService } from '@/diagnofirm/services/toastvalue.service';
import { HttpService } from '@/layout/service/http.service';
import { Subject, takeUntil } from 'rxjs';

// ─── Keep in sync with cart.ts / checkout.ts ──────────────────────────────
const CART_STORAGE_KEY = 'diagnofirm_cart';

@Component({
  selector: 'app-package-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './package-detail.html',
  styleUrls: ['./package-detail.scss']
})
export class PackageDetail implements OnInit {

  /** Full package object passed from parent */
  @Input() packageData: any = null;

  /** Fires when user clicks breadcrumb / back button */
  @Output() backClicked = new EventEmitter<void>();

  /* ── UI state ─────────────────────────────────── */
  isReadMore = false;
  openIndex: number | null = null;
  activeTab = 0;
  private destroy$ = new Subject<void>();

  sidebarTabs = [
    { label: 'Package Overview', anchor: 'overview' },
    { label: 'Package Included', anchor: 'included' },
    { label: "FAQ's", anchor: 'faqs' },
  ];
  faqs: any;

  // ── Cached parsed params (avoids resetting isOpen on every change-detection cycle) ──
  private _parsedParams: any = null;

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private navService: NavigationService
  ) { }

  ngOnInit() {

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    const qp = this.route.snapshot.queryParams;
    if (!this.packageData && qp['packageId']) {
      this.loadPackageById(Number(qp['packageId']));
    } else {
      this.buildParsedParams(); // packageData already available via @Input
      this.loadFaqs();
    }

    this.navService.goHome$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => { this.backClicked.emit(); });

    this.navService.viewAllPackages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => { this.backClicked.emit(); });

    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================
  // Parsed Test Params
  // ============================

  /**
   * Returns the cached parsed params object.
   * Populated once via buildParsedParams() after packageData is set,
   * so Angular change detection never resets card.isOpen state.
   *
   * Card format:  { "format": "card", "cards": [{ "icon": "...", "title": "...", "subTests": ["..."] }] }
   * List format:  { "format": "list", "list": ["item1", "item2"] }
   */
  get parsedParams(): any {
    return this._parsedParams;
  }

  /**
   * Parses packagetestparam once and stores the result in _parsedParams.
   * Call this every time packageData is assigned.
   */
  // private buildParsedParams(): void {
  //   const raw = this.packageData?.packagetestparam;
  //   if (!raw) {
  //     this._parsedParams = null;
  //     return;
  //   }
  //   try {
  //     const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  //     if (parsed?.format === 'card') {
  //       parsed.cards = parsed.cards.map((c: any) => ({ ...c, isOpen: false }));
  //       this._parsedParams = parsed;
  //     } else if (parsed?.format === 'list') {
  //       this._parsedParams = parsed;
  //     } else {
  //       this._parsedParams = null;
  //     }
  //   } catch {
  //     this._parsedParams = null;
  //   }
  // }

  private buildParsedParams(): void {
  const raw = this.packageData?.packagetestparam;
  if (!raw) { this._parsedParams = null; return; }
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed?.format === 'card') {
      parsed.cards = parsed.cards.map((c: any) => ({ ...c, isOpen: false }));
      this._parsedParams = parsed;
    } else if (parsed?.format === 'list') {
      this._parsedParams = parsed;
    } else {
      this._parsedParams = null;
    }
  } catch {
    this._parsedParams = null;
  }
}

  toggleCard(card: any): void {
    card.isOpen = !card.isOpen;
  }

  // ============================
  // Load Package
  // ============================

  loadPackageById(packageId: number) {
    const url = GlobalConstants.Authurl + GlobalConstants.GetpackagebyId;
    const input = { packageid: packageId };

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status === 'success') {
        this.packageData =
          response['response']['ref1']?.[0] ??
          response['response']['Table']?.[0] ??
          null;
        this.buildParsedParams(); // build cache now that packageData is set
        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'Package not found');
      }
      // Load FAQs after package is resolved so packg_id is available
      this.loadFaqs();
    });
  }

  // ============================
  // FAQ
  // ============================

  loadFaqs() {

    const input = {
      packgid: Number(this.packageData?.id)
    };

    const url =
      GlobalConstants.Authurl +
      GlobalConstants.GetfaqbypackageId;

    this.dataService.addData(url, input)
      .subscribe((response: any) => {

        if (response.status === 'success') {

          this.faqs =
            response['response']['ref1']
              .map((x: any) => ({
                ...x,
                open: false
              }));

          this.cdr.detectChanges();

        } else {

          this.notificationService.showMessage(
            'error',
            'Error',
            'No FAQ data found'
          );
        }
      });
  }

  toggle(item: any): void {
    item.open = !item.open;
  }

  /* ── Actions ──────────────────────────────────── */
  onBack() { this.backClicked.emit(); }
  toggleReadMore() { this.isReadMore = !this.isReadMore; }
  toggleFaq(i: number) { this.faqs[i].open = !this.faqs[i].open; }
  toggleCategory(i: number) { this.openIndex = this.openIndex === i ? null : i; }

  onAddToCart(): void {
    if (!this.packageData) return;
    const pkg = this.packageData;

    const cartItem = {
      prod_id: null,
      packg_id: pkg.packg_id ?? pkg.id ?? pkg.packageid ?? null,
      cart_desc: pkg.packagename,
      price: Number(pkg.packageprice ?? pkg.price ?? 0),
      prod_total: Number(pkg.packageprice ?? pkg.price ?? 0),
      cart_total: Number(pkg.packageprice ?? pkg.price ?? 0),
      cart_qty: 1,
      usr_id: '1',
      username: '1',
      is_active: '1'
    };

    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const stored: any[] = raw ? JSON.parse(raw) : [];

      const existing = stored.find(
        s => s.packg_id !== null && s.packg_id === cartItem.packg_id
      );

      if (existing) {
        existing.cart_qty++;
        existing.prod_total = existing.price * existing.cart_qty;
        existing.cart_total = existing.price * existing.cart_qty;
      } else {
        stored.push(cartItem);
      }

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stored));
      this.navService.notifyCartUpdated();

      this.notificationService.showMessage(
        'success', 'Added to cart', `${pkg.packagename} added to cart`
      );

    } catch (e) {
      console.error('Cart storage error', e);
      this.notificationService.showMessage('error', 'Error', 'Could not add to cart');
    }
  }

  scrollTo(anchor: string) {
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
  }
}