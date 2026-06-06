import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import About from './pages/About'

// ── Auth guard — redirects to /login if not logged in ─────────
function ProtectedRoute({ children }) {
  const user = localStorage.getItem('pp_user')
  return user ? children : <Navigate to="/login" replace />
}

function App() {
  return (
    <Router>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnHover
        theme="dark"
        toastStyle={{
          background: '#1E293B',
          border: '1px solid rgba(59,130,246,0.3)',
          borderRadius: '12px',
        }}
      />
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/about"     element={<About />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App
