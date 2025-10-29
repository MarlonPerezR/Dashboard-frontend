console.log('CoreUI cargado:', typeof CoreUI !== 'undefined');
console.log('Bootstrap cargado:', typeof bootstrap !== 'undefined');
// main.jsx - VERSIÓN SIMPLIFICADA
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css'; // Solo Bootstrap y tus estilos

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from "react-router-dom"

import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)