import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface SearchResult {
  id: number;
  name: string;
  type: 'subcategory' | 'package';
  categoryid?: number;   // for subcategory → productlist
  packageData?: any;     // full package object → package-detail
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  /** Emitted when user picks a result from the dropdown */
  searchSelected$ = new Subject<SearchResult>();

  navigate(result: SearchResult) {
    this.searchSelected$.next(result);
  }
}