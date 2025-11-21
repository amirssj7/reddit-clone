import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import HomePage from "./pages/HomePage";
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { SubredditPage } from '@/pages/SubredditPage'
import { PostPage } from '@/pages/PostPage'
import  CreatePostPage  from '@/pages/CreatePostPage'
import { ProtectedRoute } from '@/components/ProtectedRoute'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <Navbar />
      <main className="container py-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
           <Route path="/create" element={<CreatePostPage />} />
          </Route>
          <Route path="/r/:slug" element={<SubredditPage />} />
          <Route path="/post/:id" element={<PostPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
