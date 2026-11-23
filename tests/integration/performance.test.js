import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bootApp } from '../helpers/hr.js';

const CANTIDAD = 500;

describe('T083 - rendimiento con 500 empleados y 500 registros de asistencia', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  test('la aplicacion carga empleados y asistencia sin perder funcionalidad', async () => {
    const { app, storage } = await bootApp('admin_rrhh');

    const empleados = Array.from({ length: CANTIDAD }, (_, index) => ({
      empleado_id: 5000 + index,
      nombres: `Empleado${index}`,
      apellidos: 'Rendimiento',
      correo_electronico: `rendimiento${index}@empresa.cl`,
      fecha_contratacion: '2026-01-01',
      estado_laboral: 'Activo',
      departamento_id: 1,
      cargo_id: 1,
      supervisor_id: null,
      telefono: '',
      direccion: ''
    }));
    const asistencia = empleados.map((empleado, index) => ({
      asistencia_id: 9000 + index,
      empleado_id: empleado.empleado_id,
      fecha_laboral: '2026-11-16',
      hora_entrada: '2026-11-16T08:30',
      hora_salida: '2026-11-16T17:30',
      horas_trabajadas: 9,
      horas_extras: 1,
      estado_aprobacion: 'Aprobada',
      aprobado_por: 1
    }));

    storage.saveCollection('empleados', empleados);
    storage.saveCollection('asistencia', asistencia);
    expect(storage.loadCollection('empleados')).toHaveLength(CANTIDAD);
    expect(storage.loadCollection('asistencia')).toHaveLength(CANTIDAD);

    const inicio = Date.now();
    app.navigate('empleados');
    expect(document.querySelectorAll('#main-content .data-table tbody tr').length).toBeGreaterThanOrEqual(CANTIDAD);

    app.navigate('asistencia');
    expect(document.querySelector('#main-content .data-table tbody tr')).toBeTruthy();
    expect(Date.now() - inicio).toBeLessThan(5000);
  });
});
