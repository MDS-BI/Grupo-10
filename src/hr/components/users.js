import { changeRole, listUsers, ROLE_LABELS, ROLES } from '../auth.js';
import { escapeHtml } from '../utils.js';
import { badge, card, pageHeader, showFeedback, table, toast } from './ui.js';

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({
  value: role,
  label: ROLE_LABELS[role]
}));

export function render(container, ctx) {
  const users = listUsers();

  container.innerHTML = `
    ${pageHeader('Usuarios y roles', 'Administración de los perfiles demo y de sus permisos.')}
    <div id="user-feedback" class="feedback-slot" role="alert"></div>
    ${card(
      'Usuarios del sistema',
      table(
        [
          {
            label: 'Usuario',
            render: (user) => `
              <strong>${escapeHtml(user.nombre)}</strong>
              <br /><small>${escapeHtml(user.correo_electronico)}</small>
            `
          },
          {
            label: 'Colaborador',
            render: (user) => escapeHtml(String(user.empleado_id ?? '—'))
          },
          {
            label: 'Rol actual',
            render: (user) => badge(ROLE_LABELS[user.rol] || user.rol, 'info')
          },
          {
            label: 'Asignar rol',
            render: (user) => `
              <div class="inline-actions">
                <select class="role-select" data-role-select="${user.usuario_id}" aria-label="Rol de ${escapeHtml(user.nombre)}">
                  ${ROLE_OPTIONS.map(
                    (option) => `
                      <option value="${option.value}" ${option.value === user.rol ? 'selected' : ''}>
                        ${escapeHtml(option.label)}
                      </option>`
                  ).join('')}
                </select>
                <button type="button" class="btn btn-small btn-primary" data-save-role="${user.usuario_id}">
                  Guardar
                </button>
              </div>
            `
          }
        ],
        users,
        'No hay usuarios demo disponibles.'
      ),
      { actions: `<span class="count-pill">${users.length}</span>` }
    )}
  `;

  const feedbackSlot = container.querySelector('#user-feedback');

  container.querySelectorAll('[data-save-role]').forEach((button) => {
    button.addEventListener('click', () => {
      const usuarioId = button.dataset.saveRole;
      const select = container.querySelector(`[data-role-select="${usuarioId}"]`);
      const newRole = select?.value;
      const user = users.find((item) => String(item.usuario_id) === String(usuarioId));
      const outcome = changeRole(usuarioId, newRole, ctx.user);

      if (!outcome.ok) {
        showFeedback(feedbackSlot, outcome.reason);
        return;
      }

      ctx.refresh();
      const refreshedSlot = globalThis.document?.querySelector('#user-feedback');
      showFeedback(
        refreshedSlot,
        `Rol de ${user?.nombre || 'usuario'} actualizado a ${ROLE_LABELS[newRole]}.`,
        'success'
      );
      toast('Rol actualizado.');
    });
  });
}
