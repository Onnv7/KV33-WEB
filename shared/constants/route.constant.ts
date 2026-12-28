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
    account: `${routeLv1.dashboard}/account`,
    profile: `${routeLv1.dashboard}/profile`,
    batch: `${routeLv1.dashboard}/batch`,
    settings: {
      route: `${routeLv1.dashboard}/settings`,
      dailyReport: `${routeLv1.dashboard}/settings/daily-report`,
      columns: `${routeLv1.dashboard}/settings/columns`,
    },
  },
};
