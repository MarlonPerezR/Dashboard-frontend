import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { NotificacionesDropdown } from "./NotificacionesDropdown";

export function Voluntarios() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [selectedVoluntariado, setSelectedVoluntariado] = useState(null);
  const [showInscripcion, setShowInscripcion] = useState(false);
  const [voluntarioInscripcion, setVoluntarioInscripcion] = useState({});

  // Estado para nuevo voluntariado
  const [nuevoVoluntariado, setNuevoVoluntariado] = useState({
    titulo: "",
    tipo: "",
    descripcion: "",
    fecha: "",
    hora: "",
    duracion: "",
    lugar: "",
    personasNecesarias: "",
    requisitos: "",
  });

  // Estado para inscripción
  const [datosInscripcion, setDatosInscripcion] = useState({
    nombre: "",
    email: "",
    telefono: "",
    experiencia: "",
    disponibilidad: "",
    comentarios: "",
  });

  // Verificar autenticación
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

  // Datos de ejemplo de voluntariados
  const [voluntariados, setVoluntariados] = useState([
    {
      id: 1,
      titulo: "Jornada de Esterilización",
      tipo: "Veterinaria",
      descripcion:
        "Apoya en nuestra jornada masiva de esterilización para control de población animal. Se requiere ayuda en registro, cuidado post-operatorio y limpieza.",
      fecha: "2024-12-15",
      hora: "08:00",
      duracion: "6 horas",
      lugar: "Refugio Esperanza Animal - Calle Principal 123",
      personasNecesarias: 10,
      personasInscritas: 7,
      requisitos:
        "Conocimientos básicos en cuidado animal, paciencia y empatía",
      estado: "Disponible",
    },
    {
      id: 2,
      titulo: "Alimentación y Cuidado Diario",
      tipo: "Cuidado",
      descripcion:
        "Ayuda en la alimentación, limpieza y cuidado básico de los animales del refugio. Actividad continua todos los días.",
      fecha: "2024-12-10",
      hora: "07:00",
      duracion: "3 horas",
      lugar: "Hogar Temporal Mascotas - Avenida Central 456",
      personasNecesarias: 5,
      personasInscritas: 3,
      requisitos: "Amor por los animales, responsabilidad y compromiso",
      estado: "Disponible",
    },
    {
      id: 3,
      titulo: "Jornada de Adopción",
      tipo: "Adopciones",
      descripcion:
        "Participa en nuestra feria de adopción mensual. Ayuda con la presentación de animales, atención al público y proceso de adopción.",
      fecha: "2024-12-20",
      hora: "10:00",
      duracion: "8 horas",
      lugar: "Parque Central - Zona de Eventos",
      personasNecesarias: 15,
      personasInscritas: 12,
      requisitos:
        "Buen trato con público, paciencia y habilidades de comunicación",
      estado: "Disponible",
    },
    {
      id: 4,
      titulo: "Paseo de Mascotas",
      tipo: "Ejercicio",
      descripcion:
        "Dedica tiempo para pasear a nuestros perros y socializar con los gatos. Los animales necesitan ejercicio y socialización diaria.",
      fecha: "2024-12-12",
      hora: "15:00",
      duracion: "2 horas",
      lugar: "Refugio Esperanza Animal - Zona de paseos",
      personasNecesarias: 8,
      personasInscritas: 5,
      requisitos:
        "Fuerza física para pasear perros, paciencia y amor por los animales",
      estado: "Disponible",
    },
  ]);

  // Tipos de voluntariado disponibles
  const tiposVoluntariado = [
    "Veterinaria",
    "Cuidado",
    "Adopciones",
    "Ejercicio",
    "Limpieza",
    "Administrativo",
    "Eventos",
    "Transporte",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoVoluntariado({
      ...nuevoVoluntariado,
      [name]: value,
    });
  };

  const handleInscripcionChange = (e) => {
    const { name, value } = e.target;
    setDatosInscripcion({
      ...datosInscripcion,
      [name]: value,
    });
  };

  const handleSubmitVoluntariado = (e) => {
    e.preventDefault();
    const nuevoId =
      voluntariados.length > 0
        ? Math.max(...voluntariados.map((v) => v.id)) + 1
        : 1;

    setVoluntariados([
      ...voluntariados,
      {
        ...nuevoVoluntariado,
        id: nuevoId,
        personasInscritas: 0,
        estado: "Disponible",
      },
    ]);

    setNuevoVoluntariado({
      titulo: "",
      tipo: "",
      descripcion: "",
      fecha: "",
      hora: "",
      duracion: "",
      lugar: "",
      personasNecesarias: "",
      requisitos: "",
    });

    setShowForm(false);
    toast.success("¡Voluntariado creado exitosamente!");
  };

  const handleInscripcion = (e) => {
    e.preventDefault();

    // Actualizar el voluntariado con nueva inscripción
    const voluntariadosActualizados = voluntariados.map((v) => {
      if (v.id === voluntarioInscripcion.id) {
        return {
          ...v,
          personasInscritas: v.personasInscritas + 1,
        };
      }
      return v;
    });

    setVoluntariados(voluntariadosActualizados);
    setShowInscripcion(false);
    setDatosInscripcion({
      nombre: "",
      email: "",
      telefono: "",
      experiencia: "",
      disponibilidad: "",
      comentarios: "",
    });

    toast.success(
      `¡Te has inscrito exitosamente en "${voluntarioInscripcion.titulo}"!`
    );
  };

  const calcularPorcentajeInscripcion = (voluntariado) => {
    return Math.round(
      (voluntariado.personasInscritas / voluntariado.personasNecesarias) * 100
    );
  };

  const obtenerBadgeColor = (tipo) => {
    const colores = {
      Veterinaria: "bg-danger",
      Cuidado: "bg-primary",
      Adopciones: "bg-success",
      Ejercicio: "bg-warning",
      Limpieza: "bg-info",
      Administrativo: "bg-secondary",
      Eventos: "bg-purple",
      Transporte: "bg-orange",
    };
    return colores[tipo] || "bg-dark";
  };

  const obtenerClaseInscripcion = (porcentaje) => {
    if (porcentaje >= 90) return "bg-danger";
    if (porcentaje >= 70) return "bg-warning";
    return "bg-success";
  };

  if (!usuario) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border"></div>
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
            <Link className="nav-link text-white" to="/refugios">
              <i className="bi bi-building me-2"></i> Refugios
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white active" to="/voluntarios">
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
          {/* ENCABEZADO DE LA PÁGINA */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="text-success mb-1">
                    Programa de Voluntariado
                  </h2>
                  <p className="text-muted mb-0">
                    Únete a nuestras jornadas y ayuda a hacer la diferencia
                  </p>
                </div>
                <button
                  className="btn btn-success"
                  onClick={() => setShowForm(!showForm)}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  {showForm ? "Cancelar" : "Crear Voluntariado"}
                </button>
              </div>
            </div>
          </div>

          {/* FORMULARIO PARA CREAR VOLUNTARIADO */}
          {showForm && (
            <div className="card mb-4 border-0 shadow-sm">
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">Crear Nueva Jornada de Voluntariado</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmitVoluntariado}>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label htmlFor="titulo" className="form-label">
                        Título del Voluntariado
                      </label>
                      <input
                        id="titulo"
                        type="text"
                        className="form-control"
                        name="titulo"
                        value={nuevoVoluntariado.titulo}
                        onChange={handleInputChange}
                        placeholder="Ej: Jornada de Esterilización Masiva"
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label htmlFor="tipo" className="form-label">
                        Tipo de Actividad
                      </label>
                      <select
                        id="tipo"
                        className="form-select"
                        name="tipo"
                        value={nuevoVoluntariado.tipo}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Seleccionar tipo...</option>
                        {tiposVoluntariado.map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {tipo}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="descripcion" className="form-label">
                      Descripción
                    </label>
                    <textarea
                      id="descripcion"
                      className="form-control"
                      name="descripcion"
                      value={nuevoVoluntariado.descripcion}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Describe las actividades a realizar, objetivos, etc."
                      required
                    ></textarea>
                  </div>

                  <div className="row">
                    <div className="col-md-3 mb-3">
                      <label htmlFor="fecha" className="form-label">
                        Fecha
                      </label>
                      <input
                        id="fecha"
                        type="date"
                        className="form-control"
                        name="fecha"
                        value={nuevoVoluntariado.fecha}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label htmlFor="hora" className="form-label">
                        Hora de Inicio
                      </label>
                      <input
                        id="hora"
                        type="time"
                        className="form-control"
                        name="hora"
                        value={nuevoVoluntariado.hora}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label htmlFor="duracion" className="form-label">
                        Duración Estimada
                      </label>
                      <input
                        id="duracion"
                        type="text"
                        className="form-control"
                        name="duracion"
                        value={nuevoVoluntariado.duracion}
                        onChange={handleInputChange}
                        placeholder="Ej: 4 horas"
                        required
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label
                        htmlFor="personasNecesarias"
                        className="form-label"
                      >
                        Voluntarios Necesarios
                      </label>
                      <input
                        id="personasNecesarias"
                        type="number"
                        className="form-control"
                        name="personasNecesarias"
                        value={nuevoVoluntariado.personasNecesarias}
                        onChange={handleInputChange}
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label htmlFor="lugar" className="form-label">
                        Lugar
                      </label>
                      <input
                        id="lugar"
                        type="text"
                        className="form-control"
                        name="lugar"
                        value={nuevoVoluntariado.lugar}
                        onChange={handleInputChange}
                        placeholder="Dirección exacta del evento"
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label htmlFor="requisitos" className="form-label">
                        Requisitos Especiales
                      </label>
                      <input
                        id="requisitos"
                        type="text"
                        className="form-control"
                        name="requisitos"
                        value={nuevoVoluntariado.requisitos}
                        onChange={handleInputChange}
                        placeholder="Ej: Conocimientos básicos en veterinaria"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-check-circle me-2"></i>
                    Publicar Voluntariado
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* LISTA DE VOLUNTARIADOS DISPONIBLES */}
          <div className="row">
            {voluntariados.map((voluntariado) => (
              <div key={voluntariado.id} className="col-lg-6 col-xl-4 mb-4">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-header d-flex justify-content-between align-items-center bg-white">
                    <span
                      className={`badge ${obtenerBadgeColor(
                        voluntariado.tipo
                      )}`}
                    >
                      {voluntariado.tipo}
                    </span>
                    <small className="text-muted">
                      {voluntariado.personasInscritas}/
                      {voluntariado.personasNecesarias} inscritos
                    </small>
                  </div>
                  <div className="card-body">
                    <h5 className="card-title text-success">
                      {voluntariado.titulo}
                    </h5>

                    <div className="mb-2">
                      <small className="text-muted">
                        <i className="bi bi-calendar me-1"></i>
                        {new Date(voluntariado.fecha).toLocaleDateString(
                          "es-ES",
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </small>
                    </div>

                    <div className="mb-2">
                      <small className="text-muted">
                        <i className="bi bi-clock me-1"></i>
                        {voluntariado.hora} - Duración: {voluntariado.duracion}
                      </small>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted">
                        <i className="bi bi-geo-alt me-1"></i>
                        {voluntariado.lugar}
                      </small>
                    </div>

                    <p className="card-text small">
                      {voluntariado.descripcion}
                    </p>

                    {voluntariado.requisitos && (
                      <div className="mb-3">
                        <strong className="small">Requisitos:</strong>
                        <p className="small text-muted mb-0">
                          {voluntariado.requisitos}
                        </p>
                      </div>
                    )}

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center small">
                        <span>Progreso de inscripciones:</span>
                        <span>
                          {calcularPorcentajeInscripcion(voluntariado)}%
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className={`progress-bar ${obtenerClaseInscripcion(
                            calcularPorcentajeInscripcion(voluntariado)
                          )}`}
                          style={{
                            width: `${calcularPorcentajeInscripcion(
                              voluntariado
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="card-footer bg-transparent">
                    <div className="d-grid gap-2">
                      <button
                        className="btn btn-outline-success btn-sm"
                        onClick={() => {
                          setVoluntarioInscripcion(voluntariado);
                          setShowInscripcion(true);
                        }}
                        disabled={
                          voluntariado.personasInscritas >=
                          voluntariado.personasNecesarias
                        }
                      >
                        {voluntariado.personasInscritas >=
                        voluntariado.personasNecesarias
                          ? "Cupo Completo"
                          : "Inscribirme en esta jornada"}
                      </button>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setSelectedVoluntariado(voluntariado)}
                      >
                        Ver detalles completos
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* MODALES (se mantienen igual) */}
          {showInscripcion && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">
                      Inscripción: {voluntarioInscripcion.titulo}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowInscripcion(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <form onSubmit={handleInscripcion}>
                      <div className="mb-3">
                        <label htmlFor="nombre" className="form-label">
                          Nombre completo
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="nombre"
                          value={datosInscripcion.nombre}
                          onChange={handleInscripcionChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="email" className="form-label">
                          Email
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          name="email"
                          value={datosInscripcion.email}
                          onChange={handleInscripcionChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="telefono" className="form-label">
                          Teléfono
                        </label>
                        <input
                          type="tel"
                          className="form-control"
                          name="telefono"
                          value={datosInscripcion.telefono}
                          onChange={handleInscripcionChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="experiencia" className="form-label">
                          Experiencia previa con animales
                        </label>
                        <textarea
                          className="form-control"
                          name="experiencia"
                          value={datosInscripcion.experiencia}
                          onChange={handleInscripcionChange}
                          rows="3"
                          placeholder="Describe tu experiencia con animales, si la tienes"
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="disponibilidad" className="form-label">
                          Disponibilidad adicional
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="disponibilidad"
                          value={datosInscripcion.disponibilidad}
                          onChange={handleInscripcionChange}
                          placeholder="Ej: Fines de semana, mañanas, etc."
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="comentarios" className="form-label">
                          Comentarios adicionales
                        </label>
                        <textarea
                          className="form-control"
                          name="comentarios"
                          value={datosInscripcion.comentarios}
                          onChange={handleInscripcionChange}
                          rows="2"
                          placeholder="Algo más que quieras comentar"
                        />
                      </div>

                      <div className="modal-footer">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setShowInscripcion(false)}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="btn btn-success">
                          Confirmar Inscripción
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedVoluntariado && (
            <div
              className="modal fade show d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">
                      {selectedVoluntariado.titulo}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setSelectedVoluntariado(null)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    {/* ... contenido del modal de detalles ... */}
                  </div>
                  <div className="modal-footer">
                    <button
                      className="btn btn-success"
                      onClick={() => {
                        setVoluntarioInscripcion(selectedVoluntariado);
                        setShowInscripcion(true);
                        setSelectedVoluntariado(null);
                      }}
                      disabled={
                        selectedVoluntariado.personasInscritas >=
                        selectedVoluntariado.personasNecesarias
                      }
                    >
                      {selectedVoluntariado.personasInscritas >=
                      selectedVoluntariado.personasNecesarias
                        ? "Cupo Completo"
                        : "Inscribirme"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedVoluntariado(null)}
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
