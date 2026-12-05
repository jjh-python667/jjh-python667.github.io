// Book canvas interaction bindings are scoped to a single renderer.
export function bindBookPointerEvents(canvas, listeners) {
  const controller = new AbortController();
  for (const [event, listener] of Object.entries(listeners)) {
    canvas.addEventListener(event, listener, { signal: controller.signal });
  }
  return () => controller.abort();
}

export function updateBookPointer(pointer, canvas, event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}
