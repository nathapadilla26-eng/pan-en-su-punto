import { useState } from 'react';
import Login from './components/usuarios/Login';
import LayoutPrincipal from './components/layout/LayoutPrincipal';
import PanelInicio from './components/inicio/PanelInicio';
import ListaUsuarios from './components/usuarios/ListaUsuarios';
import NuevoUsuario from './components/usuarios/NuevoUsuario';
import EditarUsuario from './components/usuarios/EditarUsuario';
import ActualizarContrasena from './components/usuarios/ActualizarContrasena';
import RecetasInicio from './components/recetas/RecetasInicio';
import GestionRecetas from './components/recetas/GestionRecetas';
import NuevaReceta from './components/recetas/NuevaReceta';
import EditarReceta from './components/recetas/EditarReceta';
import ConsultarReceta from './components/recetas/ConsultarReceta';

/**
 * Componente raíz App
 * Controla la sesión persistente (RF 10), la confirmación de cierre de sesión (HU-05),
 * el control de acceso por rol (HU-03) y la navegación entre vistas.
 */
function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(() => {
    try {
      const sesionGuardada = localStorage.getItem('usuarioActivo');
      return sesionGuardada ? JSON.parse(sesionGuardada) : null;
    } catch {
      localStorage.removeItem('usuarioActivo');
      return null;
    }
  });

  const [vistaActual, setVistaActual] = useState('inicio');
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  const [recetaAEditar, setRecetaAEditar] = useState(null);
  const [modalCerrarSesionAbierto, setModalCerrarSesionAbierto] = useState(false);

  const solicitarCierreSesion = () => {
    setModalCerrarSesionAbierto(true);
  };

  const cancelarCierreSesion = () => {
    setModalCerrarSesionAbierto(false);
  };

  const confirmarCierreSesion = () => {
    localStorage.removeItem('usuarioActivo');
    setUsuarioActivo(null);
    setUsuarioAEditar(null);
    setRecetaAEditar(null);
    setVistaActual('inicio');
    setModalCerrarSesionAbierto(false);
  };

  if (!usuarioActivo) {
    return (
      <Login
        onLoginExitoso={(usuario) => {
          setUsuarioActivo(usuario);
          setVistaActual('inicio');
        }}
      />
    );
  }

  const cambioObligatorio = Number(usuarioActivo.debe_cambiar_contrasena) === 1;
  const rolNormalizado = usuarioActivo.nombre_rol?.toLowerCase() || '';
  const esAdministrador = rolNormalizado === 'administrador';
  const puedeConsultarRecetas = esAdministrador || rolNormalizado === 'panadero';

  // Pantalla completa sin menú lateral para actualizar contraseña (HU-09)
  if (cambioObligatorio || vistaActual === 'cambiar-contrasena') {
    return (
      <ActualizarContrasena
        usuarioActivo={usuarioActivo}
        esObligatorio={cambioObligatorio}
        onContinuar={() => {
          const usuarioActualizado = { ...usuarioActivo, debe_cambiar_contrasena: 0 };
          localStorage.setItem('usuarioActivo', JSON.stringify(usuarioActualizado));
          setUsuarioActivo(usuarioActualizado);
          setVistaActual('inicio');
        }}
      />
    );
  }

  const renderizarVista = () => {
    switch (vistaActual) {
      case 'inicio':
        return <PanelInicio cambiarVista={setVistaActual} />;
      case 'usuarios':
        return esAdministrador ? (
          <ListaUsuarios
            onNuevoUsuario={() => setVistaActual('nuevo-usuario')}
            onEditarUsuario={(usuario) => {
              setUsuarioAEditar(usuario);
              setVistaActual('editar-usuario');
            }}
          />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'nuevo-usuario':
        return esAdministrador ? (
          <NuevoUsuario onVolver={() => setVistaActual('usuarios')} />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'editar-usuario':
        return esAdministrador && usuarioAEditar ? (
          <EditarUsuario
            usuario={usuarioAEditar}
            onVolver={() => {
              setUsuarioAEditar(null);
              setVistaActual('usuarios');
            }}
          />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'recetas':
        return puedeConsultarRecetas ? (
          <RecetasInicio usuarioActivo={usuarioActivo} cambiarVista={setVistaActual} />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'gestion-recetas':
        return esAdministrador ? (
          <GestionRecetas
            onVolver={() => setVistaActual('recetas')}
            onNuevaReceta={() => setVistaActual('nueva-receta')}
            onEditarReceta={(receta) => {
              setRecetaAEditar(receta);
              setVistaActual('editar-receta');
            }}
          />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'nueva-receta':
        return esAdministrador ? (
          <NuevaReceta onVolver={() => setVistaActual('gestion-recetas')} />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'editar-receta':
        return esAdministrador && recetaAEditar ? (
          <EditarReceta
            receta={recetaAEditar}
            onVolver={() => {
              setRecetaAEditar(null);
              setVistaActual('gestion-recetas');
            }}
          />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      case 'consultar-receta':
        return puedeConsultarRecetas ? (
          <ConsultarReceta
            usuarioActivo={usuarioActivo}
            onVolver={() => setVistaActual('recetas')}
          />
        ) : (
          <PanelInicio cambiarVista={setVistaActual} />
        );
      default:
        return (
          <div className="encabezado-panel">
            <h1>Módulo en construcción: {vistaActual}</h1>
            <p>Aquí conectaremos la pantalla correspondiente.</p>
          </div>
        );
    }
  };

  return (
    <>
      <LayoutPrincipal
        usuarioActivo={usuarioActivo}
        vistaActual={vistaActual}
        cambiarVista={setVistaActual}
        cerrarSesion={solicitarCierreSesion}
      >
        {renderizarVista()}
      </LayoutPrincipal>

      {/* Ventana modal de confirmación de cierre de sesión (HU-05 y CU-05) */}
      {modalCerrarSesionAbierto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-cerrar-sesion"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '400px',
              width: '100%',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.18)',
            }}
          >
            <h3
              id="titulo-modal-cerrar-sesion"
              style={{ marginTop: 0, marginBottom: '8px', color: '#4a2c18' }}
            >
              Confirmar cierre de sesión
            </h3>
            <p style={{ marginTop: 0, marginBottom: '20px', color: '#555555' }}>
              ¿Estás segura de que deseas cerrar tu sesión actual? Tendrás que iniciar sesión
              nuevamente para volver a ingresar.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={cancelarCierreSesion}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: '#374151',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarCierreSesion}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#d97706',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;