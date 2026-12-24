const routeLv1 = {
  dashboard: '/dashboard',
};
export const RouteConstant = {
  login: {
    route: '/login',
  },
  dashboard: {
    route: routeLv1.dashboard,
    facility: `${routeLv1.dashboard}/facility`,
    dailyReport: `${routeLv1.dashboard}/daily-report`,
    inspection: `${routeLv1.dashboard}/lich-kiem-tra`,
    batch: `${routeLv1.dashboard}/quan-ly-dot`,
  },
};
