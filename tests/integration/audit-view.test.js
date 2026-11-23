import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bootApp } from '../helpers/hr.js';

describe('HU12 - registro de auditoria', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  test('el administrador consulta los eventos sensibles registrados', async () => {
    const { app, storage } = await bootApp('admin_rrhh');
    storage.addItem('auditoria', {
      usuario: 'Ana Torres',
      rol: 'admin_rrhh',
      accion: 'Cambio de rol',
      entidad: 'usuarios',
      detalle: 'Javiera Nunez -> Jefatura',
      fecha: new Date().toISOString()
    });

    expect(document.querySelector('#nav-auditoria')).toBeTruthy();
    app.navigate('auditoria');
    expect(document.querySelector('#main-content').textContent).toContain('Cambio de rol');
    expect(document.querySelector('#main-content').textContent).toContain('Javiera Nunez');
  });

  test('un empleado no ve la vista de auditoria', async () => {
    const { app } = await bootApp('empleado');
    expect(document.querySelector('#nav-auditoria')).toBeNull();
    app.navigate('auditoria');
    const content = document.querySelector('#main-content').textContent;
    expect(content).toContain('Hola, Javiera');
    expect(content).not.toContain('Eventos registrados');
  });
});
