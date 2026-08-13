import { jsPDF } from 'jspdf';
import { Order, SiteSettings } from '../types';

export function generateOrderInvoicePDF(order: Order, settings?: SiteSettings) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const primaryColor = [10, 35, 66]; // Deep Navy (#0A2342)
  const accentColor = [212, 175, 55]; // Gold (#D4AF37)
  const darkGray = [50, 50, 50];
  const lightGray = [240, 243, 246];

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 38, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('TRENDIFY SHERPUR', 15, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(212, 175, 55);
  doc.text('PREMIUM E-COMMERCE & FASHION STORE', 15, 24);
  doc.setTextColor(220, 225, 235);
  doc.text(`${settings?.physicalStoreAddress || 'Raghunath Bazar, Sherpur Sadar, Sherpur-2190'} | Phone: ${settings?.supportPhone || '01750889922'}`, 15, 30);

  // Invoice Title Right Aligned
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('OFFICIAL INVOICE', 195, 18, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(212, 175, 55);
  doc.text(`Order #${order.orderNumber || order.id.slice(0, 8).toUpperCase()}`, 195, 25, { align: 'right' });
  doc.setTextColor(200, 210, 225);
  const formattedDate = typeof order.createdAt === 'string' 
    ? new Date(order.createdAt).toLocaleDateString('en-GB')
    : new Date().toLocaleDateString('en-GB');
  doc.text(`Date: ${formattedDate}`, 195, 31, { align: 'right' });

  // Bill To & Delivery Info Box
  let y = 48;
  doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.roundedRect(15, y, 180, 42, 3, 3, 'F');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('CUSTOMER & DELIVERY DETAILS', 20, y + 8);
  doc.text('PAYMENT & VERIFICATION', 115, y + 8);

  // Divider line inside info box
  doc.setDrawColor(210, 215, 225);
  doc.setLineWidth(0.5);
  doc.line(110, y + 4, 110, y + 38);

  // Customer Details Column
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text(`Name:`, 20, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.text(`${order.customerName}`, 35, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.text(`Phone:`, 20, y + 22);
  doc.setFont('helvetica', 'normal');
  doc.text(`${order.customerPhone}`, 35, y + 22);

  doc.setFont('helvetica', 'bold');
  doc.text(`Address:`, 20, y + 28);
  doc.setFont('helvetica', 'normal');
  const splitAddress = doc.splitTextToSize(`${order.deliveryAddress}, ${order.thana || 'Sadar'}, ${order.district}`, 70);
  doc.text(splitAddress, 36, y + 28);

  // Payment Details Column
  doc.setFont('helvetica', 'bold');
  doc.text(`Method:`, 115, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.text(`${order.paymentMethod.toUpperCase()}`, 145, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.text(`Payment Status:`, 115, y + 22);
  doc.setFont('helvetica', 'normal');
  doc.text(`${order.paymentStatus === 'approved' ? 'Verified / Paid' : 'Pending'}`, 145, y + 22);

  if (order.transactionId) {
    doc.setFont('helvetica', 'bold');
    doc.text(`TrxID:`, 115, y + 28);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(`${order.transactionId}`, 145, y + 28);
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  }

  if (order.customerIp) {
    doc.setFont('helvetica', 'bold');
    doc.text(`Client IP:`, 115, y + 34);
    doc.setFont('helvetica', 'normal');
    doc.text(`${order.customerIp}`, 145, y + 34);
  }

  // Items Table Header
  y = 100;
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, y, 180, 9, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('#', 18, y + 6);
  doc.text('ITEM DESCRIPTION', 30, y + 6);
  doc.text('SIZE / COLOR', 115, y + 6);
  doc.text('UNIT PRICE', 145, y + 6, { align: 'right' });
  doc.text('QTY', 165, y + 6, { align: 'right' });
  doc.text('TOTAL (BDT)', 190, y + 6, { align: 'right' });

  // Items Rows
  y += 9;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);

  let rowIndex = 0;
  order.items.forEach((item) => {
    rowIndex++;
    const rowBg = rowIndex % 2 === 0 ? [248, 250, 252] : [255, 255, 255];
    doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
    doc.rect(15, y, 180, 10, 'F');

    doc.setFontSize(8.5);
    doc.text(`${rowIndex}`, 18, y + 7);
    
    // Split item name if too long
    const itemName = item.title.length > 45 ? item.title.slice(0, 42) + '...' : item.title;
    doc.text(itemName, 30, y + 7);

    const variants = [item.selectedSize, item.selectedColor].filter(Boolean).join(' / ') || '-';
    doc.text(variants, 115, y + 7);

    doc.text(`Tk ${item.price.toLocaleString()}`, 145, y + 7, { align: 'right' });
    doc.text(`${item.quantity}`, 165, y + 7, { align: 'right' });
    doc.text(`Tk ${(item.price * item.quantity).toLocaleString()}`, 190, y + 7, { align: 'right' });

    y += 10;
  });

  // Summary Totals Area
  y += 5;
  const summaryX = 125;
  const summaryValX = 190;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', summaryX, y);
  doc.text(`Tk ${order.subtotal.toLocaleString()}`, summaryValX, y, { align: 'right' });

  y += 6;
  doc.text(`Delivery Fee (${order.deliveryZone === 'sherpur_sadar' ? 'Sadar' : 'Outside'}):`, summaryX, y);
  doc.text(`Tk ${order.deliveryFee.toLocaleString()}`, summaryValX, y, { align: 'right' });

  if (order.discountAmount && order.discountAmount > 0) {
    y += 6;
    doc.setTextColor(180, 40, 40);
    doc.text(`Discount (${order.couponCode || 'Coupon'}):`, summaryX, y);
    doc.text(`- Tk ${order.discountAmount.toLocaleString()}`, summaryValX, y, { align: 'right' });
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  }

  // Grand Total Highlight
  y += 4;
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.roundedRect(summaryX - 5, y, 70, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('GRAND TOTAL:', summaryX, y + 7);
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(`BDT ${order.totalAmount.toLocaleString()}`, summaryValX, y + 7, { align: 'right' });

  // Special Notes or Admin Notes
  if (order.specialNotes) {
    y += 18;
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(15, y, 180, 14, 2, 2, 'F');
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(146, 64, 14);
    doc.text('Customer Delivery Instructions:', 18, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(order.specialNotes, 18, y + 10);
  }

  // Footer Section
  const footerY = 270;
  doc.setDrawColor(220, 225, 235);
  doc.setLineWidth(0.5);
  doc.line(15, footerY, 195, footerY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 130, 145);
  doc.text('Thank you for shopping with Trendify Sherpur. For inquiries or returns, WhatsApp: ' + (settings?.whatsappNumber || '01750889922'), 105, footerY + 6, { align: 'center' });
  doc.text('This is a computer-generated invoice from Trendify Sherpur Admin Portal.', 105, footerY + 11, { align: 'center' });

  // Save the PDF
  const filename = `Invoice_${order.orderNumber || order.id}.pdf`;
  doc.save(filename);
}
