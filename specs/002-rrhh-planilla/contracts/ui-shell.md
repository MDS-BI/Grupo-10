# Contrato de Interfaz: Shell de Navegación (HU13)

## Propósito

Definir el contrato observable del marco de navegación del módulo de RRHH: la barra superior con acceso a "Mi perfil" en la esquina superior derecha y el menú lateral retráctil. Este contrato permite que la interfaz, las pruebas de integración y los estilos evolucionen sin romper la navegación ni la accesibilidad.

Implementación de referencia: `src/hr/components/shell.js` (`renderShell`), `src/app.js` (rutas y navegación) y `src/styles.css` (layout). Los nombres de clases y selectores son el contrato que consumen las pruebas; los valores de estilo pueden ajustarse mientras se preserve el comportamiento.

## Regiones del layout

| Región | Selector | Contenido |
|---|---|---|
| Espacio de trabajo | `.workspace` | Contenedor raíz del shell interno (no aplica a la pantalla de login). |
| Barra superior | `header.topbar` | Marca a la izquierda; acciones de sesión a la derecha. |
| Acciones de sesión | `.topbar-actions` | Información de sesión, "Mi perfil" y cerrar sesión, alineados a la derecha. |
| Menú lateral | `aside.sidebar` | Navegación de módulos y utilidades del administrador. |
| Contenido | `main#main-content` | Vista del módulo activo. |

## Controles y atributos

### Alternancia del menú lateral

- Control: `button#sidebar-toggle`.
- Atributos obligatorios:
  - `type="button"`.
  - `aria-controls="sidebar-nav"` (referencia al `nav.side-nav`).
  - `aria-expanded="true"` cuando el menú está expandido y `"false"` cuando está contraído.
  - `aria-label` descriptivo (por ejemplo "Contraer menú" / "Expandir menú") que se actualiza con el estado.
- Efecto: alterna la clase `sidebar-collapsed` en `.workspace`.
- Persistencia: guarda `"collapsed"` o `"expanded"` bajo la clave `hr.ui.sidebar` en `localStorage`.

### Opciones de navegación

- Cada módulo se representa con `button.nav-module[data-module="<id>"]` e `id="nav-<id>"`.
- La etiqueta visible vive en `span.nav-label`; en estado contraído se oculta visualmente pero el botón conserva un nombre accesible mediante `aria-label` o `title`.
- El módulo activo expone `aria-current="page"` y la clase `active`, en ambos estados.
- Al hacer clic, se invoca la navegación existente (`navigate(moduleId)`), que aplica la matriz RBAC.

### Acceso a "Mi perfil"

- Control: `button#profile-button` con `data-module="perfil"`, ubicado dentro de `.topbar-actions`, como último bloque informativo antes de `#logout-button`.
- Debe ser visible en todas las pantallas internas (todas las rutas que renderizan el shell) y para todo usuario autenticado con ficha de colaborador.
- Muestra avatar con iniciales y etiqueta "Mi perfil"; conserva `aria-label="Mi perfil"`.
- Reutiliza `navigate('perfil')`; **no** implementa chequeos de permisos propios. Si el rol no puede acceder, se aplica el flujo de acceso denegado existente.
- Un usuario sin ficha de colaborador ve el mensaje de la vista de perfil, sin exponer datos de terceros.

### Cerrar sesión

- Control: `button#logout-button` existente; se mantiene en `.topbar-actions` a la derecha de "Mi perfil".

## Comportamiento

1. El estado inicial del menú se restaura desde `hr.ui.sidebar`; si no existe, se inicia expandido en pantallas anchas y contraído en pantallas estrechas.
2. Alternar el menú no recarga la pantalla ni cambia el módulo activo.
3. Navegar entre módulos conserva el estado contraído/expandido.
4. "Mi perfil" está disponible sin importar el estado del menú ni el tamaño de la pantalla.

## Accesibilidad

- Todos los controles son alcanzables por teclado y muestran foco visible (`:focus-visible`).
- El nombre accesible de cada opción de navegación persiste cuando la etiqueta visual está oculta.
- El cambio de estado del menú se comunica mediante `aria-expanded`.

## Expectativas de prueba (integración)

- Tras iniciar sesión, existe `#profile-button` dentro de `.topbar-actions` y navega a la vista de perfil.
- `#sidebar-toggle` cambia `aria-expanded` y la clase `sidebar-collapsed` en `.workspace`.
- El estado del menú se restaura desde `localStorage` (`hr.ui.sidebar`) al reinicializar la aplicación.
- Con el menú contraído, hacer clic en un `nav-module` navega y mantiene `aria-current="page"`.
- El acceso a "Mi perfil" respeta la matriz RBAC y el flujo de acceso denegado.
