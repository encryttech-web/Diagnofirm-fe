import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

export interface Country {
  code: string;
  name: string;
}

export interface Province {
  code: string;
  name: string;
  countryCode: string;
}

export interface DealerPin {
  id: number;
  name: string;
  country: string;
  province: string;
  lat: number;
  lng: number;
  address: string;
  phone: string;
}

@Component({
  selector: 'app-find-nearby-centers',
  standalone: true,
  imports: [
    CommonModule,          // *ngIf, *ngFor, pipes
    RouterModule,          // routerLink, routerLinkActive
    ReactiveFormsModule    // ✅ fixes [formGroup] binding error
  ],
  templateUrl: './find-nearby-centerscomponent.html',
  styleUrls: ['./find-nearby-centerscomponent.scss']
})
export class FindNearbyCentersComponent implements OnInit, OnDestroy {

  searchForm!: FormGroup;
  isCountryDropdownOpen = false;
  isProvinceDropdownOpen = false;
  submitted = false;
  searchResults: DealerPin[] = [];
  hasSearched = false;

  countries: Country[] = [
    { code: 'BW', name: 'Botswana' },
    { code: 'ZA', name: 'South Africa' },
    { code: 'NA', name: 'Namibia' },
    { code: 'ZM', name: 'Zambia' }
  ];

  allProvinces: Province[] = [
    { code: 'BW-GA', name: 'Gaborone',           countryCode: 'BW' },
    { code: 'BW-FR', name: 'Francistown',         countryCode: 'BW' },
    { code: 'BW-MA', name: 'Maun',                countryCode: 'BW' },
    { code: 'ZA-GP', name: 'Gauteng',             countryCode: 'ZA' },
    { code: 'ZA-KZN', name: 'KwaZulu-Natal',      countryCode: 'ZA' },
    { code: 'ZA-WC', name: 'Western Cape',        countryCode: 'ZA' },
    { code: 'ZA-EC', name: 'Eastern Cape',        countryCode: 'ZA' },
    { code: 'ZA-LP', name: 'Limpopo',             countryCode: 'ZA' },
    { code: 'ZA-MP', name: 'Mpumalanga',          countryCode: 'ZA' },
    { code: 'ZA-NW', name: 'North West',          countryCode: 'ZA' },
    { code: 'ZA-FS', name: 'Free State',          countryCode: 'ZA' },
    { code: 'ZA-NC', name: 'Northern Cape',       countryCode: 'ZA' },
    { code: 'NA-KH', name: 'Khomas (Windhoek)',   countryCode: 'NA' },
    { code: 'NA-ER', name: 'Erongo',              countryCode: 'NA' },
    { code: 'NA-OS', name: 'Oshana',              countryCode: 'NA' },
    { code: 'ZM-LU', name: 'Lusaka',              countryCode: 'ZM' },
    { code: 'ZM-CB', name: 'Copperbelt',          countryCode: 'ZM' },
  ];

  allDealers: DealerPin[] = [
    { id: 1, name: 'DML Gaborone Central',   country: 'BW', province: 'BW-GA', lat: -24.63, lng: 25.92, address: 'Plot 50370, Fairgrounds, Gaborone',       phone: '+267 395 0555' },
    { id: 2, name: 'DML Johannesburg North', country: 'ZA', province: 'ZA-GP', lat: -26.20, lng: 28.05, address: '22 Fredman Drive, Sandton, Johannesburg',  phone: '+27 11 883 4444' },
    { id: 3, name: 'DML Durban Branch',      country: 'ZA', province: 'ZA-KZN', lat: -29.86, lng: 31.02, address: '303 Anton Lembede St, Durban',           phone: '+27 31 333 5555' },
    { id: 4, name: 'DML Cape Town',          country: 'ZA', province: 'ZA-WC', lat: -33.92, lng: 18.42, address: '1 Thibault Square, Cape Town',            phone: '+27 21 418 5555' },
    { id: 5, name: 'DML Windhoek',           country: 'NA', province: 'NA-KH', lat: -22.56, lng: 17.08, address: '4 Feld Street, Windhoek',                 phone: '+264 61 256 333' },
    { id: 6, name: 'DML Mpumalanga',         country: 'ZA', province: 'ZA-MP', lat: -25.40, lng: 31.86, address: 'Nelspruit CBD, Mpumalanga',               phone: '+27 13 752 4444' },
  ];

  filteredProvinces: Province[] = [];
  selectedCountry: Country | null = null;
  selectedProvince: Province | null = null;
  mapPins: DealerPin[] = this.allDealers;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      country:  [null, Validators.required],
      province: [null, Validators.required]
    });

    // Cascade: when country changes, reset & filter provinces
    this.searchForm.get('country')!.valueChanges.subscribe(code => {
      this.selectedCountry    = this.countries.find(c => c.code === code) || null;
      this.filteredProvinces  = this.allProvinces.filter(p => p.countryCode === code);
      this.selectedProvince   = null;
      this.searchForm.get('province')!.setValue(null);
      this.searchForm.get('province')!.markAsUntouched();
    });
  }

  ngOnDestroy(): void {}

  get f() { return this.searchForm.controls; }

  get countryError(): boolean {
    return this.f['country'].invalid &&
      (this.f['country'].dirty || this.f['country'].touched || this.submitted);
  }

  get provinceError(): boolean {
    return this.f['province'].invalid &&
      (this.f['province'].dirty || this.f['province'].touched || this.submitted);
  }

  selectCountry(country: Country): void {
    this.searchForm.get('country')!.setValue(country.code);
    this.isCountryDropdownOpen = false;
  }

  selectProvince(province: Province): void {
    this.selectedProvince = province;
    this.searchForm.get('province')!.setValue(province.code);
    this.isProvinceDropdownOpen = false;
  }

  toggleCountryDropdown(): void {
    this.isCountryDropdownOpen  = !this.isCountryDropdownOpen;
    this.isProvinceDropdownOpen = false;
  }

  toggleProvinceDropdown(): void {
    if (!this.selectedCountry) {
      this.searchForm.get('country')!.markAsTouched();
      return;
    }
    this.isProvinceDropdownOpen = !this.isProvinceDropdownOpen;
    this.isCountryDropdownOpen  = false;
  }

  closeDropdowns(): void {
    this.isCountryDropdownOpen  = false;
    this.isProvinceDropdownOpen = false;
  }

  onSearch(): void {
    this.submitted = true;
    this.searchForm.markAllAsTouched();

    if (this.searchForm.invalid) { return; }

    const { country, province } = this.searchForm.value;
    this.searchResults = this.allDealers.filter(
      d => d.country === country && d.province === province
    );
    this.mapPins   = this.searchResults.length ? this.searchResults : this.allDealers;
    this.hasSearched = true;
  }
}
