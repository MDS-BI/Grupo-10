import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  KEYS,
  addItem,
  clearAll,
  ensureSeed,
  findById,
  loadCollection,
  resetSeed,
  updateItem
} from '../../src/hr/storage.js';
import {
  benefitHasActiveEnrollments,
  benefitHasEnrollments,
  canDeleteEmployee,
  createsSupervisionCycle,
  permissionBalance,
  staffingConflict,
  validateAttendance,
  validateContract,
  validateDepartment,
  validateEmployee,
  validateEnrollment,
  validateEvaluation,
  validatePermissionRequest
} from '../../src/hr/rules.js';
import { reopenPeriod, runPayroll } from '../../src/hr/payroll.js';
import { canAccessModule, canViewSalary, login } from '../../src/hr/auth.js';
import { formatCLP } from '../../src/hr/utils.js';
import { bootApp } from '../helpers/hr.js';

// Cobertura de los "Casos Limite" listados en
// specs/002-rrhh-planilla/spec.md (seccion "Casos Limite").

async function bootNewEmployee(overrides = {}) {
  return addItem('empleados', {
    departamento_id: 1,
    cargo_id: 1,
    supervisor_id: null,
    nombres: 'Caso',
    apellidos: 'Limite',
    rut: '11.111.111-1',
    correo_electronico: 'caso.limite@empresa.cl',
    fecha_contratacion: '2026-11-01',
    estado_laboral: 'Activo',
    telefono: '',
    direccion: '',
    banco: '',
    numero_cuenta: '',
    ...overrides
  });
}

describe('Casos limite del spec 002 - RRHH y Planilla', () => {
  beforeEach(() => {
    vi.resetModules();
    clearAll();
    resetSeed();
  });

  describe('Organizacion y personal', () => {
    test('departamento con un codigo ya existente se rechaza', () => {
      const outcome = validateDepartment(
        { nombre_departamento: 'Nueva area', codigo_departamento: 'rrhh' },
        { departments: loadCollection('departamentos') }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.codigo_departamento).toContain('codigo');
    });

    test('empleado sin supervisor asignado es valido', () => {
      const outcome = validateEmployee(
        {
          nombres: 'Sin',
          apellidos: 'Jefe',
          rut: '99.999.999-9',
          correo_electronico: 'sin.jefe@empresa.cl',
          fecha_contratacion: '2026-11-01',
          estado_laboral: 'Activo',
          departamento_id: 1,
          cargo_id: 1,
          supervisor_id: null
        },
        {
          employees: loadCollection('empleados'),
          departments: loadCollection('departamentos'),
          positions: loadCollection('cargos')
        }
      );

      expect(outcome.valid).toBe(true);
      expect(outcome.errors.supervisor_id).toBeUndefined();
    });

    test('impide autosupervision y ciclos de supervision', () => {
      const employees = loadCollection('empleados');
      const departments = loadCollection('departamentos');
      const positions = loadCollection('cargos');
      const ana = employees.find((employee) => employee.empleado_id === 1);

      const self = validateEmployee(
        { ...ana, supervisor_id: 1 },
        { employees, departments, positions, editingId: 1 }
      );
      expect(self.errors.supervisor_id).toContain('propio supervisor');

      // El empleado 4 depende del 1; asignar al 1 el supervisor 4 cerraria el ciclo.
      expect(createsSupervisionCycle('1', '4', employees)).toBe(true);
      const cycle = validateEmployee(
        { ...ana, supervisor_id: 4 },
        { employees, departments, positions, editingId: 1 }
      );
      expect(cycle.errors.supervisor_id).toContain('ciclo');
    });
  });

  describe('Cargos', () => {
    test('no elimina un cargo asignado a un contrato vigente', async () => {
      const { app, storage } = await bootApp('admin_rrhh');
      app.navigate('cargos');

      // El cargo 3 (Ingeniero de Software) tiene contratos vigentes.
      document.querySelector('[data-delete="3"]').click();

      expect(
        storage.loadCollection('cargos').some((position) => position.cargo_id === 3)
      ).toBe(true);
      expect(document.querySelector('#position-delete-note').textContent).toContain(
        'contratos vigentes'
      );
    });
  });

  describe('Contratos', () => {
    test('dos contratos vigentes superpuestos se rechazan', () => {
      const outcome = validateContract(
        {
          empleado_id: 1,
          tipo_contrato: 'Indefinido',
          fecha_inicio: '2026-10-01',
          fecha_fin: null,
          salario_base: 3600000,
          codigo_moneda: 'CLP'
        },
        { contracts: loadCollection('contratos'), employees: loadCollection('empleados') }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.empleado_id).toContain('superpuesto');
    });

    test('contrato Plazo fijo sin fecha de termino: comportamiento actual (no se exige)', async () => {
      const employee = await bootNewEmployee();
      const outcome = validateContract(
        {
          empleado_id: employee.empleado_id,
          tipo_contrato: 'Plazo fijo',
          fecha_inicio: '2026-12-01',
          fecha_fin: null,
          salario_base: 1000000,
          codigo_moneda: 'CLP'
        },
        { contracts: loadCollection('contratos'), employees: loadCollection('empleados') }
      );

      // Brecha conocida: la spec plantea el caso, pero hoy no se exige fecha de
      // termino para "Plazo fijo"; se documenta el comportamiento vigente.
      expect(outcome.valid).toBe(true);
      expect(outcome.errors.fecha_fin).toBeUndefined();
    });
  });

  describe('Permisos', () => {
    test('solicitud que supera el saldo disponible se rechaza', () => {
      const types = [
        {
          tipo_permiso_id: 1,
          nombre_tipo_permiso: 'Vacaciones',
          es_remunerado: true,
          dias_anuales: 2
        }
      ];
      const outcome = validatePermissionRequest(
        {
          empleado_id: 10,
          tipo_permiso_id: 1,
          fecha_inicio: '2026-12-01',
          fecha_fin: '2026-12-05'
        },
        { requests: [], types }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.fecha_fin).toContain('Saldo insuficiente');
    });

    test('tipo de permiso sin derecho anual se acepta y no consume saldo', () => {
      const type = {
        tipo_permiso_id: 9,
        nombre_tipo_permiso: 'Licencia sin saldo',
        es_remunerado: true,
        dias_anuales: null
      };
      const outcome = validatePermissionRequest(
        {
          empleado_id: 10,
          tipo_permiso_id: 9,
          fecha_inicio: '2026-12-01',
          fecha_fin: '2026-12-30'
        },
        { requests: [], types: [type] }
      );

      expect(outcome.valid).toBe(true);
      const balance = permissionBalance(10, type, 2026, { requests: [] });
      expect(balance.hasAllowance).toBe(false);
      expect(balance.balance).toBeNull();
    });

    test('dos solicitudes superpuestas del mismo empleado se bloquean', () => {
      const requests = [
        {
          solicitud_permiso_id: 2,
          empleado_id: 10,
          tipo_permiso_id: 1,
          fecha_inicio: '2026-12-01',
          fecha_fin: '2026-12-03',
          estado: 'Pendiente'
        }
      ];
      const types = [
        {
          tipo_permiso_id: 1,
          nombre_tipo_permiso: 'Vacaciones',
          es_remunerado: true,
          dias_anuales: 15
        }
      ];
      const outcome = validatePermissionRequest(
        {
          empleado_id: 10,
          tipo_permiso_id: 1,
          fecha_inicio: '2026-12-02',
          fecha_fin: '2026-12-04'
        },
        { requests, types }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.fecha_inicio).toContain('periodo');
    });

    test('dotacion minima no configurada se asume como 1', () => {
      const employees = [
        { empleado_id: 900, departamento_id: 800, estado_laboral: 'Activo', supervisor_id: null }
      ];
      const departments = [{ departamento_id: 800 }];
      const request = {
        solicitud_permiso_id: 1,
        empleado_id: 900,
        fecha_inicio: '2026-12-01',
        fecha_fin: '2026-12-02'
      };

      const result = staffingConflict(request, { employees, requests: [], departments });
      expect(result.conflict).toBe(true);
      expect(result.reason).toContain('al menos 1');
    });

    test('la jefatura no puede aprobar su propia solicitud (no aparece en su bandeja)', async () => {
      const { app, storage } = await bootApp('jefatura');
      // Gonzalo (empleado 7) crea su propia solicitud.
      const own = storage.addItem('solicitudesPermiso', {
        empleado_id: 7,
        tipo_permiso_id: 1,
        aprobado_por: null,
        fecha_inicio: '2026-12-01',
        fecha_fin: '2026-12-02',
        estado: 'Pendiente',
        comentario: 'Solicitud de la propia jefatura',
        fecha_solicitud: '2026-11-01'
      });

      app.navigate('permisos');

      expect(document.querySelector(`[data-approve="${own.solicitud_permiso_id}"]`)).toBeNull();
      const stored = storage
        .loadCollection('solicitudesPermiso')
        .find((request) => request.solicitud_permiso_id === own.solicitud_permiso_id);
      expect(stored.estado).toBe('Pendiente');
    });
  });

  describe('Asistencia', () => {
    test('registrar asistencia de una fecha futura se rechaza', () => {
      const outcome = validateAttendance(
        {
          empleado_id: 1,
          fecha_laboral: '2999-01-01',
          hora_entrada: '08:00',
          hora_salida: '17:00'
        },
        { records: loadCollection('asistencia'), employees: loadCollection('empleados') }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.fecha_laboral).toContain('futura');
    });

    test('hora de salida anterior a la de entrada se rechaza', () => {
      const outcome = validateAttendance(
        {
          empleado_id: 1,
          fecha_laboral: '2026-10-08',
          hora_entrada: '18:00',
          hora_salida: '09:00'
        },
        { records: loadCollection('asistencia'), employees: loadCollection('empleados') }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.hora_salida).toContain('posterior a la hora de entrada');
    });
  });

  describe('Nomina', () => {
    test('nomina de un periodo sin colaboradores elegibles no genera liquidaciones', () => {
      const period = addItem('periodosNomina', {
        empresa_id: 1,
        inicio_periodo: '2020-01-01',
        fin_periodo: '2020-01-31',
        fecha_ejecucion: null,
        estado: 'Borrador'
      });

      const result = runPayroll(period.periodo_nomina_id, { nombre: 'Test', rol: 'nomina' });

      expect(result.ok).toBe(true);
      expect(result.empty).toBe(true);
      expect(result.created).toBe(0);
      expect(
        loadCollection('liquidaciones').filter(
          (liquidation) =>
            String(liquidation.periodo_nomina_id) === String(period.periodo_nomina_id)
        )
      ).toHaveLength(0);
    });

    test('reabrir un periodo cerrado permite volver a calcular la nomina', () => {
      const actor = { nombre: 'Test', rol: 'nomina' };

      const blocked = runPayroll(1, actor);
      expect(blocked.ok).toBe(false);
      expect(blocked.reason).toContain('cerrado');

      const reopen = reopenPeriod(1, actor);
      expect(reopen.ok).toBe(true);
      expect(findById('periodosNomina', 1).estado).toBe('Borrador');

      const recalculated = runPayroll(1, actor);
      expect(recalculated.ok).toBe(true);
      expect(recalculated.created).toBeGreaterThan(0);
      expect(loadCollection('liquidaciones').length).toBeGreaterThan(0);
    });
  });

  describe('Seguridad y roles', () => {
    test('un usuario sin rol no puede iniciar sesion ni acceder por URL', () => {
      const user = addItem('usuarios', {
        empleado_id: 2,
        nombre: 'Sin Rol',
        correo_electronico: 'sin.rol@empresa.cl',
        rol: null,
        activo: true
      });

      const outcome = login(user.usuario_id);
      expect(outcome.ok).toBe(false);
      expect(outcome.reason).toContain('rol');

      ['departamentos', 'nomina', 'papeletas', 'auditoria'].forEach((moduleId) => {
        expect(canAccessModule(moduleId, { rol: null })).toBe(false);
        expect(canAccessModule(moduleId, {})).toBe(false);
      });
    });

    test('la jefatura no puede ver el sueldo base de un subordinado', () => {
      const supervisor = { rol: 'jefatura', empleado_id: 7 };
      expect(canViewSalary(supervisor, 10)).toBe(false);
      expect(canViewSalary(supervisor, 7)).toBe(false);

      expect(canViewSalary({ rol: 'empleado', empleado_id: 10 }, 10)).toBe(true);
      expect(canViewSalary({ rol: 'empleado', empleado_id: 10 }, 3)).toBe(false);
      expect(canViewSalary({ rol: 'admin_rrhh' }, 3)).toBe(true);
    });
  });

  describe('Integridad de personal', () => {
    test('no elimina un empleado con liquidaciones historicas', async () => {
      const employee = await bootNewEmployee({ rut: '22.222.222-2', correo_electronico: 'con.nomina@empresa.cl' });
      addItem('liquidaciones', {
        periodo_nomina_id: 1,
        empleado_id: employee.empleado_id,
        total_haberes: 1000000,
        total_deducciones: 170000,
        sueldo_liquido: 830000,
        fecha_calculo: '2026-09-30T00:00:00.000Z'
      });

      const check = canDeleteEmployee(employee.empleado_id, {
        contracts: loadCollection('contratos'),
        liquidations: loadCollection('liquidaciones'),
        evaluations: loadCollection('evaluaciones')
      });

      expect(check.allowed).toBe(false);
      expect(check.reason).toContain('liquidaciones');
    });
  });

  describe('Beneficios', () => {
    test('no permite inscribir en un beneficio con inscripcion activa', () => {
      const outcome = validateEnrollment(
        { empleado_id: 10, beneficio_id: 2, fecha_inscripcion: '2026-11-01' },
        {
          enrollments: loadCollection('beneficiosEmpleado'),
          employees: loadCollection('empleados'),
          benefits: loadCollection('beneficios')
        }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.beneficio_id).toContain('inscripcion activa');
    });

    test('no permite inscribir en un beneficio inactivo', () => {
      const inactive = addItem('beneficios', {
        nombre_beneficio: 'Beneficio inactivo',
        proveedor: 'Proveedor X',
        costo: 1000,
        estado: 'inactivo'
      });

      const outcome = validateEnrollment(
        { empleado_id: 9, beneficio_id: inactive.beneficio_id, fecha_inscripcion: '2026-11-01' },
        {
          enrollments: loadCollection('beneficiosEmpleado'),
          employees: loadCollection('empleados'),
          benefits: loadCollection('beneficios')
        }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.beneficio_id).toContain('no esta vigente');
    });

    test('al finalizar la inscripcion el beneficio con historial no se puede eliminar', () => {
      const enrollments = loadCollection('beneficiosEmpleado');
      expect(benefitHasActiveEnrollments(3, enrollments)).toBe(true);

      // El beneficio 3 solo tiene la inscripcion 5 (activa) que finalizamos.
      updateItem('beneficiosEmpleado', 5, { estado: 'finalizada' });
      const after = loadCollection('beneficiosEmpleado');

      expect(benefitHasActiveEnrollments(3, after)).toBe(false);
      expect(benefitHasEnrollments(3, after)).toBe(true);
    });

    test('actualizar el costo con inscripciones activas no altera las inscripciones', async () => {
      const { app, storage } = await bootApp('admin_rrhh');
      const before = storage.loadCollection('beneficiosEmpleado');
      storage.updateItem('beneficios', 1, { costo: 50000 });

      app.navigate('beneficios');
      const content = document.querySelector('#main-content').textContent;

      expect(content).toContain(formatCLP(50000));
      const stored = storage.loadCollection('beneficiosEmpleado');
      expect(stored).toHaveLength(before.length);
      expect(stored.find((item) => item.beneficio_empleado_id === 1).estado).toBe('activa');
    });
  });

  describe('Desempeno', () => {
    test('no se puede evaluar a un colaborador que no es subordinado directo', () => {
      const outcome = validateEvaluation(
        {
          empleado_id: 9,
          fecha_evaluacion: '2026-11-01',
          calificacion: 4.0,
          comentarios: 'No es subordinado directo del evaluador.'
        },
        { employees: loadCollection('empleados'), evaluatorId: 7 }
      );

      expect(outcome.valid).toBe(false);
      expect(outcome.errors.empleado_id).toContain('subordinados directos');
    });
  });

  describe('Datos locales', () => {
    test('tolera localStorage corrupto e incompleto', () => {
      localStorage.setItem(KEYS.departamentos, '{no-json');
      expect(loadCollection('departamentos')).toEqual([]);

      localStorage.removeItem(KEYS.cargos);
      ensureSeed();
      expect(loadCollection('cargos').length).toBeGreaterThan(0);
    });
  });
});
