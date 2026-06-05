import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NavigationService {

  // ← Back to plain Subject (no replay)
  packageSelected$  = new Subject<any>();
  viewAllPackages$  = new Subject<void>();
  goHome$           = new Subject<void>();
  cartUpdated$      = new Subject<void>();

  // ← Testing Facilities subjects
  facilitySelected$    = new Subject<any>();
  viewAllFacilities$   = new Subject<void>();

  // ← Pending values for cross-route navigation — Packages
  pendingPackage: any     = null;
  pendingViewAll: boolean = false;

  // ← Pending values for cross-route navigation — Facilities
  pendingFacility: any          = null;
  pendingViewAllFacilities: boolean = false;

  // ─── Package actions ───────────────────────────────
  selectPackage(pkg: any) {
    this.pendingPackage = pkg;        // store for late subscribers
    this.packageSelected$.next(pkg);  // emit to active subscribers
  }

  viewAll() {
    this.pendingViewAll = true;
    this.viewAllPackages$.next();
  }

  // ─── Facility actions ──────────────────────────────
  selectFacility(facility: any) {
    this.pendingFacility = facility;        // store for late subscribers
    this.facilitySelected$.next(facility);  // emit to active subscribers
  }

  viewAllFacilities() {
    this.pendingViewAllFacilities = true;
    this.viewAllFacilities$.next();
  }

  resetHealthCondition$ = new Subject<void>();

  // ─── Shared actions ────────────────────────────────
  goHome() { this.goHome$.next(); }
  notifyCartUpdated() { this.cartUpdated$.next(); }
  resetHealthCondition() { this.resetHealthCondition$.next(); }

  clearPending() {
    this.pendingPackage              = null;
    this.pendingViewAll              = false;
    this.pendingFacility             = null;
    this.pendingViewAllFacilities    = false;
  }
}
