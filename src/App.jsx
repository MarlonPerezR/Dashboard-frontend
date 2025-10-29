import "./App.css";
import React from "react";
import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


import { Dashboard } from "./components/Dashboard";
import { Login } from "./components/Login";
import { Mascotas } from "./components/Mascotas";
import { Profile } from "./components/Profile";
import { Refugios } from "./components/Refugios";
import { Reportes } from "./components/Reportes";
import { Voluntarios } from "./components/Voluntarios";

function App() {
  return (
    
      <div className="App">
        <Routes>
          
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/" element={<Login />} />
          <Route path="/mascotas" element={<Mascotas />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/refugios" element={<Refugios />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/voluntarios" element={<Voluntarios />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
        />
      </div>
    
  );
}

export default App;
