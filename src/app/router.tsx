import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from './AppShell'
import { EconomyPage } from '../pages/EconomyPage/EconomyPage'
import { IndustryPage } from '../pages/IndustryPage/IndustryPage'
import { LowCarbonPage } from '../pages/LowCarbonPage/LowCarbonPage'
import { OverviewPage } from '../pages/OverviewPage/OverviewPage'
import { TaxElectricPage } from '../pages/TaxElectricPage/TaxElectricPage'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <OverviewPage /> },
      { path: '/economy', element: <EconomyPage /> },
      { path: '/tax-electric', element: <TaxElectricPage /> },
      { path: '/low-carbon', element: <LowCarbonPage /> },
      { path: '/industry', element: <IndustryPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
