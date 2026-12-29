  // 3.2 · La carta va en el dedo: se coloca sobre la mesa, se tira hacia ella o se cambia de lugar en la mano.
  // Del mazo también se puede arrastrar (o tocar) para robar. La carta que se ve es una copia: la mesa puede cambiar debajo sin que se caiga.
  const arrastre = { hubo: false };
  const centroDe = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  // Qué se lanzaría al soltar esta carta: con las que ya estaban elegidas, o ella sola
  function jugadaCon(v, id) {
    if (v.turno !== v.yo || v.fase === 'fin') return null;
    const MD = M.MODOS[v.modo], s = G.sel, L = (MD.combos || v.dobles) && s.length ? (s.indexOf(id) >= 0 ? [s.slice()] : s.length < (MD.ataque ? 3 : 2) ? [s.concat(id), [id]] : [[id]]) : [[id]];
    return L.find(ids => seleccionValida(v, ids)) || null;
  }
  function coger(e) {
    arrastre.hubo = false;
    if (lleva || e.button > 0 || pantalla !== 'mesa' || !G || G.cubierto || $('#capa') || !e.target.closest) return;
    const c = e.target.closest('.mano .c[data-id]'), t = c ? null : e.target.closest('.mazo .toma'); if (!c && !t) return;
    lleva = { ptr: e.pointerId, el: c || t.parentNode, id: c ? +c.dataset.id : null, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, h: [[e.timeStamp, e.clientX, e.clientY]], dedo: e.pointerType !== 'mouse' };
  }
  function levantar() {
    const a = lleva, v = vistaActual(), juntas = a.id != null && G.sel.length > 1 && G.sel.indexOf(a.id) >= 0 ? G.sel.slice() : [a.id];
    const w = a.el.offsetWidth, h = a.el.offsetHeight, q = centroDe(a.el.getBoundingClientRect());
    a.w = w; a.h1 = h; a.dx = q.x - a.x0; a.dy = q.y - a.y0; a.cx = q.x; a.cy = q.y; a.giro = 0; a.k = 1; a.ids = juntas;
    a.jug = a.id == null ? null : jugadaCon(v, a.id); a.e = a.id == null ? 'caos' : v.mano.find(c => c.id === a.id).e;
    const d = document.createElement('div'); d.className = 'lleva'; d.style.cssText = 'width:' + w + 'px;height:' + h + 'px;margin:' + -h / 2 + 'px 0 0 ' + -w / 2 + 'px';
    const ocho = { ocho: !!M.MODOS[v.modo].ataque };
    d.innerHTML = a.id == null ? A.reverso(PR.equipado('reverso')) : juntas.map((id, k) => '<span style="transform:rotate(' + (k - (juntas.length - 1) / 2) * 13 + 'deg) translateX(' + (k - (juntas.length - 1) / 2) * 34 + '%)">' + A.carta(v.mano.find(c => c.id === id).e, '', ocho) + '</span>').join('');
    a.clon = d; document.body.appendChild(d);
    if (a.id != null) juntas.forEach(id => { const c = document.querySelector('.mano .c[data-id="' + id + '"]'); if (c) c.classList.add('hueco'); });
    a.mesa = $('.tablero').getBoundingClientRect(); a.abajo = $('.mano').getBoundingClientRect();
    E.calma(60000); SND.levanta(); a.raf = requestAnimationFrame(seguir);
  }
  const enMesa = (a, x, y) => { const r = a.mesa, m = 26; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
  const enMano = (a, y) => y > a.abajo.top - 26;
  function seguir() {
    const a = lleva; if (!a || !a.clon) return;
    // El dedo no tapa la carta: sube un poco. Se inclina hacia donde la llevan.
    a.dx *= .8; const alto = a.dedo ? -a.h1 * .42 : 0; a.dy += (alto - a.dy) * .2;
    const nx = a.x + a.dx, ny = a.y + a.dy, vx = nx - a.cx; a.cx = nx; a.cy = ny;
    a.giro += (Math.max(-16, Math.min(16, vx * 1.1)) - a.giro) * .18; a.k += (1.12 - a.k) * .25;
    a.clon.style.transform = 'translate3d(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px,0) rotate(' + a.giro.toFixed(2) + 'deg) scale(' + a.k.toFixed(3) + ')';
    if (a.id != null) {
      if (Math.abs(vx) > 1) E.sigue(nx, ny, A.COLOR[a.e]);
      const sobre = enMesa(a, nx, ny), t = $('.tablero');
      if (t && sobre !== a.sobre) { a.sobre = sobre; t.classList.toggle('recibe', sobre && !!a.jug); t.classList.toggle('niega', sobre && !a.jug); if (sobre && a.jug) SND.toque(); }
      if (!sobre && a.ids.length === 1 && enMano(a, ny)) acomodar(a, nx, ny);
    }
    a.raf = requestAnimationFrame(seguir);
  }
  // Cambiar de lugar en la mano: las vecinas se corren para hacerle campo
  function acomodar(a, x, y) {
    const m = $('.mano'), yo = m && m.querySelector('.hueco'); if (!yo || performance.now() < (a.quieta || 0)) return;
    const L = [...m.children], caja = L.map(c => ({ x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 })), r = m.getBoundingClientRect(), o = m.offsetParent === m ? { left: 0, top: 0 } : m.offsetParent.getBoundingClientRect();
    let k = 0, d = 1e9; caja.forEach((q, i) => { const z = Math.hypot(q.x + o.left - x, (q.y + o.top - y) * (r.height > a.h1 * 1.9 ? 1 : .1)); if (z < d) { d = z; k = i; } });
    const de = L.indexOf(yo); if (k === de) return;
    m.insertBefore(yo, k > de ? L[k].nextSibling : L[k]); a.movio = true; a.quieta = performance.now() + 120;
    if (!AJ.quieto) L.forEach((c, i) => { if (c === yo) return; const dx = caja[i].x - (c.offsetLeft + c.offsetWidth / 2), dy = caja[i].y - (c.offsetTop + c.offsetHeight / 2); if (dx || dy) c.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); });
    SND.toque();
  }
  // Fin del arrastre. callado = la pantalla cambió debajo: solo se recoge
  function soltarCarta(callado) {
    const a = lleva; lleva = null; if (!a || !a.clon) return a;
    cancelAnimationFrame(a.raf); E.calma(0);
    const t = $('.tablero'); if (t) t.classList.remove('recibe', 'niega');
    if (callado) { a.clon.remove(); document.querySelectorAll('.mano .hueco').forEach(c => c.classList.remove('hueco')); }
    return a;
  }
  // La carta vuelve a su puesto
  function devolver(a, mal) {
    const h = document.querySelector('.mano .hueco') || a.el, r = h.isConnected ? centroDe(h.getBoundingClientRect()) : { x: a.x0, y: a.y0 };
    const fin = () => { a.clon.remove(); document.querySelectorAll('.mano .hueco').forEach(c => c.classList.remove('hueco')); };
    const g = G; if (AJ.quieto) fin();
    else a.clon.animate([{ transform: a.clon.style.transform }, { transform: 'translate3d(' + r.x + 'px,' + r.y + 'px,0) rotate(' + (mal ? -5 : 0) + 'deg) scale(1)' }], { duration: mal ? 260 : 170, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }).onfinish = fin;
    if (G === g) pintarMesaSegura();
  }
  document.addEventListener('pointerdown', coger);
  document.addEventListener('pointermove', e => {
    const a = lleva; if (!a || e.pointerId !== a.ptr) return;
    a.x = e.clientX; a.y = e.clientY; a.h.push([e.timeStamp, a.x, a.y]); if (a.h.length > 12) a.h.shift();
    if (!a.clon && Math.hypot(a.x - a.x0, a.y - a.y0) > 9) { if (!a.el.isConnected) { lleva = null; return; } arrastre.hubo = true; levantar(); }
  }, { passive: true });
  function soltar(e) {
    if (!lleva || e.pointerId !== lleva.ptr) return;
    const a = soltarCarta(); if (!a.clon) return;
    setTimeout(() => { arrastre.hubo = false; }, 60);
    if (e.type !== 'pointerup' || !G || pantalla !== 'mesa') { devolver(a); return; }
    // Fuerza del tiro: lo que recorrió el dedo en la última décima de segundo (en un celular lento hay pocos puntos: sirve el anterior)
    const u = a.h[a.h.length - 1], p = a.h.find(q => q !== u && u[0] - q[0] < 100) || (a.h.length > 1 && u[0] - a.h[a.h.length - 2][0] < 260 ? a.h[a.h.length - 2] : u), dt = Math.max(16, u[0] - p[0]), quieto = e.timeStamp - u[0] > 120, vx = quieto ? 0 : (u[1] - p[1]) / dt, vy = quieto ? 0 : (u[2] - p[2]) / dt, vel = Math.hypot(vx, vy);
    // Manda dónde se soltó el dedo: en un celular atascado la carta que se ve puede venir atrás
    a.x = e.clientX; a.y = e.clientY; let cae = enMesa(a, a.cx, a.cy) || enMesa(a, a.x, a.y);
    if (!cae && vel > .45) for (let k = 60; k <= 420; k += 40) if (enMesa(a, a.cx + vx * k, a.cy + vy * k) || enMesa(a, a.x + vx * k, a.y + vy * k)) { cae = true; break; }
    const v = vistaActual();
    if (a.id == null) { // del mazo a la mano
      const r = v.acciones && v.acciones.find(x => x.t === 'robar'); a.clon.remove();
      const z = centroDe(a.abajo), dx = a.x - a.x0, dy = a.y - a.y0;
      if (r && Math.hypot(dx, dy) > 50 && dx * (z.x - a.x0) + dy * (z.y - a.y0) > 0) jugadorActua({ t: 'robar', n: r.n }); return;
    }
    if (a.movio) { const m = $('.mano'); G.orden = { k: v.np + ':' + v.yo, ids: [...m.children].map(c => +c.dataset.id) }; }
    // Si la carta sirve y ya iba para la mesa, basta soltarla fuera de la mano: no hay que apuntar
    const q = centroDe(a.mesa), lx = q.x - a.x0, ly = q.y - a.y0, va = ((a.x - a.x0) * lx + (a.y - a.y0) * ly) / (lx * lx + ly * ly || 1), o = a.abajo, fuera = a.y < o.top || a.y > o.bottom || a.x < o.left || a.x > o.right;
    const ids = (cae || (va > .3 && fuera)) && v.mano.some(c => c.id === a.id) ? jugadaCon(v, a.id) : null;
    if (ids) {
      const m = centroDe(a.mesa), lejos = Math.hypot(m.x - a.cx, m.y - a.cy), w = a.w * a.k;
      a.clon.remove();
      jugadorActua({ t: 'jugar', ids }, { left: a.cx - w / 2, top: a.cy - a.h1 * a.k / 2, width: w, height: a.h1 * a.k, giro: a.giro, tv: Math.round(Math.max(150, Math.min(420, lejos / Math.max(vel, .8)))) });
      if (vel > 1.4) SND.lanza(); return;
    }
    if (!cae) { devolver(a); return; }
    const c = v.mano.find(x => x.id === a.id), MD = M.MODOS[v.modo];
    if (v.turno !== v.yo || v.fase === 'fin') aviso('Espera tu turno');
    else if (c && MD.combos && v.acciones.some(x => x.t === 'jugar' && x.ids.length > 1 && x.ids.some(id => (v.mano.find(q => q.id === id) || {}).e === c.e))) {
      if (G.sel.indexOf(a.id) < 0) { if (G.sel.length >= (MD.ataque ? 3 : 2)) G.sel.shift(); G.sel.push(a.id); } // queda elegida: falta otra para la mezcla
      SND.toque(); devolver(a); return;
    } else if (c) { SND.error(); aviso(Nom(c.e) + ' no vence a ' + nombreJugada(v.mesa[v.mesa.length - 1])); }
    devolver(a, true);
  }
  document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
  // El juego no es una página: sin menú de «copiar imagen» ni zoom de dos dedos
  document.addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA|A)$/.test(e.target.tagName)) e.preventDefault(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  // Bordes de la pantalla (muesca, esquinas, barra de gestos): en Android los dice la app; en la web, el navegador
  window.NexusBordes = (t, r, b, l) => { const s = document.documentElement.style; [['--st', t], ['--sr', r], ['--sb', b], ['--sl', l]].forEach(x => s.setProperty(x[0], (+x[1] || 0) + 'px')); medir(); };
  // Pantallas bajitas: el inicio cabe completo sin deslizar
  function medir() { const s = getComputedStyle(document.documentElement), q = k => parseFloat(s.getPropertyValue(k)) || 0; document.body.classList.toggle('bajita', innerHeight - q('--st') - q('--sb') < 610); }
  addEventListener('resize', medir);
  // Teclado (computador): 1–9 elige carta, Enter lanza, R roba, P pasa, Espacio salta la espera
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#capa')) window.NexusAtras(); else if (!capaFija()) cerrarCapa(); return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || pantalla !== 'mesa' || !G || $('#capa')) return;
    const toca = q => { const b = document.querySelector(q); if (b && !b.disabled) { b.click(); e.preventDefault(); } };
    if (/^[1-9]$/.test(e.key)) toca('.mano .c:nth-child(' + e.key + ')');
    else if (e.key === 'Enter' && !e.target.closest('button')) toca('.acc [data-a="lanzar"]');
    else if (/^r$/i.test(e.key)) toca('.acc [data-a="robar"]'); else if (/^p$/i.test(e.key)) toca('.acc [data-a="pasar"]');
    else if (e.key === ' ' && !e.target.closest('button') && G.salta) { G.salta(); e.preventDefault(); }
  });
  window.addEventListener('pagehide', guardar);

