import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '@/diagnofirm/services/data.service';
import { GlobalConstants } from '@/diagnofirm/services/global.constant';
import { NavigationService } from '@/diagnofirm/services/navigation.service';

const HC_VIEW_STATE_KEY  = 'diagnofirm_hc_view_state';
const VIEW_STATE_KEY     = 'diagnofirm_view_state';
const PROD_VIEW_STATE_KEY = 'diagnofirm_prod_view_state';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="custom-menubar">
      <ul class="menu-list">

        <li class="menu-item" (click)="goHome()">
          <i class="pi pi-home"></i> Home
        </li>

        <li
          class="menu-item"
          (mouseenter)="showPopup = true"
          (mouseleave)="startHideTimer()">

          <i class="pi pi-heart"></i> DML Health Packages

          <div
            class="package-popup package-popup--wide"
            *ngIf="showPopup"
            (mouseenter)="cancelHideTimer()"
            (mouseleave)="startHideTimer()">

            <div class="popup-wrapper">

              <div class="popup-image">
                <img src="assets/images/backageing.png" alt="Health Packages" />
              </div>

              <div class="popup-content">
                <h2>DML Health Packages</h2>

                <div class="popup-lists">

                  <ul class="popup-col">
                    <li
                      *ngFor="let pkg of packages | slice:0:10"
                      (click)="selectPackage(pkg)">
                      {{ pkg.packagename }}
                    </li>
                  </ul>

                  <ul class="popup-col">
                    <li
                      *ngFor="let pkg of packages | slice:10:20"
                      (click)="selectPackage(pkg)">
                      {{ pkg.packagename }}
                    </li>
                  </ul>

                </div>

                <button class="view-all-btn" (click)="viewAll()">
                  View All
                </button>

              </div>
            </div>
          </div>

        </li>

        <li class="menu-item" (click)="goHealthCondition()">
          <i class="pi pi-wave-pulse"></i> Health Condition
        </li>

        <li
          class="menu-item"
          (mouseenter)="showFacilitiesPopup = true"
          (mouseleave)="startHideFacilitiesTimer()">

          <i class="pi pi-sliders-h"></i> Testing Facilities

          <div
            class="package-popup"
            *ngIf="showFacilitiesPopup"
            (mouseenter)="cancelHideFacilitiesTimer()"
            (mouseleave)="startHideFacilitiesTimer()">

            <div class="popup-wrapper">
              <div class="popup-content">
                <div class="popup-lists">
                  <ul class="popup-col popup-col--no-dash">
                    <li
                      *ngFor="let facility of testingFacilities"
                      (click)="selectFacility(facility)">
                      {{ facility.name }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </li>

        <li class="menu-item" routerLink="/diagnofirm/qualityassurance">
          <i class="pi pi-shield"></i> Quality Assurance
        </li>

        <li class="menu-item" routerLink="/diagnofirm/testdirectory">
          <i class="pi pi-list"></i> Test Directory
        </li>

        <li class="menu-item" routerLink="/diagnofirm/servicemanual">
          <i class="pi pi-file"></i> Services Manual
        </li>

        <li class="menu-item" routerLink="/diagnofirm/newsletter">
          <i class="pi pi-envelope"></i> NewsLetter
        </li>

      </ul>
    </nav>
  `,
  styles: [`
    .custom-menubar {
      background: #00A651;
      width: 100%;
    }

    .menu-list {
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
      width: 100%;
    }

    .menu-item {
      position: relative;
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      padding: 14px 20.5px;
      border-right: 1px solid rgba(255,255,255,0.3);
      cursor: pointer;
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 8px;
      user-select: none;

      &:last-child { border-right: none; }
      &:hover { background: rgba(0,0,0,0.18); }

      i { color: #fff; font-size: 14px; }
    }

    .package-popup {
      position: fixed;
      top: 200px;
      left: 34%;
      transform: translateX(-50%);
      z-index: 9999;
      background: #fff;
      border-radius: 10px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.18);
      padding: 20px 24px;
      width: auto;
      min-width: 220px;
      max-width: 280px;
      animation: fadeDown 0.15s ease;
    }

    .package-popup--wide {
      width: 860px;
      max-width: 95vw;
      padding: 28px 32px;
    }

    @keyframes fadeDown {
      from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0); }
    }

    .popup-wrapper {
      display: flex;
      gap: 28px;
    }

    .popup-image {
      width: 220px;
      flex-shrink: 0;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 8px;
      }
    }

    .popup-content {
      flex: 1;

      h2 {
        font-size: 18px;
        font-weight: 700;
        color: #111;
        margin: 0 0 16px 0;
      }
    }

    .popup-lists {
      display: flex;
      gap: 24px;
      margin-bottom: 20px;

      .popup-col {
        list-style: none;
        padding: 0;
        margin: 0;
        flex: 1;
        width: 200px !important;

        li {
          padding: 5px 0;
          font-size: 14px;
          color: #333;
          cursor: pointer;
          font-weight: normal;

          &::before { content: '– '; color: #555; }
          &:hover   { color: #00A651; }
        }
      }

      .popup-col--no-dash {
        li {
          &::before { content: none; }
        }
      }
    }

    .view-all-btn {
      background: #00A651;
      color: #fff;
      border: none;
      padding: 10px 32px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;

      &:hover { background: #007d3e; }
    }
  `]
})
export class AppMenu implements OnInit, OnDestroy {

  packages: any[] = [];
  showPopup = false;
  private hideTimer: any;

  showFacilitiesPopup = false;
  private hideFacilitiesTimer: any;

  testingFacilities = [
    // { name: 'Covid 19',              route: '/diagnofirm/covid-19' },
    { name: 'Nursing Phlebotomy',    route: '/diagnofirm/nursing-phlebotomy' },
    { name: 'Sample Processing',     route: '/diagnofirm/sample-processing' },
    { name: 'Clinical Microbiology', route: '/diagnofirm/clinical-microbiology' },
    { name: 'Flow Cytometry',        route: '/diagnofirm/flow-cytometry' },
    { name: 'Virology',              route: '/diagnofirm/virology' },
    { name: 'Clinical Chemistry',    route: '/diagnofirm/clinical-chemistry' },
    { name: 'Haematology',           route: '/diagnofirm/haematology' },
    { name: 'Serology / Immunology', route: '/diagnofirm/serology-immunology' },
    { name: 'Cytology & Histology',  route: '/diagnofirm/cytology-histology' },
    { name: 'Covid 19 Laboratory',   route: '/diagnofirm/covid-19-laboratory' },
  ];

  constructor(
    private dataService: DataService,
    private cdr: ChangeDetectorRef,
    private navService: NavigationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadPackages();
  }

  ngOnDestroy() {
    clearTimeout(this.hideTimer);
    clearTimeout(this.hideFacilitiesTimer);
  }

  loadPackages() {
    const url = GlobalConstants.Authurl + GlobalConstants.Getpackage;
    this.dataService.getData(url).subscribe((res: any) => {
      if (res.status === 'success') {
        this.packages = res['response']['ref1'];
        this.cdr.detectChanges();
      }
    });
  }

  startHideTimer() {
    this.hideTimer = setTimeout(() => { this.showPopup = false; }, 150);
  }

  cancelHideTimer() {
    clearTimeout(this.hideTimer);
  }

  startHideFacilitiesTimer() {
    this.hideFacilitiesTimer = setTimeout(() => { this.showFacilitiesPopup = false; }, 150);
  }

  cancelHideFacilitiesTimer() {
    clearTimeout(this.hideFacilitiesTimer);
  }

  goHome() {
    const onDashboard = this.router.url.startsWith('/diagnofirm/dashboard');
    if (onDashboard) {
      this.navService.goHome();
    } else {
      this.router.navigate(['/diagnofirm/dashboard']);
    }
  }

  goHealthCondition() {
    try { sessionStorage.removeItem(HC_VIEW_STATE_KEY);   } catch (e) {}
    try { sessionStorage.removeItem(VIEW_STATE_KEY);      } catch (e) {}
    try { sessionStorage.removeItem(PROD_VIEW_STATE_KEY); } catch (e) {}

    const onHealthCondition = this.router.url.startsWith('/diagnofirm/healthcondition');

    if (onHealthCondition) {
      this.navService.resetHealthCondition();
    } else {
      this.router.navigate(['/diagnofirm/healthcondition']);
    }
  }

  selectPackage(pkg: any) {
    this.showPopup = false;
    const onDashboard = this.router.url.startsWith('/diagnofirm/dashboard');
    if (onDashboard) {
      this.navService.selectPackage(pkg);
    } else {
      this.navService.pendingPackage = pkg;
      this.router.navigate(['/diagnofirm/dashboard']);
    }
  }

  viewAll() {
    this.showPopup = false;
    const onDashboard = this.router.url.startsWith('/diagnofirm/dashboard');
    if (onDashboard) {
      this.navService.viewAll();
    } else {
      this.navService.pendingViewAll = true;
      this.router.navigate(['/diagnofirm/dashboard']);
    }
  }

  selectFacility(facility: any) {
    this.showFacilitiesPopup = false;
    const onFacilities = this.router.url.startsWith('/diagnofirm/testingfacilities');
    if (onFacilities) {
      this.navService.selectFacility(facility);
      this.router.navigateByUrl(facility.route);
    } else {
      this.navService.pendingFacility = facility;
      this.router.navigateByUrl(facility.route);
    }
  }

  viewAllFacilities() {
    this.showFacilitiesPopup = false;
    const onFacilities = this.router.url.startsWith('/diagnofirm/testingfacilities');
    if (onFacilities) {
      this.navService.viewAllFacilities();
    } else {
      this.router.navigate(['/diagnofirm/testingfacilities']);
    }
  }
}
