import { HttpService } from '@/layout/service/http.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, Input, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { GlobalConstants } from '../services/global.constant';
import { NavigationService } from '../services/navigation.service';
import { NotificationService } from '../services/notification.service';
import { ToastvalueService } from '../services/toastvalue.service';
import { CommonModule } from '@angular/common';
import { Quickview } from '../quickview/quickview';

// ─── localStorage key used across all components ───────────────────────────
export const CART_STORAGE_KEY = 'diagnofirm_cart';

// ─── sessionStorage key for product list view state ───────────────────────
const PROD_VIEW_STATE_KEY = 'diagnofirm_prod_view_state';

@Component({
  selector: 'app-productlist',
  imports: [CommonModule, Quickview],
  templateUrl: './productlist.html',
  styleUrl: './productlist.scss',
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
export class Productlist implements OnInit, OnChanges {

  currentPage: string = 'list';

  @Input() categoryId!: number;
  @Input() subcategoryId!: number;
  @Input() type!: string;

  subcategory: any;
  productlist: any;
  faqs: any;

  selectedProduct: any;

  // cartItems is kept in sync with localStorage for add/update operations
  cartItems: any[] = [];

  // =========================
  // PAGINATION
  // =========================
  currentPageIndex: number = 1;
  itemsPerPage: number = 15;

  get paginatedProducts(): any[] {
    const start = (this.currentPageIndex - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return (this.productlist || []).slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil((this.productlist?.length || 0) / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPageIndex = page;
    this.saveProdViewState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private navigation: Router,
    private route: ActivatedRoute,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private navService: NavigationService,
  ) { }

  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    this.loadCartFromStorage();
    this.loadFaqs();

    const qp = this.route.snapshot.queryParams;

    // ── Resolve categoryId / subcategoryId from @Input or query params ──
    if (!this.categoryId && qp['categoryId']) {
      this.categoryId = Number(qp['categoryId']);
    }
    if (!this.subcategoryId && qp['subcategoryId']) {
      this.subcategoryId = Number(qp['subcategoryId']);
    }

    // ── If IDs are still missing, try to restore from sessionStorage ──
    if (!this.categoryId || !this.subcategoryId) {
      this.restoreProdViewState();
    }

    // ── Restore pagination page index if available ──
    try {
      const raw = sessionStorage.getItem(PROD_VIEW_STATE_KEY);
      if (raw) {
        const state = JSON.parse(raw);
        if (state.currentPageIndex) {
          this.currentPageIndex = state.currentPageIndex;
        }
        if (state.currentPage) {
          this.currentPage = state.currentPage;
        }
      }
    } catch (e) { /* ignore */ }

    this.getsubcategorybyId();
    this.getproductbysubcategoryId(this.categoryId, this.subcategoryId);
    this.cdr.detectChanges();
  }

  ngOnChanges() {
    // Save the incoming IDs so refresh can restore them
    if (this.categoryId && this.subcategoryId) {
      this.saveProdViewState();
    }

    this.getsubcategorybyId();
    this.getproductbysubcategoryId(this.categoryId, this.subcategoryId);
    this.loadFaqs();
    this.cdr.detectChanges();
  }

  // ============================
  // SESSION STORAGE: PRODUCT VIEW STATE
  // ============================

  private saveProdViewState(): void {
    try {
      const state = {
        categoryId: this.categoryId,
        subcategoryId: this.subcategoryId,
        currentPageIndex: this.currentPageIndex,
        currentPage: this.currentPage,
      };
      sessionStorage.setItem(PROD_VIEW_STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save product view state', e);
    }
  }

  private restoreProdViewState(): void {
    try {
      const raw = sessionStorage.getItem(PROD_VIEW_STATE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (!this.categoryId && state.categoryId) {
        this.categoryId = state.categoryId;
      }
      if (!this.subcategoryId && state.subcategoryId) {
        this.subcategoryId = state.subcategoryId;
      }
      if (state.currentPageIndex) {
        this.currentPageIndex = state.currentPageIndex;
      }
      if (state.currentPage) {
        this.currentPage = state.currentPage;
      }
    } catch (e) {
      console.warn('Could not restore product view state', e);
    }
  }

  // ─── localStorage helpers ──────────────────────────────────────────────────

  private loadCartFromStorage(): void {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      this.cartItems = raw ? JSON.parse(raw) : [];
    } catch {
      this.cartItems = [];
    }
  }

  private saveCartToStorage(): void {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cartItems));
  }

  // ─── API calls ─────────────────────────────────────────────────────────────

  getsubcategorybyId() {
    if (!this.subcategoryId) return;
    const input = { subcategoryid: Number(this.subcategoryId) };
    const url = GlobalConstants.Authurl + GlobalConstants.GetsubcategorybyId;

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status === 'success') {
        this.subcategory = response['response']['ref1'][0];
        this.cdr.detectChanges();
      }
    });
  }

  getproductbysubcategoryId(categoryid: any, subcategoryid: any) {
    if (!categoryid || !subcategoryid) return;
    const input = {
      categoryid: Number(categoryid),
      subcategoryid: Number(subcategoryid),
    };
    const url = GlobalConstants.Authurl + GlobalConstants.Getbycatandsubcat;

    this.dataService.addData(url, input).subscribe((res: any) => {
      if (res.status === 'success') {
        this.productlist = res.response.ref1;
        // Don't reset page index here — restore handles it on refresh
      }
    });
  }

  // ─── FAQ ──────────────────────────────────────────────────────────────────

  loadFaqs() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getfaq;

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

  // ─── Quick View ───────────────────────────────────────────────────────────

  openQuickView(product: any) {
    this.selectedProduct = product;
    this.currentPage = 'quickview';
    this.saveProdViewState();
  }

  // ─── ADD TO CART → localStorage only ─────────────────────────────────────

  openCart(product: any) {
    this.loadCartFromStorage();

    const incomingQty = product.cart_qty || 1;

    const existing = this.cartItems.find(x => x.prod_id === product.id);

    if (existing) {
      existing.cart_qty += incomingQty;
      existing.prod_total = existing.price * existing.cart_qty;
    } else {
      const newItem = {
        id: -Date.now(),
        usr_id: '1',
        prod_id: product.id,
        packg_id: null,
        cart_qty: incomingQty,
        price: product.productprice,
        prod_total: product.productprice * incomingQty,
        cart_total: product.productprice * incomingQty,
        cart_desc: product.productheadname,
        is_active: '1',
        username: '1',
        productimage: product.productimage,
        productimagename: product.productimagename,
      };
      this.cartItems.push(newItem);
    }

    const grandTotal = this.cartItems.reduce((s, i) => s + i.prod_total, 0);
    this.cartItems.forEach(i => (i.cart_total = grandTotal));

    this.saveCartToStorage();
    this.navService.notifyCartUpdated();
    this.notificationService.showMessage('success', 'Added', 'Product added to cart');
    this.cdr.detectChanges();
  }

  // ─── BACK ─────────────────────────────────────────────────────────────────

  goBackToList() {
    this.loadCartFromStorage();
    this.currentPage = 'list';
    this.saveProdViewState();
  }
}
