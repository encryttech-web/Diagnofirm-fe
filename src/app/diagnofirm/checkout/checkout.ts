import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import {
  ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA,
  Input, OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { NotificationService } from '../services/notification.service';
import { GlobalConstants } from '../services/global.constant';
import { DataService } from '../services/data.service';
import { NavigationService } from '../services/navigation.service';
import { EmailService } from '../services/email.service';
import { forkJoin } from 'rxjs';
import { Thankyou } from '../thankyou/thankyou';
import { ToastModule } from 'primeng/toast';

// ─── Shared keys ────────────────────────────────────────────────────────────
const CART_STORAGE_KEY      = 'diagnofirm_cart';
const CHECKOUT_STORAGE_KEY  = 'diagnofirm_checkout';
const CART_VIEW_STATE_KEY   = 'diagnofirm_cart_view_state';   // owned by cart.ts
const CHECKOUT_PAGE_KEY     = 'diagnofirm_checkout_page';     // tracks thankyou state

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, Thankyou, ToastModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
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
export class Checkout implements OnInit {

  /** Optionally injected by parent (Cart), falls back to localStorage */
  @Input() product: any[] = [];

  cartItems: any[] = [];
  currentPage: string = 'checkout';

  // ─── Billing form model ─────────────────────────────────────────────────
  billing = {
    firstName:     '',
    lastName:      '',
    companyName:   '',
    country:       'Botswana',
    address1:      '',
    address2:      '',
    city:          '',
    state:         '',
    zip:           '',
    phone:         '',
    email:         '',
    orderNotes:    '',
    paymentMethod: 'cod'   // 'cod' | 'dpo'
  };

  isPlacingOrder = false;
  orderPlaced    = false;
  orderResult: any = null;
  thankYouData: any = null;
  orderid: any;
  Lastcode: any;

  constructor(
    private cdr: ChangeDetectorRef,
    private dataService: DataService,
    private notification: NotificationService,
    private navService: NavigationService,
    private messageService: MessageService,
    private emailService: EmailService        // ← injected
  ) { }

  ngOnInit() {
    this.getlastcode('diafrm', 'checkout_tbl', 'order_id');
    this.loadCartFromStorage();
    this.restoreBillingFromStorage();
    this.restoreCheckoutPageState();
  }

  // ============================
  // SESSION STORAGE: CHECKOUT PAGE STATE
  // ============================

  private saveCheckoutPageState(): void {
    try {
      const state = { currentPage: this.currentPage, orderResult: this.orderResult };
      sessionStorage.setItem(CHECKOUT_PAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save checkout page state', e);
    }
  }

  private restoreCheckoutPageState(): void {
    try {
      const raw = sessionStorage.getItem(CHECKOUT_PAGE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (state.currentPage === 'thankyou' && state.orderResult) {
        this.orderResult = state.orderResult;
        this.currentPage = 'thankyou';
        this.cdr.detectChanges();
      }
    } catch (e) {
      console.warn('Could not restore checkout page state', e);
    }
  }

  private clearAllPageState(): void {
    try {
      sessionStorage.removeItem(CART_VIEW_STATE_KEY);
      sessionStorage.removeItem(CHECKOUT_PAGE_KEY);
    } catch (e) { /* ignore */ }
  }

  // ============================
  // API
  // ============================

  getlastcode(schemaname: any, tablename: any, columnname: any) {
    const input = { schemaname, tablename, columnname };
    const url = GlobalConstants.Authurl + GlobalConstants.Getlastcode;

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status == 'success') {
        const value = response?.response?.ref1?.[0]?.ref1;
        this.orderid = value || 0;
      }
    });
  }

  // ─── localStorage helpers ────────────────────────────────────────────────

  private loadCartFromStorage(): void {
    try {
      if (this.product && this.product.length) {
        this.cartItems = this.product;
      } else {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        this.cartItems = raw ? JSON.parse(raw) : [];
      }
    } catch {
      this.cartItems = [];
    }
    this.cdr.detectChanges();
  }

  private restoreBillingFromStorage(): void {
    try {
      const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (raw) {
        this.billing = { ...this.billing, ...JSON.parse(raw) };
      }
    } catch { /* ignore */ }
  }

  saveBillingToStorage(): void {
    localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(this.billing));
  }

  private clearAllStorage(): void {
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(CHECKOUT_STORAGE_KEY);
    this.navService.notifyCartUpdated();
  }

  // ─── Computed totals ─────────────────────────────────────────────────────

  get subtotal(): number {
    return this.cartItems.reduce((s, i) => s + ((i.price || 0) * (i.cart_qty || 1)), 0);
  }

  private buildThankYouData(items: any[]): any {
    const firstItem = items?.[0] ?? {};
    return {
      orderNumber:   firstItem.order_id ?? firstItem.check_id ?? ((this.orderid ?? 0) + 1),
      orderDate:     firstItem.created_on ?? firstItem.created_at ?? new Date(),
      total:         firstItem.check_total ?? this.subtotal,
      paymentMethod: this.billing.paymentMethod === 'cod' ? 'Cash on delivery' : 'DPO Pay',
      items:         items ?? []
    };
  }

  // ─── PLACE ORDER ─────────────────────────────────────────────────────────

  placeorder(form: NgForm): void {
    form.form.markAllAsTouched();

    if (form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary:  'Validation Error',
        detail:   'Please fill all required fields correctly.',
        life:     4000
      });
      return;
    }

    this.isPlacingOrder = true;

    // ── Step 1: Persist cart items to DB ──────────────────────────────────
    const cartRequests = this.cartItems.map(item => {
      const cartPayload = {
        usr_id:     item.usr_id || '1',
        prod_id:    item.prod_id,
        packg_id:   item.packg_id || null,
        cart_qty:   item.cart_qty || 1,
        prod_total: item.prod_total || 0,
        cart_total: item.cart_total || this.subtotal,
        cart_desc:  item.cart_desc || '',
        is_active:  '1',
        username:   item.username || '1'
      };
      const cartUrl = GlobalConstants.Authurl + GlobalConstants.Addcart;
      return this.dataService.addData(cartUrl, cartPayload);
    });

    // ── Step 2: Save checkout entries to DB ───────────────────────────────
    const checkoutRequests = this.cartItems.map(item => {
      const checkoutPayload = {
        order_id:           this.orderid + 1,
        usr_id:             item.usr_id || '1',
        prod_id:            item.prod_id,
        packg_id:           item.packg_id || null,
        pay_id:             item.pay_id || 2,
        check_qty:          item.cart_qty || 1,
        prod_total:         item.prod_total || 0,
        check_total:        item.cart_total || this.subtotal,
        check_firstname:    this.billing.firstName,
        check_lastname:     this.billing.lastName,
        check_address1:     this.billing.address1,
        check_address2:     this.billing.address2,
        check_city:         this.billing.city,
        check_state:        this.billing.state,
        check_zip:          this.billing.zip,
        check_phno:         this.billing.phone,
        check_email:        this.billing.email,
        check_addnote:      this.billing.orderNotes,
        is_active:          '1',
        username:           '1'
      };
      const checkoutUrl = GlobalConstants.Authurl + GlobalConstants.Addcheckout;
      return this.dataService.addData(checkoutUrl, checkoutPayload);
    });

    // ── Fire all requests in parallel ─────────────────────────────────────
    forkJoin([...cartRequests, ...checkoutRequests]).subscribe({
      next: (results: any[]) => {
        this.isPlacingOrder = false;

        const allOk = results.every(r => r.status === 'success');

        if (allOk) {
          this.clearAllStorage();

          const lastOrderId = results[results.length - 1].response.ref1[0].order_id;
          this.getcheckout(lastOrderId);

          this.orderPlaced = true;
          this.notification.showMessage('success', 'Order placed', 'Thank you for your order!');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          this.cdr.detectChanges();
        } else {
          this.notification.showMessage('error', 'Error', 'Some items failed to save. Please try again.');
        }
      },
      error: () => {
        this.isPlacingOrder = false;
        this.notification.showMessage('error', 'Error', 'Order failed. Please try again.');
      }
    });
  }

  getcheckout(orderid: any) {
    const input = { ordid: Number(orderid) };
    const url   = GlobalConstants.Authurl + GlobalConstants.GetcheckoutbyOrderid;

    this.dataService.addData(url, input).subscribe((response: any) => {
      if (response.status == 'success') {
        this.orderResult = response['response']['ref1'];
        this.currentPage = 'thankyou';

        // ── Send confirmation emails to customer + admin ──────────────────
        const ordervalue    = this.orderResult?.[0];
        const paymentMethod = this.billing.paymentMethod === 'cod'
                              ? 'Cash on delivery' : 'DPO Pay';

        this.emailService.sendOrderConfirmation({
          orderData:     this.orderResult,
          ordervalue:    ordervalue,
          paymentMethod: paymentMethod
        });

        // ── Persist thankyou state ────────────────────────────────────────
        this.saveCheckoutPageState();
        this.clearAllPageState();

        this.cdr.detectChanges();
      }
    });
  }
}