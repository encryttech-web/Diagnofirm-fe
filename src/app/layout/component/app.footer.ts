import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavigationService } from '@/diagnofirm/services/navigation.service';
import { DataService } from '@/diagnofirm/services/data.service';
import { GlobalConstants } from '@/diagnofirm/services/global.constant';

// ─── Keep in sync with package.ts and healthcondition.ts ──────────────────────
const PKG_VIEW_STATE_KEY  = 'diagnofirm_pkg_view_state';
const HC_VIEW_STATE_KEY   = 'diagnofirm_hc_view_state';

@Component({
  standalone: true,
  selector: 'app-footer',
  imports: [CommonModule, RouterModule],
  template: `
<footer class="footer">

  <!-- Brand -->
  <div class="footer-brand">
    <div class="brand-logo">
      <img src="assets/images/Rectangle 52.png" alt="Logo" class="brand-logo-img">
    </div>
    <p class="brand-desc">
      Diagnofirm Medical Laboratories delivers high-quality medical laboratory
      services to healthcare professionals and patients across Botswana. Backed by
      highly trained personnel and cutting-edge diagnostic technologies, we are
      committed to accuracy, professionalism, and attention to detail.
    </p>
  </div>

  <!-- Quick Links -->
  <div class="footer-col">
    <h4>Quick Links</h4>
    <ul>
      <li><a (click)="goHome()">Home</a></li>
      <li><a (click)="goabout()">About</a></li>
      <!-- Health Packages → always opens the package LIST, not a detail -->
      <li><a (click)="goViewAll()">Health Packages</a></li>
      <!-- Test Conditions → always opens the health condition CATEGORY list -->
      <li><a (click)="goHealthCondition()">Test Conditions</a></li>
      <li><a routerLink="/diagnofirm/qualityassurance">Quality Assurance</a></li>
      <li><a routerLink="/diagnofirm/servicemanual">Service Manual</a></li>
      <li><a routerLink="/diagnofirm/testimonial">Testimonials</a></li>
      <li><a routerLink="/diagnofirm/contact">Contact</a></li>
    </ul>
  </div>

  <div class="footer-col">
    <h4>Health Packages</h4>
    <ul>
      <li *ngFor="let pkg of footerPackages">
        <a (click)="goToPackage(pkg)">{{ pkg.packagename }}</a>
      </li>
    </ul>
  </div>

  <!-- Information -->
  <div class="footer-col">
    <h4>Information</h4>
    <ul>
      <li><a routerLink="/diagnofirm/privacypolicy">Privacy Policy</a></li>
      <li><a routerLink="/diagnofirm/termsandcondition">Terms and Conditions</a></li>
    </ul>
  </div>

</footer>

<div class="footer-end">
    <div class="footer-copyright">
      Copyright by <a class="brand" routerLink="/diagnofirm/dashboard">Diagnofirm Medical Laboratories</a> 2024 © All Rights reserved
    </div>
    <nav class="footer-links">
      <a  routerLink="/diagnofirm/termsandcondition">Terms &amp; Conditions</a>
      <a routerLink="/diagnofirm/privacypolicy">Privacy Policy</a>
    </nav>
  </div>




<!-- WhatsApp FAB -->
<a target="_blank"
   href="https://api.whatsapp.com/send?phone=26774884448"
   class="whatsapp-fab">
  <img src="assets/images/whatsapp-1 1.png" alt="WhatsApp">
</a>
  `,
  styles: [`
   .footer {
  background: #2d2d2d;
  padding: 50px 60px 40px;
  display: grid;
  grid-template-columns: 447px 180px 276px 180px;
  gap: 40px;
  min-height: 420px;
}


.footer-end {
      background-color: #df0024;
      // border-top: 3px solid #2e7d32;
      padding: 20px 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 42px;
    }

    .footer-copyright {
      color: #ffffff;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.2px;
    }

    .footer-copyright .brand {
      color: #ffd600;
      font-weight: 600;
    }

    .footer-links {
      display: flex;
      gap: 15px;
    }

    .footer-links a {
      color: #ffffff;
      text-decoration: none;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.2px;
      transition: color 0.2s;
      cursor: pointer;
    }

    .footer-links a:hover {
      color: #ffd600;
    }

    .footer-brand { display: flex; flex-direction: column; gap: 20px; }

    .brand-logo { display: flex; flex-direction: column; gap: 0; }

    .brand-logo-img { height: 65px; width: 115px; }

    .brand-desc {
      font-size: 13.5px;
      color: #bbb !important;
      line-height: 1.75;
      margin-top: 4px;
    }

    .footer-col { display: flex; flex-direction: column; }

    .footer-col h4 {
      font-size: 17px;
      font-weight: 800;
      color: #fff;
      margin-bottom: 22px;
      letter-spacing: 0.2px;
    }

    .footer-col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 0;
      margin: 0;
    }

    .footer-col ul li a {
      color: #bbb;
      font-size: 14px;
      text-decoration: none;
      cursor: pointer;
      transition: color 0.15s;
      line-height: 1.4;

      &:hover { color: #1cb85b; }
    }

    .whatsapp-fab {
      position: fixed;
      bottom: 28px;
      right: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 16px rgba(0,0,0,0.35);
      cursor: pointer;
      text-decoration: none;
      transition: transform 0.2s;
      z-index: 999;

      img { height: 50px; width: 50px; }
      &:hover { transform: scale(1.08); }
    }

  `]
})
export class AppFooter implements OnInit {

  footerPackages: any[] = [];

  constructor(
    private navService: NavigationService,
    private dataService: DataService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadPackages();
  }

  loadPackages() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getpackage;
    this.dataService.getData(url).subscribe((res: any) => {
      if (res.status === 'success') {
        this.footerPackages = res['response']['ref1'].slice(0, 8);
        this.cdr.detectChanges();
      }
    });
  }

  // ─── Health Packages list (View All) ──────────────────────────────────────
  // Clears the saved package view state so Package component always shows
  // the list screen instead of restoring a previously viewed detail screen.
  goViewAll() {
    // Clear saved detail state so Package.loadPackages() defaults to list view
    try { sessionStorage.removeItem(PKG_VIEW_STATE_KEY); } catch (e) { /* ignore */ }

    if (this.router.url.includes('dashboard')) {
      this.navService.viewAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      this.navService.pendingViewAll = true;
      this.router.navigate(['/diagnofirm/dashboard']).then(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // ─── Individual package → detail screen ───────────────────────────────────
  goToPackage(pkg: any) {
    // Clear any stale package state so the incoming pkg takes over cleanly
    try { sessionStorage.removeItem(PKG_VIEW_STATE_KEY); } catch (e) { /* ignore */ }

    if (this.router.url.includes('dashboard')) {
      this.navService.selectPackage(pkg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      this.navService.pendingPackage = pkg;
      this.router.navigate(['/diagnofirm/dashboard']).then(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // ─── Health Condition → always shows category LIST ────────────────────────
  // Clears the saved HC view state so Healthcondition.ngOnInit()
  // does NOT restore a previously viewed subcategory or package detail screen.
  goHealthCondition() {
    // Clear saved sub-view state so restoreViewState() finds nothing
    try { sessionStorage.removeItem(HC_VIEW_STATE_KEY); } catch (e) { /* ignore */ }

    this.router.navigate(['/diagnofirm/healthcondition']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─── Home ─────────────────────────────────────────────────────────────────
  goHome() {
    this.router.navigate(['/diagnofirm/dashboard']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─── About ────────────────────────────────────────────────────────────────
  goabout() {
    this.router.navigate(['/diagnofirm/about']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}
