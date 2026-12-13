// Mouse + keyboard input: one delegated click handler, one key handler.
export function bindInput(root, dispatch) {
  root.addEventListener('click', ev => {
    const el = ev.target.closest('[data-action]');
    if (el) dispatch(el.dataset.action, el.dataset.arg, ev);
  });
  window.addEventListener('keydown', ev => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '9') dispatch('key-card', Number(k) - 1, ev);
    else if (k === 'e' || k === ' ') { ev.preventDefault(); dispatch('end-turn', null, ev); }
    else if (k === 'enter') dispatch('key-enter', null, ev);
    else if (k === 'escape') dispatch('key-escape', null, ev);
    else if (k === 'm') dispatch('mute', null, ev);
    else if (k === 'd') dispatch('view-deck', null, ev);
  });
}
