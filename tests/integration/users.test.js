import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bootApp } from '../helpers/hr.js';

function setRole(usuarioId, rol) {
  const select = document.querySelector(`[data-role-select="${usuarioId}"]`);
  select.value = rol;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  document.querySelector(`[data-save-role="${usuarioId}"]`).click();
}

describe('HU8 - administracion de usuarios y roles', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  test('el administrador ve la pantalla de usuarios y roles', async () => {
    const { app } = await bootApp('admin_rrhh');
    expect(document.querySelector('#nav-usuarios')).toBeTruthy();
    app.navigate('usuarios');
    expect(document.querySelector('#user-feedback')).toBeTruthy();
    expect(document.querySelector('#main-content').textContent).toContain('Ana Torres');
    expect(document.querySelector('[data-save-role="4"]')).toBeTruthy();
  });

  test('cambia el rol de un usuario, actualiza la tabla y registra auditoria', async () => {
    const { app, storage } = await bootApp('admin_rrhh');
    app.navigate('usuarios');
    setRole(4, 'jefatura');

    expect(storage.loadCollection('usuarios').find((user) => user.usuario_id === 4).rol).toBe('jefatura');
    expect(document.querySelector('#user-feedback').textContent).toContain('Jefatura / Supervisor');
    expect(
      storage.loadCollection('auditoria').some((entry) => entry.accion === 'Cambio de rol')
    ).toBe(true);
  });

  test('el rol asignado se aplica en el siguiente inicio de sesion', async () => {
    const { app } = await bootApp('admin_rrhh');
    app.navigate('usuarios');
    setRole(4, 'jefatura');

    document.querySelector('#logout-button').click();
    document.querySelector('[data-login="4"]').click();
    expect(document.querySelector('#nav-permisos')).toBeTruthy();
    expect(document.querySelector('#nav-papeletas')).toBeNull();
  });

  test('los roles no administradores no acceden a la pantalla', async () => {
    const { app } = await bootApp('empleado');
    expect(document.querySelector('#nav-usuarios')).toBeNull();
    app.navigate('usuarios');
    const content = document.querySelector('#main-content').textContent;
    expect(content).toContain('Hola, Javiera');
    expect(content).not.toContain('Usuarios y roles');
  });
});
