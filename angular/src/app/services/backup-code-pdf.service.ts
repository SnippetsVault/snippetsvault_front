import {Injectable} from '@angular/core';
import {jsPDF} from 'jspdf';
import {TranslationService} from './translation.service';

@Injectable({providedIn: 'root'})
export class BackupCodePdfService {

  constructor(private translationService: TranslationService) {
  }

  download(codes: string[]) {
    if (!codes.length) {
      return;
    }

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const brand = { r: 0, g: 98, b: 252 };        // #0062FC
    const text = { r: 16, g: 24, b: 40 };         // #101828
    const muted = { r: 71, g: 84, b: 103 };       // #475467
    const mutedSoft = { r: 102, g: 112, b: 133 }; // #667085
    const border = { r: 228, g: 231, b: 236 };    // #e4e7ec
    const bg = { r: 247, g: 249, b: 251 };        // #f7f9fb

    // Background
    doc.setFillColor(bg.r, bg.g, bg.b);
    doc.rect(0, 0, 210, 297, 'F');

    // Brand header (outside card like emails)
    const cardX = 20;
    const cardY = 40;
    const cardW = 170;
    const cardH = 230;

    // Brand name and slogan (left-aligned, no blue square)
    const brandName = 'SnippetsVault';
    const brandSlogan = this.translationService.translate('general.app.slogan');
    doc.setTextColor(text.r, text.g, text.b);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(brandName, cardX, cardY - 10);
    doc.setTextColor(mutedSoft.r, mutedSoft.g, mutedSoft.b);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(brandSlogan, cardX, cardY - 5);

    // Card container
    doc.setDrawColor(border.r, border.g, border.b);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(cardX, cardY, cardW, cardH, 6, 6, 'FD');

    // Title
    const title = this.translationService.translate('account.auth.manage.backup.title');
    doc.setTextColor(brand.r, brand.g, brand.b);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'normal');
    doc.text(title, cardX + 12, cardY + 35);

    // Description
    const description = this.translationService.translate('account.auth.manage.backup.desc');
    doc.setTextColor(muted.r, muted.g, muted.b);
    doc.setFontSize(12);
    doc.text(description, cardX + 12, cardY + 44, { maxWidth: cardW - 24 });

    // Codes list (styled like small rounded boxes)
    const listStartY = cardY + 72;
    const rowHeight = 11;
    const boxW = 56;
    const colGap = 8;
    const cols = 2;
    const colW = boxW + colGap;
    codes.forEach((code, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = cardX + 12 + col * colW;
      const y = listStartY + row * rowHeight;
      doc.setDrawColor(border.r, border.g, border.b);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, y - 6, boxW, 10, 2, 2, 'D');
      doc.setTextColor(text.r, text.g, text.b);
      doc.setFontSize(11);
      doc.text(`${index + 1}. ${code}`, x + 4, y);
    });

    // Divider and tip
    doc.setDrawColor(border.r, border.g, border.b);
    doc.line(cardX + 12, cardY + cardH - 40, cardX + cardW - 12, cardY + cardH - 40);
    doc.setTextColor(mutedSoft.r, mutedSoft.g, mutedSoft.b);
    doc.setFontSize(10);
    const tip = this.translationService.translate('account.auth.manage.backup.hint');
    doc.text(tip, cardX + 12, cardY + cardH - 28, { maxWidth: cardW - 24 });

    // Footer (outside card like emails)
    const year = new Date().getFullYear();
    doc.setTextColor(152, 162, 179); // #98a2b3
    doc.setFontSize(9);
    doc.text(`© ${year} SnippetsVault.`, cardX, cardY + cardH + 12);

    doc.save('backup-codes.pdf');
  }
}
