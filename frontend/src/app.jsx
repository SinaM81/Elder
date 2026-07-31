import { Routes, Route } from 'react-router-dom'
import Layout from './component/Layout'
import Home from './Pages/Home'
import Mood from './Pages/Mood'
import Tests from './Pages/Tests'
import Articles from './Pages/Aricles'
import Login from './Pages/Login'
import Register from './Pages/Register'
import ArticleCategory from './Pages/ArticleCategory'
import ArticleDetail from './Pages/ArticleDetail'
import TestDetail from './Pages/TestDetail'
import TestResult from './Pages/TestResult'
import Game2048 from './Pages/Game2048'
import Profile from './Pages/Profile'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mood" element={<Mood />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/tests/:slug" element={<TestDetail />} />
        <Route path="/tests/results/:resultId" element={<TestResult />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/articles/category/:slug" element={<ArticleCategory />} />
        <Route path="/articles/:slug" element={<ArticleDetail />} />
        <Route path="/games" element={<Game2048 />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Layout>
  )
}
