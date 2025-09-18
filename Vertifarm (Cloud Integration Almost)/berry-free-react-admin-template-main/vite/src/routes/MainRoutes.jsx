import { lazy } from 'react';
import ErrorBoundary from './ErrorBoundary';


// project imports
import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';

// dashboard routing
const DashboardDefault = Loadable(lazy(() => import('views/dashboard/Default')));

// utilities routing
const UtilsTypography = Loadable(lazy(() => import('views/utilities/Typography')));
const UtilsColor = Loadable(lazy(() => import('views/utilities/Color')));
const UtilsShadow = Loadable(lazy(() => import('views/utilities/Shadow')));

// sample page routing
const SamplePage = Loadable(lazy(() => import('views/sample-page')));

// farming routing
const FarmingOverview = Loadable(lazy(() => import('../views/pages/farming/FarmingOverview')));
const SensorAnalytics = Loadable(lazy(() => import('../views/pages/farming/SensorAnalytics')));
const HomePage = Loadable(lazy(() => import('views/pages/home/HomePage')));
const ControlPanel = Loadable(lazy(() => import('../views/pages/farming/ControlPanel')));
const AlertsNotifications = Loadable(lazy(() => import('../views/pages/farming/AlertsNotifications')));

const WateringHistory = Loadable(lazy(() => import('../views/pages/farming/WateringHistory')));
const OfflineValues = Loadable(lazy(() => import('../views/pages/farming/OfflineValues')));
const AccountSettings = Loadable(lazy(() => import('views/pages/account/AccountSettings')));
const ReportGeneration = Loadable(lazy(() => import('views/pages/report/ReportGeneration')));

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  errorElement: <ErrorBoundary />,
  children: [
    {
      index: true,
      element: <HomePage />
    },
    {
      path: 'dashboard',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <DashboardDefault />
        },
        {
          path: 'account-settings',
          element: <AccountSettings />
        },
        {
          path: 'report-generation',
          element: <ReportGeneration />
        }
      ]
    },
    {
      path: 'typography',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <UtilsTypography />
        }
      ]
    },
    {
      path: 'color',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <UtilsColor />
        }
      ]
    },
    {
      path: 'shadow',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <UtilsShadow />
        }
      ]
    },
    {
      path: 'sample-page',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <SamplePage />
        }
      ]
    },
    {
      path: 'farming',
      element: <MainLayout />,
      children: [
        {
          path: 'overview',
          element: <FarmingOverview />
        },
        {
          path: 'analytics',
          element: <SensorAnalytics />
        },
        {
          path: 'control',
          element: <ControlPanel />
        },
        {
          path: 'alerts',
          element: <AlertsNotifications />
        },

        {
          path: 'history',
          element: <WateringHistory />
        },
        {
          path: 'offline-values',
          element: <OfflineValues />
        }
      ]
    }
  ]
};

export { MainRoutes };
