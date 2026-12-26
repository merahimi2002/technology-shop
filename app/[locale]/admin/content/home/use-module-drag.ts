import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export function useModuleDrag(move: (from: number, to: number) => void) {
  const [position, setPosition] = useState({ drag: -1, target: -1 });
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);
  function begin(e: ReactPointerEvent<HTMLDivElement>, from: number) {
    if (!e.isPrimary || e.button !== 0) return;
    const header = e.currentTarget;
    const list = header.closest('fieldset');
    if (!list || list.disabled) return;
    const cards = Array.from(
      list.querySelectorAll<HTMLElement>('[data-builder-row]'),
    );
    const start = e.clientY;
    let y = start,
      x = e.clientX,
      active = false,
      timer = 0,
      to = from;
    const pointer = e.pointerId;
    function locate() {
      const box = list!.getBoundingClientRect();
      if (
        x < box.left - 12 ||
        x > box.right + 12 ||
        y < box.top - 32 ||
        y > box.bottom + 32
      )
        return -1;
      const slot = cards.findIndex((card, index) => {
        const rect = card.getBoundingClientRect();
        const threshold = index < from ? 0.6 : 0.4;
        return y < rect.top + rect.height * threshold;
      });
      if (slot < 0) return cards.length - 1;
      return slot > from ? slot - 1 : slot;
    }
    function draw() {
      const next = locate();
      if (next !== to) {
        to = next;
        setPosition({ drag: from, target: to });
      }
      header.style.transform =
        'translateY(' + (y - start + list!.scrollTop - initialScroll) + 'px)';
    }
    const initialScroll = list.scrollTop;
    function scroll() {
      const box = list!.getBoundingClientRect();
      const direction = y < box.top + 36 ? -1 : y > box.bottom - 36 ? 1 : 0;
      if (direction && locate() !== -1) {
        list!.scrollTop += direction * 8;
        draw();
      }
      timer = requestAnimationFrame(scroll);
    }
    function track(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      y = event.clientY;
      x = event.clientX;
      if (!active) {
        if (Math.abs(y - start) < 5) return;
        active = true;
        header.setPointerCapture(pointer);
        setPosition({ drag: from, target: from });
        timer = requestAnimationFrame(scroll);
      }
      draw();
    }
    function clear() {
      cancelAnimationFrame(timer);
      header.style.removeProperty('transform');
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('keydown', escape);
      cleanup.current = () => {};
    }
    function cancel() {
      clear();
      if (active) setPosition({ drag: -1, target: -1 });
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') cancel();
    }
    function finish(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      x = event.clientX;
      y = event.clientY;
      const target = locate();
      cancel();
      if (active && target >= 0 && target !== from) move(from, target);
    }
    cleanup.current = clear;
    window.addEventListener('pointermove', track);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    window.addEventListener('keydown', escape);
  }
  return { ...position, begin };
}
