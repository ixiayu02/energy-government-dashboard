import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoadingState } from '../components/status/DataStates'
import { AppShell } from './AppShell'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    HydrateFallback: LoadingState,
    children: [
      {
        path: '/',
        lazy: async () => ({ Component: (await import('../pages/OverviewPage/OverviewPage')).OverviewPage }),
      },
      {
        path: '/economy',
        lazy: async () => ({ Component: (await import('../pages/EconomyPage/EconomyPage')).EconomyPage }),
      },
      {
        path: '/tax-electric',
        lazy: async () => ({ Component: (await import('../pages/TaxElectricPage/TaxElectricPage')).TaxElectricPage }),
      },
      {
        path: '/low-carbon',
        lazy: async () => ({ Component: (await import('../pages/LowCarbonPage/LowCarbonPage')).LowCarbonPage }),
      },
      {
        path: '/industry',
        lazy: async () => ({ Component: (await import('../pages/IndustryPage/IndustryPage')).IndustryPage }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
