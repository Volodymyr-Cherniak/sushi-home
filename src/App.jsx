import React, {lazy, Suspense, useEffect} from 'react';
import './App.css';
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import MobileCartBar from "./components/MobileCartBar";
import UseRoutes from "./routes";
import {BrowserRouter as Router, Route, Routes, useLocation} from "react-router-dom";

// the admin panel is loaded only when someone opens /admin
const AdminApp = lazy(() => import("./admin/AdminApp"));

// start every page from the top
const ScrollToTop = () => {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const SiteLayout = () => {
  const routes = UseRoutes(true);
  return (
    <div className="app">
      <NavBar/>
      <main className="app-main container-lg">
        {routes}
      </main>
      <Footer/>
      <MobileCartBar/>
    </div>
  );
}

const App = () => (
  <Router>
    <ScrollToTop/>
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={null}><AdminApp/></Suspense>}/>
      <Route path="*" element={<SiteLayout/>}/>
    </Routes>
  </Router>
);

export default App;
