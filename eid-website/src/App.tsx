import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './components/HomePage'
import FriendPage from './components/FriendPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/:uuid" element={<FriendPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
