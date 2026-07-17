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
        path: '/tax-electric',
        lazy: async () => ({ Component: (await import('../pages/TaxElectricPage/TaxElectricPage')).TaxElectricPage }),
      },
      {
        path: '/production',
        lazy: async () => ({ Component: (await import('../pages/ProductionPage/ProductionPage')).ProductionPage }),
      },
      {
        path: '/sales',
        lazy: async () => ({ Component: (await import('../pages/SalesPage/SalesPage')).SalesPage }),
      },
      {
        path: '/confidence',
        lazy: async () => ({ Component: (await import('../pages/ConfidencePage/ConfidencePage')).ConfidencePage }),
      },
      {
        path: '/economy',
        lazy: async () => ({ Component: (await import('../pages/EconomyPage/EconomyPage')).EconomyPage }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
