import { ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalConstants } from '../services/global.constant';
import { HttpService } from '@/layout/service/http.service';
import { Router } from '@angular/router';
import { ConfigService } from '../services/config.service';
import { DataService } from '../services/data.service';
import { NotificationService } from '../services/notification.service';
import { ToastvalueService } from '../services/toastvalue.service';
import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';

@Component({
  selector: 'app-testingfacilities',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testingfacilities.html',
  styleUrl: './testingfacilities.scss',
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
export class Testingfacilities {


}