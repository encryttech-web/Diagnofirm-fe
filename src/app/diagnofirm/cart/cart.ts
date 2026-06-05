import { CommonModule } from '@angular/common';
import {
  Component, Input, ChangeDetectorRef,
  OnInit, OnChanges, CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../services/notification.service';
import { Checkout } from '../checkout/checkout';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { NavigationService } from '../services/navigation.service';

// ─── Shared keys ──────────────────────────────────────────────────────────
const CART_STORAGE_KEY   = 'diagnofirm_cart';
const CART_VIEW_STATE_KEY = 'diagnofirm_cart_view_state';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, Checkout],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss'],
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
export class Cart implements OnInit, OnChanges {

  /**
   * Parent can still pass cartItems as an @Input (e.g. from productlist),
   * but on init we always prefer localStorage as the source of truth.
   */
  @Input() cartItems: any[] = [];

  selectedProduct: any = null;
  currentPage: string = 'cart';
  checkoutItems: any[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private notification: NotificationService,
    private navService: NavigationService
  ) { }

  ngOnInit() {
    this.loadCartFromStorage();
    // ── Restore page (cart vs checkout) after a refresh ──
    this.restoreViewState();
  }

  ngOnChanges() {
    // When parent pushes a new cartItems via @Input after the view is up,
    // merge into storage so nothing is lost.
    if (this.cartItems && this.cartItems.length) {
      this.mergeInputIntoStorage(this.cartItems);
      this.loadCartFromStorage();
    }
    this.calculateTotals();
  }

  // ============================
  // SESSION STORAGE: VIEW STATE
  // ============================

  private saveViewState(): void {
    try {
      const state = { currentPage: this.currentPage };
      sessionStorage.setItem(CART_VIEW_STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save cart view state', e);
    }
  }

  private restoreViewState(): void {
    try {
      const raw = sessionStorage.getItem(CART_VIEW_STATE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (state.currentPage) {
        this.currentPage = state.currentPage;
        // If restoring checkout, re-populate selectedProduct from localStorage
        if (this.currentPage === 'checkout') {
          this.selectedProduct = [...this.cartItems];
        }
      }
    } catch (e) {
      console.warn('Could not restore cart view state', e);
    }
  }

  clearViewState(): void {
    try {
      sessionStorage.removeItem(CART_VIEW_STATE_KEY);
    } catch (e) { /* ignore */ }
  }

  // ─── localStorage helpers ────────────────────────────────────────────────

  private loadCartFromStorage(): void {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      this.cartItems = raw ? JSON.parse(raw) : [];
    } catch {
      this.cartItems = [];
    }
    this.calculateTotals();
    this.cdr.detectChanges();
  }

  private saveCartToStorage(): void {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cartItems));
    this.notifyTopbar();
  }

  /**
   * If parent passes new items that aren't already in storage, add them.
   * Avoids duplicates when navigating back and forth.
   */
  private mergeInputIntoStorage(incoming: any[]): void {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const stored: any[] = raw ? JSON.parse(raw) : [];

      incoming.forEach(item => {
        const exists = stored.find(s => s.prod_id === item.prod_id);
        if (!exists) {
          stored.push({ ...item });
        }
      });

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stored));
    } catch { /* ignore */ }
  }

  // ─── REMOVE ITEM ─────────────────────────────────────────────────────────

  removeItem1(item: any, index: number): void {
    this.cartItems.splice(index, 1);
    this.calculateTotals();
    this.saveCartToStorage();
    this.notification.showMessage('success', 'Removed', 'Item removed from cart');
    this.cdr.detectChanges();
  }

  // ─── QTY ─────────────────────────────────────────────────────────────────

  increaseQty(item: any): void {
    item.cart_qty++;
    this.calculateTotals();
    this.saveCartToStorage();
  }

  decreaseQty(item: any): void {
    if (item.cart_qty <= 1) return;
    item.cart_qty--;
    this.calculateTotals();
    this.saveCartToStorage();
  }

  // ─── TOTALS ──────────────────────────────────────────────────────────────

  calculateTotals(): void {
    let grandTotal = 0;

    this.cartItems.forEach(i => {
      i.cart_qty    = i.cart_qty || 1;
      i.prod_total  = (i.price || 0) * i.cart_qty;
      grandTotal   += i.prod_total;
    });

    this.cartItems.forEach(i => {
      i.cart_total = grandTotal;
    });
  }

  get total(): number {
    return this.cartItems.reduce((sum, i) => sum + ((i.price || 0) * (i.cart_qty || 1)), 0);
  }

  // ─── PROCEED TO CHECKOUT ──────────────────────────────────────────────────

  checkout(): void {
    if (!this.cartItems.length) {
      this.notification.showMessage('warn', 'Empty', 'Your cart is empty');
      return;
    }

    this.saveCartToStorage();

    this.checkoutItems    = [...this.cartItems];
    this.selectedProduct  = [...this.cartItems];
    this.currentPage      = 'checkout';

    // ── Persist so refresh lands back on checkout ──
    this.saveViewState();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private notifyTopbar(): void {
    this.navService.notifyCartUpdated();
  }
}
