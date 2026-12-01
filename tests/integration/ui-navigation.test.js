import { beforeEach, describe, expect, test, vi } from 'vitest';
import { bootApp, reloadApp } from '../helpers/hr.js';
import { SIDEBAR_KEY } from '../../src/hr/ui-state.js';

describe('HU13 - menu lateral retractil y acceso a Mi perfil', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  test('muestra Mi perfil en la barra superior y navega al perfil', async () => {
    const { app } = await bootApp('admin_rrhh');
    const actions = document.querySelector('.topbar-actions');
    const profile = document.querySelector('#profile-button');
    expect(actions.contains(profile)).toBe(true);
    expect(profile.dataset.module).toBe('perfil');

    profile.click();
    expect(document.querySelector('#main-content').textContent).toContain('Mi perfil');
    expect(document.querySelector('#nav-perfil').getAttribute('aria-current')).toBe('page');
  });

  test('contrae y expande el menu actualizando aria y localStorage', async () => {
    await bootApp('admin_rrhh');
    const workspace = document.querySelector('.workspace');
    const toggle = document.querySelector('#sidebar-toggle');

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(false);

    toggle.click();
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe('sidebar-nav');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('collapsed');

    toggle.click();
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('expanded');
  });

  test('restaura el estado contraido tras recargar la aplicacion', async () => {
    await bootApp('admin_rrhh');
    document.querySelector('#sidebar-toggle').click();
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('collapsed');

    await reloadApp();
    expect(document.querySelector('.workspace').classList.contains('sidebar-collapsed')).toBe(true);
    expect(document.querySelector('#sidebar-toggle').getAttribute('aria-expanded')).toBe('false');
  });

  test('permite navegar con el menu contraido sin perder la preferencia', async () => {
    await bootApp('admin_rrhh');
    document.querySelector('#sidebar-toggle').click();

    document.querySelector('#nav-departamentos').click();
    expect(document.querySelector('.workspace').classList.contains('sidebar-collapsed')).toBe(true);
    expect(document.querySelector('#nav-departamentos').getAttribute('aria-current')).toBe('page');
    expect(document.querySelector('#main-content').textContent).toContain('Departamentos');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('collapsed');
  });
});
