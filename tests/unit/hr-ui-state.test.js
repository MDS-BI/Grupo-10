import { beforeEach, describe, expect, test } from 'vitest';
import {
  SIDEBAR_KEY,
  applySidebarState,
  getSidebarPreference,
  isSidebarCollapsed,
  saveSidebarCollapsed,
  toggleSidebar
} from '../../src/hr/ui-state.js';

describe('preferencia del menu lateral', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  test('sin preferencia el menu inicia expandido', () => {
    expect(getSidebarPreference()).toBeNull();
    expect(isSidebarCollapsed()).toBe(false);
    expect(isSidebarCollapsed(true)).toBe(true);
  });

  test('guarda y lee el estado contraido y expandido', () => {
    saveSidebarCollapsed(true);
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('collapsed');
    expect(isSidebarCollapsed()).toBe(true);

    saveSidebarCollapsed(false);
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('expanded');
    expect(isSidebarCollapsed()).toBe(false);
  });

  test('tolera un valor de preferencia invalido', () => {
    localStorage.setItem(SIDEBAR_KEY, 'cualquier-cosa');
    expect(getSidebarPreference()).toBeNull();
    expect(isSidebarCollapsed(false)).toBe(false);
  });

  test('aplica el estado al DOM y alterna con persistencia', () => {
    document.body.innerHTML = `
      <div class="workspace">
        <button id="sidebar-toggle" aria-expanded="true"></button>
      </div>
    `;
    const workspace = document.querySelector('.workspace');
    const toggle = document.querySelector('#sidebar-toggle');

    applySidebarState(workspace, true);
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Expandir menu lateral');

    const collapsed = toggleSidebar(workspace);
    expect(collapsed).toBe(false);
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('expanded');
  });
});
