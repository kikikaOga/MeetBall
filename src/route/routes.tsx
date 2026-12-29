import { Navigate, Route, Routes } from 'react-router'
import App from '../App'
import Auth from '../UI/app/Auth'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/login" element={<Auth key="login" />} />
      <Route path="/register" element={<Auth key="register" signup />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
