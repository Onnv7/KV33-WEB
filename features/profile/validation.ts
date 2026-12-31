export function validateContact(email: string, phoneNumber: string) {
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return 'Email không hợp lệ.';
  if (phoneNumber && !/^(0|\+84)\d{9,10}$/.test(phoneNumber))
    return 'Số điện thoại không hợp lệ.';
  return '';
}

export function validatePassword(
  oldPassword: string,
  newPassword: string,
  confirmation: string,
) {
  if (!oldPassword) return 'Vui lòng nhập mật khẩu hiện tại.';
  if (newPassword.length < 8) return 'Mật khẩu mới phải có ít nhất 8 ký tự.';
  if (newPassword === oldPassword)
    return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  if (newPassword !== confirmation) return 'Mật khẩu nhập lại không khớp.';
  return '';
}
