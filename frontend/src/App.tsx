import { Route, Routes } from "react-router-dom";
import { AccountSettings } from "./admin/AccountSettings";
import { AdminLayout } from "./admin/AdminLayout";
import { BlogAdmin } from "./admin/BlogAdmin";
import { ConferencesAdmin } from "./admin/ConferencesAdmin";
import { ContactEditor } from "./admin/ContactEditor";
import { HomeEditor } from "./admin/HomeEditor";
import { Login } from "./admin/Login";
import { PublicationsAdmin } from "./admin/PublicationsAdmin";
import { RequireAuth } from "./admin/RequireAuth";
import { PublicLayout } from "./components/PublicLayout";
import { Blog } from "./pages/Blog";
import { BlogPostPage } from "./pages/BlogPostPage";
import { Conferences } from "./pages/Conferences";
import { Contact } from "./pages/Contact";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Research } from "./pages/Research";

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/research" element={<PublicLayout><Research /></PublicLayout>} />
      <Route path="/conferences" element={<PublicLayout><Conferences /></PublicLayout>} />
      <Route path="/blog" element={<PublicLayout><Blog /></PublicLayout>} />
      <Route path="/blog/:slug" element={<PublicLayout><BlogPostPage /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

      <Route path="/admin/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout>
              <HomeEditor />
            </AdminLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/publications"
        element={
          <RequireAuth>
            <AdminLayout>
              <PublicationsAdmin />
            </AdminLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/conferences"
        element={
          <RequireAuth>
            <AdminLayout>
              <ConferencesAdmin />
            </AdminLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/blog"
        element={
          <RequireAuth>
            <AdminLayout>
              <BlogAdmin />
            </AdminLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/contact"
        element={
          <RequireAuth>
            <AdminLayout>
              <ContactEditor />
            </AdminLayout>
          </RequireAuth>
        }
      />

      <Route
        path="/admin/settings"
        element={
          <RequireAuth>
            <AdminLayout>
              <AccountSettings />
            </AdminLayout>
          </RequireAuth>
        }
      />

      <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
    </Routes>
  );
}

export default App;
