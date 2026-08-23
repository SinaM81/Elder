import { Routes, Route } from 'react-router-dom'
import Layout from './component/Layout'
import ProtectedRoute from './component/ProtectedRoute'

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
import TestResults from './Pages/TestResults'
import Game2048 from './Pages/Game2048'
import Leaderboard from './Pages/Leaderboard'
import Profile from './Pages/Profile'

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/mood"
          element={
            <ProtectedRoute>
              <Mood />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tests"
          element={
            <ProtectedRoute>
              <Tests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tests/:slug"
          element={
            <ProtectedRoute>
              <TestDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tests/results/:resultId"
          element={
            <ProtectedRoute>
              <TestResult />
            </ProtectedRoute>
          }
        />

        <Route
          path="/articles"
          element={
            <ProtectedRoute>
              <Articles />
            </ProtectedRoute>
          }
        />

        <Route
          path="/articles/category/:slug"
          element={
            <ProtectedRoute>
              <ArticleCategory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/articles/:slug"
          element={
            <ProtectedRoute>
              <ArticleDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/games"
          element={
            <ProtectedRoute>
              <Game2048 />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tests/results"
          element={
            <ProtectedRoute>
              <TestResults />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  )
}
