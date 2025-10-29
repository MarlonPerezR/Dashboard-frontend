import { motion, AnimatePresence } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import ImageProfile from "../assets/profile1.jpg";

export const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [genero, setGenero] = useState("OTRO");
  const [edad, setEdad] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState(""); // ahora es string opcional
  const [isHovering, setIsHovering] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // SUGERENCIAS
  const [recentEmails, setRecentEmails] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef(null);

  const navigate = useNavigate();

  // cargar historial desde localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("recentEmails") || "[]");
    setRecentEmails(stored);
  }, []);

  // cerrar sugerencias si clic fuera
  useEffect(() => {
    const onClickOutside = (e) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, []);

  const saveEmailToHistory = (emailToSave) => {
    if (!emailToSave) return;
    const e = emailToSave.trim().toLowerCase();
    let arr = JSON.parse(localStorage.getItem("recentEmails") || "[]");
    arr = arr.filter((x) => x !== e);
    arr.unshift(e);
    arr = arr.slice(0, 5); // máximo 5
    localStorage.setItem("recentEmails", JSON.stringify(arr));
    setRecentEmails(arr);
  };

  const handleSuggestionClick = (value) => {
    setEmail(value);
    setShowSuggestions(false);
  };

  const filteredSuggestions = recentEmails
    .filter(
      (e) => e.includes(email.trim().toLowerCase()) && email.trim() !== ""
    )
    .slice(0, 5);

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setEmail("");
    setGenero("OTRO");
    setEdad("");
    setTelefono("");
    setFotoPerfil("");
  };


const handleSubmit = async (e) => {
  e.preventDefault();

  if (isRegistering) {
    await handleRegistration();
  } else {
    await handleLogin();
  }
};

// Funciones auxiliares
const validateAge = () => {
  const edadNum = parseInt(edad, 10);
  if (isNaN(edadNum) || edadNum < 18 || edadNum > 120) {
    toast.error("❌ La edad debe estar entre 18 y 120 años");
    return false;
  }
  return true;
};

const buildUserData = () => ({
  username: username.trim(),
  password,
  email: email.trim().toLowerCase(),
  genero,
  edad: Number(edad),
  telefono: telefono.trim(),
  rol: "USER",
  fotoPerfil: fotoPerfil || null,
});

const handleRegistration = async () => {
  if (!validateAge()) return;

  try {
    const userData = buildUserData();
    const response = await fetch("http://localhost:8080/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    if (response.ok) {
      await handleSuccess("✅ Usuario registrado con éxito");
      setIsRegistering(false);
    } else {
      await handleRegistrationError(response);
    }
  } catch (error) {
    handleNetworkError(error, "registro");
  }
};

const handleLogin = async () => {
  try {
    const response = await fetch("http://localhost:8080/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: email.trim().toLowerCase(), 
        password 
      }),
    });

    if (response.ok) {
      await handleLoginSuccess(response);
    } else {
      await handleLoginError(response);
    }
  } catch (error) {
    handleNetworkError(error, "login");
  }
};

const handleSuccess = async (message) => {
  toast.success(message);
  saveEmailToHistory(email);
  resetForm();
};

const handleLoginSuccess = async (response) => {
  const data = await response.json();
  localStorage.setItem("token", data.token);
  localStorage.setItem(
    "usuario",
    JSON.stringify({ 
      id: data.id, 
      username: data.username, 
      rol: data.rol 
    })
  );
  await handleSuccess("✅ Bienvenido " + data.username);
  navigate("/dashboard", { replace: true });
};

const handleRegistrationError = async (response) => {
  const errText = await response.text();
  toast.error(errText || "❌ Error al registrar usuario");
};

const handleLoginError = async (response) => {
  const errorText = await response.text();
  
  const errorMessages = {
    401: "❌ Credenciales inválidas",
    404: "❌ Usuario no encontrado",
    500: "⚠️ Error interno del servidor"
  };

  toast.error(errorMessages[response.status] || `⚠️ Error: ${errorText || "Error en la operación"}`);
};

const handleNetworkError = (error, operation) => {
  console.error(`Error ${operation}:`, error);
  toast.error("⚠️ Error de conexión con el servidor");
};

  let titleText;
  if (isHovering) {
    titleText = "¡Bienvenido de nuevo!";
  } else if (isRegistering) {
    titleText = "Regístrate";
  } else {
    titleText = "Inicia sesión";
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="card-body">
          <img
            src={ImageProfile}
            alt="perfil de usuario"
            className="estilo-profile"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          />
          <h3
            className="text-center mb-4 text-xl"
            style={{ color: "#ffffff", textShadow: "2px 2px 4px #000000" }}
          >
            {titleText}
          </h3>

          <AnimatePresence mode="wait">
            <motion.form
              key={isRegistering ? "register" : "login"}
              className="formulario-login"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              style={{
                maxHeight: "420px",
                overflowY: "auto",
                paddingRight: "10px",
              }}
            >
              {/* LOGIN */}
              {!isRegistering && (
                <>
                  <div style={{ position: "relative" }} ref={suggestionsRef}>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      className="cajatexto"
                      placeholder="Correo electrónico"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      required
                    />

                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="suggestions-list">
                        {filteredSuggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className="suggestion-item"
                            onClick={() => handleSuggestionClick(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <input
                    type="password"
                    className="cajatexto"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </>
              )}

              {/* REGISTRO */}
              {isRegistering && (
                <>
                  <div style={{ position: "relative" }} ref={suggestionsRef}>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      className="cajatexto"
                      placeholder="Correo electrónico"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      required
                    />
                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="suggestions-list">
                        {filteredSuggestions.map((s) => (
                          <button
                            key={s} // <--- aquí, en la apertura
                            type="button" // opcional, buena práctica
                            className="suggestion-item"
                            onClick={() => handleSuggestionClick(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <input
                    type="text"
                    className="cajatexto"
                    placeholder="Usuario"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                  />

                  <input
                    type="password"
                    className="cajatexto"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <select
                    className="cajatexto"
                    value={genero}
                    onChange={(e) => setGenero(e.target.value)}
                    required
                  >
                    <option value="MASCULINO">Masculino</option>
                    <option value="FEMENINO">Femenino</option>
                    <option value="OTRO">Otro</option>
                  </select>

                  <input
                    type="number"
                    className="cajatexto"
                    placeholder="Edad"
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                    min="18"
                    max="120"
                    required
                  />

                  <input
                    type="tel"
                    className="cajatexto"
                    placeholder="Teléfono (opcional)"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />

                  <input
                    type="text"
                    className="cajatexto"
                    placeholder="URL Foto de perfil (opcional)"
                    value={fotoPerfil}
                    onChange={(e) => setFotoPerfil(e.target.value)}
                  />
                </>
              )}

              <button
                type="submit"
                className="boton-registrarse"
                style={{ fontWeight: "bold" }}
              >
                {isRegistering ? "REGISTRARSE" : "INGRESAR"}
              </button>

              <p className="text-center mt-3" style={{ color: "#ffffff" }}>
                {isRegistering ? (
                  <>
                    ¿Ya tienes cuenta?{" "}
                    <button
                      type="button"
                      style={{
                        color: "#f2d14c",
                        fontWeight: "bold",
                        cursor: "pointer",
                        background: "none",
                        border: "none",
                        padding: 0,
                      }}
                      onClick={() => {
                        setIsRegistering(false);
                        resetForm();
                      }}
                    >
                      Inicia sesión
                    </button>
                  </>
                ) : (
                  <>
                    ¿No tienes cuenta?{" "}
                    <button
                      style={{
                        color: "#f2d14c",
                        fontWeight: "bold",
                        cursor: "pointer",
                        background: "none",
                        border: "none",
                        padding: 0,
                      }}
                      onClick={() => {
                        setIsRegistering(true);
                        resetForm();
                      }}
                    >
                      Regístrate
                    </button>
                  </>
                )}
              </p>
            </motion.form>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
