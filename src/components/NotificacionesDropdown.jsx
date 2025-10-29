// components/NotificacionesDropdown.jsx
import React, { useState, useEffect } from "react";

export function NotificacionesDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notificaciones, setNotificaciones] = useState([
    {
      id: 1,
      tipo: "animal",
      mensaje: "Nuevo animal disponible para adopción: Luna",
      fecha: "Hace 5 min",
      leida: false,
      icono: "bi-heart"
    },
    {
      id: 2,
      tipo: "voluntariado",
      mensaje: "Jornada de esterilización confirmada para el 15 de Diciembre",
      fecha: "Hace 1 hora",
      leida: false,
      icono: "bi-calendar-check"
    },
    {
      id: 3,
      tipo: "sistema",
      mensaje: "Reporte mensual generado exitosamente",
      fecha: "Hace 2 horas",
      leida: true,
      icono: "bi-graph-up"
    },
    {
      id: 4,
      tipo: "refugio",
      mensaje: "Nuevo refugio registrado: Hogar Temporal Mascotas",
      fecha: "Ayer",
      leida: true,
      icono: "bi-building"
    }
  ]);

  // Contador de notificaciones no leídas
  const notificacionesNoLeidas = notificaciones.filter(n => !n.leida).length;

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const marcarComoLeida = (id) => {
    setNotificaciones(notificaciones.map(notif => 
      notif.id === id ? { ...notif, leida: true } : notif
    ));
  };

  const marcarTodasComoLeidas = () => {
    setNotificaciones(notificaciones.map(notif => ({ ...notif, leida: true })));
  };

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.notificaciones-dropdown')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const getColorClass = (tipo) => {
  if (tipo === "animal") return "bg-success";
  if (tipo === "voluntariado") return "bg-primary";
  if (tipo === "refugio") return "bg-warning";
  return "bg-info";
};

  return (
    <div className="notificaciones-dropdown position-relative">
      {/* Botón de la campanita */}
      <button
        className="btn btn-outline-secondary position-relative border-0"
        onClick={toggleDropdown}
        style={{ borderRadius: "50%", width: "40px", height: "40px" }}
      >
        <i className="bi bi-bell"></i>
        {notificacionesNoLeidas > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {notificacionesNoLeidas}
          </span>
        )}
      </button>

      {/* Dropdown de notificaciones */}
      {isOpen && (
        <div 
          className="position-absolute end-0 mt-2 shadow-lg border-0 rounded"
          style={{ 
            width: "420px", 
            maxHeight: "400px", 
            overflowY: "auto",
            zIndex: 1000,
            backgroundColor: "white"
          }}
        >
          {/* Header del dropdown */}
          <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
            <h6 className="mb-0 fw-bold">Notificaciones</h6>
            {notificacionesNoLeidas > 0 && (
              <button 
                className="btn btn-sm btn-outline-primary"
                onClick={marcarTodasComoLeidas}
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {/* Lista de notificaciones */}
          <div className="list-group list-group-flush">
            {notificaciones.length > 0 ? (
              notificaciones.map((notificacion) => (
                <button
                  key={notificacion.id}
                  className={`list-group-item list-group-item-action border-0 ${
                    !notificacion.leida ? "bg-light" : ""
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => marcarComoLeida(notificacion.id)}
                >
                  <div className="d-flex align-items-start">
                    <div className={`rounded-circle p-2 me-3 ${getColorClass(notificacion.tipo)}`}>
  <i className={`bi ${notificacion.icono} text-white`}></i>

                      
                    </div>
                    <div className="flex-grow-1">
                      <p className="mb-1 small">{notificacion.mensaje}</p>
                      <small className="text-muted">{notificacion.fecha}</small>
                    </div>
                    {!notificacion.leida && (
                      <span className="badge bg-primary ms-2">Nuevo</span>
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center p-4">
                <i className="bi bi-bell-slash fs-1 text-muted"></i>
                <p className="text-muted mb-0">No hay notificaciones</p>
              </div>
            )}
          </div>

          {/* Footer del dropdown */}
          <div className="p-2 border-top">
            <button className="btn btn-sm btn-outline-secondary w-100">
              Ver todas las notificaciones
            </button>
          </div>
        </div>
      )}
    </div>
  );
}