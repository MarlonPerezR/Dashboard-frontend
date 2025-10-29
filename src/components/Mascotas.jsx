import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { NotificacionesDropdown } from "./NotificacionesDropdown";

export function Mascotas() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedMascota, setSelectedMascota] = useState(null);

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

  // Datos de ejemplo para las Mascotas
  const [mascotas, setMascotas] = useState([
    {
      id: 1,
      nombre: "Rocky",
      edad: "2 meses",
      tipo: "Perro",
      foto: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=200&fit=crop",
      descripcion:
        "Cachorro juguetón y cariñoso, busca un hogar donde pueda crecer con amor.",
      condiciones: "Vacunado y desparasitado",
      contacto: "refugio@faunarescue.org - 555-1234",
      estado: "Disponible para adopción",
    },
    {
      id: 2,
      nombre: "Motas",
      edad: "4 años",
      tipo: "Gato",
      foto: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&h=200&fit=crop",
      descripcion: "Gato tranquilo y afectuoso, ideal para apartamentos.",
      condiciones: "Esterilizado y con chip",
      contacto: "maria.gonzalez@email.com - 555-5678",
      estado: "Busca refugio temporal",
    },
    {
      id: 3,
      nombre: "Luna",
      edad: "3 años",
      tipo: "Perro",
      foto: "https://images.unsplash.com/photo-1554692918-08fa0fdc9db3?w=300&h=200&fit=crop",
      descripcion:
        "Perra tranquila y obediente, se lleva bien con niños y otros animales.",
      condiciones: "Vacunada y esterilizada",
      contacto: "refugio@faunarescue.org - 555-9012",
      estado: "Disponible para adopción",
    },
  ]);

  // Estado para el formulario de nueva Mascota
  const [nuevaMascota, setNuevaMascota] = useState({
    nombre: "",
    edad: "",
    tipo: "",
    descripcion: "",
    condiciones: "",
    contacto: "",
    estado: "Disponible para adopción",
    foto: null,
  });

  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevaMascota({
      ...nuevaMascota,
      [name]: value,
    });
  };

  // Manejar envío del formulario
  const handleSubmit = (e) => {
    e.preventDefault();
    const nuevoId =
      mascotas.length > 0 ? Math.max(...mascotas.map((a) => a.id)) + 1 : 1;
    setMascotas([...mascotas, { ...nuevaMascota, id: nuevoId }]);
    setNuevaMascota({
      nombre: "",
      edad: "",
      tipo: "",
      descripcion: "",
      condiciones: "",
      contacto: "",
      estado: "Disponible para adopción",
      foto: null,
    });
    setShowForm(false);
    toast.success("¡Mascota registrada con éxito!");
  };

  // Manejar selección de archivo (foto)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNuevaMascota({
          ...nuevaMascota,
          foto: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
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
            <h2 className="text-success">Mascotas en Adopción</h2>
            <button
              className="btn btn-success"
              onClick={() => setShowForm(!showForm)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              {showForm ? "Cancelar" : "Registrar Mascota"}
            </button>
          </div>

          {/* FORMULARIO DE REGISTRO */}
          {showForm && (
            <div className="card mb-4">
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">Registrar Nueva Mascota</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="nombre" className="form-label">
                        Nombre
                      </label>
                      <input
                        id="nombre"
                        type="text"
                        className="form-control"
                        name="nombre"
                        value={nuevaMascota.nombre}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="edad" className="form-label">
                        Edad
                      </label>
                      <input
                        id="edad"
                        type="text"
                        className="form-control"
                        name="edad"
                        value={nuevaMascota.edad}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="tipo" className="form-label">
                        Tipo
                      </label>
                      <select
                        id="tipo"
                        className="form-select"
                        name="tipo"
                        value={nuevaMascota.tipo}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Seleccionar...</option>
                        <option value="Perro">Perro</option>
                        <option value="Gato">Gato</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="estado" className="form-label">
                        Estado
                      </label>
                      <select
                        id="estado"
                        className="form-select"
                        name="estado"
                        value={nuevaMascota.estado}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="Disponible para adopción">
                          Disponible para adopción
                        </option>
                        <option value="Busca refugio temporal">
                          Busca refugio temporal
                        </option>
                        <option value="En proceso de adopción">
                          En proceso de adopción
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="condiciones" className="form-label">
                      Condiciones de salud
                    </label>
                    <textarea
                      id="condiciones"
                      className="form-control"
                      name="condiciones"
                      value={nuevaMascota.condiciones}
                      onChange={handleInputChange}
                      rows="2"
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="descripcion" className="form-label">
                      Descripción
                    </label>
                    <textarea
                      id="descripcion"
                      className="form-control"
                      name="descripcion"
                      value={nuevaMascota.descripcion}
                      onChange={handleInputChange}
                      rows="3"
                      required
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="contacto" className="form-label">
                      Información de contacto
                    </label>
                    <input
                      id="contacto"
                      type="text"
                      className="form-control"
                      name="contacto"
                      value={nuevaMascota.contacto}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="foto" className="form-label">
                      Foto de la mascota
                    </label>
                    <input
                      id="foto"
                      type="file"
                      className="form-control"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>

                  <button type="submit" className="btn btn-success">
                    Guardar Mascota
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* LISTA DE MASCOTAS */}
          <h4 className="mb-3">Mascotas en busca de hogar</h4>
          <div className="row">
            {mascotas.map((mascota) => (
              <div key={mascota.id} className="col-md-6 col-lg-4 mb-4">
                <button
                  className="card h-100 shadow-sm p-0 border-0 bg-transparent text-start"
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedMascota(mascota)}
                >
                  <div
                    className="card-img-top"
                    style={{
                      height: "200px",
                      backgroundImage: `url(${mascota.foto})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  ></div>
                  <div className="card-body">
                    <h5 className="card-title">{mascota.nombre}</h5>
                    <p className="card-text mb-1">
                      <small className="text-muted">
                        {mascota.tipo} • {mascota.edad}
                      </small>
                    </p>
                    <p className="card-text">
                      {mascota.descripcion.substring(0, 80)}...
                    </p>
                    <span
                      className={`badge ${
                        mascota.estado === "Disponible para adopción"
                          ? "bg-success"
                          : "bg-warning"
                      }`}
                    >
                      {mascota.estado}
                    </span>
                  </div>
                </button>
              </div>
            ))}
          </div>

          {/* MODAL PARA DETALLES */}
          {selectedMascota && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">{selectedMascota.nombre}</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setSelectedMascota(null)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-md-6">
                        <img
                          src={selectedMascota.foto}
                          alt={selectedMascota.nombre}
                          className="img-fluid rounded"
                        />
                      </div>
                      <div className="col-md-6">
                        <h6>Información básica</h6>
                        <p>
                          <strong>Nombre:</strong> {selectedMascota.nombre}
                        </p>
                        <p>
                          <strong>Edad:</strong> {selectedMascota.edad}
                        </p>
                        <p>
                          <strong>Tipo:</strong> {selectedMascota.tipo}
                        </p>
                        <p>
                          <strong>Estado:</strong> {selectedMascota.estado}
                        </p>

                        <h6 className="mt-3">Condiciones de salud</h6>
                        <p>{selectedMascota.condiciones}</p>

                        <h6 className="mt-3">Descripción</h6>
                        <p>{selectedMascota.descripcion}</p>

                        <h6 className="mt-3">Contacto</h6>
                        <p>{selectedMascota.contacto}</p>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedMascota(null)}
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
