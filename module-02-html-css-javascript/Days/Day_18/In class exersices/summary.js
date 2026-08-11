import fs from 'fs';
import order from './order.js';
import { calculatePrice, withVat, format } from './pricing.js';

// 1. የደንበኞችን ደረሰኝ ማሰላት እና ማዘጋጀት
const summaryData = order.map((customerOrder) => {
  const subtotal = customerOrder.orderItem.reduce((sum, item) => {
    return sum + calculatePrice(item.quantity, item.price);
  }, 0);

  const totalWithVat = withVat(subtotal);

  return {
    orderID: customerOrder.orderID,
    customerName: customerOrder.customerName,
    itemsCount: customerOrder.orderItem.length,
    subtotal: subtotal,
    totalWithVat: totalWithVat,
    formattedTotal: format(totalWithVat)
  };
});

// አጠቃላይ ድምር ማሰላት
const grandTotal = summaryData.reduce((sum, item) => sum + item.totalWithVat, 0);

// የመጨረሻውን የሪፖርት ኦብጀክት ማዘጋጀት
const finalReport = {
  generatedAt: new Date().toISOString(),
  totalOrders: summaryData.length,
  grandTotal: grandTotal,
  formattedGrandTotal: format(grandTotal),
  orders: summaryData
};