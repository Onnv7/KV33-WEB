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
    inspection: `${routeLv1.dashboard}/inspection-schedule`,
    batch: `${routeLv1.dashboard}/batch`,
    settings: {
      route: `${routeLv1.dashboard}/settings`,
      dailyReport: `${routeLv1.dashboard}/settings/daily-report`,
      agencies: `${routeLv1.dashboard}/settings/coordinating-agencies`,
    },
  },
};
