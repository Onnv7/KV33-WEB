const routeLv1 = {
  dashboard: '/dashboard',
};
export const RouteConstant = {
  login: {
    route: '/login',
  },
  share: {
    route: '/share',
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
      word: `${routeLv1.dashboard}/daily-report/word`,
    },
    inspection: `${routeLv1.dashboard}/inspection-schedule`,
    account: `${routeLv1.dashboard}/account`,
    batch: `${routeLv1.dashboard}/batch`,
    notify: {
      zalo: `${routeLv1.dashboard}/notify/zalo`,
      zaloConfiguration: `${routeLv1.dashboard}/notify/zalo/configuration`,
    },
    settings: {
      route: `${routeLv1.dashboard}/settings`,
      dailyReport: `${routeLv1.dashboard}/settings/daily-report`,
      columns: `${routeLv1.dashboard}/settings/columns`,
      dailyWord: `${routeLv1.dashboard}/settings/daily-word`,
      inspectionDocs: `${routeLv1.dashboard}/settings/inspection-docs`,
      jobs: `${routeLv1.dashboard}/settings/jobs`,
      figuresRandom: `${routeLv1.dashboard}/settings/figures-random`,
    },
  },
};
