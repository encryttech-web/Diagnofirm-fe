import { HttpService } from '@/layout/service/http.service';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { GlobalConstants } from '../services/global.constant';
import { ToastvalueService } from '../services/toastvalue.service';

@Component({
  selector: 'app-productview',
  imports: [],
  templateUrl: './productview.html',
  styleUrl: './productview.scss'
})
export class Productview {
  categoryid: any;
  products: any;

  constructor(
    private HTTPSERVICE: HttpService,
    private CDR: ChangeDetectorRef,
    private navigation: Router,
    private toasterService: ToastvalueService,
    private CONFIGSERVICE: ConfigService,
    private dataService: DataService,
    private route: ActivatedRoute
  ) { }


  subcategoryid: any;
  subcategoryname: any;

  ngOnInit() {

    this.route.queryParams.subscribe(params => {

      this.categoryid = params['categoryid']; 
      this.subcategoryid = params['subcategoryid'];
      this.subcategoryname = params['subcategoryname'];
    });

    this.getproductbyId();

    this.CDR.detectChanges();

  }

   ngOnChanges() {
    this.getproductbyId();
    this.CDR.detectChanges();
  }

  getproductbyId() {

    const input = {
      categoryid: Number(this.categoryid),
      subcategoryid: Number(this.subcategoryid)
    };

    let url = GlobalConstants.Authurl + GlobalConstants.Getbycatandsubcat;

    this.dataService.addData(url, input).subscribe((res: any) => {

      if (res.status == 'success') {

        this.products = res.response.ref1[0];

      }

    });

  }

  quickView(data:any){

  }

  addToCart(data:any){

  }

}
