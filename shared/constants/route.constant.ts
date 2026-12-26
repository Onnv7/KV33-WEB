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
    dailyReport: {
      route: `${routeLv1.dashboard}/daily-report`,
      inspections: `${routeLv1.dashboard}/daily-report/inspections`,
      penalties: `${routeLv1.dashboard}/daily-report/penalties`,
      outreach: `${routeLv1.dashboard}/daily-report/outreach`,
      figures: `${routeLv1.dashboard}/daily-report/figures`,
    },
    inspection: `${routeLv1.dashboard}/inspection-schedule`,
    batch: `${routeLv1.dashboard}/batch`,
    settings: {
      route: `${routeLv1.dashboard}/settings`,
      dailyReport: `${routeLv1.dashboard}/settings/daily-report`,
      catalogs: `${routeLv1.dashboard}/settings/catalogs`,
      columns: `${routeLv1.dashboard}/settings/columns`,
    },
  },
};
