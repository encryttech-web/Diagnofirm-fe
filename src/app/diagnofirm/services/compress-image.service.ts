import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// in bytes, compress images larger than 1MB
const fileSizeMax = 1 * 2048 * 2048;
// in pixels, compress images have the width or height larger than 2048px
const widthHeightMax = 2048;
const defaultWidthHeightRatio = 1;
const defaultQualityRatio = 0.7;

@Injectable({
  providedIn: 'root'
})
export class CompressImageService {

  compressFineButBlack(file: File): Observable<File> {
    const imageType = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.readAsDataURL(file);

    return Observable.create((observer: { next: (arg0: File) => void; error: (arg0: ProgressEvent<FileReader>) => any; }) => {
      // This event is triggered each time the reading operation is successfully completed.
      reader.onload = ev => {
        // Create an html image element
        const img = this.createImage(ev);
        // Choose the side (width or height) that longer than the other
        const imgWH = img.width > img.height ? img.width : img.height;

        // Determines the ratios to compress the image
        let withHeightRatio = (imgWH > widthHeightMax) ? widthHeightMax / imgWH : defaultWidthHeightRatio;

        // Fires immediately after the browser loads the object
        img.onload = () => {
          let quality = .50; // default;
          const cvs = document.createElement('canvas');
          const MAX_SIZE = 2048; // in px for both height and width
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          let ratio = MAX_SIZE / Math.max(w, h);
          let percentage = (w >= h) ? ((w - MAX_SIZE) / w * 100) : ((h - MAX_SIZE) / h * 100);
          if (file['size'] < 524288) {
            cvs.width = w;
            cvs.height = h;
          } else if (ratio > 1) {
            cvs.width = (percentage + 100) / 100 * w;
            cvs.height = (percentage + 100) / 100 * h;
          } else {
            cvs.width = w * ratio;
            cvs.height = h * ratio;
          }
          cvs.toDataURL(imageType, quality);
          cvs.toBlob(
            // callback, called when blob created
            blob => {
              observer.next(new File(
                [blob as Blob],
                file.name,
                {
                  type: imageType,
                  lastModified: Date.now(),
                }
              ));
            },
            imageType,
            quality, // reduce image quantity
          )
        }
      };

      // Catch errors when reading file
      reader.onerror = error => observer.error(error)
    });
  }

  compress(file: File): Observable<File> {
    const imageType = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.readAsDataURL(file);

    return Observable.create((observer: { next: (arg0: File) => void; error: (arg0: ProgressEvent<FileReader>) => any; }) => {
      // This event is triggered each time the reading operation is successfully completed.
      reader.onload = ev => {
        // Create an html image element
        const img = this.createImage(ev);
        // Choose the side (width or height) that longer than the other
        const imgWH = img.width > img.height ? img.width : img.height;

        // Determines the ratios to compress the image
        let withHeightRatio = (imgWH > widthHeightMax) ? widthHeightMax / imgWH : defaultWidthHeightRatio;
        let qualityRatio = (file.size > fileSizeMax) ? fileSizeMax / file.size : defaultQualityRatio;

        // Fires immediately after the browser loads the object
        img.onload = () => {
          const elem = document.createElement('canvas');
          // resize width, height
          elem.width = img.width * withHeightRatio;
          elem.height = img.height * withHeightRatio;

          const ctx = <CanvasRenderingContext2D>elem.getContext('2d');
          const MAX_SIZE = 2048; // in px for both height and width
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          let ratio = MAX_SIZE / Math.max(w, h);
          let percentage = (w >= h) ? ((w - MAX_SIZE) / w * 100) : ((h - MAX_SIZE) / h * 100);
          if (file['size'] < 524288) {
            elem.width = w;
            elem.height = h;
          } else if (ratio > 1) {
            elem.width = (percentage + 100) / 100 * w;
            elem.height = (percentage + 100) / 100 * h;
          } else {
            elem.width = w/2 * ratio;
            elem.height = h/2 * ratio;
          }
          ctx.drawImage(img, 0, 0, elem.width, elem.height);
          ctx.canvas.toBlob(
            // callback, called when blob created
            blob => {
              observer.next(new File([blob as Blob],file.name,
                {
                  type: imageType,
                  lastModified: Date.now(),
                }
              ));
            },
            imageType,
            qualityRatio, // reduce image quantity
          )
        }
      };

      // Catch errors when reading file
      reader.onerror = error => observer.error(error)
    });
  }

  private createImage(ev: ProgressEvent<FileReader>) {
    let imageContent = ev.target.result;
    const img = new Image();
    img.src = imageContent as string;
    return img;
  }
}
