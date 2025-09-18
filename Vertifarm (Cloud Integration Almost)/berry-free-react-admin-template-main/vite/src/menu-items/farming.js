// assets
import {
  IconPlant,
  IconChartBar,
  IconSettings,
  IconAlertCircle,
  IconHistory,
  IconWifiOff
} from '@tabler/icons-react';

// constant
const icons = {
  IconPlant,
  IconChartBar,
  IconSettings,
  IconAlertCircle,
  IconHistory,
  IconWifiOff
};

// ==============================|| FARMING MENU ITEMS ||============================== //

const farming = {
  id: 'farming',
  title: 'Vertical Farming',
  type: 'group',
  children: [
    {
      id: 'farming-overview',
      title: 'Farming Overview',
      type: 'item',
      url: '/farming/overview',
      icon: icons.IconPlant,
      breadcrumbs: false
    },
    {
      id: 'sensor-analytics',
      title: 'Sensor Analytics',
      type: 'item',
      url: '/farming/analytics',
      icon: icons.IconChartBar,
      breadcrumbs: false
    },
    {
      id: 'control-panel',
      title: 'Control Panel',
      type: 'item',
      url: '/farming/control',
      icon: icons.IconSettings,
      breadcrumbs: false
    },
    {
      id: 'alerts',
      title: 'Alerts & Notifications',
      type: 'item',
      url: '/farming/alerts',
      icon: icons.IconAlertCircle,
      breadcrumbs: false
    },

    {
      id: 'watering-history',
      title: 'Watering History',
      type: 'item',
      url: '/farming/history',
      icon: icons.IconHistory,
      breadcrumbs: false
    },
    {
      id: 'offline-values',
      title: 'Offline Values',
      type: 'item',
      url: '/farming/offline-values',
      icon: icons.IconWifiOff,
      breadcrumbs: false
    }
  ]
};

export default farming; 