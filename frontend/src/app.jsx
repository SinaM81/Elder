import { Routes, Route } from 'react-router-dom'
import Layout from './component/Layout'
import Home from './Pages/Home'
import Mood from './Pages/Mood'
import Tests from './Pages/Tests'
import Articles from './Pages/Aricles'
import Games from './Pages/Games'
import Login from './Pages/Login'
import Register from './Pages/Register'
import ArticleCategory from './Pages/ArticleCategory'
import ArticleDetail from './Pages/ArticleDetail'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mood" element={<Mood />} />
        <Route path="/tests" element={<Tests />} />
        <Route
          path="/tests/:slug"
          element={
            <div className="p-10 text-center text-2xl">صفحه اجرای تست در حال آماده‌سازی است.</div>
          }
        />
        <Route path="/articles" element={<Articles />} />
        <Route path="/articles/category/:slug" element={<ArticleCategory />} />
        <Route path="/articles/:slug" element={<ArticleDetail />} />
        <Route path="/games" element={<Games />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Layout>
  )
}
