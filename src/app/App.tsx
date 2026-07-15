import { RouterProvider } from 'react-router-dom'
import { DashboardProvider } from './DashboardProvider'
import { router } from './router'

export function App() {
  return (
    <DashboardProvider>
      <RouterProvider router={router} />
    </DashboardProvider>
  )
}
