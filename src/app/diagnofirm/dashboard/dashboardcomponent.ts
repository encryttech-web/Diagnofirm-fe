import { HttpService } from '@/layout/service/http.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-dashboardcomponent',
  imports: [],
  templateUrl: './dashboardcomponent.html',
  styleUrl: './dashboardcomponent.scss',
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
export class Dashboardcomponent {


  constructor(
        private HTTPSERVICE: HttpService, 
        private CDR: ChangeDetectorRef,
        //private CONFIGSERVICE: ConfigService,
        //private notificationService :NotificationService,
    ) { }

    ngOnInit() {

    }

    ngOnChanges() {


    }


    





}

