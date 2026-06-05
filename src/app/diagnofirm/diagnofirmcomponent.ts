import {
  ChangeDetectorRef,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { HttpService } from '@/layout/service/http.service';
import { ToastvalueService } from './services/toastvalue.service';
import { ConfigService } from './services/config.service';
import { NotificationService } from './services/notification.service';
import { DataService } from './services/data.service';
import { GlobalConstants } from './services/global.constant';

import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';

import {
  ConfirmationService,
  MessageService,
  FilterService
} from 'primeng/api';

import { Testingfacilities } from './testingfacilities/testingfacilities';
import { PackageDetail } from './package/package-detail/package-detail';
import { Package } from './package/package';
import { Productlist } from './productlist/productlist';
import { NavigationService } from './services/navigation.service';

export interface Organ {
  name: string;
  image: string;
  slug: string;
}

export interface Condition {
  name: string;
  slug: string;
}

export interface Award {
  title: string;
  image: string;
}

export interface ProcessStep {
  label: string;
}

interface FAQItem {
  question: string;
  answer: string;
  open: boolean;
}

// ─── Session storage key for view state persistence ───────────────────────────
const VIEW_STATE_KEY = 'diagnofirm_view_state';

// ─── FIX: Keep in sync with package.ts so this component can clear the
//          child's stale detail state when "View All" is triggered. ──────────
const PKG_VIEW_STATE_KEY = 'diagnofirm_pkg_view_state';

@Component({
  selector: 'app-diagnofirmcomponent',
  standalone: true,

  imports: [
    CommonModule,
    RouterModule,
    Testingfacilities,
    Package,
    Productlist
  ],

  templateUrl: './diagnofirmcomponent.html',
  styleUrls: ['./diagnofirmcomponent.scss'],

  providers: [
    ConfirmationService,
    MessageService,
    CustomerService,
    ProductService,
    NotificationService,
    FilterService
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Diagnofirmcomponent implements OnInit, OnDestroy {

  // ============================
  // DESTROY SIGNAL
  // ============================
  private destroy$ = new Subject<void>();

  // ============================
  // VIEW FLAGS
  // ============================
  showHome: boolean = true;
  showTestingFacilities: boolean = false;
  showPackageList: boolean = false;
  showPackageDetail: boolean = false;
  subcatprodview: boolean = false;

  // ============================
  // CART STATE
  // ============================
  private readonly CART_KEY = 'diagnofirm_cart';

  // ============================
  // SELECTED IDS
  // ============================
  selectedCategoryId: number = 0;
  selectedSubcategoryId: number = 0;
  selectedPackageId: number = 0;

  // ============================
  // DATA VARIABLES
  // ============================
  getsubcategoryist: any;
  organs: any;
  getsubcategorylist: any;
  healthconditionlist: any;
  organList: any;
  faqList: any;
  categories: any;
  faqs: any;
  subcategories: any;
  selectedtype: string = '';

  // ============================
  // Package FILTER
  // ============================
  allPackages: any[] = [];
  packages: any[] = [];
  selectedFilter = 'All';
  filters = ['All', 'Male', 'Female'];

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private navService: NavigationService
  ) { }

  // ============================
  // LIFECYCLE
  // ============================

  ngOnInit() {
    this.startCarousel();

    // ── Restore view state from sessionStorage on refresh ──
    this.restoreViewState();

    this.loadPackages();
    this.getcategory();
    this.loadSubcategory();
    this.loadFaqs();

    // ── Check for pending navigation from footer/menu ──
    if (this.navService.pendingPackage) {
      this.onNavPackageSelected(this.navService.pendingPackage);
      this.navService.clearPending();
    } else if (this.navService.pendingViewAll) {
      this.onNavViewAll();
      this.navService.clearPending();
    }

    // ── Live subscriptions for same-page navigation ────
    this.navService.packageSelected$
      .pipe(takeUntil(this.destroy$))
      .subscribe(pkg => {
        this.onNavPackageSelected(pkg);
        this.navService.clearPending();
      });

    this.navService.viewAllPackages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onNavViewAll();
        this.navService.clearPending();
      });

    this.navService.goHome$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.goHome();
      });

    this.cdr.detectChanges();
  }

  // ── FIX: ngOnChanges removed — it was duplicating subscriptions on every
  //         input change (same bug as package.ts). Diagnofirmcomponent has no
  //         @Input()s that require ngOnChanges here. ──

  ngOnDestroy() {
    this.stopCarousel();
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================
  // SESSION STORAGE: VIEW STATE
  // ============================

  /**
   * Saves the current view flags and selected IDs to sessionStorage.
   * Called whenever the view changes so a refresh restores the same screen.
   */
  private saveViewState(): void {
    try {
      const state = {
        showHome: this.showHome,
        showTestingFacilities: this.showTestingFacilities,
        showPackageList: this.showPackageList,
        showPackageDetail: this.showPackageDetail,
        subcatprodview: this.subcatprodview,
        selectedCategoryId: this.selectedCategoryId,
        selectedSubcategoryId: this.selectedSubcategoryId,
        selectedPackageId: this.selectedPackageId,
        selectedtype: this.selectedtype,
      };
      sessionStorage.setItem(VIEW_STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save view state', e);
    }
  }

  /**
   * Restores view flags and selected IDs from sessionStorage.
   * Falls back to home screen if nothing is stored.
   */
  private restoreViewState(): void {
    try {
      const raw = sessionStorage.getItem(VIEW_STATE_KEY);
      if (!raw) {
        // Nothing stored — default to home
        this.showHome = true;
        this.showTestingFacilities = false;
        this.showPackageList = false;
        this.showPackageDetail = false;
        this.subcatprodview = false;
        return;
      }

      const state = JSON.parse(raw);
      this.showHome = state.showHome ?? true;
      this.showTestingFacilities = state.showTestingFacilities ?? false;
      this.showPackageList = state.showPackageList ?? false;
      this.showPackageDetail = state.showPackageDetail ?? false;
      this.subcatprodview = state.subcatprodview ?? false;
      this.selectedCategoryId = state.selectedCategoryId ?? 0;
      this.selectedSubcategoryId = state.selectedSubcategoryId ?? 0;
      this.selectedPackageId = state.selectedPackageId ?? 0;
      this.selectedtype = state.selectedtype ?? '';
    } catch (e) {
      console.warn('Could not restore view state', e);
      this.showHome = true;
    }
  }

  // ── CAROUSEL ──────────────────────────────────────────
  slides = [
    {
      image: 'assets/images/banner1.jpg',
      title: 'Welcome to',
      subtitle: 'Diagnofirm',
      caption: 'Medical Laboratories'
    },
    {
      image: 'assets/images/banner2.jpg',
      title: 'Quality',
      subtitle: 'Diagnostic',
      caption: 'Services'
    },
    {
      image: 'assets/images/banner3.jpg',
      title: 'Trusted',
      subtitle: 'Healthcare',
      caption: 'Partner'
    },
  ];

  currentSlide = 0;
  private carouselTimer: any;

  startCarousel() {
    this.stopCarousel();
    this.carouselTimer = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.slides.length;
      this.cdr.detectChanges();
    }, 4000);
  }

  stopCarousel() {
    clearInterval(this.carouselTimer);
  }

  nextSlide() {
    this.stopCarousel();
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    this.startCarousel();
  }

  prevSlide() {
    this.stopCarousel();
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.startCarousel();
  }

  goToSlide(index: number) {
    this.stopCarousel();
    this.currentSlide = index;
    this.startCarousel();
  }


  

  ngAfterViewInit(): void {

  const counters = document.querySelectorAll('.stat-number');

  counters.forEach((counter: any) => {

    const text = counter.innerText.trim();

    let target = 0;
    let suffix = '';

    // Extract number and suffix
    if (text.includes('M')) {
      target = parseInt(text);
      suffix = 'M +';
    } else {
      target = parseInt(text);
      suffix = ' +';
    }

    let count = 0;

    counter.innerText = '0';

    const increment = Math.max(1, Math.ceil(target / 100));

    const interval = setInterval(() => {

      count += increment;

      if (count >= target) {
        count = target;
      }

      counter.innerText = count + suffix;

      if (count >= target) {
        clearInterval(interval);
      }

    }, 70);

  });

}





  // ============================
  // LOAD PACKAGES
  // ============================

  loadPackages() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getpackage;
    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.allPackages = response['response']['ref1'];
        this.applyPackageFilter();
        this.cdr.detectChanges();
      }
    });
  }

  // ============================
  // Package FILTER
  // ============================

  setFilter(filter: string): void {
    this.selectedFilter = filter;
    this.applyPackageFilter();
  }

  private applyPackageFilter(): void {
    if (!this.allPackages?.length) {
      this.packages = [];
      return;
    }

    if (this.selectedFilter === 'All') {
      this.packages = this.allPackages.slice(0, 4);
      return;
    }

    const keyword = this.selectedFilter.toLowerCase();
    this.packages = this.allPackages
      .filter((pkg: any) => {
        const gender = (pkg.packagegender ?? '').toString().toLowerCase().trim();
        return gender === keyword;
      })
      .slice(0, 4);

    this.cdr.detectChanges();
  }

  // ============================
  // NAVIGATION SERVICE HANDLERS
  // ============================

  onNavPackageSelected(pkg: any) {
    this.showHome = false;
    this.showPackageList = false;
    this.subcatprodview = false;
    this.showPackageDetail = false;
    this.selectedPackageId = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.selectedPackageId = pkg.id ?? pkg.packageid;
      this.showPackageDetail = true;
      this.saveViewState();
      this.cdr.detectChanges();
    }, 0);
  }

  onNavViewAll() {
    // ── FIX: Clear the Package child's sessionStorage state BEFORE switching
    //         views. When showPackageList becomes true, Angular re-creates (or
    //         re-runs ngOnChanges on) the <app-package> child with packageId=0.
    //         loadPackages() inside it checks sessionStorage and — if the old
    //         detail state is still there — restores detail view instead of
    //         showing the list. Clearing it here ensures a clean list render. ──
    try { sessionStorage.removeItem(PKG_VIEW_STATE_KEY); } catch (e) { /* ignore */ }

    this.showHome = false;
    this.showPackageDetail = false;
    this.showPackageList = false;
    this.subcatprodview = false;
    this.selectedPackageId = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.showPackageList = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.saveViewState();
      this.cdr.detectChanges();
    }, 0);
  }

  // ============================
  // GO HOME
  // ============================

  goHome() {
    this.showHome = true;
    this.showTestingFacilities = false;
    this.showPackageList = false;
    this.showPackageDetail = false;
    this.subcatprodview = false;
    this.selectedCategoryId = 0;
    this.selectedSubcategoryId = 0;
    this.selectedPackageId = 0;
    this.saveViewState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToPackageList(): void {
    this.showHome = false;
    this.showTestingFacilities = false;
    this.showPackageList = true;
    this.showPackageDetail = false;
    this.selectedPackageId = 0;
    this.saveViewState();
  }

  // ============================
  // FAQ
  // ============================

  // loadFaqs() {
  //   const url = GlobalConstants.Authurl + GlobalConstants.Getfaq;

  //   this.dataService.getData(url).subscribe((response: any) => {
  //     if (response.status == 'success') {
  //       this.faqs = response['response']['ref1'].map((x: any) => ({
  //         ...x,
  //         isOpen: false
  //       }));
  //       this.cdr.detectChanges();
  //     } else {
  //       this.notificationService.showMessage('error', 'Error', 'No FAQ data found');
  //     }
  //   });
  // }

  loadFaqs() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getfaqbyhomecheck;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.faqs = response['response']['ref1'].map((x: any) => ({
          ...x,
          isOpen: false
        }));
        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'No FAQ data found');
      }
    });
  }

  toggleFaq(index: number) {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }

  toggle(item: any): void {
    item.open = !item.open;
  }

  // ============================
  // SUBCATEGORY
  // ============================

  loadSubcategory() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getsubcategory;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.subcategories = response['response']['ref1'];
        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'No category data found');
      }
    });
  }

  // ============================
  // CATEGORIES
  // ============================

  getcategory() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getcategory;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.categories = response['response']['ref1'];
        this.Organlist();
        this.Healthconditionlist();
        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'No package data found');
      }
    });
  }

  // ============================
  // ORGAN LIST
  // ============================

  Organlist() {
    const organCategoryId = this.categories.find(
      (x: any) => x.categoryname?.replace(/\s+/g, '').toLowerCase() === 'organ'
    )?.id;
    this.getsubcategory(organCategoryId, 'organ');
  }

  // ============================
  // HEALTH CONDITION LIST
  // ============================

  Healthconditionlist() {
    const healthConditionCategoryId = this.categories.find(
      (x: any) => x.categoryname?.replace(/\s+/g, '').toLowerCase() === 'healthcondition'
    )?.id;
    this.getsubcategory(healthConditionCategoryId, 'healthcondition');
  }

  // ============================
  // GET SUBCATEGORY
  // ============================

  getsubcategory(categoryId: any, type: string) {
    const input = { categoryid: Number(categoryId) };
    const url = GlobalConstants.Authurl + GlobalConstants.GetsubcategorybyCategoryId;

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status == 'success') {
        switch (type) {
          case 'subcategory':
            this.getsubcategorylist = response.response.ref1;
            break;
          case 'healthcondition':
            this.healthconditionlist = response.response.ref1.slice(0, 10);
            break;
          case 'organ':
            this.organList = response.response.ref1;
            break;
        }
        this.cdr.detectChanges();
      }
    });
  }

  // ============================
  // SERVICES
  // ============================

  services = [
    { title: 'Phlebotomy', image: '../../assets/images/Phlebotomy -1.png' },
    { title: 'Sample Processing', image: '../../../assets/images/Phlebotomy 1.png' },
    { title: 'Clinical Microbiology', image: '../../../assets/images/Phlebotomy 1 (2).png' },
    { title: 'Virology', image: '../../../assets/images/Phlebotomy 1 (3).png' },
    { title: 'Haematology', image: '../../../assets/images/Phlebotomy 1 (4).png' },
    { title: 'Cytology & Histology', image: '../../../assets/images/Phlebotomy 1 (5).png' }
  ];

  // ============================
  // ORGAN CAROUSEL
  // ============================

  @ViewChild('organCarousel')
  organCarousel!: ElementRef<HTMLDivElement>;

  scrollOrgans(direction: 'left' | 'right'): void {
    const el = this.organCarousel.nativeElement;
    el.scrollBy({ left: direction === 'right' ? 300 : -300, behavior: 'smooth' });
  }

  // ============================
  // PACKAGE CLICK (home cards)
  // ============================

  onpackageSelect(item: any): void {
    this.showPackageDetail = false;
    this.selectedPackageId = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.selectedPackageId = item.id ?? item.packageid;
      this.showHome = false;
      this.showTestingFacilities = false;
      this.showPackageList = false;
      this.showPackageDetail = true;
      this.saveViewState();
      this.cdr.detectChanges();
    }, 0);
  }

  // ============================
  // ORGAN CLICK
  // ============================










  onOrganSelect(subcategory: any): void {
    this.subcatprodview = false;
    this.selectedCategoryId = 0;
    this.selectedSubcategoryId = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.selectedCategoryId = subcategory.categoryid;
      this.selectedSubcategoryId = subcategory.id;
      this.selectedtype = 'Organ';
      this.showHome = false;
      this.showPackageList = false;
      this.showPackageDetail = false;
      this.subcatprodview = true;
      this.saveViewState();
      this.cdr.detectChanges();
    }, 0);
  }

  // ============================
  // CONDITION CLICK
  // ============================

  onConditionSelect(subcategory: any): void {
    this.subcatprodview = false;
    this.selectedCategoryId = 0;
    this.selectedSubcategoryId = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.selectedCategoryId = subcategory.categoryid;
      this.selectedSubcategoryId = subcategory.id;
      this.selectedtype = 'Health condition';
      this.showHome = false;
      this.showPackageList = false;
      this.showPackageDetail = false;
      this.subcatprodview = true;
      this.saveViewState();
      this.cdr.detectChanges();
    }, 0);
  }

  // ============================
  // AWARDS
  // ============================

  @ViewChild('awardsCarousel')
  awardsCarousel!: ElementRef<HTMLDivElement>;

  awardList: Award[] = [
    { title: 'Award 1', image: '../../../assets/images/20260211_144838 1 (1) copy 2.png' },
    { title: 'Award 2', image: '../../../assets/images/20260211_144838 2 copy 2.png' },
    { title: 'Award 3', image: '../../../assets/images/20260211_144838 3 (1).png' },
    { title: 'Award 4', image: '../../../assets/images/20260211_144838 4.png' },
    { title: 'Award 5', image: '../../../assets/images/20260211_144838 5.png' },
    { title: 'Award 6', image: '../../../assets/images/20260211_144838 6.png' }
  ];

  scrollAwards(direction: 'left' | 'right'): void {
    const el = this.awardsCarousel.nativeElement;
    el.scrollBy({ left: direction === 'right' ? 300 : -300, behavior: 'smooth' });
  }

  // ============================
  // PROCESS
  // ============================

  processList: ProcessStep[] = [
    { label: 'Book test or\nHome collection' },
    { label: 'Sample pickup\nat your doorstep' },
    { label: 'Tests done at\ncertified lab' },
    { label: 'Reports delivered\nonline' }
  ];

  // ============================
  // ADD PACKAGE TO CART (home screen cards)
  // ============================

  addPackageToCart(event: MouseEvent, pkg: any): void {
    event.stopPropagation();

    const cartItem = {
      prod_id: null,
      packg_id: pkg.packg_id ?? pkg.id ?? pkg.packageid ?? null,
      cart_desc: pkg.packagename ?? pkg.packagehead,
      price: Number(pkg.packageprice ?? pkg.price ?? 0),
      prod_total: Number(pkg.packageprice ?? pkg.price ?? 0),
      cart_total: Number(pkg.packageprice ?? pkg.price ?? 0),
      cart_qty: 1,
      usr_id: '1',
      username: '1',
      is_active: '1'
    };

    try {
      const raw = localStorage.getItem(this.CART_KEY);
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

      localStorage.setItem(this.CART_KEY, JSON.stringify(stored));
      this.navService.notifyCartUpdated();

      this.notificationService.showMessage(
        'success', 'Added to cart', `${cartItem.cart_desc} added to cart`
      );

    } catch (e) {
      this.notificationService.showMessage('error', 'Error', 'Could not add to cart');
    }
  }

  goToPackage(pkg: any) {
    this.navService.selectPackage(pkg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goViewAll() {
    this.navService.viewAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}