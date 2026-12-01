import { useState } from 'react';

/**
 * Componente LayoutPrincipal
 * Renderiza el menú lateral y la barra superior con el perfil del usuario activo.
 * Aplica control de acceso por rol (RF 06, RF 07, RF 08) y cierre de sesión manual (RF 09).
 */
function LayoutPrincipal({ usuarioActivo, vistaActual, cambiarVista, cerrarSesion, children }) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [dropdownAbierto, setDropdownAbierto] = useState(false);

  // Por seguridad, si no existe el rol no se asigna administrador por defecto
  const rol = usuarioActivo?.nombre_rol || '';
  const rolNormalizado = rol.toLowerCase();

  const opcionesMenu = [
    {
      id: 'inicio',
      texto: 'Inicio',
      icono: 'fa-solid fa-house',
      roles: ['administrador', 'cajero', 'panadero'],
      vistas: ['inicio'],
    },
    {
      id: 'usuarios',
      texto: 'Usuarios',
      icono: 'fa-solid fa-users',
      roles: ['administrador'],
      vistas: ['usuarios', 'nuevo-usuario', 'editar-usuario'],
    },
    {
      id: 'inventario',
      texto: 'Inventario',
      icono: 'fa-solid fa-box',
      roles: ['administrador', 'panadero'],
      vistas: ['inventario'],
    },
    {
      id: 'recetas',
      texto: 'Recetas',
      icono: 'fa-solid fa-book',
      roles: ['administrador', 'panadero'],
      vistas: [
        'recetas',
        'gestion-recetas',
        'nueva-receta',
        'editar-receta',
        'consultar-receta',
      ],
    },
    {
      id: 'produccion',
      texto: 'Producción',
      icono: 'fa-solid fa-fire-burner',
      roles: ['administrador', 'panadero'],
      vistas: ['produccion'],
    },
    {
      id: 'ventas',
      texto: 'Ventas',
      icono: 'fa-solid fa-cash-register',
      roles: ['administrador', 'cajero'],
      vistas: ['ventas'],
    },
    {
      id: 'reportes',
      texto: 'Reportes',
      icono: 'fa-solid fa-chart-line',
      roles: ['administrador', 'panadero'],
      vistas: ['reportes'],
    },
    {
      id: 'configuracion',
      texto: 'Configuración',
      icono: 'fa-solid fa-gear',
      roles: ['administrador'],
      vistas: ['configuracion'],
    },
  ];

  const menuFiltrado = opcionesMenu.filter((item) => item.roles.includes(rolNormalizado));

  const esOpcionActiva = (item) => item.vistas.includes(vistaActual);

  const inicialUsuario = usuarioActivo?.nombre_completo
    ? usuarioActivo.nombre_completo.charAt(0).toUpperCase()
    : 'U';

  const manejarNavegacion = (evento, idVista) => {
    evento.preventDefault();
    cambiarVista(idVista);
    setMenuMovilAbierto(false);
    setDropdownAbierto(false);
  };

  return (
    <>
      {/* Menú lateral reutilizable */}
      <nav className={`menu-lateral ${menuMovilAbierto ? 'activo' : ''}`}>
        <button
          type="button"
          id="btn-cerrar-menu"
          className="btn-cerrar-menu"
          onClick={() => setMenuMovilAbierto(false)}
        >
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="logo-contenedor">
          <img src="/img/logo.jpg" alt="Logo Pan en su punto" />
        </div>

        <ul>
          {menuFiltrado.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={esOpcionActiva(item) ? 'activo' : ''}
                onClick={(evento) => manejarNavegacion(evento, item.id)}
              >
                <i className={item.icono}></i> {item.texto}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Contenedor derecho principal */}
      <main className="contenido-principal">
        <header className="barra-superior">
          <div className="buscador">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Buscar..." />
          </div>

          <div className="iconos-usuario">
            <i className="fa-regular fa-bell"></i>

            {/* Contenedor del avatar con menú desplegable */}
            <div className="contenedor-perfil-cabecera">
              <button
                type="button"
                className="btn-avatar-usuario"
                id="btn-avatar-usuario"
                aria-expanded={dropdownAbierto}
                aria-haspopup="true"
                onClick={() => setDropdownAbierto(!dropdownAbierto)}
              >
                <span>{inicialUsuario}</span>
              </button>

              {/* Menú flotante de perfil y cierre de sesión (RF 09 y RF 12) */}
              <div
                id="dropdown-menu-usuario"
                className={`dropdown-usuario ${dropdownAbierto ? '' : 'oculto'}`}
                role="menu"
              >
                <div className="encabezado-dropdown-usuario">
                  <p className="nombre-usuario-sesion">{usuarioActivo?.nombre_completo}</p>
                  <span className="insignia-rol admin">{rol}</span>
                </div>
                <hr className="separador-dropdown" />
                <ul className="lista-opciones-dropdown">
                  <li>
                    <a
                      href="#cambiar-contrasena"
                      className="opcion-dropdown"
                      role="menuitem"
                      onClick={(evento) => manejarNavegacion(evento, 'cambiar-contrasena')}
                    >
                      <i className="fa-solid fa-key"></i>
                      <span>Cambiar contraseña</span>
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="opcion-dropdown salir"
                      role="menuitem"
                      onClick={cerrarSesion}
                      style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                    >
                      <i className="fa-solid fa-arrow-right-from-bracket"></i>
                      <span>Cerrar sesión</span>
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </header>

        {/* Botón hamburguesa para pantallas pequeñas */}
        <div className="encabezado-panel" style={{ paddingBottom: 0 }}>
          <button
            type="button"
            id="btn-hamburguesa"
            className="menu-movil-btn"
            onClick={() => setMenuMovilAbierto(true)}
          >
            <i className="fa-solid fa-bars"></i>
          </button>
        </div>

        {/* Contenido dinámico de cada módulo */}
        {children}
      </main>
    </>
  );
}

export default LayoutPrincipal;