import { CommonModule } from '@angular/common';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Input,
  OnInit
} from '@angular/core';
import { EmailService } from '../services/email.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-thankyou',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './thankyou.html',
  styleUrl: './thankyou.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Thankyou implements OnInit {

  showEmailTemplate: boolean = false;

  @Input() orderData: any = null;
  ordervalue: any;

  /** Rendered HTML for the email preview popup */
  emailPreviewHtml: SafeHtml = '';

  paymentMethod: string = '';

  constructor(
    private emailService: EmailService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.ordervalue    = this.orderData?.[0];
    this.paymentMethod = this.ordervalue?.payment_method ?? 'Cash on delivery';

    // Pre-build the email HTML so the popup renders instantly
    const rawHtml = this.emailService.buildEmailHtml(
      this.orderData,
      this.ordervalue,
      this.paymentMethod
    );
    this.emailPreviewHtml = this.sanitizer.bypassSecurityTrustHtml(rawHtml);
  }

  openEmailPreview(): void {
    this.showEmailTemplate = true;
  }

  closeEmailPreview(): void {
    this.showEmailTemplate = false;
  }
}