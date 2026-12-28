import type { ApiErrorInfo } from '@/shared/types/api-error.types';

export const ERROR_CODE_MAP: Record<number, ApiErrorInfo> = {
  1: {
    title: 'Không tìm thấy dữ liệu',
    message: 'Dữ liệu bạn yêu cầu không tồn tại hoặc đã bị xóa.',
  },
  2: {
    title: 'Lỗi hệ thống',
    message: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.',
  },
  3: {
    title: 'Lỗi xác thực',
    message:
      'Thông tin đăng nhập không hợp lệ hoặc phiên đăng nhập đã hết hạn.',
  },
  4: {
    title: 'Không thể xóa dữ liệu',
    message: 'Không thể thực hiện thao tác xóa dữ liệu.',
  },
  5: {
    title: 'Dữ liệu không hợp lệ',
    message: 'Thông tin gửi lên không hợp lệ. Vui lòng kiểm tra lại.',
  },
  6: {
    title: 'Dữ liệu đã tồn tại',
    message: 'Dữ liệu đã tồn tại trong hệ thống.',
  },
  7: {
    title: 'Lỗi quy trình',
    message: 'Trạng thái dữ liệu không cho phép thực hiện thao tác này.',
  },
  8: {
    title: 'Không có quyền truy cập',
    message: 'Bạn không có quyền thực hiện thao tác này.',
  },
};

export const SUB_ERROR_CODE_MAP: Record<number, string> = {
  // DATA_SEND_INVALID
  501: 'Ngày kiểm tra phải từ hôm nay trở đi.',
  502: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  503: 'Mật khẩu hiện tại không đúng.',

  // EXISTED
  601: 'Tên đăng nhập đã tồn tại.',
  602: 'Cơ sở đã có lịch kiểm tra của bạn vào ngày này.',
  603: 'Tên đợt đã tồn tại.',

  // NOT_FOUND
  101: 'Không tìm thấy tài khoản.',
  102: 'Không tìm thấy lĩnh vực.',
  103: 'Không tìm thấy đợt.',
  104: 'Không tìm thấy cơ sở.',
  105: 'Không tìm thấy lĩnh vực hoạt động.',
  106: 'Không tìm thấy lịch kiểm tra.',

  // FORBIDDEN
  801: 'Tài khoản đã bị vô hiệu hóa.',
  802: 'Không thể tự khóa hoặc đổi vai trò của chính mình.',
  803: 'Không thể thay đổi tài khoản quản trị chính.',

  // UNAUTHORIZED
  301: 'Thông tin đăng nhập không chính xác.',

  // FLOW_INCORRECT
  701: 'Đã có đợt đang mở.',
  702: 'Đợt đang có cơ sở liên kết.',
  703: 'Cơ sở đang liên kết với các đợt và không thể xóa.',
  704: 'Không thể cập nhật đợt đã đóng.',
  705: 'Không tồn tại đợt trước đó.',
  707: 'Chỉ hồ sơ đang hiệu lực mới được chuyển sang kết thúc.',
  706: 'Cần có đợt đang mở để đăng ký lịch kiểm tra.',
  708: 'Hồ sơ đã được chuyển sang đợt sau. Hãy đổi trạng thái ở đợt mới nhất.',
  709: 'Phải còn ít nhất một quản trị viên đang hoạt động.',
  720: 'Bạn không có quyền với lịch kiểm tra này.',
  721: 'Lịch đã báo cáo hoặc có dữ liệu liên quan, không thể thực hiện.',
  722: 'Cơ sở không do cán bộ này quản lý.',
  730: 'Bạn không có quyền báo cáo lịch này.',
  731: 'Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.',
  732: 'Chưa tới ngày kiểm tra trong lịch.',
  733: 'Lịch đã có kết quả nên không đổi được dấu dời lịch.',
  734: 'Báo cáo có xử phạt nên chưa xóa được.',
  735: 'Tên này đã có trong danh mục.',
  736: 'Mục đang được dùng nên không xóa được, bạn có thể ẩn đi.',
  737: 'Loại kiểm tra này đã ẩn hoặc không còn.',
  738: 'Phải báo cáo kiểm tra trước khi nhập xử phạt.',
  739: 'Số liệu xử phạt không hợp lệ.',
  754: 'Bạn không có quyền với dòng số liệu này.',
  755: 'Đã hết giờ nhập hoặc dòng không thuộc ngày hôm nay.',
  756: 'Dữ liệu số liệu ngày không hợp lệ.',
};
