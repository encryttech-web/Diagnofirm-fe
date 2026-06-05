import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, Input, OnDestroy, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { HttpService } from '@/layout/service/http.service';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ConfigService } from '../services/config.service';
import { ToastvalueService } from '../services/toastvalue.service';
import { GlobalConstants } from '../services/global.constant';
import { DataService } from '../services/data.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { NotificationService } from '../services/notification.service';
import { NavigationService } from '../services/navigation.service';
import { Testingfacilities } from '../testingfacilities/testingfacilities';
import { Productlist } from '../productlist/productlist';
import { PackageDetail } from '../package/package-detail/package-detail';

// ─── sessionStorage key ───────────────────────────────────────────────────────
const HC_VIEW_STATE_KEY = 'diagnofirm_hc_view_state';

@Component({
  selector: 'app-healthcondition',
  standalone: true,
  imports: [CommonModule, Testingfacilities, Productlist, PackageDetail],
  templateUrl: './healthcondition.html',
  styleUrl: './healthcondition.scss',
  providers: [
    ConfirmationService,
    MessageService,
    CustomerService,
    ProductService,
    NotificationService,
    FilterService,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Healthcondition implements OnInit, OnChanges, OnDestroy {

  @Input() categoryId: any;
  @Input() subcategoryId: any;

  subcategories: any[] = [];
  healthconditionlist: any;
  subcatprodview: boolean = false;
  selectedCategoryId: number = 0;
  selectedSubcategoryId: number = 0;
  categories: any;
  subcategory: any;

  // ── Package detail view (triggered from topbar search popup) ──
  packageDetailView: boolean = false;
  selectedPackage: any = null;

  private destroy$ = new Subject<void>();

  constructor(
    private HTTPSERVICE: HttpService,
    private CDR: ChangeDetectorRef,
    private navigation: Router,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private dataService: DataService,
    private notificationService: NotificationService,
    private navService: NavigationService,
  ) { }

  ngOnInit() {
    // ── Restore view state ONLY if a saved state exists.
    // If the footer cleared HC_VIEW_STATE_KEY before navigating here,
    // restoreViewState() finds nothing and the component defaults to the
    // category list screen — which is the correct behaviour.
    this.restoreViewState();

    this.getcategory();

    // ── When topbar/menu search selects a package while on this screen ──
    this.navService.packageSelected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pkg: any) => {
        this.selectedPackage = pkg;
        this.packageDetailView = true;
        this.subcatprodview = false;
        this.navService.clearPending();
        this.saveViewState();
        this.CDR.detectChanges();
      });

    // ── When Health Condition menu clicked while already on this page ──
    this.navService.resetHealthCondition$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.subcatprodview    = false;
        this.packageDetailView = false;
        this.selectedPackage   = null;
        this.selectedCategoryId    = 0;
        this.selectedSubcategoryId = 0;
        this.clearViewState();
        this.CDR.detectChanges();
      });

    this.CDR.detectChanges();
  }

  ngOnChanges() {
    // Only reset if no saved state exists (i.e. first load, not a refresh)
    const hasSavedState = !!sessionStorage.getItem(HC_VIEW_STATE_KEY);
    if (!hasSavedState) {
      this.subcatprodview = false;
    }

    this.getcategory();

    this.navService.packageSelected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((pkg: any) => {
        this.selectedPackage = pkg;
        this.packageDetailView = true;
        this.subcatprodview = false;
        this.navService.clearPending();
        this.saveViewState();
        this.CDR.detectChanges();
      });

    this.CDR.detectChanges();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================
  // SESSION STORAGE: VIEW STATE
  // ============================

  private saveViewState(): void {
    try {
      const state = {
        subcatprodview: this.subcatprodview,
        packageDetailView: this.packageDetailView,
        selectedCategoryId: this.selectedCategoryId,
        selectedSubcategoryId: this.selectedSubcategoryId,
        selectedPackage: this.selectedPackage,
      };
      sessionStorage.setItem(HC_VIEW_STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save health condition view state', e);
    }
  }

  private restoreViewState(): void {
    try {
      const raw = sessionStorage.getItem(HC_VIEW_STATE_KEY);
      // Nothing saved (e.g. footer cleared the key) → stay on list view
      if (!raw) return;
      const state = JSON.parse(raw);
      this.subcatprodview    = state.subcatprodview    ?? false;
      this.packageDetailView = state.packageDetailView ?? false;
      this.selectedCategoryId    = state.selectedCategoryId    ?? 0;
      this.selectedSubcategoryId = state.selectedSubcategoryId ?? 0;
      this.selectedPackage   = state.selectedPackage   ?? null;
    } catch (e) {
      console.warn('Could not restore health condition view state', e);
    }
  }

  private clearViewState(): void {
    try {
      sessionStorage.removeItem(HC_VIEW_STATE_KEY);
    } catch (e) { /* ignore */ }
  }

  // ============================
  // NAVIGATION
  // ============================

  gotoProductView(subcategory: any) {
    this.packageDetailView = false;
    this.selectedPackage = null;
    this.subcatprodview = true;
    this.selectedSubcategoryId = subcategory.id;
    this.selectedCategoryId = subcategory.categoryid;
    this.saveViewState();
  }

  backToHealthCondition() {
    this.packageDetailView = false;
    this.selectedPackage = null;
    this.subcatprodview = false;
    this.selectedCategoryId = 0;
    this.selectedSubcategoryId = 0;
    this.clearViewState();
    this.CDR.detectChanges();
  }

  // ============================
  // API CALLS
  // ============================

  getcategory() {
    let url = GlobalConstants.Authurl + GlobalConstants.Getcategory;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.categories = response['response']['ref1'];
        this.Healthconditionlist();
        this.CDR.detectChanges();
      } else {
        alert('No product data found');
      }
    });
  }

  Healthconditionlist() {
    const healthConditionCategoryId = this.categories.find(
      (x: any) => x.categoryname?.replace(/\s+/g, '')
        .toLowerCase() === 'healthcondition'
    )?.id;

    this.getsubcategorybyId(healthConditionCategoryId);
  }

  getsubcategorybyId(categoryid: any) {
    const input = { categoryid: Number(categoryid) };
    let url = GlobalConstants.Authurl + GlobalConstants.GetsubcategorybyCategoryId;

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status == 'success') {
        this.subcategories = response['response']['ref1'];
        this.CDR.detectChanges();
      } else {
        return;
      }
    });
  }
}
