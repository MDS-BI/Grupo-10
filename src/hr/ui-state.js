export const SIDEBAR_KEY = 'hr.ui.sidebar';

export function getSidebarPreference() {
  try {
    const value = globalThis.localStorage?.getItem(SIDEBAR_KEY);
    if (value === 'collapsed' || value === 'expanded') return value;
    return null;
  } catch (error) {
    return null;
  }
}

export function isSidebarCollapsed(fallback = false) {
  const preference = getSidebarPreference();
  if (preference === null) return fallback;
  return preference === 'collapsed';
}

export function saveSidebarCollapsed(collapsed) {
  try {
    globalThis.localStorage?.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded');
  } catch (error) {
    // La preferencia es opcional; si el almacenamiento falla se mantiene el estado en memoria.
  }
}

export function applySidebarState(workspace, collapsed) {
  if (!workspace) return;
  workspace.classList.toggle('sidebar-collapsed', collapsed);
  const toggle = workspace.querySelector('#sidebar-toggle');
  if (toggle) {
    const label = collapsed ? 'Expandir menu lateral' : 'Contraer menu lateral';
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
}

export function toggleSidebar(workspace) {
  if (!workspace) return false;
  const collapsed = !workspace.classList.contains('sidebar-collapsed');
  applySidebarState(workspace, collapsed);
  saveSidebarCollapsed(collapsed);
  return collapsed;
}
