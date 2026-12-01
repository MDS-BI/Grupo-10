# Modelo Entidad-Relación (MER): Módulo de Recursos Humanos y Planilla

**Asignatura:** Modelación de Sistemas 2026-2 — Universidad de Concepción  
**Módulo:** 1. Recursos Humanos y Planilla (`HR / Payroll`)  
**Fuente:** Diagrama oficial del equipo (`modelo-entidadrelacion.png`) — 14 entidades  
**Compatibilidad:** modelo de datos oficial del ERP base (documentación del curso)

---

## 1. Diagrama Entidad-Relación (Mermaid ERD)

Este código reproduce el diagrama oficial con las mismas 14 entidades, nombres de atributos y relaciones, y añade un conjunto mínimo de campos marcados con `†` para soportar las reglas de saldo de permisos, vigencia de beneficios, RUT único, datos bancarios y validación de horas extras (HU3, HU5, HU9 y HU10). Las 14 entidades se mantienen y se agrega la tabla de apoyo `SOLICITUDES_BANCARIAS`.

> **Para regenerar la imagen:** pega este bloque en [mermaid.live](https://mermaid.live) y descarga en PNG/SVG.

```mermaid
erDiagram
    DEPARTAMENTOS ||--o{ EMPLEADOS : "agrupa"
    DEPARTAMENTOS ||--o| EMPLEADOS : "liderado por (jefe_departamento_id)"
    CARGOS ||--o{ EMPLEADOS : "asigna cargo"
    EMPLEADOS ||--o{ EMPLEADOS : "supervisa (supervisor_id)"
    EMPLEADOS ||--o{ CONTRATOS_EMPLEADO : "posee"
    EMPLEADOS ||--o{ BENEFICIOS_EMPLEADO : "inscrito en"
    BENEFICIOS ||--o{ BENEFICIOS_EMPLEADO : "asociado a"
    EMPLEADOS ||--o{ REGISTROS_ASISTENCIA : "registra"
    EMPLEADOS ||--o{ SOLICITUDES_PERMISO : "solicita"
    EMPLEADOS ||--o{ SOLICITUDES_PERMISO : "aprueba (aprobado_por)"
    TIPOS_PERMISO ||--o{ SOLICITUDES_PERMISO : "clasifica"
    EMPLEADOS ||--o{ LIQUIDACIONES : "recibe"
    PERIODOS_NOMINA ||--o{ LIQUIDACIONES : "genera"
    LIQUIDACIONES ||--o{ DETALLES_LIQUIDACION : "desglosa"
    CONCEPTOS_NOMINA ||--o{ DETALLES_LIQUIDACION : "aplica concepto"
    EMPLEADOS ||--o{ EVALUACIONES_DESEMPENO : "es evaluado"
    EMPLEADOS ||--o{ EVALUACIONES_DESEMPENO : "evalua (evaluador_id)"

    DEPARTAMENTOS {
        int departamento_id PK
        int empresa_id FK
        varchar nombre_departamento
        int jefe_departamento_id FK "nullable circular"
        int dotacion_minima "default 1 †"
    }

    CARGOS {
        int cargo_id PK
        varchar nombre_cargo
        varchar nivel_grado
    }

    EMPLEADOS {
        int empleado_id PK
        varchar rut "unique"
        int departamento_id FK
        int cargo_id FK
        int supervisor_id FK "self"
        varchar nombres
        varchar apellidos
        varchar correo_electronico
        varchar telefono "nullable"
        varchar direccion "nullable"
        date fecha_contratacion
        varchar estado_laboral
        varchar banco "nullable"
        varchar numero_cuenta "nullable"
    }

    CONTRATOS_EMPLEADO {
        int contrato_id PK
        int empleado_id FK
        varchar tipo_contrato
        date fecha_inicio
        date fecha_fin
        decimal salario_base
        varchar codigo_moneda
    }

    BENEFICIOS {
        int beneficio_id PK
        varchar nombre_beneficio
        varchar proveedor
        decimal costo
        varchar estado "activo o inactivo †"
    }

    BENEFICIOS_EMPLEADO {
        int beneficio_empleado_id PK
        int empleado_id FK
        int beneficio_id FK
        date fecha_inscripcion
        varchar estado "activo o finalizado †"
        date fecha_fin "nullable †"
    }

    REGISTROS_ASISTENCIA {
        int asistencia_id PK
        int empleado_id FK
        date fecha_laboral
        datetime hora_entrada
        datetime hora_salida
        decimal horas_trabajadas
        decimal horas_extras "†"
        varchar estado_validacion "pendiente, aprobado, rechazado †"
        decimal horas_extras_aprobadas "nullable †"
        int aprobado_por FK "nullable †"
        date fecha_aprobacion "nullable †"
    }

    TIPOS_PERMISO {
        int tipo_permiso_id PK
        varchar nombre_tipo_permiso
        boolean es_remunerado
        int dias_anuales "nullable †"
    }

    SOLICITUDES_PERMISO {
        int solicitud_permiso_id PK
        int empleado_id FK
        int tipo_permiso_id FK
        int aprobado_por FK
        date fecha_inicio
        date fecha_fin
        int dias_solicitados "†"
        varchar estado
        text comentario "nullable †"
        date fecha_solicitud "†"
        date fecha_resolucion "nullable †"
    }

    PERIODOS_NOMINA {
        int periodo_nomina_id PK
        int empresa_id FK
        date inicio_periodo
        date fin_periodo
        date fecha_ejecucion
        varchar estado
    }

    CONCEPTOS_NOMINA {
        int concepto_id PK
        varchar nombre_concepto
        varchar tipo_concepto "haber o deduccion"
    }

    LIQUIDACIONES {
        int liquidacion_id PK
        int periodo_nomina_id FK
        int empleado_id FK
        decimal total_haberes
        decimal sueldo_liquido
    }

    DETALLES_LIQUIDACION {
        int detalle_liquidacion_id PK
        int liquidacion_id FK
        int concepto_id FK
        decimal monto
    }

    EVALUACIONES_DESEMPENO {
        int evaluacion_id PK
        int empleado_id FK
        int evaluador_id FK
        date fecha_evaluacion
        decimal calificacion
        text comentarios
    }

    EMPLEADOS ||--o{ SOLICITUDES_BANCARIAS : "solicita cambio"

    SOLICITUDES_BANCARIAS {
        int solicitud_banco_id PK
        int empleado_id FK
        varchar banco
        varchar numero_cuenta
        varchar estado "pendiente, aprobada, rechazada †"
        date fecha_solicitud "†"
        int revisado_por FK "nullable †"
    }
```

> **Tabla de apoyo:** `SOLICITUDES_BANCARIAS` no forma parte de las 14 entidades oficiales; registra el historial de cambios bancarios que requieren validación de RRHH.

---

## 2. Diccionario de Datos (14 entidades oficiales + tablas de apoyo)

| # | Entidad | Campo (tipo) | Descripción |
|---|---|---|---|
| 1 | **DEPARTAMENTOS** | `departamento_id` (int, PK) | Identificador del área organizacional. |
| | | `empresa_id` (int, FK) | Empresa propietaria → `companies.company_id`. |
| | | `nombre_departamento` (varchar) | Nombre del área (Ventas, Producción, TI…). |
| | | `jefe_departamento_id` (int, FK, nullable) | Empleado que lidera el área → `EMPLEADOS.empleado_id` (referencia circular). |
| | | `dotacion_minima` (int, default 1) † | Personal mínimo que debe quedar cubierto al aprobar ausencias. |
| 2 | **CARGOS** | `cargo_id` (int, PK) | Identificador del puesto. |
| | | `nombre_cargo` (varchar) | Denominación del cargo. |
| | | `nivel_grado` (varchar) | Banda jerárquica/salarial (Junior, Senior, Jefatura). |
| 3 | **EMPLEADOS** | `empleado_id` (int, PK) | Identificador del colaborador. |
| | | `rut` (varchar, unique) | Identificador legal único del colaborador. |
| | | `departamento_id` (int, FK) | Área a la que pertenece. |
| | | `cargo_id` (int, FK) | Cargo que ocupa. |
| | | `supervisor_id` (int, FK self) | Supervisor directo (auto-referencia). |
| | | `nombres` / `apellidos` (varchar) | Nombre completo. |
| | | `correo_electronico` (varchar) | Correo institucional. |
| | | `telefono` (varchar, nullable) | Teléfono de contacto. |
| | | `direccion` (varchar, nullable) | Dirección particular. |
| | | `fecha_contratacion` (date) | Fecha de ingreso. |
| | | `estado_laboral` (varchar) | Activo / con licencia / desvinculado. |
| | | `banco` (varchar, nullable) | Banco donde recibe el pago. |
| | | `numero_cuenta` (varchar, nullable) | Cuenta bancaria para el depósito del sueldo. |
| 4 | **CONTRATOS_EMPLEADO** | `contrato_id` (int, PK) | Identificador del contrato. |
| | | `empleado_id` (int, FK) | Trabajador contratado. |
| | | `tipo_contrato` (varchar) | Indefinido / plazo fijo / honorarios. |
| | | `fecha_inicio` / `fecha_fin` (date) | Vigencia del contrato. |
| | | `salario_base` (decimal) | **Remuneración pactada (dato confidencial).** |
| | | `codigo_moneda` (varchar, FK) → `currencies.currency_code` | Moneda de pago. |
| 5 | **BENEFICIOS** | `beneficio_id` (int, PK) | Identificador del beneficio. |
| | | `nombre_beneficio` (varchar) | Seguro complementario, bono colación, etc. |
| | | `proveedor` (varchar) | Entidad externa que lo presta. |
| | | `costo` (decimal) | Costo mensual del beneficio. |
| | | `estado` (varchar) † | `activo` o `inactivo`; un beneficio inactivo no admite inscripciones. |
| 6 | **BENEFICIOS_EMPLEADO** | `beneficio_empleado_id` (int, PK) | Identificador de la inscripción. |
| | | `empleado_id` (int, FK) | Empleado suscrito. |
| | | `beneficio_id` (int, FK) | Beneficio asignado. |
| | | `fecha_inscripcion` (date) | Inicio de la afiliación. |
| | | `estado` (varchar) † | `activo` o `finalizado`. |
| | | `fecha_fin` (date, nullable) † | Fecha de término de la inscripción finalizada. |
| 7 | **REGISTROS_ASISTENCIA** | `asistencia_id` (int, PK) | Identificador de la marcación. |
| | | `empleado_id` (int, FK) | Trabajador que marcó. |
| | | `fecha_laboral` (date) | Día de la jornada. |
| | | `hora_entrada` / `hora_salida` (datetime) | Marcas de ingreso y salida. |
| | | `horas_trabajadas` (decimal) | Horas efectivas (base para horas extras). |
| | | `horas_extras` (decimal) † | Horas extras calculadas a partir de la jornada. |
| | | `estado_validacion` (varchar) † | `pendiente`, `aprobado` o `rechazado` por la jefatura directa. |
| | | `horas_extras_aprobadas` (decimal, nullable) † | Horas extras autorizadas; solo se consolidan en nómina si el estado es `aprobado`. |
| | | `aprobado_por` (int, FK, nullable) † | Jefatura que validó la asistencia y las horas extras. |
| | | `fecha_aprobacion` (date, nullable) † | Fecha de validación de la asistencia. |
| 8 | **TIPOS_PERMISO** | `tipo_permiso_id` (int, PK) | Identificador del tipo de ausencia. |
| | | `nombre_tipo_permiso` (varchar) | Vacaciones, licencia médica, permiso administrativo. |
| | | `es_remunerado` (boolean) | Si el día se paga o se descuenta. |
| | | `dias_anuales` (int, nullable) † | Derecho anual de días; si es nulo, el tipo no consume saldo (p. ej. licencia médica). |
| 9 | **SOLICITUDES_PERMISO** | `solicitud_permiso_id` (int, PK) | Identificador de la solicitud. |
| | | `empleado_id` (int, FK) | Solicitante. |
| | | `tipo_permiso_id` (int, FK) | Motivo tipificado. |
| | | `aprobado_por` (int, FK) | Jefatura que visó. |
| | | `fecha_inicio` / `fecha_fin` (date) | Período solicitado. |
| | | `dias_solicitados` (int) † | Días hábiles solicitados; base del descuento de saldo. |
| | | `estado` (varchar) | Pendiente / aprobada / rechazada. |
| | | `comentario` (text, nullable) † | Motivo de aprobación o rechazo visible para el empleado. |
| | | `fecha_solicitud` (date) † | Fecha de envío de la solicitud. |
| | | `fecha_resolucion` (date, nullable) † | Fecha de aprobación o rechazo. |
| 10 | **PERIODOS_NOMINA** | `periodo_nomina_id` (int, PK) | Identificador de la corrida mensual. |
| | | `empresa_id` (int, FK) → `companies` | Empresa que paga. |
| | | `inicio_periodo` / `fin_periodo` (date) | Mes computado. |
| | | `fecha_ejecucion` (date) | Fecha de cierre y pago. |
| | | `estado` (varchar) | Borrador / calculado / aprobado / cerrado. |
| 11 | **CONCEPTOS_NOMINA** | `concepto_id` (int, PK) | Identificador del concepto. |
| | | `nombre_concepto` (varchar) | Sueldo base, horas extras, AFP, salud, impuesto. |
| | | `tipo_concepto` (varchar) | `haber` o `deduccion`. |
| 12 | **LIQUIDACIONES** | `liquidacion_id` (int, PK) | Identificador de la liquidación. |
| | | `periodo_nomina_id` (int, FK) | Corrida de nómina a la que pertenece. |
| | | `empleado_id` (int, FK) | Trabajador liquidado. |
| | | `total_haberes` (decimal) | Suma bruta de ingresos. |
| | | `sueldo_liquido` (decimal) | Neto a transferir. |
| 13 | **DETALLES_LIQUIDACION** | `detalle_liquidacion_id` (int, PK) | Identificador del renglón. |
| | | `liquidacion_id` (int, FK) | Liquidación dueña. |
| | | `concepto_id` (int, FK) | Concepto aplicado. |
| | | `monto` (decimal) | Monto de ese concepto. |
| 14 | **EVALUACIONES_DESEMPENO** | `evaluacion_id` (int, PK) | Identificador de la evaluación. |
| | | `empleado_id` (int, FK) | Colaborador evaluado. |
| | | `evaluador_id` (int, FK) | Jefatura que evalúa. |
| | | `fecha_evaluacion` (date) | Fecha de la evaluación. |
| | | `calificacion` (decimal) | Puntaje objetivo (1.00 – 5.00). |
| | | `comentarios` (text) | Retroalimentación. |

### Tabla de apoyo: SOLICITUDES_BANCARIAS

| Entidad | Campo (tipo) | Descripción |
|---|---|---|
| **SOLICITUDES_BANCARIAS** | `solicitud_banco_id` (int, PK) | Identificador de la solicitud de cambio bancario. |
| | `empleado_id` (int, FK) | Colaborador que solicita el cambio. |
| | `banco` (varchar) | Banco propuesto. |
| | `numero_cuenta` (varchar) | Cuenta bancaria propuesta. |
| | `estado` (varchar) | `pendiente`, `aprobada` o `rechazada`. |
| | `fecha_solicitud` (date) | Fecha de envío de la solicitud. |
| | `revisado_por` (int, FK, nullable) | Usuario de RRHH que resolvió la solicitud. |

---

## 3. Compatibilidad con la Estructura Base del ERP

Las 14 entidades se integran con el resto del ERP mediante 3 familias de enlaces:

| Origen (módulo RRHH) | Destino (ERP base) | Propósito |
|---|---|---|
| `DEPARTAMENTOS.empresa_id` | `companies.company_id` | Estructura organizacional multi-empresa. |
| `PERIODOS_NOMINA.empresa_id` | `companies.company_id` | Cada corrida de nómina pertenece a una razón social. |
| `CONTRATOS_EMPLEADO.codigo_moneda` | `currencies.currency_code` | Sueldos en CLP, USD o UF. |
| `DEPARTAMENTOS.departamento_id` | `cost_centers.department_id` (Finanzas) | Imputación del gasto de personal a presupuestos. |
| `PERIODOS_NOMINA.periodo_nomina_id` | `journal_entries.source_reference_id` (`source_module='payroll'`) | Asiento contable automático al cerrar la nómina. |
| `EMPLEADOS.empleado_id` | `sales_orders.employee_id` / `purchase_orders.employee_id` / `quality_inspections.inspector_id` / `customers.assigned_employee_id` | Maestro transversal de personal para todos los módulos. |

---

## 4. Trazabilidad con las Historias de Usuario

| Historia | Entidades principales | Propósito |
|---|---|---|
| HU1 — Departamentos | `DEPARTAMENTOS`, `EMPLEADOS` | Estructura organizacional y jefe de área. |
| HU2 — Cargos | `CARGOS`, `EMPLEADOS`, `CONTRATOS_EMPLEADO` | Catálogo de puestos y niveles de grado. |
| HU3 — Datos personales | `EMPLEADOS` | Autoservicio de contacto y datos bancarios. |
| HU4 — Altas y contratos | `EMPLEADOS`, `CONTRATOS_EMPLEADO`, `CARGOS`, `DEPARTAMENTOS` | Ingreso de personal y formalización contractual. |
| HU5 — Permisos | `TIPOS_PERMISO`, `SOLICITUDES_PERMISO`, `EMPLEADOS` | Solicitud, aprobación y saldo de ausencias. |
| HU6 — Asistencia | `REGISTROS_ASISTENCIA`, `EMPLEADOS` | Marcaciones diarias y horas trabajadas. |
| HU7 — Nómina | `PERIODOS_NOMINA`, `CONCEPTOS_NOMINA`, `LIQUIDACIONES`, `DETALLES_LIQUIDACION`, `CONTRATOS_EMPLEADO` | Cálculo y consulta de liquidaciones. |
| HU8 — RBAC | `EMPLEADOS` (usuario/rol), tablas de auditoría | Control de acceso y confidencialidad. |
| HU9 — Horas extras | `REGISTROS_ASISTENCIA`, `CONCEPTOS_NOMINA`, `DETALLES_LIQUIDACION` | Validación de horas extras antes de nómina. |
| HU10 — Beneficios | `BENEFICIOS`, `BENEFICIOS_EMPLEADO`, `EMPLEADOS` | Catálogo e inscripción de beneficios. |
| HU11 — Evaluaciones | `EVALUACIONES_DESEMPENO`, `EMPLEADOS` | Evaluación periódica de subordinados directos. |
| HU12 — Auditoría | tabla de auditoría, `USUARIOS` | Consulta de acciones sensibles y cambios de rol. |
| HU13 — Navegación (shell) | Sin entidad de negocio; preferencia de interfaz `hr.ui.sidebar` en `localStorage` | Menú lateral retráctil y acceso a "Mi perfil" en la barra superior. |

> **Nota de alcance**: HU13 es una mejora de interfaz. No agrega ni modifica entidades del modelo; solo persiste el estado contraído/expandido del menú como preferencia local (`hr.ui.sidebar`), separada de las 14 tablas oficiales y de las tablas de apoyo.

---

## 5. Reglas de Integridad y Validación

- Un `DEPARTAMENTOS.departamento_id` no puede eliminarse si tiene `EMPLEADOS` activos asociados.
- Un `CARGOS.cargo_id` no puede eliminarse si está referenciado por un `CONTRATOS_EMPLEADO` vigente.
- `EMPLEADOS.rut` es obligatorio y único; `EMPLEADOS.supervisor_id` debe referenciar a otro empleado de la misma empresa y no puede generar ciclos.
- `SOLICITUDES_BANCARIAS` registra cada cambio de banco/cuenta con estado `pendiente`, `aprobada` o `rechazada`; no puede existir más de una solicitud pendiente por empleado.
- `CONTRATOS_EMPLEADO.fecha_fin` debe ser igual o posterior a `fecha_inicio`; `salario_base` debe ser mayor que cero.
- Un empleado no puede tener dos contratos vigentes superpuestos.
- `REGISTROS_ASISTENCIA` es único por (`empleado_id`, `fecha_laboral`) y `hora_salida` debe ser posterior a `hora_entrada`.
- `REGISTROS_ASISTENCIA.estado_validacion` pasa de `pendiente` a `aprobado`/`rechazado` solo por la jefatura directa; `horas_extras_aprobadas` solo se consolida en nómina cuando el estado es `aprobado` y no puede aprobarse dos veces.
- `SOLICITUDES_PERMISO.fecha_fin` debe ser igual o posterior a `fecha_inicio`; no se permiten solicitudes superpuestas para el mismo empleado.
- `SOLICITUDES_PERMISO.dias_solicitados` no puede superar el saldo derivado de `TIPOS_PERMISO.dias_anuales` menos los días ya aprobados en el año. Si `dias_anuales` es nulo, la solicitud no consume saldo.
- `DEPARTAMENTOS.dotacion_minima` es configurable (por defecto 1) y no puede ser superada por ausencias aprobadas simultáneas del área.
- Una jefatura no puede aprobar (`aprobado_por`) su propia solicitud; debe resolverla su jefatura o RRHH.
- Todo rechazo debe registrar `comentario` y `fecha_resolucion`; solo las solicitudes aprobadas descuentan saldo.
- `LIQUIDACIONES` es única por (`periodo_nomina_id`, `empleado_id`) y requiere un contrato vigente en el período.
- `DETALLES_LIQUIDACION.monto` se clasifica como haber o deducción según `CONCEPTOS_NOMINA.tipo_concepto`.
- `BENEFICIOS_EMPLEADO` está activa cuando `estado = 'activo'` y `fecha_fin` es nula; no se permiten dos inscripciones activas del mismo empleado en el mismo beneficio ni inscripciones en un beneficio con `estado = 'inactivo'`.
- Un `BENEFICIOS` con inscripciones activas no puede eliminarse ni desactivarse; una vez finalizadas, se desactiva para conservar el historial y no se elimina si tiene inscripciones históricas.
- El costo consolidado de beneficios por colaborador y período usa `BENEFICIOS.costo` vigente.
- `EVALUACIONES_DESEMPENO.calificacion` debe estar entre 1.00 y 5.00; el evaluador debe ser jefe directo del evaluado.
- Los registros históricos de nómina, contratos y evaluaciones no se eliminan; se conservan para auditoría.
- Los cambios de salario, datos bancarios, roles y reapertura de períodos generan un registro de auditoría.
