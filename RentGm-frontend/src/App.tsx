import "./App.css";
import { BrowserRouter } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import AppRoutes from "./routes/AppRoutes";

// This file is the top-level app shell.
// It wraps the whole app in BrowserRouter so React Router can manage page URLs.
// The Navbar appears on every page, and AppRoutes decides which page component to render.

function App() {
  
  return (
    <BrowserRouter>
      {/* Shows the navigation bar at the top of every page */}
      <Navbar />

      {/* Displays the correct page based on the current URL */}
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
