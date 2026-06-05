// package-list.component.ts
import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavigationService } from '@/diagnofirm/services/navigation.service';
import { CART_STORAGE_KEY } from '@/diagnofirm/productlist/productlist';

@Component({
  selector: 'app-package-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './package-list.html',
  styleUrls: ['./package-list.scss']
})
export class PackageList implements OnChanges {

  /** Packages array fed from parent (Package component via API) */
  @Input() packages: any[] = [];

  /** Emits the selected package object upward */
  @Output() packageSelected = new EventEmitter<any>();

  /** Emits add-to-cart action without navigating */
  @Output() addedToCart = new EventEmitter<any>();

  // =========================
  // PAGINATION
  // =========================
  currentPageIndex: number = 1;
  itemsPerPage: number = 15;


  ngOnInit() {

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  get paginatedPackages(): any[] {
    const start = (this.currentPageIndex - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return (this.packages || []).slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil((this.packages?.length || 0) / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPageIndex = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  constructor(private navService: NavigationService) { }

  // Reset to page 1 whenever packages input changes
  ngOnChanges(): void {
    this.currentPageIndex = 1;
  }

  onPackageClick(pkg: any) {
    this.packageSelected.emit(pkg);
  }

  addToCart(event: MouseEvent, pkg: any) {
    event.stopPropagation();

    // Build cart item — same shape as productlist.ts and package-detail.ts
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

    // Merge into localStorage (no duplicates; bump qty if exists)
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
    } catch (e) {
      console.error('Cart storage error', e);
    }

    this.addedToCart.emit(pkg);
  }
}
