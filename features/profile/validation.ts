export function validateContact(email: string, phoneNumber: string) {
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return 'Email không hợp lệ.';
  if (phoneNumber && !/^(0|\+84)\d{9,10}$/.test(phoneNumber))
    return 'Số điện thoại không hợp lệ.';
  return '';
}
