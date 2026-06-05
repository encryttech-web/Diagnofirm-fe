import { Injectable } from '@angular/core';
import { DataService } from './data.service';
import { GlobalConstants } from './global.constant';

export interface OrderEmailPayload {
  orderData:     any[];   // all order rows from DB
  ordervalue:    any;     // first row (summary)
  paymentMethod: string;  // 'Cash on delivery' | 'DPO Pay'
}

@Injectable({ providedIn: 'root' })
export class EmailService {

  constructor(private dataService: DataService) {}

  /**
   * Sends confirmation email to both the customer and the admin.
   * Expects a backend endpoint at GlobalConstants.SendOrderEmail that accepts
   * the payload below and dispatches both mails via nodemailer / SES / etc.
   */
  sendOrderConfirmation(payload: OrderEmailPayload): void {
    const { orderData, ordervalue, paymentMethod } = payload;

    // ── Build the HTML body once ──────────────────────────────────────────
    const emailHtml = this.buildEmailHtml(orderData, ordervalue, paymentMethod);

    // ── Customer mail ─────────────────────────────────────────────────────
    const customerPayload = {
      to:      ordervalue?.check_email,
      subject: `Order Confirmation – Order #${ordervalue?.order_id}`,
      html:    emailHtml
    };

    // ── Admin mail ────────────────────────────────────────────────────────
    const adminPayload = {
      to:      GlobalConstants.AdminEmail,   // add this to global.constant.ts
      subject: `New Order Received – Order #${ordervalue?.order_id} from ${ordervalue?.check_firstname} ${ordervalue?.check_lastname}`,
      html:    emailHtml
    };

    const emailUrl = GlobalConstants.Authurl + GlobalConstants.SendOrderEmail;  // add endpoint

    // Fire both — errors are non-blocking (order already placed)
    this.dataService.addData(emailUrl, customerPayload).subscribe({
      next:  (r: any) => console.log('Customer email sent', r),
      error: (e: any) => console.warn('Customer email failed', e)
    });

    this.dataService.addData(emailUrl, adminPayload).subscribe({
      next:  (r: any) => console.log('Admin email sent', r),
      error: (e: any) => console.warn('Admin email failed', e)
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // HTML email builder
  // ──────────────────────────────────────────────────────────────────────────
  buildEmailHtml(orderData: any[], ordervalue: any, paymentMethod: string): string {
    const rows = (orderData ?? []).map(item => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #eee;">
          ${item.productname || item.packagename || '—'}
        </td>
        <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center;">
          ${item.check_qty}
        </td>
        <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;">
          P${Number(item.productprice ?? item.packageprice ?? 0).toFixed(2)}
        </td>
      </tr>`).join('');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Order Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:30px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
               style="background:#fff;border-radius:8px;overflow:hidden;
                      box-shadow:0 2px 8px rgba(0,0,0,.08);">

          <!-- HEADER -->
          <tr>
            <td style="background:#2e7d32;padding:28px 32px;text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:.5px;">
                ✓ Thank you for your order
              </h1>
            </td>
          </tr>

          <!-- GREETING -->
          <tr>
            <td style="padding:28px 32px 0;">
              <p style="margin:0 0 12px;font-size:15px;color:#333;">
                Hi <strong>${ordervalue?.check_firstname}</strong>,
              </p>
              <p style="margin:0 0 12px;font-size:15px;color:#555;line-height:1.6;">
                Just to let you know — we've received your order
                <strong>#${ordervalue?.order_id}</strong>
                and it is now being processed.
              </p>
              ${paymentMethod === 'Cash on delivery'
                ? `<p style="margin:0 0 24px;font-size:14px;color:#555;">
                     Pay with cash upon delivery.
                   </p>`
                : `<p style="margin:0 0 24px;font-size:14px;color:#555;">
                     Payment via DPO Pay — please complete payment if not done already.
                   </p>`
              }
            </td>
          </tr>

          <!-- ORDER REFERENCE -->
          <tr>
            <td style="padding:0 32px;">
              <h2 style="margin:0 0 16px;font-size:16px;color:#2e7d32;border-bottom:2px solid #2e7d32;padding-bottom:8px;">
                Order #${ordervalue?.order_id}
                &nbsp;·&nbsp;
                ${new Date(ordervalue?.created_on).toLocaleDateString('en-US',
                  { year:'numeric', month:'long', day:'numeric' })}
              </h2>
            </td>
          </tr>

          <!-- PRODUCTS TABLE -->
          <tr>
            <td style="padding:0 32px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0"
                     style="border-collapse:collapse;font-size:14px;">
                <thead>
                  <tr style="background:#f9f9f9;">
                    <th style="padding:10px 12px;text-align:left;color:#555;font-weight:600;border-bottom:2px solid #eee;">
                      Product
                    </th>
                    <th style="padding:10px 12px;text-align:center;color:#555;font-weight:600;border-bottom:2px solid #eee;">
                      Qty
                    </th>
                    <th style="padding:10px 12px;text-align:right;color:#555;font-weight:600;border-bottom:2px solid #eee;">
                      Price
                    </th>
                  </tr>
                </thead>
                <tbody>
                  ${rows}
                  <!-- SUBTOTAL -->
                  <tr>
                    <td colspan="2" style="padding:10px 12px;border-top:2px solid #eee;font-weight:600;color:#333;">
                      Subtotal
                    </td>
                    <td style="padding:10px 12px;border-top:2px solid #eee;text-align:right;color:#333;">
                      P${Number(ordervalue?.prod_total ?? 0).toFixed(2)}
                    </td>
                  </tr>
                  <!-- PAYMENT METHOD -->
                  <tr style="background:#f9f9f9;">
                    <td colspan="2" style="padding:10px 12px;color:#555;">
                      Payment method
                    </td>
                    <td style="padding:10px 12px;text-align:right;color:#555;">
                      ${paymentMethod}
                    </td>
                  </tr>
                  <!-- TOTAL -->
                  <tr>
                    <td colspan="2" style="padding:12px;font-size:16px;font-weight:700;color:#2e7d32;">
                      Total
                    </td>
                    <td style="padding:12px;text-align:right;font-size:16px;font-weight:700;color:#2e7d32;">
                      P${Number(ordervalue?.check_total ?? 0).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          <!-- BILLING ADDRESS -->
          <tr>
            <td style="padding:0 32px 28px;">
              <h3 style="margin:0 0 12px;font-size:15px;color:#333;border-top:2px solid #eee;padding-top:20px;">
                Billing address
              </h3>
              <table cellpadding="0" cellspacing="0"
                     style="font-size:14px;color:#555;line-height:1.8;">
                <tr>
                  <td>
                    ${ordervalue?.check_firstname} ${ordervalue?.check_lastname}
                  </td>
                </tr>
                <tr><td>${ordervalue?.check_address1 ?? ''}</td></tr>
                ${ordervalue?.check_address2
                  ? `<tr><td>${ordervalue.check_address2}</td></tr>` : ''}
                <tr><td>${ordervalue?.check_city ?? ''}</td></tr>
                <tr><td>${ordervalue?.check_state ?? ''}</td></tr>
                <tr><td>${ordervalue?.check_zip ?? ''}</td></tr>
                <tr><td>${ordervalue?.country ?? 'Botswana'}</td></tr>
                <tr><td>${ordervalue?.check_phno ?? ''}</td></tr>
                <tr><td>${ordervalue?.check_email ?? ''}</td></tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#f4f4f4;padding:20px 32px;text-align:center;
                       font-size:12px;color:#999;border-top:1px solid #eee;">
              This is an automated confirmation email. Please do not reply directly.<br/>
              © ${new Date().getFullYear()} Diagnofirm. All rights reserved.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
  }
}