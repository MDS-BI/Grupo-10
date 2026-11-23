# Grupo-10 ÔÇö M├│dulo de Recursos Humanos y Planilla (ERP)

## Descripci├│n

Una empresa busca dise├▒ar una base de datos relacional para gestionar la informaci├│n de su personal y la administraci├│n de recursos humanos. Por cada empleado se registra un identificador ├║nico, nombres, correo electr├│nico, fecha de contrataci├│n y estado laboral, adem├ís de asociarlo a un departamento espec├¡fico, un cargo y, en caso de corresponder, a un supervisor directo dentro de la misma organizaci├│n. A su vez, el sistema permite registrar los contratos laborales vigentes, detallando el tipo de contrato, fechas de inicio y t├®rmino, salario base y la forma de pago en que se pacta la remuneraci├│n.

Por otra parte, el sistema administra las actividades y beneficios vinculados a cada trabajador durante su permanencia en la empresa. Se gestionan las solicitudes y tipos de permisos laborales con sus respectivas aprobaciones, el registro diario de asistencia con horas trabajadas, y las evaluaciones peri├│dicas de desempe├▒o asignadas a evaluadores espec├¡ficos. Finalmente, el m├│dulo controla la ejecuci├│n de n├│minas de pago, desglosando los sueldos brutos y netos mediante conceptos de ingresos y deducciones, as├¡ como la inscripci├│n de los empleados en los distintos planes de beneficios ofrecidos en la empresa.

## Problema

La gesti├│n de personal y el pago de sueldos se realizan con planillas dispersas, lo que genera registros contractuales inconsistentes, errores en el c├ílculo de haberes y deducciones, falta de trazabilidad en la aprobaci├│n de permisos y desconexi├│n con la contabilidad y los centros de costo.

## Soluci├│n

Prototipo web interactivo del m├│dulo de **Recursos Humanos y Planilla**, construido sobre el modelo oficial de 14 entidades del ERP. Centraliza las fichas laborales, los contratos, los permisos, la asistencia, los beneficios, las evaluaciones de desempe├▒o y la liquidaci├│n mensual de n├│mina, con control de acceso por roles y protecci├│n de datos sensibles.

## Funcionalidades principales

- Gesti├│n de departamentos y cat├ílogo de cargos con niveles de grado.
- Fichas de empleados con datos de contacto, departamento, cargo y supervisor.
- Contratos laborales con tipo, vigencia, salario base y moneda.
- Solicitudes de permiso con flujo de aprobaci├│n, saldo y dotaci├│n m├¡nima.
- Registro diario de asistencia y c├ílculo de horas trabajadas.
- Validaci├│n de horas extras por la jefatura directa.
- Per├¡odos, conceptos y liquidaciones de n├│mina con desglose de haberes y deducciones.
- Cat├ílogo de beneficios e inscripci├│n de colaboradores.
- Evaluaciones peri├│dicas de desempe├▒o con calificaci├│n objetiva.
- Control de acceso basado en roles (RBAC), pantalla de usuarios y roles y auditor├¡a de acciones sensibles.
- Consulta de auditor├¡a para revisar cambios de salario, banco, roles, beneficios y n├│mina.
- Panel con indicadores de dotaci├│n, ausentismo y costo de n├│mina.
- Botones **Cargar ejemplo** en los formularios principales para probar campos sin inventar datos.

## Stack tecnol├│gico

| Componente | Tecnolog├¡a |
|---|---|
| Interfaz | HTML5, CSS3 y JavaScript ES2022 |
| Build y desarrollo | Vite |
| Pruebas | Vitest y jsdom |
| Persistencia | `localStorage` del navegador |
| Datos de demo | JSON semilla con las 14 entidades |

## Estructura del repositorio

```text
Grupo-10/
Ôö£ÔöÇÔöÇ README.md
Ôö£ÔöÇÔöÇ feedback.md
Ôö£ÔöÇÔöÇ package.json
Ôö£ÔöÇÔöÇ specs/
Ôöé   Ôö£ÔöÇÔöÇ 001-erp-base-module/     # M├│dulo base reutilizable
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ spec.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ plan.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ data-model.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ tasks.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ research.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ quickstart.md
Ôöé   Ôöé   Ôö£ÔöÇÔöÇ contracts/
Ôöé   Ôöé   ÔööÔöÇÔöÇ checklists/
Ôöé   ÔööÔöÇÔöÇ 002-rrhh-planilla/       # M├│dulo de RRHH y Planilla
Ôöé       Ôö£ÔöÇÔöÇ spec.md
Ôöé       Ôö£ÔöÇÔöÇ plan.md
Ôöé       Ôö£ÔöÇÔöÇ data-model.md
Ôöé       Ôö£ÔöÇÔöÇ tasks.md
Ôöé       Ôö£ÔöÇÔöÇ research.md
Ôöé       Ôö£ÔöÇÔöÇ quickstart.md
Ôöé       Ôö£ÔöÇÔöÇ modelo-entidadrelacion.png
Ôöé       Ôö£ÔöÇÔöÇ contracts/
Ôöé       ÔööÔöÇÔöÇ checklists/
Ôö£ÔöÇÔöÇ src/                         # Implementaci├│n funcional del m├│dulo 002
Ôöé   Ôö£ÔöÇÔöÇ app.js                   # Arranque, login demo y ruteo por hash
Ôöé   Ôö£ÔöÇÔöÇ styles.css
Ôöé   Ôö£ÔöÇÔöÇ data/seed.js             # Semilla de las 14 entidades y usuarios demo
Ôöé   ÔööÔöÇÔöÇ hr/
Ôöé       Ôö£ÔöÇÔöÇ storage.js           # Persistencia en localStorage
Ôöé       Ôö£ÔöÇÔöÇ auth.js              # Sesi├│n simulada y RBAC
Ôöé       Ôö£ÔöÇÔöÇ rules.js             # Validaciones y reglas de negocio
Ôöé       Ôö£ÔöÇÔöÇ payroll.js           # Motor de liquidaci├│n
Ôöé       Ôö£ÔöÇÔöÇ audit.js             # Trazabilidad de acciones sensibles
Ôöé       ÔööÔöÇÔöÇ components/          # Vistas de cada historia de usuario
ÔööÔöÇÔöÇ tests/
    Ôö£ÔöÇÔöÇ unit/
    ÔööÔöÇÔöÇ integration/
```

## Modelo de datos

El m├│dulo trabaja con 14 entidades oficiales:

| ├ürea | Entidades |
|---|---|
| Organizaci├│n y personal | `DEPARTAMENTOS`, `CARGOS`, `EMPLEADOS`, `CONTRATOS_EMPLEADO` |
| Asistencia y permisos | `REGISTROS_ASISTENCIA`, `TIPOS_PERMISO`, `SOLICITUDES_PERMISO` |
| Motor de n├│mina | `PERIODOS_NOMINA`, `CONCEPTOS_NOMINA`, `LIQUIDACIONES`, `DETALLES_LIQUIDACION` |
| Beneficios y desempe├▒o | `BENEFICIOS`, `BENEFICIOS_EMPLEADO`, `EVALUACIONES_DESEMPENO` |

El diagrama y el diccionario de datos est├ín en [`specs/002-rrhh-planilla/data-model.md`](specs/002-rrhh-planilla/data-model.md) y [`modelo-entidadrelacion.png`](specs/002-rrhh-planilla/modelo-entidadrelacion.png).

## Roles del sistema

| Rol | Alcance |
|---|---|
| Administrador de RRHH | Departamentos, cargos, empleados, contratos y beneficios. |
| Encargado de N├│mina | Per├¡odos, conceptos, liquidaciones y papeletas. |
| Jefatura / Supervisor | Permisos, asistencia y evaluaciones de sus subordinados directos. |
| Empleado | Sus propios datos, solicitudes, papeletas y evaluaciones. |

### Usuarios demo

El ingreso no usa contrase├▒a: se selecciona uno de los perfiles disponibles. Los roles y el alcance se aplican de inmediato y los cambios de rol se reflejan en el siguiente inicio de sesi├│n.

| Usuario demo | Rol | Nombre |
|---|---|---|
| `ana.torres` | Administrador de RRHH | Ana Torres |
| `diego.soto` | Encargado de N├│mina | Diego Soto |
| `gonzalo.paredes` | Jefatura / Supervisor | Gonzalo Paredes |
| `javiera.nunez` | Empleado | Javiera N├║├▒ez |

La informaci├│n se guarda en `localStorage`. El bot├│n **Restablecer demo** vuelve a cargar la semilla original.

## Metodolog├¡a

El proyecto sigue **Spec-Driven Development (SDD)** con Speckit:

1. `spec.md`: historias de usuario, requisitos y criterios de ├®xito.
2. `plan.md`: contexto t├®cnico, arquitectura y fases.
3. `data-model.md`: entidades, relaciones y reglas de integridad.
4. `tasks.md`: tareas at├│micas y pruebas.
5. Implementaci├│n incremental con retorno al spec cuando cambia el alcance.

Las tareas t├®cnicas est├ín trazadas en `tasks.md`.

## Requisitos

- Node.js 20.19 o superior (recomendado Node.js 22 LTS).
- npm 10 o superior.
- Navegador moderno (Chrome, Edge o Firefox).

## Instalaci├│n

```bash
npm install
```

## Ejecuci├│n

```bash
npm run dev
```

La aplicaci├│n se abre en la URL local que entrega Vite (por defecto `http://localhost:5173`). Desde la pantalla de ingreso se elige uno de los cuatro perfiles demo.

> **Estado**: MVP funcional. La aplicaci├│n incluye navegaci├│n, datos semilla, persistencia local, control de acceso por roles, auditor├¡a y pruebas automatizadas. La entrega incorpora la pantalla de usuarios y roles, la consulta de auditor├¡a y el manejo de beneficios con inscripciones hist├│ricas seg├║n el feedback del 16/11. Las especificaciones del m├│dulo base `001` se conservan sin modificaciones.

## Pruebas

```bash
npm test
```

La suite considera pruebas unitarias de reglas de negocio y pruebas de integraci├│n de los flujos de cada historia de usuario, incluida una prueba de rendimiento con 500 empleados y 500 registros de asistencia. Al cierre de esta entrega se ejecutan **79 pruebas** sobre 19 archivos. Los tests del m├│dulo base `001` se conservan en el repositorio pero no forman parte de esta configuraci├│n de Vitest.

```bash
npm run build
npm run preview
```

`npm run build` valida el empaquetado de producci├│n y `npm run preview` sirve el resultado compilado.

## Demostraci├│n

El flujo sugerido para la demo est├í en [`specs/002-rrhh-planilla/quickstart.md`](specs/002-rrhh-planilla/quickstart.md). Incluye la creaci├│n de estructura organizacional, el alta de un colaborador, la aprobaci├│n de permisos, el registro de asistencia, la liquidaci├│n de n├│mina, los beneficios y las evaluaciones.

## Estado del proyecto

| Entregable | Estado |
|---|---|
| Modelo entidad-relaci├│n de 14 entidades | Completado |
| Especificaci├│n del m├│dulo de RRHH | Completado |
| Plan de implementaci├│n | Completado |
| Tareas t├®cnicas | Completado |
| Implementaci├│n del MVP | Completado |
| Pruebas automatizadas | Completado (79 pruebas) |
| Pantalla de usuarios y roles | Completado |
| Consulta de auditor├¡a | Completado |
| Demo integrada | Completado |

## Documentaci├│n

- [Especificaci├│n del m├│dulo de RRHH](specs/002-rrhh-planilla/spec.md)
- [Plan de implementaci├│n](specs/002-rrhh-planilla/plan.md)
- [Modelo de datos](specs/002-rrhh-planilla/data-model.md)
- [Tareas](specs/002-rrhh-planilla/tasks.md)
- [Inicio r├ípido](specs/002-rrhh-planilla/quickstart.md)
- [M├│dulo base ERP](specs/001-erp-base-module/spec.md)

## Equipo

| Integrante |
|---|
| ├üngel Gidi |
| Jos├® Sell├ín |
| Lucas Lemarie |
| Benjam├¡n (valdechito) |
| Ricardo Cuevas |
| Vicente Morales |

## Cronograma

| Hito | Plazo | Entregable |
|---|---|---|
| Borrador del repositorio | 20 de octubre | Modelo ER y plan inicial. |
| Especificaci├│n funcional | Fin de octubre | Historias de usuario y criterios de aceptaci├│n. |
| Tareas t├®cnicas | Principios de noviembre | `tasks.md` con tareas at├│micas. |
| Construcci├│n del MVP | Mediados de noviembre | C├│digo funcional con datos de demo. |
| Entrega final | Semana del 30 de noviembre | Demo de 5 minutos y repositorio final. |

## Privacidad y datos sensibles

- El salario base, los datos bancarios y las liquidaciones solo son visibles para RRHH, N├│mina y el propio empleado.
- Las ausencias m├®dicas se registran por tipo y d├¡as, sin diagn├│sticos cl├¡nicos.
- Los cambios de salario, banco, rol y reapertura de n├│mina generan auditor├¡a.
- Los datos de demo se almacenan localmente en el navegador y se pueden restablecer.

## Flujo de trabajo

- Trabajar sobre `main` o sobre la rama de la funcionalidad acordada, sin crear ramas paralelas fuera de Speckit.
- Un commit por incremento revisable, con mensaje `HUxx: descripci├│n breve`.
- Actualizar primero el `spec.md` cuando cambie el alcance y luego regenerar las tareas.
- No considerar una tarea terminada sin sus pruebas y sin revisar regresiones.

## Uso acad├®mico

Proyecto desarrollado para el curso **Modelaci├│n de Sistemas 2026-2** de la Universidad de Concepci├│n, dictado por el profesor **Juan Caros**. Su alcance es acad├®mico y no representa un sistema de n├│mina listo para producci├│n.
