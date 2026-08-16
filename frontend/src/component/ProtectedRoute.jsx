import { Navigate, useLocation } from 'react-router-dom'
import authService from '../Services/authservice'

export default function ProtectedRoute({ children }) {
  const location = useLocation()

  const isAuthenticated = authService.isLoggedIn()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
