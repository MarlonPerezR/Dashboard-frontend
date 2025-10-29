import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { NotificacionesDropdown } from "./NotificacionesDropdown";

export function Refugios() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedRefugio, setSelectedRefugio] = useState(null);
  const [map, setMap] = useState(null);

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

  // Estado para el nuevo refugio
  const [nuevoRefugio, setNuevoRefugio] = useState({
    nombre: "",
    direccion: "",
    telefono: "",
    email: "",
    capacidad: "",
    animalesActuales: "",
    latitud: "",
    longitud: "",
    descripcion: "",
  });

  // Datos de ejemplo de refugios
  const [refugios, setRefugios] = useState([
    {
      id: 1,
      nombre: "Refugio Esperanza Animal",
      direccion: "Calle Principal 123, Ciudad",
      telefono: "555-1000",
      email: "esperanza.animal@email.com",
      capacidad: 50,
      animalesActuales: 15,
      latitud: 4.710989,
      longitud: -74.072092,
      descripcion:
        "Refugio especializado en rescate y rehabilitación de animales domésticos.",
    },
    {
      id: 2,
      nombre: "Hogar Temporal Mascotas",
      direccion: "Avenida Central 456, Ciudad",
      telefono: "555-2000",
      email: "hogar.mascotas@email.com",
      capacidad: 30,
      animalesActuales: 8,
      latitud: 4.698,
      longitud: -74.083,
      descripcion:
        "Ofrecemos hogar temporal mientras encuentran familia definitiva.",
    },
  ]);

  // Función para agregar marcadores al mapa
  const addMarkersToMap = useCallback((mapInstance, refugiosList) => {
    if (!window.google) return;

    refugiosList.forEach((refugio) => {
      const marker = new window.google.maps.Marker({
        position: { lat: refugio.latitud, lng: refugio.longitud },
        map: mapInstance,
        title: refugio.nombre,
        animation: window.google.maps.Animation.DROP,
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <h6 class="text-success">${refugio.nombre}</h6>
            <p class="mb-1"><small>${refugio.direccion}</small></p>
            <p class="mb-1"><small>📞 ${refugio.telefono}</small></p>
            <p class="mb-1"><small>🐾 ${refugio.animalesActuales}/${refugio.capacidad} animales</small></p>
            <button onclick="window.selectRefugio(${refugio.id})" class="btn btn-sm btn-success mt-1">Ver detalles</button>
          </div>
        `,
      });

      marker.addListener("click", () => {
        infoWindow.open(mapInstance, marker);
      });
    });
  }, []);

  // Definir initMap con useCallback para evitar recreación en cada render
  const initMap = useCallback(() => {
    if (!window.google) return;

    const mapOptions = {
      center: { lat: 4.710989, lng: -74.072092 },
      zoom: 12,
      mapTypeControl: true,
      streetViewControl: false,
    };

    const mapInstance = new window.google.maps.Map(
      document.getElementById("map"),
      mapOptions
    );
    setMap(mapInstance);

    // Agregar marcadores existentes
    addMarkersToMap(mapInstance, refugios);
  }, [refugios, addMarkersToMap]);

  // Inicializar el mapa
  useEffect(() => {
    if (window.google) {
      initMap();
    } else {
      // Cargar Google Maps API
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=TU_API_KEY&callback=initMap`;
      script.async = true;
      script.defer = true;
      window.initMap = initMap;
      document.head.appendChild(script);
    }
  }, [initMap]);

  // Función global para seleccionar refugio desde el mapa
  useEffect(() => {
    window.selectRefugio = (refugioId) => {
      const refugio = refugios.find((r) => r.id === refugioId);
      setSelectedRefugio(refugio);
    };
  }, [refugios]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoRefugio({
      ...nuevoRefugio,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Simular geocoding - en producción usarías la API de Google Geocoding
    const nuevoId =
      refugios.length > 0 ? Math.max(...refugios.map((r) => r.id)) + 1 : 1;
    const nuevoRefugioConCoords = {
      ...nuevoRefugio,
      id: nuevoId,
      latitud: parseFloat(nuevoRefugio.latitud) || 4.710989,
      longitud: parseFloat(nuevoRefugio.longitud) || -74.072092,
      capacidad: parseInt(nuevoRefugio.capacidad),
      animalesActuales: parseInt(nuevoRefugio.animalesActuales),
    };
    setRefugios([...refugios, nuevoRefugioConCoords]);

    // Actualizar mapa si está cargado
    if (map) {
      addMarkersToMap(map, [nuevoRefugioConCoords]);
    }

    setNuevoRefugio({
      nombre: "",
      direccion: "",
      telefono: "",
      email: "",
      capacidad: "",
      animalesActuales: "",
      latitud: "",
      longitud: "",
      descripcion: "",
    });

    setShowForm(false);
    toast.success("¡Refugio registrado con éxito!");
  };

  // Calcular porcentaje de ocupación
  const calcularOcupacion = (refugio) => {
    return Math.round((refugio.animalesActuales / refugio.capacidad) * 100);
  };

  const obtenerClaseOcupacion = (porcentaje) => {
    if (porcentaje > 80) return "bg-danger";
    if (porcentaje > 60) return "bg-warning";
    return "bg-success";
  };

  if (!usuario) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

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
            <Link className="nav-link text-white" to="/dashboard">
              <i className="bi bi-house me-2"></i> Inicio
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/mascotas">
              <i className="bi bi-heart me-2"></i> Mascotas
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white active" to="/refugios">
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
      <div className="flex-grow-1 d-flex flex-column">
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
        <div className="container-fluid p-4">
          {/* BARRA SUPERIOR CON BOTÓN */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="text-success">Refugios Registrados</h2>
            <button
              className="btn btn-success"
              onClick={() => setShowForm(!showForm)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              {showForm ? "Cancelar" : "Registrar Refugio"}
            </button>
          </div>

          {/* FORMULARIO DE REGISTRO */}
          {showForm && (
            <div className="card mb-4">
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">Registrar Nuevo Refugio</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="nombre" className="form-label">
                        Nombre del Refugio
                      </label>
                      <input
                        id="nombre"
                        type="text"
                        className="form-control"
                        name="nombre"
                        value={nuevoRefugio.nombre}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="direccion" className="form-label">
                        Dirección
                      </label>
                      <input
                        id="direccion"
                        type="text"
                        className="form-control"
                        name="direccion"
                        value={nuevoRefugio.direccion}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label htmlFor="telefono" className="form-label">
                        Teléfono
                      </label>
                      <input
                        id="telefono"
                        type="tel"
                        className="form-control"
                        name="telefono"
                        value={nuevoRefugio.telefono}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label htmlFor="email" className="form-label">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        className="form-control"
                        name="email"
                        value={nuevoRefugio.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label htmlFor="capacidad" className="form-label">
                        Capacidad Máxima
                      </label>
                      <input
                        id="capacidad"
                        type="number"
                        className="form-control"
                        name="capacidad"
                        value={nuevoRefugio.capacidad}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="animalesActuales" className="form-label">
                        Animales Actuales
                      </label>
                      <input
                        id="animalesActuales"
                        type="number"
                        className="form-control"
                        name="animalesActuales"
                        value={nuevoRefugio.animalesActuales}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="descripcion" className="form-label">
                        Descripción
                      </label>
                      <input
                        id="descripcion"
                        type="text"
                        className="form-control"
                        name="descripcion"
                        value={nuevoRefugio.descripcion}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="latitud" className="form-label">
                        Latitud (opcional)
                      </label>
                      <input
                        id="latitud"
                        type="number"
                        step="any"
                        className="form-control"
                        name="latitud"
                        value={nuevoRefugio.latitud}
                        onChange={handleInputChange}
                        placeholder="Ej: 4.710989"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="longitud" className="form-label">
                        Longitud (opcional)
                      </label>
                      <input
                        id="longitud"
                        type="number"
                        step="any"
                        className="form-control"
                        name="longitud"
                        value={nuevoRefugio.longitud}
                        onChange={handleInputChange}
                        placeholder="Ej: -74.072092"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-success">
                    Registrar Refugio
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* MAPA Y LISTA DE REFUGIOS */}
          <div className="row">
            <div className="col-12">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white">
                  <h5 className="mb-0">Mapa de Refugios</h5>
                </div>
                <div className="card-body p-0">
                  <div className="d-flex" style={{ minHeight: "500px" }}>
                    {/* MAPA */}
                    <div className="flex-grow-1 position-relative">
                      <div
                        id="map"
                        className="w-100 h-100"
                        style={{ minHeight: "500px" }}
                      ></div>

                      {/* Overlay de carga */}
                      {!window.google && (
                        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-light">
                          <div className="text-center">
                            <div
                              className="spinner-border text-success"
                              role="status"
                            >
                              <span className="visually-hidden">
                                Cargando mapa...
                              </span>
                            </div>
                            <p className="mt-2">Cargando mapa...</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* LISTA DE REFUGIOS */}
                    <div
                      className="bg-white border-start"
                      style={{ width: "400px", overflowY: "auto" }}
                    >
                      <div className="p-3 border-bottom">
                        <h6 className="mb-0">
                          Refugios Registrados ({refugios.length})
                        </h6>
                      </div>
                      <div className="p-2">
                        {refugios.map((refugio) => (
                          <button
                            key={refugio.id}
                            className="card mb-2 shadow-sm border-0 bg-transparent w-100 text-start"
                            style={{ cursor: "pointer" }}
                            onClick={() => setSelectedRefugio(refugio)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault(); // Importante para evitar scroll con Space
                                setSelectedRefugio(refugio);
                              }
                            }}
                            type="button"
                          >
                            <div className="card-body p-3">
                              <h6 className="card-title text-success mb-1">
                                {refugio.nombre}
                              </h6>
                              <p className="card-text mb-1 small text-muted">
                                {refugio.direccion}
                              </p>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="badge bg-light text-dark">
                                  🐾 {refugio.animalesActuales}/
                                  {refugio.capacidad}
                                </span>
                                <div
                                  className="progress flex-grow-1 mx-2"
                                  style={{ height: "8px" }}
                                >
                                  <div
                                    className={`progress-bar ${obtenerClaseOcupacion(
                                      calcularOcupacion(refugio)
                                    )}`}
                                    style={{
                                      width: `${calcularOcupacion(refugio)}%`,
                                    }}
                                  ></div>
                                </div>
                                <small className="text-muted">
                                  {calcularOcupacion(refugio)}%
                                </small>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE DETALLES DEL REFUGIO */}
      {selectedRefugio && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedRefugio.nombre}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedRefugio(null)}
                ></button>
              </div>
              <div className="modal-body">
                <p>
                  <strong>Dirección:</strong> {selectedRefugio.direccion}
                </p>
                <p>
                  <strong>Teléfono:</strong> {selectedRefugio.telefono}
                </p>
                <p>
                  <strong>Email:</strong> {selectedRefugio.email}
                </p>
                <p>
                  <strong>Capacidad:</strong> {selectedRefugio.capacidad}{" "}
                  animales
                </p>
                <p>
                  <strong>Animales actuales:</strong>{" "}
                  {selectedRefugio.animalesActuales}
                </p>
                <p>
                  <strong>Ocupación:</strong>{" "}
                  {calcularOcupacion(selectedRefugio)}%
                </p>
                <p>
                  <strong>Descripción:</strong> {selectedRefugio.descripcion}
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedRefugio(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
