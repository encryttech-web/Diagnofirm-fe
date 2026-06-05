import { Component, OnInit, ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpService } from '@/layout/service/http.service';
import { Router } from '@angular/router';
import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { GlobalConstants } from '../services/global.constant';
import { NotificationService } from '../services/notification.service';
import { ToastvalueService } from '../services/toastvalue.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';

@Component({
  selector: 'app-testdirectory',
  standalone: true,
  imports: [CommonModule, FormsModule, Select],
  templateUrl: './testdirectory.html',
  styleUrl: './testdirectory.scss',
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
export class Testdirectory implements OnInit {

  gettestdirectoryist: any[] = [];
  searchKeyword: string = '';
  selectedDepartment: string = '';
  selectedStatus: string = 'Test';       // ✅ default to Test
  originalDirectoryList: any[] = [];

  // Industry / Department
  gettestdirectoryindustryist: any[] = [];
  gettestdirectoryindustrybyindustryidist: any[] = [];

  alphabets: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  selectedLetter: string = '';

  // =========================
  // PAGINATION
  // =========================
  currentPageIndex: number = 1;
  itemsPerPage: number = 15;

  get paginatedList(): any[] {
    const start = (this.currentPageIndex - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return (this.gettestdirectoryist || []).slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil((this.gettestdirectoryist?.length || 0) / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPageIndex = page;
    const el = document.querySelector('.lab-tests__content');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private resetPage(): void {
    this.currentPageIndex = 1;
  }

  constructor(
    private HTTPSERVICE: HttpService,
    private cdr: ChangeDetectorRef,
    private navigation: Router,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private notificationService: NotificationService,
    private dataService: DataService,
  ) { }

  ngOnInit() {
    this.gettestdirectory();
    this.gettestdirectoryindustry();
  }

  // =========================
  // GET ALL TEST DIRECTORY
  // =========================
  gettestdirectory() {
    const url = GlobalConstants.Authurl + GlobalConstants.Gettestdirectory;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.originalDirectoryList = response['response']['ref1'];
        this.applyFilters();   // ✅ apply default 'Test' filter on load
        this.cdr.detectChanges();
      } else {
        this.notificationService.showMessage('error', 'Error', 'There is no data.');
      }
    });
  }

  // =========================
  // GET ALL INDUSTRIES / DEPARTMENTS
  // =========================
  gettestdirectoryindustry() {
    const url = GlobalConstants.Authurl + GlobalConstants.GettestdirectoryIndustry;

    this.dataService.getData(url).subscribe((response: any) => {
      if (response.status == 'success') {
        this.gettestdirectoryindustryist = response['response']['ref1'];
        this.cdr.detectChanges();
      }
    });
  }

  // =========================
  // SEARCH BY KEYWORD
  // =========================
  searchByKeyword() {
    this.applyFilters();
  }

  // =========================
  // FILTER BY DEPARTMENT
  // =========================
  filterByDepartment() {
    //this.selectedLetter = '';
    this.applyFilters();
  }

  // =========================
  // FILTER BY ALPHABET
  // =========================
  filterByAlphabet(letter: string) {
    if (this.selectedLetter === letter) {
      this.selectedLetter = '';
    } else {
      this.selectedLetter = letter;
    }
    this.applyFilters();
  }

  // =========================
  // COMBINED FILTER ENGINE
  // =========================
  applyFilters() {
    let result = [...this.originalDirectoryList];

    // Keyword filter
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (keyword) {
      result = result.filter((item: any) =>
        item.testdirectoryname?.toLowerCase().includes(keyword) ||
        item.testdirectoryheadname?.toLowerCase().includes(keyword)
      );
    }

    // Alphabet filter
    if (this.selectedLetter) {
      result = result.filter((item: any) =>
        (item.testdirectoryname || '').trim().charAt(0).toUpperCase() === this.selectedLetter
      );
    }

    // Department filter
    if (this.selectedDepartment) {
      result = result.filter((item: any) =>
        String(item.industid) === String(this.selectedDepartment)
      );
    }

    // Profile / Test radio filter
    // Profile = testdirectorycode starts with 'P' (e.g. P004)
    // Test    = testdirectorycode does NOT start with 'P'
    if (this.selectedStatus === 'Profile') {
      result = result.filter((item: any) =>
        item.testdirectoryheadname?.trim().toUpperCase().startsWith('P')
      );
    } else if (this.selectedStatus === 'Test') {
      result = result.filter((item: any) =>
        !item.testdirectoryheadname?.trim().toUpperCase().startsWith('P')
      );
    }

    this.gettestdirectoryist = result;
    this.resetPage();
    this.cdr.detectChanges();
  }

  // =========================
  // RESET ALL FILTERS
  // =========================
  resetFilter() {
    this.selectedLetter = '';
    this.searchKeyword = '';
    this.selectedDepartment = '';
    this.selectedStatus = 'Test';        // ✅ reset back to Test
    this.applyFilters();                 // ✅ re-apply Test filter after reset
    this.cdr.detectChanges();
  }

}
