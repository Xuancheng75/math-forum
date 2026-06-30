import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Zone from './pages/Zone/Zone';
import PostDetail from './pages/PostDetail/PostDetail';
import CreatePost from './pages/CreatePost/CreatePost';
import Resources from './pages/Resources/Resources';
import Search from './pages/Search/Search';
import Profile from './pages/Profile/Profile';
import Notifications from './pages/Notifications/Notifications';
import Admin from './pages/Admin/Admin';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/zone/:ageGroup" element={<Zone />} />
        <Route path="/posts/:id" element={<PostDetail />} />
        <Route path="/create-post" element={<CreatePost />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/search" element={<Search />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/admin" element={<Admin />} />
      </Route>
    </Routes>
  );
}
