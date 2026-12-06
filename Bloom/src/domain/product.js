// DOMAIN LAYER – business rules for beauty products (Lesson 14).
// Cosmetics show a small "open jar" symbol like "12M": the product should be
// used within 12 months after opening. Bloom calculates when that ends.

import { parseDate, addMonths, daysBetween } from "./dates";

export const PRODUCT_TYPES = ["Skincare", "Haircare", "Body"];
export const SOON_DAYS = 30; // warn when 30 days or less are left

// Returns an error message, or null when the form is valid
export function validateProduct(input, today) {
  const price = Number(input.price);

  if (input.name.trim().length < 2) {
    return "Product name must have at least 2 characters.";
  }
  if (input.brand.trim() === "") {
    return "Please enter the brand.";
  }
  if (input.price.trim() === "" || !Number.isFinite(price) || price <= 0 || price > 5000) {
    return "Price must be a number between 0 and 5000 NIS.";
  }

  if (input.opened) {
    if (parseDate(input.openedDate) === null) {
      return "Write the opening date as YYYY-MM-DD, for example 2026-12-07.";
    }
    if (input.openedDate > today) {
      return "The opening date cannot be in the future.";
    }
    const months = Number(input.monthsAfterOpening);
    if (!Number.isInteger(months) || months < 1 || months > 36) {
      return "'Use within' must be a whole number of months between 1 and 36.";
    }
  }
  return null;
}

// Clean the form before saving
export function createProduct(input) {
  return {
    name: input.name.trim(),
    brand: input.brand.trim(),
    type: input.type,
    price: Number(input.price),
    opened: input.opened,
    openedDate: input.opened ? input.openedDate : "",
    monthsAfterOpening: input.opened ? Number(input.monthsAfterOpening) : 0,
  };
}

// Calculated (never stored): is the product still good to use?
// level: "sealed" | "opened" | "ok" | "soon" | "expired"
export function getExpiryInfo(product, today) {
  if (!product.opened) {
    return { level: "sealed", label: "Sealed" };
  }
  // Products saved before this feature have no opening date
  if (!product.openedDate || !product.monthsAfterOpening) {
    return { level: "opened", label: "Opened" };
  }

  const expiryDate = addMonths(product.openedDate, product.monthsAfterOpening);
  const daysLeft = daysBetween(today, expiryDate);

  if (daysLeft < 0) {
    return { level: "expired", label: `Expired ${-daysLeft} days ago`, expiryDate };
  }
  if (daysLeft === 0) {
    return { level: "expired", label: "Expires today", expiryDate };
  }
  if (daysLeft <= SOON_DAYS) {
    return { level: "soon", label: `Use soon: ${daysLeft} days left`, expiryDate };
  }
  return { level: "ok", label: `Good until ${expiryDate}`, expiryDate };
}
