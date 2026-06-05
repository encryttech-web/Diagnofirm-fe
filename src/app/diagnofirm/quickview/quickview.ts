import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { NotificationService } from '../services/notification.service';
import { HttpService } from '@/layout/service/http.service';
import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { ToastvalueService } from '../services/toastvalue.service';

@Component({
  selector: 'app-quickview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quickview.html',
  styleUrls: ['./quickview.scss']
})
export class Quickview {

  @Input() product: any;

  @Output() back =
    new EventEmitter<void>();

  @Output() cartEvent =
    new EventEmitter<any>();

  quantity: number = 1;
  safeDescription: any;

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {
    this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(this.product?.productgroup);
  }

  // =========================
  // INCREASE QTY
  // =========================

  increaseQty() {

    this.quantity++;
  }

  // =========================
  // DECREASE QTY
  // =========================

  decreaseQty() {

    if (this.quantity > 1) {

      this.quantity--;
    }
  }

  // =========================
  // ADD TO CART
  // =========================

 addToCart() {
  this.cartEvent.emit({
    ...this.product,
    cart_qty: this.quantity  // ← was 'quantity', must be 'cart_qty'
  });
  this.quantity = 1;  // reset after adding
  this.back.emit();   // close modal after adding
}

  // =========================
  // BACK
  // =========================

  goBack() {
  this.quantity = 1;  // ← reset
  this.back.emit();
}
}