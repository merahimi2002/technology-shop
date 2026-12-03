'use client';

import {
  useEffect,
  useRef,
  type HTMLAttributes,
  type PointerEvent,
} from 'react';

type Drag = {
  id: number;
  x: number;
  scroll: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  animate: boolean;
  rtl: boolean;
};

export function useHorizontalDrag(
  disabled = false,
  momentum = false,
): HTMLAttributes<HTMLUListElement> {
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const frame = useRef(0);
  const motion = useRef({ position: 0, target: 0 });

  function stopMotion() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => stopMotion, []);

  function animateTo(list: HTMLUListElement, target: number, damping: number) {
    motion.current.target = target;
    if (frame.current) return;
    let previousTime = performance.now();

    function tick(time: number) {
      const state = motion.current;
      const elapsed = Math.max(0, Math.min(time - previousTime, 32));
      previousTime = time;
      state.position +=
        (state.target - state.position) * -Math.expm1(-elapsed / damping);
      if (Math.abs(state.position - state.target) <= 0.5) {
        list.scrollLeft = state.target;
        motion.current.position = state.target;
        frame.current = 0;
        return;
      }
      list.scrollLeft = state.position;
      frame.current = requestAnimationFrame(tick);
    }

    frame.current = requestAnimationFrame(tick);
  }

  function clampScroll(list: HTMLUListElement, position: number, rtl: boolean) {
    const overflow = list.scrollWidth - list.clientWidth;
    return rtl
      ? Math.min(0, Math.max(-overflow, position))
      : Math.max(0, Math.min(overflow, position));
  }

  function finishDrag(event: PointerEvent<HTMLUListElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return {
    onPointerDown(event) {
      stopMotion();
      suppressClick.current = false;
      const list = event.currentTarget;
      if (
        disabled ||
        event.pointerType !== 'mouse' ||
        event.button !== 0 ||
        list.scrollWidth <= list.clientWidth ||
        event.clientY >= list.getBoundingClientRect().top + list.clientHeight
      )
        return;

      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        scroll: list.scrollLeft,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
        animate:
          momentum &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        rtl: getComputedStyle(list).direction === 'rtl',
      };
      motion.current.position = list.scrollLeft;
    },
    onPointerMove(event) {
      const start = drag.current;
      if (!start || start.id !== event.pointerId || !(event.buttons & 1))
        return;
      const delta = event.clientX - start.x;
      const list = event.currentTarget;
      if (!suppressClick.current) {
        if (Math.abs(delta) < 6) return;
        suppressClick.current = true;
        list.dataset.dragging = 'true';
        list.setPointerCapture(event.pointerId);
      }
      if (!start.animate) {
        list.scrollLeft = start.scroll - delta;
        return;
      }
      const elapsed = Math.max(8, event.timeStamp - start.lastTime);
      const velocity = (start.lastX - event.clientX) / elapsed;
      start.velocity +=
        (velocity - start.velocity) * -Math.expm1(-elapsed / 38);
      start.lastX = event.clientX;
      start.lastTime = event.timeStamp;
      animateTo(list, clampScroll(list, start.scroll - delta, start.rtl), 22);
    },
    onPointerUp(event) {
      const start = drag.current;
      if (
        start?.id === event.pointerId &&
        start.animate &&
        suppressClick.current
      ) {
        const list = event.currentTarget;
        const pause = event.timeStamp - start.lastTime;
        const distance =
          pause < 90
            ? Math.max(
                -110,
                Math.min(110, start.velocity * 105 * Math.exp(-pause / 45)),
              )
            : 0;
        const target = clampScroll(
          list,
          motion.current.target + distance,
          start.rtl,
        );
        stopMotion();
        animateTo(list, target, 78);
      }
      finishDrag(event);
    },
    onWheel: stopMotion,
    onKeyDown: stopMotion,
    onPointerCancel: finishDrag,
    onLostPointerCapture: finishDrag,
    onPointerLeave(event) {
      if (!event.currentTarget.hasPointerCapture(event.pointerId))
        finishDrag(event);
    },
    onDragStart(event) {
      event.preventDefault();
    },
    onClickCapture(event) {
      if (event.detail && suppressClick.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    },
  };
}
