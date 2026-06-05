import { ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConfirmationService, FilterService, MenuItem, MessageService } from 'primeng/api';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from './app.configurator';
import { LayoutService } from '../service/layout.service';
import { Cart } from '@/diagnofirm/cart/cart';
import { NotificationService } from '@/diagnofirm/services/notification.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ConfigService } from '@/diagnofirm/services/config.service';
import { DataService } from '@/diagnofirm/services/data.service';
import { ToastvalueService } from '@/diagnofirm/services/toastvalue.service';
import { HttpService } from '../service/http.service';
import { NavigationService } from '@/diagnofirm/services/navigation.service';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { GlobalConstants } from '@/diagnofirm/services/global.constant';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterModule, CommonModule, StyleClassModule, AppConfigurator, Cart, FormsModule],
  template: ` <!-- Overlay -->
<div class="overlay" id="overlay"></div>

<!-- ═══════════════════════════════
     TOP BAR (Desktop only)
═══════════════════════════════ -->
<div class="top-bar">
  <div class="top-bar-inner">
    <nav class="top-links">
      
      <a href="#" style="font-weight:bold; color: white">Online Portal</a>
      <a class="find-centers" style="font-weight:bold; color: white" routerLink="/diagnofirm/findNearbyCenters">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
          <circle cx="12" cy="9" r="2.5"/>
        </svg>
        Find Nearby Centers
      </a>
      <a routerLink="/diagnofirm/contact" style="color: white;" >Contact Us</a>
    </nav>
    <div class="top-right">
     
      <button class="cart-btn" [routerLink]="['/diagnofirm/cart']">
  <img src="assets/images/shopping-cart.png">
  <span class="cart-badge" *ngIf="cartCount > 0">{{ cartCount }}</span>
</button>
    </div>
  </div>
</div>

<!-- ═══════════════════════════════
     MAIN HEADER
═══════════════════════════════ -->
<header class="main-header">
  <div class="main-header-inner">

    <!-- Logo -->
    <a href="#" class="logo">
      <div class="logo-icon">
        <img [src]="'assets/images/Rectangle 52.png'" alt="Logo">
      </div>
      
    </a>

    


    <!-- Desktop controls -->
<div class="header-controls">


   <!-- Search (desktop) -->
<div class="search-wrap" style="position:relative;">
  <input
    type="text"
    placeholder="Search your Test"
    [(ngModel)]="searchQuery"
    (input)="onSearch()"
    (focus)="showResults = true"
    (keydown.escape)="closeSearch()"
    autocomplete="off"
  />
  <button class="search-btn">
    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
    </svg>
  </button>

  <!-- Dropdown results -->
  <div class="search-results-dropdown"
    *ngIf="showResults && (searchResults.subs?.length || searchResults.pkgs?.length)">

    <!-- Subcategories -->
    <div *ngIf="searchResults.subs?.length">
      <div class="result-section-label">
        <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
          <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2v-4M9 21H5a2 2 0 01-2-2v-4m0 0h18"/>
        </svg>
        Test Categories
      </div>
      <div class="result-item" *ngFor="let sub of searchResults.subs"
        (mousedown)="navigateToSubcategory(sub)">
        <div class="result-item__icon result-item__icon--sub">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
        </div>
        <div class="result-item__text">
          <span class="result-item__name">{{ sub.subcategoryname }}</span>
          <span class="result-item__meta">{{ sub.subcategorydescription }}</span>
        </div>
        <span class="result-item__tag result-item__tag--sub">Tests</span>
      </div>
    </div>

    <!-- Packages -->
    <div *ngIf="searchResults.pkgs?.length">
      <div class="result-section-label">
        <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
        </svg>
        Health Packages
      </div>
      <div class="result-item" *ngFor="let pkg of searchResults.pkgs"
        (mousedown)="navigateToPackage(pkg)">
        <div class="result-item__icon result-item__icon--pkg">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
          </svg>
        </div>
        <div class="result-item__text">
          <span class="result-item__name">{{ pkg.packagename }}</span>
          <span class="result-item__meta">P{{ pkg.packageprice }} · {{ pkg.packagegender }}</span>
        </div>
        <span class="result-item__tag result-item__tag--pkg">Package</span>
      </div>
    </div>

    <!-- No results -->
    <div class="result-empty"
      *ngIf="!searchResults.subs?.length && !searchResults.pkgs?.length && searchQuery">
      No results found for "{{ searchQuery }}"
    </div>
  </div>
</div>

  <!-- Customer Care -->
  <div style="position:relative" class="ctrl-group" id="ccGroup">
    <button class="ctrl-btn-phone" id="ccBtn" (click)="toggleDropdown('ccDropdown', 'ccGroup')">
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
      </svg>
      <div class="ctrl-phone-info">
        <span class="ctrl-phone-label">Customer Care</span>
        <span class="ctrl-phone-num">{{ customerCareLines[0]?.number }}</span>
      </div>
      <svg class="chevron" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
    <div class="dropdown phone-dropdown" id="ccDropdown">
      <ul class="phone-list">
        <li *ngFor="let line of customerCareLines">
          <a [href]="'tel:' + line.number">
            <div class="ph-icon">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
              </svg>
            </div>
            <div class="ph-info">
              <span class="ph-num">{{ line.number }}</span>
            </div>
          </a>
        </li>
      </ul>
    </div>
  </div>

  <!-- Home Visit Booking -->
  <div style="position:relative" class="ctrl-group" id="hvGroup">
    <button class="ctrl-btn-phone" id="hvBtn" (click)="toggleDropdown('hvDropdown', 'hvGroup')">
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
      <div class="ctrl-phone-info">
        <span class="ctrl-phone-label">Home Visit Booking</span>
        <span class="ctrl-phone-num">{{ homeVisitLines[0]?.number }}</span>
      </div>
      <svg class="chevron" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
    <div class="dropdown phone-dropdown" id="hvDropdown">
      <ul class="phone-list location-list">
        <li *ngFor="let line of homeVisitLines">
          <a [href]="'tel:' + line.number">
            <div class="ph-icon">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
              </svg>
            </div>
            <div class="ph-info">
              <span class="ph-label">{{ line.city }}</span>
              <span class="ph-num">{{ line.number }}</span>
            </div>
          </a>
        </li>
      </ul>
    </div>
  </div>

  <!-- Help & Support -->
  <div style="position:relative" class="ctrl-group" id="helpGroup">
    <button class="ctrl-btn" id="helpBtn" (click)="toggleDropdown('helpDropdown', 'helpGroup')">
      <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/>
        <line x1="12" y1="17" x2="12.01" y2="17" stroke-linecap="round" stroke-width="3"/>
      </svg>
      Help &amp; Support
      <svg class="chevron" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
    <div class="dropdown" id="helpDropdown">
      <ul class="help-list">
        <li *ngFor="let item of helpSupportLinks">
          <a [routerLink]="item.route" (click)="closeAllDropdowns()">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path [attr.d]="item.iconPath"/>
            </svg>
            {{ item.label }}
          </a>
        </li>
      </ul>
    </div>
  </div>

  <!-- Store badges -->
  <div class="store-badges">
    <div class="store-badge play" title="Google Play">
      <a href="https://play.google.com/store/apps/details?id=com.diagnofirm.patient" target="_blank"><img [src]="'assets/images/Rectangle 180.png'" alt="Google Play"></a>
    </div>
    <div class="store-badge apple" title="App Store">
      <a href="https://apps.apple.com/ug/app/diagnofirm/id6474943226" target="_blank"><img [src]="'assets/images/Rectangle 181.png'" alt="App Store"></a>
    </div>
  </div>

</div>

    <!-- Hamburger (mobile only) -->
    <button class="hamburger" id="hamburger" onclick="toggleDrawer()" aria-label="Open menu">
      <span></span><span></span><span></span>
    </button>

  </div>
</header>

<!-- ═══════════════════════════════
     DESKTOP NAV BAR
═══════════════════════════════ -->
<nav class="nav-bar" style="display:none;">
  <div class="nav-bar-inner">

    <div class="nav-item">
      <a href="#" class="nav-link">
        <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Home
      </a>
    </div>

    <!-- DML Health Packages Mega -->
    <div class="nav-item" id="pkgNav">
      <a href="#" class="nav-link" onclick="toggleMega('pkgMega','pkgNav',event)">
        <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        DML Health Packages
      </a>
      <div class="mega-menu" id="pkgMega">
        <div class="mega-menu-image"><div class="img-placeholder"><svg width="80" height="80" fill="none" stroke="#1a8a2e" stroke-width="1.5" viewBox="0 0 24 24" opacity="0.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg></div></div>
        <div class="mega-menu-content">
          <div class="mega-menu-title">Health Packages</div>
          <div class="mega-cols">
            <div>
              <a href="#" class="mega-item">Women's Wellness Package</a>
              <a href="#" class="mega-item">Women's Wellness Comprehensive Package</a>
              <a href="#" class="mega-item">Men's Vitality Package</a>
              <a href="#" class="mega-item">Men's Vitality Comprehensive Package</a>
              <a href="#" class="mega-item">Pregnancy Hormone Test</a>
              <a href="#" class="mega-item">Pregnancy PLUS Comprehensive Package</a>
              <a href="#" class="mega-item">Gestational Diabetes Profile (GTT)</a>
              <a href="#" class="mega-item">NEXTGEN NIPT ADVANCED (Non-Invasive Prenatal Testing – Advanced)</a>
              <a href="#" class="mega-item">PCOS / Hormone Balance Package</a>
            </div>
            <div>
              <a href="#" class="mega-item">Diabetes Monitoring Package</a>
              <a href="#" class="mega-item">Diabetes MAX Package (Advanced)</a>
              <a href="#" class="mega-item">Heart &amp; Stroke Risk Package</a>
              <a href="#" class="mega-item">Weight Gain / Metabolism Package</a>
              <a href="#" class="mega-item">Obesity Package</a>
              <a href="#" class="mega-item">Fatigue &amp; Weakness Package</a>
              <a href="#" class="mega-item">Alcoholism Package</a>
              <a href="#" class="mega-item">Prostate Screen Package (Age 45+)</a>
              <a href="#" class="mega-item">Diabetes BASIC Screening Package</a>
            </div>
          </div>
          <div class="mega-footer"><a href="#" class="view-all-btn">View All</a></div>
        </div>
      </div>
    </div>

    <!-- Health Condition Mega -->
    <div class="nav-item" id="hcNav">
      <a href="#" class="nav-link" onclick="toggleMega('hcMega','hcNav',event)">
        <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
        Health Condition
      </a>
      <div class="mega-menu simple-mega" id="hcMega">
        <div class="mega-menu-content" style="width:100%">
          <div class="mega-menu-title">Browse by Health Condition</div>
          <div class="mega-cols">
            <div>
              <a href="#" class="mega-item">Diabetes &amp; Blood Sugar</a>
              <a href="#" class="mega-item">Heart &amp; Cardiovascular</a>
              <a href="#" class="mega-item">Kidney &amp; Liver</a>
              <a href="#" class="mega-item">Thyroid Disorders</a>
              <a href="#" class="mega-item">Anaemia &amp; Blood Disorders</a>
            </div>
            <div>
              <a href="#" class="mega-item">Sexually Transmitted Infections</a>
              <a href="#" class="mega-item">Cancer Screening</a>
              <a href="#" class="mega-item">Arthritis &amp; Bone Health</a>
              <a href="#" class="mega-item">Allergy Testing</a>
              <a href="#" class="mega-item">Vitamin Deficiency</a>
            </div>
          </div>
          <div class="mega-footer" style="margin-top:12px"><a href="#" class="view-all-btn">View All Conditions</a></div>
        </div>
      </div>
    </div>

    <div class="nav-item"><a href="#" class="nav-link"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2v-4M9 21H5a2 2 0 01-2-2v-4m0 0h18"/></svg> Testing Facilities</a></div>
    <div class="nav-item"><a href="#" class="nav-link"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Quality Assurance</a></div>
    <div class="nav-item"><a href="#" class="nav-link"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6" stroke-linecap="round" stroke-width="3"/><line x1="3" y1="12" x2="3.01" y2="12" stroke-linecap="round" stroke-width="3"/><line x1="3" y1="18" x2="3.01" y2="18" stroke-linecap="round" stroke-width="3"/></svg> Test Directory</a></div>
    <div class="nav-item"><a href="#" class="nav-link"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> Services Manual</a></div>
    <div class="nav-item"><a href="#" class="nav-link item"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> NewsLetter</a></div>

  </div>
</nav>

<!-- ═══════════════════════════════
     MOBILE DRAWER
═══════════════════════════════ -->
<div class="mobile-drawer" id="mobileDrawer">

  <!-- Drawer Header -->
  <div class="drawer-head">
    <a href="#" class="drawer-logo">
      <svg width="36" height="36" viewBox="0 0 52 52" fill="none">
        <path d="M26 3L8 10v14c0 10.5 7.7 20.3 18 23 10.3-2.7 18-12.5 18-23V10L26 3z" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
        <text x="14" y="33" font-family="Arial" font-size="16" font-weight="900" fill="white">D</text>
        <text x="23" y="33" font-family="Arial" font-size="16" font-weight="900" fill="#ffc5c5">M</text>
        <text x="35" y="33" font-family="Arial" font-size="16" font-weight="900" fill="white">L</text>
      </svg>
      <div class="drawer-logo-text">
        <div class="brand"><span>DIAGNO</span>FIRM</div>
        <div class="sub">Medical Laboratories</div>
      </div>
    </a>
    <button class="drawer-close" onclick="closeDrawer()">
      <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  </div>

  <!-- Drawer Search -->
  <div class="drawer-search">
    <div class="drawer-search-inner">
      <input type="text" placeholder="Search your Test">
      <button class="drawer-search-btn"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg></button>
    </div>
  </div>

  <!-- Quick contact -->
  <div class="drawer-quick">
    <a href="tel:08000000001">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
      Call Us
    </a>
    <a href="#">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
      Find Centers
    </a>
    <a href="#">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      Home Visit
    </a>
  </div>

  <!-- Nav items -->
  <div class="drawer-nav">

    <!-- Home -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          Home
        </div>
      </a>
    </div>

    <!-- DML Health Packages -->
    <div class="drawer-nav-item" id="dPkg">
      <button class="drawer-nav-link" onclick="toggleDrawerItem('dPkg')">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          DML Health Packages
        </div>
        <div class="dnl-right">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </button>
      <div class="drawer-sub">
        <a href="#">Women's Wellness Package</a>
        <a href="#">Women's Wellness Comprehensive Package</a>
        <a href="#">Men's Vitality Package</a>
        <a href="#">Men's Vitality Comprehensive Package</a>
        <a href="#">Pregnancy Hormone Test</a>
        <a href="#">Pregnancy PLUS Comprehensive Package</a>
        <a href="#">Gestational Diabetes Profile (GTT)</a>
        <a href="#">NEXTGEN NIPT ADVANCED (Non-Invasive Prenatal Testing)</a>
        <a href="#">PCOS / Hormone Balance Package</a>
        <a href="#">Diabetes Monitoring Package</a>
        <a href="#">Diabetes MAX Package (Advanced)</a>
        <a href="#">Heart &amp; Stroke Risk Package</a>
        <a href="#">Weight Gain / Metabolism Package</a>
        <a href="#">Obesity Package</a>
        <a href="#">Fatigue &amp; Weakness Package</a>
        <a href="#">Alcoholism Package</a>
        <a href="#">Prostate Screen Package (Age 45+)</a>
        <a href="#">Diabetes BASIC Screening Package</a>
        <div class="drawer-sub-footer"><a href="#">View All Packages</a></div>
      </div>
    </div>

    <!-- Health Condition -->
    <div class="drawer-nav-item" id="dHC">
      <button class="drawer-nav-link" onclick="toggleDrawerItem('dHC')">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          Health Condition
        </div>
        <div class="dnl-right">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </button>
      <div class="drawer-sub">
        <a href="#">Diabetes &amp; Blood Sugar</a>
        <a href="#">Heart &amp; Cardiovascular</a>
        <a href="#">Kidney &amp; Liver</a>
        <a href="#">Thyroid Disorders</a>
        <a href="#">Anaemia &amp; Blood Disorders</a>
        <a href="#">Sexually Transmitted Infections</a>
        <a href="#">Cancer Screening</a>
        <a href="#">Arthritis &amp; Bone Health</a>
        <a href="#">Allergy Testing</a>
        <a href="#">Vitamin Deficiency</a>
        <div class="drawer-sub-footer"><a href="#">View All Conditions</a></div>
      </div>
    </div>

    <!-- Testing Facilities -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2v-4M9 21H5a2 2 0 01-2-2v-4m0 0h18"/></svg>
          Testing Facilities
        </div>
      </a>
    </div>

    <!-- Quality Assurance -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Quality Assurance
        </div>
      </a>
    </div>

    <!-- Test Directory -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6" stroke-linecap="round" stroke-width="3"/><line x1="3" y1="12" x2="3.01" y2="12" stroke-linecap="round" stroke-width="3"/><line x1="3" y1="18" x2="3.01" y2="18" stroke-linecap="round" stroke-width="3"/></svg>
          Test Directory
        </div>
      </a>
    </div>

    <!-- Services Manual -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          Services Manual
        </div>
      </a>
    </div>

    <!-- NewsLetter -->
    <div class="drawer-nav-item">
      <a href="#" class="drawer-nav-link">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          NewsLetter
        </div>
      </a>
    </div>

    <div class="drawer-section-label">Contact & Support</div>

    <!-- Call Centre (phone sub) -->
    <div class="drawer-nav-item" id="dCall">
      <button class="drawer-nav-link" onclick="toggleDrawerItem('dCall')">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
          Call Centre Lines
        </div>
        <div class="dnl-right">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </button>
      <div class="drawer-phone-sub">
        <a href="tel:08000000001"><div class="ph-icon"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg></div><div class="ph-info"><span class="ph-label">Main Line</span><span class="ph-num">0800-000-001</span></div></a>
        <a href="tel:08000000002"><div class="ph-icon"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg></div><div class="ph-info"><span class="ph-label">Customer Care</span><span class="ph-num">0800-000-002</span></div></a>
        <a href="tel:08000000003"><div class="ph-icon"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg></div><div class="ph-info"><span class="ph-label">Emergency</span><span class="ph-num">0800-000-003</span></div></a>
        <a href="tel:08000000004"><div class="ph-icon"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.28-1.28a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg></div><div class="ph-info"><span class="ph-label">Toll Free</span><span class="ph-num">0800-000-004</span></div></a>
      </div>
    </div>

    <!-- House Calls -->
    <div class="drawer-nav-item" id="dHouse">
      <button class="drawer-nav-link" onclick="toggleDrawerItem('dHouse')">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          House Calls
        </div>
        <div class="dnl-right">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </button>
      <div class="drawer-sub">
        <a href="#">Book a Home Visit</a>
        <a href="#">Same Day Collection</a>
        <a href="#">Corporate / Group Collection</a>
        <a href="#">Elderly Care Collection</a>
      </div>
    </div>

    <!-- Help & Support -->
    <div class="drawer-nav-item" id="dHelp">
      <button class="drawer-nav-link" onclick="toggleDrawerItem('dHelp')">
        <div class="dnl-left">
          <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17" stroke-linecap="round" stroke-width="3"/></svg>
          Help &amp; Support
        </div>
        <div class="dnl-right">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </button>
      <div class="drawer-sub">
        <a href="#">Live Chat Support</a>
        <a href="#">Email Us</a>
        <a href="#">FAQs</a>
        <a href="#">Download Reports</a>
        <a href="#">Privacy Policy</a>
      </div>
    </div>

  </div><!-- /drawer-nav -->

  <!-- Bottom quick links -->
  <div class="drawer-bottom">
    <a href="#">Online Request</a>
    <a href="#">Online Portal</a>
    <a href="#">Contact Us</a>
  </div>

  <!-- App store buttons -->
  <div class="drawer-stores">
    <a href="#" class="drawer-store-btn play">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.96c.3.16.64.2.97.12l11.4-11.4-2.97-2.97L3.18 23.96zM21.06 10.44l-2.87-1.66-3.33 3.33 3.33 3.33 2.9-1.68c.83-.48.83-1.85-.03-2.32zM2.01.59C1.7.82 1.5 1.2 1.5 1.7v20.6l10.69-10.68L2.01.59zM14.55 12l-2.86-2.86L2.99.73l9.6 5.55L14.55 12z"/></svg>
      Google Play
    </a>
    <a href="#" class="drawer-store-btn apple">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
      App Store
    </a>
  </div> `,

  // </div><!-- /mobile-drawer -->

  // <!-- Page demo content -->








  // <div class="layout-topbar">
  //     <div class="layout-topbar-logo-container">
  //         <button class="layout-menu-button layout-topbar-action" (click)="layoutService.onMenuToggle()">
  //             <i class="pi pi-bars"></i>
  //         </button>
  //         <a class="layout-topbar-logo" routerLink="/">

  //             <span>DIAGNOFIRM</span>
  //         </a>
  //     </div>

  //     <div class="layout-topbar-actions">
  //         <div class="layout-config-menu">
  //             <button type="button" class="layout-topbar-action" (click)="toggleDarkMode()">
  //                 <i [ngClass]="{ 'pi ': true, 'pi-moon': layoutService.isDarkTheme(), 'pi-sun': !layoutService.isDarkTheme() }"></i>
  //             </button>
  //             <div class="relative">
  //                 <button
  //                     class="layout-topbar-action layout-topbar-action-highlight"
  //                     pStyleClass="@next"
  //                     enterFromClass="hidden"
  //                     enterActiveClass="animate-scalein"
  //                     leaveToClass="hidden"
  //                     leaveActiveClass="animate-fadeout"
  //                     [hideOnOutsideClick]="true"
  //                 >
  //                     <i class="pi pi-palette"></i>
  //                 </button>
  //                 <app-configurator />
  //             </div>
  //         </div>

  //         <button class="layout-topbar-menu-button layout-topbar-action" pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden" leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true">
  //             <i class="pi pi-ellipsis-v"></i>
  //         </button>

  //         <div class="layout-topbar-menu hidden lg:block">
  //             <div class="layout-topbar-menu-content">
  //                 <button type="button" class="layout-topbar-action">
  //                     <i class="pi pi-calendar"></i>
  //                     <span>Calendar</span>
  //                 </button>
  //                 <button type="button" class="layout-topbar-action">
  //                     <i class="pi pi-inbox"></i>
  //                     <span>Messages</span>
  //                 </button>
  //                 <button type="button" class="layout-topbar-action">
  //                     <i class="pi pi-user"></i>
  //                     <span>Profile</span>
  //                 </button>
  //             </div>
  //         </div>
  //     </div>
  // </div> `,

  styles: [`

    /* Phone-style ctrl button (Customer Care / Home Visit) */
.ctrl-btn-phone {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 7px 6px 10px;
  border: none;
  background: transparent;
  border-right: 1px solid var(--gray-200);
  cursor: pointer;
  font-family: 'Nunito', sans-serif;
  transition: background .2s;
  border-radius: 0;
  height: 100%;
  white-space: nowrap;
}
.ctrl-btn-phone:hover,
.ctrl-group.open .ctrl-btn-phone { background: var(--green-light); }
.ctrl-btn-phone > svg:first-child { color: var(--green); flex-shrink: 0; }
.ctrl-btn-phone .chevron { color: #aaa; transition: transform .2s; }
.ctrl-group.open .ctrl-btn-phone .chevron { transform: rotate(180deg); }

button#helpBtn {
    font-family: 'Lato', sans-serif;
}

.ctrl-phone-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.2;
}
.ctrl-phone-label {
 font-size: 16px;
    color: #000;
    font-weight: 400;
font-family: 'Lato' ,sans-serif;
}
.ctrl-phone-num {
  font-size: 14px;
  font-weight: 400;
  color: var(--gray-800);
  font-family: 'Lato' ,sans-serif;
}

/* Location list variant (Home Visit dropdown) */
.location-list .ph-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--gray-700);
}
.location-list .ph-num {
  font-size: 13px;
  font-weight: 800;
  color: var(--gray-800);
}

/* Wider dropdown for Home Visit */
.phone-dropdown { min-width: 220px; }

/* ctrl-btn chevron for Help & Support */
.ctrl-btn {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 8px;
  border: none; background: transparent;
  font-family: 'Nunito', sans-serif;
  font-size: 16px; font-weight: 400;
  color: var(--gray-700);
  cursor: pointer;
  border-radius: 8px;
  transition: background .2s, color .2s;
  white-space: nowrap;
}
.ctrl-btn .chevron { transition: transform .2s; color: #aaa; }
.ctrl-group.open .ctrl-btn .chevron { transform: rotate(180deg); }
.ctrl-btn:hover, .ctrl-group.open .ctrl-btn {
  background: var(--green-light); color: var(--green);
}
/* ═══════════════════════════════
   TOP BAR
═══════════════════════════════ */
.top-bar {
  background-color: #df0024;
  border-bottom: 1px solid var(--gray-200);
  padding: 8px 0;
}
.top-bar-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.top-links {
  display: flex;
  align-items: center;
  gap: 28px;
  margin-left: 4%;
  
}
.top-links a {
  text-decoration: none;
  color: white;
  font-size: 13.5px;
//   font-weight: 600;
  font-family: 'Lato' ,sans-serif;
  transition: color .2s;
  font-size: 16px;
  color: black;
}
.top-links a:hover { color: var(--green); }
.top-links .find-centers { display: flex; align-items: center; gap: 5px; }
.top-links .find-centers svg { color: var(--green); }
.top-right { display: flex; align-items: center; gap: 12px; margin-right: 4%;}

/* Cart */
// .cart-btn {
//   position: relative;
//   background: var(--green);
//   border: none;
//   border-radius: 5px;
//   width: 25px; height: 25px;
//   display: flex; align-items: center; justify-content: center;
//   cursor: pointer;
//   transition: background .2s;
//   flex-shrink: 0;
//   background-color: #00A651;
  
// }
  .cart-btn img{
  height: 18px;
  width: 18px;
  }
// .cart-btn:hover { background: var(--green-dark); }
.cart-btn svg { color: white; }
.cart-badge {
  position: absolute;
  top: -6px; right: -6px;
  background: var(--red);
  color: white;
  font-size: 10px; font-weight: 700;
  width: 18px; height: 18px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}

/* ═══════════════════════════════
   MAIN HEADER
═══════════════════════════════ */
.main-header {
  background: #fff;
  box-shadow: var(--shadow-sm);
//   position: sticky;
  top: 0;
//   z-index: 1000;
}
.main-header-inner {
   max-width: 1280px !important;
  max-width: 100%;
  margin: 0 auto;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  background-color: white;
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
  flex-shrink: 0;
  gap: 0;
//   width: 10px; height: 10px;
}




.logo-icon { width: 128px; height: 10px; margin-bottom: 65px; margin-left: 50px;}
// .logo-icon svg { width: 100%; height: 100%; }
.logo-text { line-height: 1.15; }
.logo-text .brand {
  font-family: 'Nunito', sans-serif;
  font-size: 22px; font-weight: 900;
  color: var(--green);
  letter-spacing: -0.5px;
}
.logo-text .brand span { color: var(--red); }
.logo-text .sub {
  font-size: 9.5px; font-weight: 700;
  color: var(--green-dark);
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.logo-text .tagline {
  font-size: 8.5px; font-weight: 700;
  color: var(--red);
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

/* Search */
.search-wrap {
  flex: 1;
 
  position: relative;
background-color: #F1F1F1;
border-radius: 5px;
    margin-left: 2%;
    margin-right: 1.5%;
    width: 380px;

}
.search-wrap input {
//   width: 100%;
  padding: 11px 40px 11px 18px;
//   border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  font-family: 'Nunito Sans', sans-serif;
  color: #939292;
  outline: none;
  background: var(--gray-50);
  transition: border-color .2s, background .2s;
  border-radius: 5px;
  
}
// .search-wrap input:focus { border-color: var(--green); background: white; }
// .search-wrap input::placeholder { color: #aaa; }
.search-btn {
  position: absolute;
  right: 0; top: 0; bottom: 0;
  width: 48px;
  background: var(--green);
  border: none;
  border-radius: 0 10px 10px 0;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background .2s;
  background-color: #00A651;
  
}
// .search-btn:hover { background: var(--green-dark); }
.search-btn svg { color: white; }

/* Header controls */
.header-controls {
  display: flex;
  align-items: center;
//   gap: 6px;
  margin-left: 0%;
  margin-right: 3%;
}

/* Ctrl buttons */
.cart-btn {
  position: relative;  /* ← required */
  background-color: #00A651;
  border: none;
  border-radius: 10px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.cart-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #e53935;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  pointer-events: none;
}
.ctrl-btn:hover, .ctrl-btn.open { background: var(--green-light); color: var(--green); }
.ctrl-btn svg { flex-shrink: 0; transition: transform .2s; }
.ctrl-btn.open svg.chevron { transform: rotate(180deg); }
.ctrl-btn .ctrl-icon { color: var(--green); }

/* Store badges */
.store-badges { display: flex; align-items: center; gap: 4px; margin-left: 0px; }
.store-badge {
  width: 34px; height: 34px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: opacity .2s;
}
// .store-badge:hover { opacity: .8; }
// .store-badge.play { background: #01875f; }

// .store-badge.apple { background: #0071e3; }
// .store-badge svg { color: white; }

/* ═══════════════════════════════
   DESKTOP DROPDOWNS
═══════════════════════════════ */
.dropdown {
  display: none;
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--gray-200);
  min-width: 260px;
  z-index: 2000;
  overflow: hidden;
  animation: dropIn .15s ease;
}
.dropdown.open { display: block; }

@keyframes dropIn {
  from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
  to   { opacity: 1; transform: translateX(-50%) translateY(0); }
}

.dropdown-header {
  padding: 12px 16px 8px;
  font-size: 11px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.8px;
  color: var(--green);
  border-bottom: 1px solid var(--gray-100);
}
.phone-list { list-style: none; padding: 8px 0; }
.phone-list li a {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 16px;
  text-decoration: none;
  color: var(--gray-700);
  font-size: 13.5px; font-weight: 600;
  font-family: 'Nunito', sans-serif;
  transition: background .15s;
}
.phone-list li a:hover { background: var(--green-light); color: var(--green); }
.phone-list li a .ph-icon {
  width: 32px; height: 32px;
  background: var(--green-light);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.phone-list li a:hover .ph-icon { background: var(--green); }
.phone-list li a:hover .ph-icon svg { color: white; }
.phone-list li a .ph-icon svg { color: var(--green); }
.phone-list li a .ph-info { display: flex; flex-direction: column; }
.phone-list li a .ph-label { font-size: 11px; color: #999; font-weight: 600; }
.phone-list li a .ph-num { font-size: 14px; font-weight: 800; }

.house-list, .help-list { list-style: none; padding: 8px 0; }
.house-list li a, .help-list li a {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 16px;
  text-decoration: none; color: var(--gray-700);
  font-size: 13.5px; font-weight: 600;
  font-family: 'Nunito', sans-serif;
  transition: background .15s;
}
.house-list li a:hover, .help-list li a:hover { background: var(--green-light); color: var(--green); }
.house-list li a svg, .help-list li a svg { color: var(--green); flex-shrink: 0; }

/* ═══════════════════════════════
   NAV BAR (Desktop)
═══════════════════════════════ */
.nav-bar {
  background-color: #00A651;
  position: relative;
  z-index: 900;
}
.nav-bar-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 35px;
  display: flex;
//   align-items: stretch;
  background-color: #00A651;
  
  
}
.nav-item { position: relative; }
.nav-link {
  display: flex; align-items: center; gap: 7px;
  padding: 14px 15px;
  color: white; text-decoration: none;
  font-family: 'Nunito', sans-serif;
  font-size: 14px; font-weight: 600;
  white-space: nowrap;
  transition: background .2s;
  cursor: pointer;
  border: none; background: transparent; height: 100%;
  height: 45px;
  border-right: 1px solid white;
}
  .nav-link item svg{
  border: none;}
.nav-link:hover, .nav-item.active .nav-link { background: rgba(0,0,0,0.18); }
.nav-link svg { flex-shrink: 0; opacity: .9; }

/* ═══════════════════════════════
   MEGA MENU (Desktop)
═══════════════════════════════ */
.mega-menu {
  display: none;
  position: absolute;
  top: 100%; left: 0;
  background: white;
  border-radius: 0 0 16px 16px;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--gray-200);
  border-top: none;
  z-index: 1500;
  width: 860px;
  animation: megaIn .18s ease;
}
.mega-menu.open { display: flex; }

@keyframes megaIn {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.mega-menu-image { width: 220px; flex-shrink: 0; overflow: hidden; border-radius: 0 0 0 16px; }
.mega-menu-image .img-placeholder {
  width: 100%; height: 100%;
  background: linear-gradient(135deg, #c8e6c9, #a5d6a7 50%, #81c784);
  display: flex; align-items: center; justify-content: center;
  min-height: 300px;
}
.mega-menu-content { flex: 1; padding: 24px 28px; }
.mega-menu-title {
  font-family: 'Nunito', sans-serif;
  font-size: 19px; font-weight: 800;
  color: var(--gray-800);
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--green-light);
}
.mega-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 24px; margin-bottom: 20px; }
.mega-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 0;
  text-decoration: none; color: var(--gray-700);
  font-size: 13.5px; font-weight: 600;
  font-family: 'Nunito Sans', sans-serif;
  border-bottom: 1px solid var(--gray-100);
  transition: color .15s;
}
.mega-item:hover { color: var(--green); }
.mega-item::before {
  content: '';
  width: 16px; height: 2px;
  background: var(--green); border-radius: 2px;
  flex-shrink: 0; opacity: 0.7;
}
.mega-item:hover::before { opacity: 1; }
.mega-footer { padding-top: 4px; }
.view-all-btn {
  display: inline-block;
  padding: 11px 32px;
  background: var(--green); color: white;
  text-decoration: none;
  border-radius: 10px;
  font-family: 'Nunito', sans-serif;
  font-size: 14px; font-weight: 800;
  transition: background .2s, transform .15s;
}
.view-all-btn:hover { background: var(--green-dark); transform: translateY(-1px); }
.simple-mega { width: 560px; }
.simple-mega .mega-menu-content { padding: 20px 24px; }

/* ═══════════════════════════════
   HAMBURGER BUTTON
═══════════════════════════════ */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 44px; height: 44px;
  background: var(--green-light);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background .2s;
  margin-left: 8px;
}
.hamburger:hover { background: #d0ebd3; }
.hamburger span {
  display: block;
  width: 22px; height: 2.5px;
  background: var(--green);
  border-radius: 3px;
  transition: all .3s cubic-bezier(.4,0,.2,1);
  transform-origin: center;
}
.hamburger.open span:nth-child(1) { transform: translateY(7.5px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
.hamburger.open span:nth-child(3) { transform: translateY(-7.5px) rotate(-45deg); }

/* ═══════════════════════════════
   MOBILE DRAWER
═══════════════════════════════ */
.mobile-drawer {
  display: none;
  position: fixed;
  top: 0; right: 0;
  width: 320px;
  max-width: 100vw;
  height: 100%;
  background: white;
  z-index: 3000;
  overflow-y: auto;
  box-shadow: -4px 0 30px rgba(0,0,0,0.18);
  transform: translateX(100%);
  transition: transform .32s cubic-bezier(.4,0,.2,1);
}
.mobile-drawer.open {
  transform: translateX(0);
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--green);
  position: sticky;
  top: 0;
  z-index: 1;
}
.drawer-logo {
  display: flex; align-items: center; gap: 8px;
  text-decoration: none;
}
.drawer-logo-text .brand {
  font-family: 'Nunito', sans-serif;
  font-size: 17px; font-weight: 900;
  color: white; letter-spacing: -0.3px;
}
.drawer-logo-text .brand span { color: #ffc5c5; }
.drawer-logo-text .sub {
  font-size: 8px; font-weight: 700;
  color: rgba(255,255,255,0.75);
  letter-spacing: 0.5px; text-transform: uppercase;
}
.drawer-close {
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.18);
  border: none; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: white;
  transition: background .2s;
}
.drawer-close:hover { background: rgba(255,255,255,0.3); }

/* Mobile search */
.drawer-search {
  padding: 16px 20px;
  border-bottom: 1px solid var(--gray-100);
}
.drawer-search-inner { position: relative; }
.drawer-search input {
  width: 100%;
  padding: 10px 44px 10px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  font-family: 'Nunito Sans', sans-serif;
  outline: none;
  background: var(--gray-50);
  transition: border-color .2s;
}
.drawer-search input:focus { border-color: var(--green); background: white; }
.drawer-search input::placeholder { color: #aaa; }
.drawer-search-btn {
  position: absolute; right: 0; top: 0; bottom: 0;
  width: 44px; background: var(--green); border: none;
  border-radius: 0 10px 10px 0;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}
.drawer-search-btn svg { color: white; }

/* Quick contact row */
.drawer-quick {
  display: flex;
  padding: 12px 20px;
  gap: 10px;
  border-bottom: 1px solid var(--gray-100);
}
.drawer-quick a {
  flex: 1;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 9px 10px;
  background: var(--green-light);
  border-radius: 10px;
  text-decoration: none;
  color: var(--green);
  font-size: 12px; font-weight: 700;
  font-family: 'Nunito', sans-serif;
  transition: background .2s;
}
.drawer-quick a:hover { background: #d0ebd3; }
.drawer-quick a svg { flex-shrink: 0; }

/* Drawer nav items */
.drawer-nav { padding: 8px 0; }
.drawer-section-label {
  padding: 10px 20px 4px;
  font-size: 10px; font-weight: 800;
  text-transform: uppercase; letter-spacing: 1px;
  color: #aaa;
}
.drawer-nav-item { border-bottom: 1px solid var(--gray-100); }
.drawer-nav-link {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 20px;
  text-decoration: none;
  color: var(--gray-800);
  font-family: 'Nunito', sans-serif;
  font-size: 14px; font-weight: 700;
  cursor: pointer;
  background: none; border: none; width: 100%;
  text-align: left;
  transition: background .15s, color .15s;
}
.drawer-nav-link:hover { background: var(--green-light); color: var(--green); }
.drawer-nav-link .dnl-left { display: flex; align-items: center; gap: 12px; }
.drawer-nav-link .dnl-left svg { color: var(--green); flex-shrink: 0; }
.drawer-nav-link .dnl-right { display: flex; align-items: center; gap: 4px; }
.drawer-nav-link .dnl-right svg { color: #bbb; transition: transform .25s; }
.drawer-nav-item.open .drawer-nav-link .dnl-right svg { transform: rotate(90deg); color: var(--green); }

/* Drawer sub-menu */
.drawer-sub {
  display: none;
  background: var(--gray-50);
  border-top: 1px solid var(--gray-200);
  padding: 6px 0;
}
.drawer-nav-item.open .drawer-sub { display: block; }
.drawer-sub a {
  display: flex; align-items: center; gap: 10px;
  padding: 11px 20px 11px 44px;
  text-decoration: none;
  color: var(--gray-700);
  font-size: 13.5px; font-weight: 600;
  font-family: 'Nunito Sans', sans-serif;
  transition: color .15s, background .15s;
  border-bottom: 1px solid var(--gray-200);
}
.drawer-sub a:last-child { border-bottom: none; }
.drawer-sub a:hover { color: var(--green); background: var(--green-light); }
.drawer-sub a::before {
  content: '';
  width: 14px; height: 2px;
  background: var(--green); border-radius: 2px;
  flex-shrink: 0; opacity: 0.6;
}
.drawer-sub a:hover::before { opacity: 1; }
.drawer-sub-footer {
  padding: 12px 20px 8px 44px;
}
.drawer-sub-footer a {
  display: inline-block;
  padding: 8px 20px;
  background: var(--green); color: white;
  text-decoration: none; border-radius: 8px;
  font-family: 'Nunito', sans-serif;
  font-size: 13px; font-weight: 800;
}

/* Phone sub (inside drawer) */
.drawer-phone-sub { padding: 6px 0; background: var(--gray-50); border-top: 1px solid var(--gray-200); display: none; }
.drawer-nav-item.open .drawer-phone-sub { display: block; }
.drawer-phone-sub a {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 20px;
  text-decoration: none; color: var(--gray-700);
  font-size: 13px; font-weight: 600;
  font-family: 'Nunito', sans-serif;
  border-bottom: 1px solid var(--gray-200);
  transition: background .15s;
}
.drawer-phone-sub a:last-child { border-bottom: none; }
.drawer-phone-sub a:hover { background: var(--green-light); color: var(--green); }
.drawer-phone-sub .ph-icon {
  width: 30px; height: 30px;
  background: var(--green-light);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.drawer-phone-sub a:hover .ph-icon { background: var(--green); }
.drawer-phone-sub a:hover .ph-icon svg { color: white; }
.drawer-phone-sub .ph-icon svg { color: var(--green); }
.drawer-phone-sub .ph-info { display: flex; flex-direction: column; }
.drawer-phone-sub .ph-label { font-size: 10px; color: #999; font-weight: 600; }
.drawer-phone-sub .ph-num { font-size: 13px; font-weight: 800; }

/* Drawer bottom links */
.drawer-bottom {
  padding: 16px 20px;
  border-top: 1px solid var(--gray-200);
  display: flex; flex-wrap: wrap; gap: 8px;
}
.drawer-bottom a {
  text-decoration: none; color: var(--gray-600);
  font-size: 12px; font-weight: 600;
  font-family: 'Nunito', sans-serif;
  padding: 6px 12px;
  background: var(--gray-100);
  border-radius: 20px;
  transition: background .2s, color .2s;
}
.drawer-bottom a:hover { background: var(--green-light); color: var(--green); }

/* Store badges in drawer */
.drawer-stores {
  padding: 0 20px 20px;
  display: flex; gap: 10px;
}
.drawer-store-btn {
  flex: 1;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 10px 16px;
  border-radius: 10px;
  text-decoration: none;
  font-family: 'Nunito', sans-serif;
  font-size: 12px; font-weight: 700;
  transition: opacity .2s;
}
.drawer-store-btn:hover { opacity: .85; }
.drawer-store-btn.play { background: #01875f; color: white; }
.drawer-store-btn.apple { background: #0071e3; color: white; }
.drawer-store-btn svg { flex-shrink: 0; }

/* ═══════════════════════════════
   OVERLAY
═══════════════════════════════ */
.overlay {
  display: none;
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 2500;
}
.overlay.active { display: block; }

/* ═══════════════════════════════
   PAGE DEMO
═══════════════════════════════ */
.page-demo {
  max-width: 1280px;
  margin: 40px auto;
  padding: 0 24px;
  text-align: center;
}
.page-demo h2 {
  font-family: 'Nunito', sans-serif;
  font-size: 28px; font-weight: 800;
  color: var(--gray-700); margin-bottom: 12px;
}
.page-demo p { color: var(--gray-600); font-size: 15px; line-height: 1.6; }

/* ═══════════════════════════════
   RESPONSIVE — TABLET (≤ 1024px)
═══════════════════════════════ */
@media (max-width: 1024px) {
  .top-bar { display: none; }
  .header-controls { display: none; }
  .hamburger { display: flex; }
  .nav-bar { display: none; }
  .search-wrap { max-width: none; }
  .main-header-inner { padding: 12px 16px; gap: 12px; }
  .mobile-drawer { display: block; }
}

/* ═══════════════════════════════
   RESPONSIVE — MOBILE (≤ 480px)
═══════════════════════════════ */
@media (max-width: 480px) {
  .logo-text .brand { font-size: 18px; }
  .logo-icon { width: 30px; height: 30px; }
  .logo-text .sub { font-size: 8px; }
  .logo-text .tagline { font-size: 7.5px; }
  .page-demo h2 { font-size: 20px; }
  .page-demo p { font-size: 13px; }
  .mobile-drawer { width: 100vw; }
}

/* ═══════════════════════════════
   SEARCH DROPDOWN
═══════════════════════════════ */
.search-wrap {
  position: relative;
  flex: 1;
  max-width: 420px;
}

.search-results-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  z-index: 9999;
  overflow: hidden;
  max-height: 420px;
  overflow-y: auto;
}

.result-section-label {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #888;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
  transition: background 0.12s;
}
.result-item:last-child { border-bottom: none; }
.result-item:hover { background: #f0faf2; }

.result-item__icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.result-item__icon--sub { background: #e8f5e9; color: #1a7a2e; }
.result-item__icon--pkg { background: #fff3e0; color: #e65100; }

.result-item__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.result-item__name {
  font-size: 13px;
  font-weight: 600;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.result-item__meta {
  font-size: 11px;
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-item__tag {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
  white-space: nowrap;
  flex-shrink: 0;
}
.result-item__tag--sub { background: #e8f5e9; color: #1a7a2e; }
.result-item__tag--pkg { background: #fff3e0; color: #e65100; }

.result-empty {
  padding: 20px 14px;
  font-size: 13px;
  color: #999;
  text-align: center;
}
 `],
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
export class AppTopbar {
  items!: MenuItem[];

  // ── add to class properties ──
  cartCount: number = 0;
  private destroy$ = new Subject<void>();
  private readonly CART_KEY = 'diagnofirm_cart';

//   searchQuery = '';
// showResults = false;
// searchResults: any = { subs: [], pkgs: [] };

  // ── update constructor ──
  constructor(
    public layoutService: LayoutService,
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private navigation: Router,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
    private navService: NavigationService    // ← add
  ) { }

  ngOnInit() {
    this.updateCartCount();  // on load

    this.navService.cartUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateCartCount();
      });
  }

  updateCartCount() {
    try {
      const items: any[] = JSON.parse(localStorage.getItem('diagnofirm_cart') || '[]');
      this.cartCount = items.reduce((sum, i) => sum + (Number(i.cart_qty) || 1), 0);
    } catch {
      this.cartCount = 0;
    }
    this.cdr.detectChanges();
  }

  // ── add ngOnInit ──
  // ngOnInit() {
  //   this.updateCartCount();

  //   // Re-count whenever a package or product is added
  //   this.navService.packageSelected$
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe(() => {
  //       setTimeout(() => this.updateCartCount(), 100);
  //     });
  // }

  // ── add ngOnDestroy ──
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── add method ──
  // updateCartCount() {
  //   try {
  //     const raw = localStorage.getItem(this.CART_KEY);
  //     const items: any[] = raw ? JSON.parse(raw) : [];
  //     this.cartCount = items.reduce((sum, i) => sum + (i.cart_qty || 1), 0);
  //     this.cdr.detectChanges();
  //   } catch {
  //     this.cartCount = 0;
  //   }
  // }

  // ── Data ──────────────────────────────────────────────

  customerCareLines = [
    { number: '+267 75 935 126' },
    { number: '+267 75 935 165' },
    { number: '+267 72 806 179' },
    { number: '+267 72 809 060' },
  ];

  homeVisitLines = [
    { city: 'Gaborone', number: '+267 71 589 440' },
    { city: 'Selibe Phikwe', number: '+267 75 316 069' },
    { city: 'Palapye', number: '+267 490 0066' },
    { city: 'Francistown', number: '+267 241 2610' },
    { city: 'Molepolole', number: '+267 72 800 551' },
    { city: 'Mochudi', number: '+267 77 397 854' },
    { city: 'Lobatse', number: '+267 72 288 176' },
  ];

  helpSupportLinks = [
    {
      label: 'Contact',
      route: '/diagnofirm/contact',
      iconPath: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z'
    },
    {
      label: 'Privacy Policy',
      route: '/diagnofirm/privacypolicy',
      iconPath: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'
    },
    {
      label: 'Terms and Conditions',
      route: '/diagnofirm/termsandcondition',
      iconPath: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8'
    },
  ];

  // ── Dropdown toggle (pure Angular, no inline onclick) ──

  toggleDropdown(dropdownId: string, groupId: string) {
    const dropdown = document.getElementById(dropdownId);
    const group = document.getElementById(groupId);
    const isOpen = dropdown?.classList.contains('open');

    // close all first
    this.closeAllDropdowns();

    if (!isOpen) {
      dropdown?.classList.add('open');
      group?.classList.add('open');
    }
  }

  closeAllDropdowns() {
    document.querySelectorAll('.dropdown.open').forEach(el => el.classList.remove('open'));
    document.querySelectorAll('.ctrl-group.open').forEach(el => el.classList.remove('open'));
  }

  // constructor(public layoutService: LayoutService) {}

  toggleDarkMode() {
    this.layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
  }


  // ── Properties ──────────────────────────────
searchQuery   = '';
showResults   = false;
searchResults: { subs: any[]; pkgs: any[] } = { subs: [], pkgs: [] };

// ── Fix: use mousedown on items (fires before blur hides dropdown) ──
onSearch() {
  const q = this.searchQuery.trim();
  if (!q) {
    this.searchResults = { subs: [], pkgs: [] };
    this.showResults = false;
    return;
  }
  this.showResults = true;

  forkJoin({
    subs: this.dataService.addData(GlobalConstants.Authurl + GlobalConstants.SearchSubcategory, { query: q }),
    pkgs: this.dataService.addData(GlobalConstants.Authurl + GlobalConstants.SearchPackages,    { query: q })
  }).subscribe((res: any) => {
    this.searchResults = {
      subs: res.subs?.response?.Table || res.subs?.response?.ref1 || [],
      pkgs: res.pkgs?.response?.Table || res.pkgs?.response?.ref1 || []
    };
    this.showResults = true;
    this.cdr.detectChanges();
  });
}

closeSearch() {
  this.showResults   = false;
  this.searchQuery   = '';
  this.searchResults = { subs: [], pkgs: [] };
}

// navigateToSubcategory(sub: any) {
//   this.closeSearch();
//   this.navigation.navigate(['/diagnofirm/productlist'], {
//     queryParams: {
//       categoryId:    sub.categoryid,
//       subcategoryId: sub.subcategoryid
//     }
//   });
// }

// navigateToPackage(pkg: any) {
//   this.closeSearch();
//   this.navigation.navigate(['/diagnofirm/packageDetail'], {
//     queryParams: { packageId: pkg.id }
//   });
// }

navigateToSubcategory(sub: any) {
  this.closeSearch();

  const catId = sub.categoryid;
  const subId = sub.subcategoryid ?? sub.id;

  // Navigate to a blank route first, then immediately to productlist.
  // This forces Angular to destroy and recreate the Productlist component
  // even when already on /diagnofirm/productlist — guaranteeing ngOnInit fires.
  this.navigation.navigateByUrl('/diagnofirm/notfound', { skipLocationChange: true }).then(() => {
    this.navigation.navigate(['/diagnofirm/productlist'], {
      queryParams: {
        categoryId:    catId,
        subcategoryId: subId
      }
    });
  });
}

navigateToPackage(pkg: any) {
  this.closeSearch();

  // Same pattern — destroy and recreate PackageDetail component every time.
  this.navigation.navigateByUrl('/diagnofirm/notfound', { skipLocationChange: true }).then(() => {
    this.navigation.navigate(['/diagnofirm/packageDetail'], {
      queryParams: { packageId: pkg.id ?? pkg.packageid }
    });
  });
}



}
