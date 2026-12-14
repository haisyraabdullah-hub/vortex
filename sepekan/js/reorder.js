// Ubah urutan kartu berita: tahan & geser pegangan (nomor) ke atas/bawah, atau panah atas/bawah saat pegangan difokus.
const EDGE = 70, SPEED = 14; // zona & kecepatan gulir otomatis di tepi layar

/**
 * handle: elemen pegangan; card: kartu yang dipindah; canMove() → boleh digeser;
 * onDone() dipanggil setelah urutan DOM berubah.
 */
export function bindReorder(handle, card, canMove, onDone) {
  let drag = null;
  const list = card.parentElement;
  const scroller = () => document.scrollingElement;

  const step = () => {
    if (!drag) return;
    const { y } = drag;
    const dir = y < EDGE ? -1 : y > innerHeight - EDGE ? 1 : 0;
    if (dir) scroller().scrollTop += dir * SPEED;
    follow();
    drag.raf = requestAnimationFrame(step);
  };

  // posisi kartu mengikuti jari; tukar dengan tetangga bila melewati setengah tingginya
  const follow = () => {
    const pageY = drag.y + scroller().scrollTop;
    let dy = pageY - drag.startY;
    const prev = card.previousElementSibling, next = card.nextElementSibling;
    if (next && dy > next.offsetHeight / 2) {
      const shift = next.offsetTop - card.offsetTop + next.offsetHeight - card.offsetHeight; // offsetTop tak terpengaruh transform
      list.insertBefore(next, card);
      drag.startY += shift; drag.moved = true;
    } else if (prev && dy < -prev.offsetHeight / 2) {
      const shift = card.offsetTop - prev.offsetTop;
      list.insertBefore(card, prev);
      drag.startY -= shift; drag.moved = true;
    }
    dy = pageY - drag.startY;
    card.style.transform = `translateY(${dy}px)`;
  };

  handle.addEventListener('pointerdown', e => {
    if (!canMove() || e.button > 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, startY: e.clientY + scroller().scrollTop, moved: false };
    card.classList.add('dragging');
    list.classList.add('sorting');
    drag.raf = requestAnimationFrame(step);
  });
  handle.addEventListener('pointermove', e => { if (drag) drag.y = e.clientY; });
  const end = () => {
    if (!drag) return;
    cancelAnimationFrame(drag.raf);
    const moved = drag.moved;
    drag = null;
    card.style.transform = '';
    card.classList.remove('dragging');
    list.classList.remove('sorting');
    if (moved) onDone();
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);

  handle.addEventListener('keydown', e => {
    if (!canMove() || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const sib = e.key === 'ArrowUp' ? card.previousElementSibling : card.nextElementSibling;
    if (!sib) return;
    list.insertBefore(card, e.key === 'ArrowUp' ? sib : sib.nextElementSibling);
    handle.focus();
    onDone();
  });
}
