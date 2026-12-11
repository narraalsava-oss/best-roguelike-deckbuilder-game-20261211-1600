// input.js — mouse + keyboard. Render registers clickable regions each
// frame (ui.buttons); a click hits the topmost region under the cursor.
export function attachInput(canvas, ui, onAction, onKey) {
  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    ui.mouse = toGame(event);
    ui.hoverCard = -1;
    for (let i = ui.buttons.length - 1; i >= 0; i--) {
      const b = ui.buttons[i];
      if (b.action === 'card' || b.action === 'draft') {
        if (ui.mouse.x >= b.x && ui.mouse.x <= b.x + b.w
          && ui.mouse.y >= b.y && ui.mouse.y <= b.y + b.h) {
          ui.hoverCard = b.index;
          break;
        }
      }
    }
    canvas.style.cursor = ui.hoverCard >= 0 ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (event) => {
    const point = toGame(event);
    for (let i = ui.buttons.length - 1; i >= 0; i--) {
      const b = ui.buttons[i];
      if (point.x >= b.x && point.x <= b.x + b.w
        && point.y >= b.y && point.y <= b.y + b.h) {
        onAction(b);
        return;
      }
    }
  });
  window.addEventListener('keydown', (event) => {
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
    onKey(event.key);
  });
}
