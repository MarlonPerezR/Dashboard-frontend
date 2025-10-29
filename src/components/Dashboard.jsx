// components/Dashboard.jsx - CON BOOTSTRAP 5 PURO
import React, { useEffect, useState } from "react";
import { Link , useNavigate} from "react-router-dom";
import { toast } from "react-toastify";

import { NotificacionesDropdown } from "./NotificacionesDropdown";

export const Dashboard = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      navigate("/");
      return;
    }
    setUsuario(storedUser);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    toast.info("👋 Sesión cerrada");
    navigate("/");
  };

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  if (!usuario)
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border"></div>
      </div>
    );

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* SIDEBAR */}
      <div
        className={`bg-dark text-white ${sidebarVisible ? "" : "d-none"}`}
        style={{ width: "250px", minHeight: "100vh" }}
      >
        <div className="p-3 border-bottom border-secondary">
          <h5 className="mb-0 text-success">
            <i className="bi bi-tree me-2"></i>Fauna Rescue
          </h5>
        </div>

        <ul className="nav flex-column p-2">
          <li className="nav-item">
            <Link className="nav-link text-white" to="/Mascotas">
              <i className="bi bi-heart me-2"></i> Mascotas
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/refugios">
              <i className="bi bi-building me-2"></i> Refugios
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/voluntarios">
              <i className="bi bi-people me-2"></i> Voluntarios
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/reportes">
              <i className="bi bi-graph-up me-2"></i> Reportes
            </Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link text-white" to="/profile">
              <i className="bi bi-person me-2"></i> Mi Perfil
            </Link>
          </li>
        </ul>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div
        className="container-fluid p-2 overflow-auto"
        style={{ flex: "1" }}
      ></div>
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: "0",
          transition: "margin-left 0.3s",
        }}
      >
        {/* HEADER */}
        <header
          className="bg-white shadow-sm border-bottom sticky-top"
          style={{ padding: "0.5rem 1rem", height: "60px" }}
        >
          <div className="d-flex align-items-center justify-content-between h-100">
            <button
              className="btn btn-outline-success btn-sm me-3"
              onClick={toggleSidebar}
            >
              <i className="bi bi-list"></i>
            </button>

            <h1
              className="h5 mb-0 fw-bold"
              style={{ color: "#2c5530", fontSize: "1.5rem" }}
            >
              <i className="bi bi-tree me-2"></i>Dashboard Fauna Rescue
            </h1>

            <div className="d-flex align-items-center gap-3">
              {/* AQUÍ INTEGRAS EL COMPONENTE DE NOTIFICACIONES */}
              <NotificacionesDropdown />

              <span className="me-3 text-dark small fw-bold">
                <i className="bi bi-person me-1"></i>
                {usuario?.username || "Usuario"}
              </span>
              <button
                className="btn btn-outline-danger btn-sm"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1"></i> Salir
              </button>
            </div>
          </div>
        </header>

        {/* CONTENIDO */}
        <div className="container-fluid p-5">
          {/* BIENVENIDA */}
          <div className="row mb-5">
            <div className="col-12">
              <div
                className="card border-0 shadow-sm"
                style={{ borderLeft: "4px solid #2c5530" }}
              >
                <div className="card-body text-center">
                  <h2
                    className="card-title fw-bold"
                    style={{ color: "#2c5530" }}
                  >
                    ¡Bienvenido al Panel de Control!
                  </h2>
                  <p className="text-muted fw-medium">
                    Gestiona tu aplicación desde aquí
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            {/* Animales Rescatados - #5A4FCF (Púrpura) */}
            <div className="col-sm-6 col-lg-3 mb-3">
              <div className="card card-purple-custom">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <div className="h4 fw-bold">127</div>
                      <div>Animales Rescatados</div>
                    </div>
                    <i className="bi bi-heart fs-3"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* En Adopción - #3797ff (Azul) */}
            <div className="col-sm-6 col-lg-3 mb-3">
              <div className="card card-blue-custom">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <div className="h4 fw-bold">42</div>
                      <div>En Adopción</div>
                    </div>
                    <i className="bi bi-house fs-3"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Refugios Activos - #FFAE42 (Naranja) */}
            <div className="col-sm-6 col-lg-3 mb-3">
              <div className="card card-orange-custom">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <div className="h4 fw-bold">18</div>
                      <div>Refugios Activos</div>
                    </div>
                    <i className="bi bi-building fs-3"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Voluntarios - #E65654 (Rojo) */}
            <div className="col-sm-6 col-lg-3 mb-3">
              <div className="card card-red-custom">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <div className="h4 fw-bold">64</div>
                      <div>Voluntarios</div>
                    </div>
                    <i className="bi bi-people fs-3"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Agrega después de las estadísticas: */}
            <div className="row mb-4">
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white">
                    <h5 className="card-title mb-0">Acciones Rápidas</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-3 text-center mb-3">
                        <button className="btn btn-outline-success btn-lg p-3 w-100">
                          <i className="bi bi-plus-circle fs-1 d-block mb-2"></i>
                          Nuevo Animal
                        </button>
                      </div>
                      <div className="col-md-3 text-center mb-3">
                        <button className="btn btn-outline-primary btn-lg p-3 w-100">
                          <i className="bi bi-building fs-1 d-block mb-2"></i>
                          Registrar Refugio
                        </button>
                      </div>
                      <div className="col-md-3 text-center mb-3">
                        <button className="btn btn-outline-info btn-lg p-3 w-100">
                          <i className="bi bi-person-plus fs-1 d-block mb-2"></i>
                          Nuevo Voluntario
                        </button>
                      </div>
                      <div className="col-md-3 text-center mb-3">
                        <button className="btn btn-outline-warning btn-lg p-3 w-100">
                          <i className="bi bi-clipboard fs-1 d-block mb-2"></i>
                          Generar Reporte
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
