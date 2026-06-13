import {
  ChangeDetectorRef,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Input,
  OnInit,
  OnChanges,
  OnDestroy,
  Output,
  EventEmitter
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { HttpService } from '@/layout/service/http.service';

import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { GlobalConstants } from '../services/global.constant';
import { NotificationService } from '../services/notification.service';
import { ToastvalueService } from '../services/toastvalue.service';
import { NavigationService } from '../services/navigation.service';

import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';

import {
  ConfirmationService,
  MessageService,
  FilterService
} from 'primeng/api';

import { PackageDetail } from './package-detail/package-detail';
import { PackageList } from './package-list/package-list';

// ─── Session storage key for package view state ───────────────────────────────
const PKG_VIEW_STATE_KEY = 'diagnofirm_pkg_view_state';

@Component({
  selector: 'app-package',
  standalone: true,

  imports: [
    CommonModule,
    RouterModule,
    PackageList,
    PackageDetail,
  ],

  templateUrl: './package.html',
  styleUrl: './package.scss',

  providers: [
    ConfirmationService,
    CustomerService,
    ProductService,
    FilterService,
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})

export class Package implements OnInit, OnChanges, OnDestroy {

  @Input() packageId!: number;

  // ── Bubbles up to diagnofirmcomponent when nav/home is clicked ──
  @Output() goHome = new EventEmitter<void>();

  packages: any[] = [];

  // POPUP
  showPackagePopup = true;

  // PACKAGE GRID
  showPackageList = false;

  // DETAIL SCREEN
  packageDetailView = false;

  selectedPackage: any = null;

  private destroy$ = new Subject<void>();

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private navService: NavigationService,
  ) { }

  ngOnInit() {
    this.loadPackages();

    // ── FIX: Subscriptions belong ONLY in ngOnInit, never in ngOnChanges.
    //         Putting them in ngOnChanges created duplicate listeners every
    //         time the packageId input changed, causing the old detail-view
    //         subscription to fire after "View All" was clicked. ──

    // ── Health Condition / top-nav click while on detail screen ──
    this.navService.goHome$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.clearPackageViewState();
        this.goHome.emit();
      });

    // ── Popup "View All" click while on detail screen ──
    this.navService.viewAllPackages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.showAllPackages();
      });
  }

  // ── FIX: ngOnChanges now only reloads data — no subscriptions here. ──
  ngOnChanges() {
    this.loadPackages();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================
  // SESSION STORAGE: PACKAGE VIEW STATE
  // ============================

  /**
   * Saves the selected package and detail view flag so a page refresh
   * restores the detail screen instead of jumping to the package list root.
   */
  private savePackageViewState(): void {
    try {
      const state = {
        packageDetailView: this.packageDetailView,
        showPackageList: this.showPackageList,
        selectedPackage: this.selectedPackage,
      };
      sessionStorage.setItem(PKG_VIEW_STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save package view state', e);
    }
  }

  /**
   * Restores package view state from sessionStorage.
   * Only used when packageId input is 0 (i.e. the full package list flow).
   */
  private restorePackageViewState(): void {
    try {
      const raw = sessionStorage.getItem(PKG_VIEW_STATE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      this.packageDetailView = state.packageDetailView ?? false;
      this.showPackageList = state.showPackageList ?? true;
      this.selectedPackage = state.selectedPackage ?? null;
    } catch (e) {
      console.warn('Could not restore package view state', e);
    }
  }

  private clearPackageViewState(): void {
    try {
      sessionStorage.removeItem(PKG_VIEW_STATE_KEY);
    } catch (e) { /* ignore */ }
  }

  // ============================
  // LOAD PACKAGES
  // ============================

  loadPackages() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getpackage;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status === 'success') {
        this.packages = response['response']['ref1'];

        if (this.packageId && this.packageId > 0) {
          // ── Show specific package detail (navigated from home card click) ──
          this.showPackagePopup = false;
          this.showPackageList = false;
          this.packageDetailView = true;
          this.selectedPackage = this.packages.find(x => x.id === this.packageId);
          // Save so refresh restores detail
          this.savePackageViewState();

        } else {
          // ── packageId === 0 → show full list ──
          // Try to restore a previously saved sub-view (list vs detail)
          const raw = sessionStorage.getItem(PKG_VIEW_STATE_KEY);
          if (raw) {
            this.restorePackageViewState();
            this.showPackagePopup = false;
            // If we restored a detail view, resolve selectedPackage from
            // the freshly loaded packages array (so all fields are current)
            if (this.packageDetailView && this.selectedPackage) {
              const pkgId = this.selectedPackage.id ?? this.selectedPackage.packageid;
              this.selectedPackage = this.packages.find(x => x.id === pkgId) ?? this.selectedPackage;
            }
          } else {
            this.showPackagePopup = false;
            this.showPackageList = true;
            this.packageDetailView = false;
          }
        }

        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'No product data found');
      }
    });
  }

  // ============================
  // VIEW ALL
  // ============================

  showAllPackages() {
    // ── FIX: Clear stale session state FIRST so loadPackages() (triggered
    //         by ngOnChanges when the parent re-renders this component) does
    //         not restore the old detail view over the top of the list. ──
    this.clearPackageViewState();

    this.showPackagePopup = false;
    this.showPackageList = true;
    this.packageDetailView = false;
    this.selectedPackage = null;
    this.savePackageViewState();
    this.cdr.detectChanges();
  }

  // ============================
  // SINGLE DETAIL
  // ============================

  onPackageSelected(pkg: any) {
    this.selectedPackage = pkg;
    this.packageDetailView = true;
    this.showPackagePopup = false;
    this.showPackageList = false;
    this.savePackageViewState();

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.cdr.detectChanges();
  }

  // ============================
  // BACK BUTTON
  // ============================

  backToPackages() {
    this.packageDetailView = false;
    this.showPackageList = true;
    this.selectedPackage = null;
    this.savePackageViewState();
    this.cdr.detectChanges();
  }

  // ============================
  // CART
  // ============================

  onAddToCart(pkg: any) {
    this.notificationService.showMessage('success', 'Added to cart', `${pkg.packagename} added to cart`);
  }
}