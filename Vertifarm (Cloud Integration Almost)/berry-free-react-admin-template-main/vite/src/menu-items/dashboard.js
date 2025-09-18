// assets
import { IconDashboard, IconDeviceMobile } from '@tabler/icons-react';

// constant
const icons = { IconDashboard, IconDeviceMobile };

// ==============================|| DASHBOARD MENU ITEMS ||============================== //

const dashboard = {
  id: 'dashboard',
  title: 'Dashboard',
  type: 'group',
  children: [
    {
      id: 'default',
      title: 'Dashboard',
      type: 'item',
      url: '/dashboard',
      icon: icons.IconDashboard,
      breadcrumbs: false
    },
    {
      id: 'report-generation',
      title: 'Report Generation',
      type: 'item',
      url: '/dashboard/report-generation',
      icon: icons.IconDashboard,
      breadcrumbs: false
    }
  ]
};

export default dashboard;
