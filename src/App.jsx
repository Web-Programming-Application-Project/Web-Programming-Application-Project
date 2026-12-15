import './App.css'
import { Routes,Route } from 'react-router-dom'
import Homepage from './pages/Homepage'
import Navbar from './components/navbar/Navbar'
import Loginpage from './pages/Loginpage'
import Registerpage from './pages/Registerpage'
import ResetPasswordpage from './pages/ResetPasswordpage'
import NotFound from './pages/NotFound'
import Footer from './components/footer/Footer'
import Accountpage from './pages/Accountpage'
import ProtectedRoute from './components/ProtectedRoute'
import Listpage from './pages/Listpage'
import Resultspage from './pages/Resultpage'
import ListDetailpage from './pages/ListDetailpage'
import SharedListpage from './pages/SharedListpage'
import Groupspage from './pages/Groupspage'
import GroupDetailpage from './pages/GroupDetailpage'
import Privacypage from './pages/Privacypage'
import Licensespage from './pages/Licensespage'
import Termspage from './pages/Termspage'

function App() {

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div id="container">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Loginpage />} />
          <Route path="/register" element={<Registerpage />} />
          <Route path="/reset-password" element={<ResetPasswordpage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Accountpage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/lists" element={<Listpage />} />
            <Route path="/lists/:id" element={<ListDetailpage />} />
            <Route path="/groups" element={<Groupspage />} />
            <Route path="/groups/:id" element={<GroupDetailpage />} />
          </Route>
          <Route path="/search" element={<Resultspage />} />
          <Route path="/shared/:token" element={<SharedListpage />} />
          <Route path="/privacy" element={<Privacypage />} />
          <Route path="/licenses" element={<Licensespage />} />
          <Route path="/terms" element={<Termspage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </div>
    </div>
  )
}

export default App
