import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PostForm from './pages/PostForm';
import PostDetail from './pages/PostDetail';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/create-post" element={<ProtectedRoute><PostForm /></ProtectedRoute>} />
          <Route path="/edit-post/:id" element={<ProtectedRoute><PostForm /></ProtectedRoute>} />
          <Route path="*" element={
            <p className="py-16 text-center">Page not found. <Link className="underline" to="/">Back to the feed</Link></p>
          } />
        </Routes>
      </main>
    </>
  );
}
