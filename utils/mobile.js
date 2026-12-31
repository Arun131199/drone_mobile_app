export const isValidIndianMobile = (value) => /^[6-9]\d{9}$/.test(String(value || "").trim());

/** Digits only, at most 10: for a mobile number being typed. */
export const mobileDigits = (text) => String(text || "").replace(/\D/g, "").slice(0, 10);

/** The account's number to fill a form with. Empty for Google logins that have not added one yet. */
export const accountMobile = (user) => (isValidIndianMobile(user?.mobile) ? String(user.mobile).trim() : "");
