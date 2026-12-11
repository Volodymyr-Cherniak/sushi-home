import React, {useEffect} from 'react';
import './App.css';
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import MobileCartBar from "./components/MobileCartBar";
import UseRoutes from "./routes";
import {BrowserRouter as Router, useLocation} from "react-router-dom";

// start every page from the top
const ScrollToTop = () => {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const App = () => {

  const routes = UseRoutes(true);

  return (
    <Router>
      <ScrollToTop/>
      <div className="app">
        <NavBar/>
        <main className="app-main container-lg">
          {routes}
        </main>
        <Footer/>
        <MobileCartBar/>
      </div>
    </Router>
  );
}

export default App;
