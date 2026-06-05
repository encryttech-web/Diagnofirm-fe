import { CustomerService } from '@/pages/service/customer.service';
import { ProductService } from '@/pages/service/product.service';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConfirmationService, MessageService, FilterService } from 'primeng/api';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-termsandcondition',
  imports: [],
  templateUrl: './termsandcondition.html',
  styleUrl: './termsandcondition.scss',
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
export class Termsandcondition {

}
