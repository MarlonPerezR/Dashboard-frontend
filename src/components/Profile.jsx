import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

import { NotificacionesDropdown } from "./NotificacionesDropdown";

export const Profile = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    genero: "OTRO",
    edad: "",
    fotoPerfil: "",
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      navigate("/");
      return;
    }

    setUsuario(storedUser);
    cargarDatosUsuario(storedUser.id, token);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    toast.info("👋 Sesión cerrada");
    navigate("/");
  };

  /* -------- cargarDatosUsuario (reemplaza la actual) -------- */
  const cargarDatosUsuario = async (userId, token) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8080/usuarios/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: "Error" }));
        toast.error(err.message || "Error al cargar datos del usuario");
        return;
      }

      const userData = await response.json();

      // Normalizar fotoPerfil → siempre una URL completa o cadena vacía
      let fotoUrl = "";
      if (userData?.fotoPerfil) {
        if (
          typeof userData.fotoPerfil === "string" &&
          userData.fotoPerfil.startsWith("http")
        ) {
          fotoUrl = userData.fotoPerfil;
        } else {
          fotoUrl = `http://localhost:8080/usuarios/foto-perfil/${userData.fotoPerfil}`;
        }
      }

      // Actualizar estado del formulario
      setFormData({
        nombre: userData.username || "",
        email: userData.email || "",
        telefono: userData.telefono || "",
        genero: userData.genero || "OTRO",
        edad: userData.edad || "",
        fotoPerfil: fotoUrl,
      });

      // Guardar usuario en localStorage con foto ya normalizada
      const storedUser = { ...userData, fotoPerfil: fotoUrl };
      localStorage.setItem("usuario", JSON.stringify(storedUser));
      setUsuario(storedUser);
    } catch (error) {
      console.error("Error en cargarDatosUsuario:", error);
      toast.error("Error de conexión al servidor");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:8080/usuarios/${usuario.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username: formData.nombre,
            email: formData.email,
            telefono: formData.telefono,
            genero: formData.genero,
            edad: formData.edad,
          }),
        }
      );

      if (response.ok) {
        await response.json();
        toast.success("Perfil actualizado correctamente");

        const updatedUser = {
          ...usuario,
          username: formData.nombre,
        };
        localStorage.setItem("usuario", JSON.stringify(updatedUser));
        setUsuario(updatedUser);
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Error al actualizar" }));
        toast.error(errorData.message || "Error al actualizar perfil");
      }
    } catch (error) {
      console.error("Error en la petición:", error);
      toast.error("Error de conexión. Intenta más tarde");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("❌ Las contraseñas no coinciden");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("❌ La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8080/auth/cambiar-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
          }),
        }
      );

      if (response.ok) {
        toast.success("✅ Contraseña actualizada correctamente");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setShowPasswordForm(false);
      } else {
        const errorText = await response.text();
        toast.error(`❌ ${errorText || "Error al cambiar contraseña"}`);
      }
    } catch (error) {
      console.error("Error al cambiar contraseña:", error);
      toast.error("⚠️ Error de conexión al servidor");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordInputChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  /* -------- handleFotoChange (reemplaza la actual) -------- */
  const handleFotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      toast.info("Selecciona una imagen");
      return;
    }

    const token = localStorage.getItem("token");
    const formDataUpload = new FormData();
    formDataUpload.append("file", file); // clave "file" coincide con @RequestParam("file")

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:8080/usuarios/${usuario.id}/foto-perfil`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`, // no pongas Content-Type
          },
          body: formDataUpload,
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => "Error");
        toast.error("Error al subir foto: " + errText);
        return;
      }

      const updatedUser = await response.json();

      // NORMALIZAR el valor devuelto (puede ser solo filename o URL completa)
      let fotoUrl = "";
      if (updatedUser?.fotoPerfil) {
        if (
          typeof updatedUser.fotoPerfil === "string" &&
          updatedUser.fotoPerfil.startsWith("http")
        ) {
          fotoUrl = updatedUser.fotoPerfil;
        } else {
          fotoUrl = `http://localhost:8080/usuarios/foto-perfil/${updatedUser.fotoPerfil}`;
        }
      }

      // Guardar usuario normalizado en localStorage y en estados
      const normalizedUser = { ...updatedUser, fotoPerfil: fotoUrl };
      localStorage.setItem("usuario", JSON.stringify(normalizedUser));
      setUsuario(normalizedUser);

      setFormData((prev) => ({ ...prev, fotoPerfil: fotoUrl }));

      toast.success("✅ Foto de perfil actualizada");
    } catch (error) {
      console.error("Error al subir foto:", error);
      toast.error("⚠️ Error de conexión");
    } finally {
      setLoading(false);
    }
  };
  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  if (loading && !usuario) {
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
        className={`bg-dark text-white ${
          sidebarVisible ? "" : "d-none"
        } position-fixed`}
        style={{ width: "250px", minHeight: "100vh", zIndex: 1000 }}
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
            <Link className="nav-link text-white" to="/Refugios">
              <i className="bi bi-building me-2"></i> Refugios
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/Voluntarios">
              <i className="bi bi-people me-2"></i> Voluntarios
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white" to="/Reportes">
              <i className="bi bi-graph-up me-2"></i> Reportes
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white active" to="/Profile">
              <i className="bi bi-person me-2"></i> Mi Perfil
            </Link>
          </li>
        </ul>
      </div>

      {/* CONTENIDO PRINCIPAL - Ajustar margen cuando sidebar está visible */}
      <div
        className="flex-grow-1"
        style={{
          marginLeft: sidebarVisible ? "250px" : "0",
          transition: "margin-left 0.3s",
        }}
      >
        {/* HEADER */}
        <header
          className="bg-white shadow-sm border-bottom sticky-top"
          style={{ padding: "0.5rem 1rem", height: "60px", zIndex: 999 }}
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

        <div className="container-fluid p-4">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-success text-white">
                  <h4 className="mb-0">
                    <i className="bi bi-person-circle me-2"></i>
                    Perfil de Usuario
                  </h4>
                </div>

                <div className="card-body">
                  {/* Foto de Perfil */}
                  <div className="text-center mb-4">
                    <img
                      src={
                        formData.fotoPerfil ||
                        "https://via.placeholder.com/120x120?text=👤"
                      }
                      alt="Foto de perfil"
                      className="rounded-circle shadow"
                      style={{
                        width: "120px",
                        height: "120px",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/120x120?text=👤";
                      }}
                    />
                    <div className="mt-3">
                      <input
                        type="file"
                        id="fileInput"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleFotoChange}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() =>
                          document.getElementById("fileInput").click()
                        }
                      >
                        <i className="bi bi-camera me-1"></i> Cambiar foto
                      </button>

                      {formData.fotoPerfil && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm ms-2"
                          onClick={async () => {
                            const token = localStorage.getItem("token");
                            try {
                              const res = await fetch(
                                `http://localhost:8080/usuarios/${usuario.id}/foto-perfil`,
                                {
                                  method: "DELETE",
                                  headers: { Authorization: `Bearer ${token}` },
                                }
                              );
                              if (res.ok) {
                                setFormData((prev) => ({
                                  ...prev,
                                  fotoPerfil: "",
                                }));
                                toast.success("🗑️ Foto eliminada");
                              } else {
                                toast.error("❌ Error al eliminar foto");
                              }
                            } catch (error) {
                              console.error(error);
                              toast.error("⚠️ Error de conexión");
                            }
                          }}
                        >
                          <i className="bi bi-trash me-1"></i> Eliminar foto
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Formulario */}
                  <form onSubmit={handleSubmit}>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="nombre" className="form-label">
                          Nombre de usuario *
                        </label>
                        <input
                          id="nombre"
                          type="text"
                          className="form-control"
                          name="nombre"
                          value={formData.nombre}
                          onChange={handleChange}
                          required
                          disabled={loading}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="email" className="form-label">
                          Email *
                        </label>
                        <input
                          id="email"
                          type="email"
                          className="form-control"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          disabled={loading}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="telefono" className="form-label">
                          Teléfono
                        </label>
                        <input
                          id="telefono"
                          type="tel"
                          className="form-control"
                          name="telefono"
                          value={formData.telefono}
                          onChange={handleChange}
                          disabled={loading}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="genero" className="form-label">
                          Género
                        </label>
                        <select
                          id="genero"
                          className="form-select"
                          name="genero"
                          value={formData.genero}
                          onChange={handleChange}
                          disabled={loading}
                        >
                          <option value="MASCULINO">Masculino</option>
                          <option value="FEMENINO">Femenino</option>
                          <option value="OTRO">Otro</option>
                        </select>
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="edad" className="form-label">
                          Edad
                        </label>
                        <input
                          id="edad"
                          type="number"
                          className="form-control"
                          name="edad"
                          value={formData.edad}
                          onChange={handleChange}
                          min="18"
                          max="120"
                          disabled={loading}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="fotoPerfil" className="form-label">
                          URL Foto de Perfil
                        </label>
                        <input
                          id="fotoPerfil"
                          type="url"
                          className="form-control"
                          name="fotoPerfil"
                          value={formData.fotoPerfil}
                          onChange={handleChange}
                          placeholder="https://ejemplo.com/foto.jpg"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    {/* Formulario de cambio de contraseña */}
                    {showPasswordForm && (
                      <div className="border p-3 rounded mb-3 bg-light">
                        <h5 className="mb-3">🔒 Cambiar Contraseña</h5>
                        <div className="row">
                          <div className="col-md-6 mb-3">
                            <label
                              htmlFor="currentPassword"
                              className="form-label"
                            >
                              Contraseña Actual *
                            </label>
                            <input
                              id="currentPassword"
                              type="password"
                              className="form-control"
                              name="currentPassword"
                              value={passwordData.currentPassword}
                              onChange={handlePasswordInputChange}
                              required
                              disabled={loading}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label htmlFor="newPassword" className="form-label">
                              Nueva Contraseña *
                            </label>
                            <input
                              id="newPassword"
                              type="password"
                              className="form-control"
                              name="newPassword"
                              value={passwordData.newPassword}
                              onChange={handlePasswordInputChange}
                              required
                              disabled={loading}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label
                              htmlFor="confirmPassword"
                              className="form-label"
                            >
                              Confirmar Contraseña *
                            </label>
                            <input
                              id="confirmPassword"
                              type="password"
                              className="form-control"
                              name="confirmPassword"
                              value={passwordData.confirmPassword}
                              onChange={handlePasswordInputChange}
                              required
                              disabled={loading}
                            />
                          </div>
                          <div className="col-md-12">
                            <button
                              type="button"
                              className="btn btn-warning me-2"
                              onClick={handlePasswordChange}
                              disabled={loading}
                            >
                              {loading ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-1"
                                    role="status"
                                  ></span>
                                  Cambiando...
                                </>
                              ) : (
                                "Actualizar Contraseña"
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Botón para mostrar/ocultar formulario de contraseña */}
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="btn btn-warning mb-3"
                      disabled={loading}
                    >
                      🔒 {showPasswordForm ? "Cancelar" : "Cambiar Contraseña"}
                    </button>

                    {/* Botones de acción */}
                    <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                      <button
                        type="button"
                        className="btn btn-outline-secondary me-md-2"
                        onClick={() => navigate("/dashboard")}
                        disabled={loading}
                      >
                        <i className="bi bi-arrow-left me-1"></i> Volver
                      </button>
                      <button
                        type="submit"
                        className="btn btn-success"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-1"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            Guardando...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-check-circle me-1"></i> Guardar
                            Cambios
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
