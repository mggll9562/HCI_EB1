// =========================================================
// DATOS INICIALES DEL MERCADO
// =========================================================
let productos = [
  { id: 1, nombre: "Palta Hass", precio: 6.5, temporada: "alta" },
  { id: 2, nombre: "Tomate Italiano", precio: 4.2, temporada: "alta" },
  { id: 3, nombre: "Manzana Delicia", precio: 5.8, temporada: "media" },
  { id: 4, nombre: "Fresa Orgánica", precio: 11.5, temporada: "baja" },
  { id: 5, nombre: "Espinaca Fresca", precio: 3.5, temporada: "alta" }
];

let comprobantes = [
  { codigo: "CMP-001", fecha: "10/12/2026", detalle: "Palta Hass (2 kg) + Tomate (1 kg)", total: "S/ 17.20" },
  { codigo: "CMP-002", fecha: "08/12/2026", detalle: "Espinaca (1 kg) + Manzana (1 kg)", total: "S/ 9.30" }
];

const recetasIA = [
  {
    titulo: "Ensalada Tibia de Pollo y Espinaca (10 min)",
    ingredientes: "Pollo, espinaca, limón, palta",
    pasos: "Saltea el pollo 6 min, mezcla con espinaca fresca, añade limón y palta."
  },
  {
    titulo: "Salteado Rápido de Tomate y Huevo (8 min)",
    ingredientes: "Tomate, huevo, cebolla, sal",
    pasos: "Sofríe el tomate 4 min, agrega huevos batidos y revuelve 3 min."
  },
  {
    titulo: "Batido Energético de Manzana y Espinaca (5 min)",
    ingredientes: "Manzana, espinaca, agua fría, limón",
    pasos: "Licúa todos los ingredientes por 45 segundos y sirve al instante."
  }
];

let indiceRecetaIA = 0;
let iaActiva = { seg1: true, seg2: true, seg3: true };

// =========================================================
// NAVEGACIÓN PRINCIPAL (Inicio + 3 Segmentos)
// =========================================================
const subtitulos = {
  inicio: "Inicio — Selecciona un perfil de usuario",
  seg1: "Segmento 1 — Comparación, Sistema Editable y Comprobantes",
  seg2: "Segmento 2 — Personas con Poco Tiempo Libre",
  seg3: "Segmento 3 — Personas con Poca Experiencia Tecnológica"
};

function navegarA(vista) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(`view-${vista}`).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === vista);
  });

  document.getElementById("header-subtitle").textContent = subtitulos[vista];
}

document.querySelectorAll("[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => navegarA(btn.dataset.nav));
});

// =========================================================
// SEGMENTO 1: COMPARACIÓN, SISTEMA EDITABLE Y COMPROBANTES
// =========================================================
function renderSeg1Comparacion() {
  const left = document.getElementById("seg1-box-left");
  const right = document.getElementById("seg1-box-right");

  left.innerHTML = `
    <h3>Precio</h3>
    <div class="box-controls">
      <label for="s1-search">Buscar producto:</label>
      <input type="text" id="s1-search" placeholder="Ej. Palta, Tomate, Manzana..." />
      <label for="s1-max-price">Precio máximo (S/):</label>
      <input type="number" id="s1-max-price" min="1" max="50" value="15" />
    </div>
    <ul id="s1-price-list" class="item-list"></ul>
  `;

  right.innerHTML = `
    <h3>Temporada</h3>
    <div class="box-controls">
      <label for="s1-season">Filtrar por temporada:</label>
      <select id="s1-season">
        <option value="todas">Todas las temporadas</option>
        <option value="alta">Temporada Alta (Más económico)</option>
        <option value="media">Temporada Media</option>
        <option value="baja">Temporada Baja</option>
      </select>
    </div>
    <div id="s1-season-comparison" class="comparison-output"></div>
  `;

  document.getElementById("s1-search").addEventListener("input", actualizarListaSeg1);
  document.getElementById("s1-max-price").addEventListener("input", actualizarListaSeg1);
  document.getElementById("s1-season").addEventListener("change", actualizarListaSeg1);
  actualizarListaSeg1();
}

function actualizarListaSeg1() {
  const texto = document.getElementById("s1-search").value.toLowerCase();
  const maxPrecio = parseFloat(document.getElementById("s1-max-price").value) || 100;
  const temporada = document.getElementById("s1-season").value;

  const filtrados = productos.filter((p) => {
    const okTexto = p.nombre.toLowerCase().includes(texto);
    const okPrecio = p.precio <= maxPrecio;
    const okTemp = temporada === "todas" || p.temporada === temporada;
    return okTexto && okPrecio && okTemp;
  });

  const lista = document.getElementById("s1-price-list");
  lista.innerHTML = filtrados.length
    ? filtrados
        .map(
          (p) =>
            `<li><span><strong>${p.nombre}</strong> (Temp. ${p.temporada})</span><strong>S/ ${p.precio.toFixed(2)}</strong></li>`
        )
        .join("")
    : "<li>No se encontraron productos con esos filtros.</li>";

  const comp = document.getElementById("s1-season-comparison");
  if (filtrados.length) {
    const masBarato = filtrados.reduce((a, b) => (a.precio < b.precio ? a : b));
    comp.innerHTML = `
      <p><strong>Mejor opción por precio de temporada:</strong></p>
      <p>${masBarato.nombre} — <strong>S/ ${masBarato.precio.toFixed(2)}/kg</strong> (Temporada ${masBarato.temporada}).</p>
    `;
  } else {
    comp.innerHTML = "<p>Ajusta los filtros para comparar precios de temporada.</p>";
  }
}

function renderSeg1Editable() {
  const left = document.getElementById("seg1-box-left");
  const right = document.getElementById("seg1-box-right");

  left.innerHTML = `
    <h3>Agregar / Editar Producto</h3>
    <div class="box-controls">
      <label for="edit-nombre">Nombre del producto:</label>
      <input type="text" id="edit-nombre" placeholder="Ej. Limón Sutil" />
      <label for="edit-precio">Precio (S/):</label>
      <input type="number" id="edit-precio" step="0.1" placeholder="Ej. 4.50" />
      <label for="edit-temp">Temporada:</label>
      <select id="edit-temp">
        <option value="alta">Alta</option>
        <option value="media">Media</option>
        <option value="baja">Baja</option>
      </select>
      <button class="btn-accent" id="btn-add-prod">Guardar producto</button>
    </div>
  `;

  right.innerHTML = `
    <h3>Catálogo Editable</h3>
    <ul id="s1-editable-list" class="item-list"></ul>
  `;

  function pintarEditable() {
    const ul = document.getElementById("s1-editable-list");
    ul.innerHTML = productos
      .map(
        (p) => `
      <li>
        <span>${p.nombre} — S/ ${p.precio.toFixed(2)} (${p.temporada})</span>
        <button class="btn-outline" data-del="${p.id}">Eliminar</button>
      </li>`
      )
      .join("");

    ul.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        productos = productos.filter((p) => p.id !== Number(btn.dataset.del));
        pintarEditable();
      });
    });
  }

  document.getElementById("btn-add-prod").addEventListener("click", () => {
    const nombre = document.getElementById("edit-nombre").value.trim();
    const precio = parseFloat(document.getElementById("edit-precio").value);
    const temporada = document.getElementById("edit-temp").value;
    if (!nombre || isNaN(precio)) return;
    productos.push({ id: Date.now(), nombre, precio, temporada });
    document.getElementById("edit-nombre").value = "";
    document.getElementById("edit-precio").value = "";
    pintarEditable();
  });

  pintarEditable();
}

function renderSeg1Comprobantes() {
  const left = document.getElementById("seg1-box-left");
  const right = document.getElementById("seg1-box-right");

  left.innerHTML = `
    <h3>Emitir Comprobante</h3>
    <div class="box-controls">
      <label for="cmp-detalle">Detalle de compra:</label>
      <input type="text" id="cmp-detalle" placeholder="Ej. Palta (1 kg) + Limón (1 kg)" />
      <label for="cmp-total">Monto total (S/):</label>
      <input type="number" id="cmp-total" step="0.1" placeholder="Ej. 11.00" />
      <button class="btn-accent" id="btn-emitir-cmp">Generar comprobante</button>
    </div>
  `;

  right.innerHTML = `
    <h3>Historial de Comprobantes</h3>
    <ul id="s1-cmp-list" class="item-list"></ul>
  `;

  function pintarComprobantes() {
    document.getElementById("s1-cmp-list").innerHTML = comprobantes
      .map((c) => `<li><span><strong>${c.codigo}</strong> (${c.fecha}): ${c.detalle}</span><strong>${c.total}</strong></li>`)
      .join("");
  }

  document.getElementById("btn-emitir-cmp").addEventListener("click", () => {
    const detalle = document.getElementById("cmp-detalle").value.trim();
    const total = parseFloat(document.getElementById("cmp-total").value);
    if (!detalle || isNaN(total)) return;
    comprobantes.unshift({
      codigo: `CMP-00${comprobantes.length + 1}`,
      fecha: "10/12/2026",
      detalle,
      total: `S/ ${total.toFixed(2)}`
    });
    document.getElementById("cmp-detalle").value = "";
    document.getElementById("cmp-total").value = "";
    pintarComprobantes();
  });

  pintarComprobantes();
}

// Pestañas superiores Segmento 1
document.querySelectorAll('[data-seg="1"]').forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll('[data-seg="1"]').forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    if (tab.dataset.tab === "comparacion") renderSeg1Comparacion();
    if (tab.dataset.tab === "editable") renderSeg1Editable();
    if (tab.dataset.tab === "comprobantes") renderSeg1Comprobantes();
  });
});

// Controles IA Segmento 1 (Aceptar / Rechazar / Pausar)
document.getElementById("s1-ia-accept").addEventListener("click", () => {
  const select = document.getElementById("s1-season");
  if (select) {
    select.value = "alta";
    actualizarListaSeg1();
  }
  document.getElementById("s1-ia-msg").innerHTML =
    "🤖 <strong>IA:</strong> Recomendación aceptada. Filtro ajustado a <strong>Temporada Alta</strong> para maximizar tu ahorro.";
});

document.getElementById("s1-ia-reject").addEventListener("click", () => {
  document.getElementById("s1-ia-msg").innerHTML =
    "🤖 <strong>IA:</strong> Recomendación rechazada. Mantienes el control manual de tus filtros.";
});

document.getElementById("s1-ia-pause").addEventListener("click", (e) => {
  iaActiva.seg1 = !iaActiva.seg1;
  e.target.textContent = iaActiva.seg1 ? "Pausar IA" : "Reanudar IA";
  document.getElementById("s1-ia-msg").innerHTML = iaActiva.seg1
    ? "🤖 <strong>IA:</strong> Asistente de comparación reactivado."
    : "⏸️ <strong>IA en pausa:</strong> No se mostrarán sugerencias automáticas hasta que la reactives.";
});

document.getElementById("s1-ia-refresh").addEventListener("click", () => {
  if (!iaActiva.seg1) return;
  document.getElementById("s1-ia-msg").innerHTML =
    "🤖 <strong>IA:</strong> El <em>Tomate Italiano</em> bajó a S/ 4.20/kg esta semana. ¿Deseas priorizar productos de temporada alta?";
});

// =========================================================
// SEGMENTO 2: VOZ, RECETAS AUTOMÁTICAS Y BLOC DE NOTAS
// =========================================================
document.querySelectorAll('[data-seg="2"]').forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll('[data-seg="2"]').forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    if (tab.dataset.tab === "voz") {
      document.getElementById("s2-voice-input").focus();
    } else if (tab.dataset.tab === "recetas") {
      mostrarRecetaSeg2();
    } else if (tab.dataset.tab === "notas") {
      document.getElementById("s2-notepad").focus();
    }
  });
});

document.getElementById("s2-voice-btn").addEventListener("click", () => {
  const status = document.getElementById("s2-voice-status");
  const input = document.getElementById("s2-voice-input");
  status.textContent = "Escuchando...";
  setTimeout(() => {
    input.value = "pollo, espinaca, limón";
    status.textContent = "Dictado completado";
    document.getElementById("s2-voice-results").innerHTML =
      "<li>✅ Detectado: <strong>Pollo, Espinaca, Limón</strong> (Disponibles en Mercado Verde)</li>";
    mostrarRecetaSeg2();
  }, 700);
});

function mostrarRecetaSeg2() {
  const r = recetasIA[indiceRecetaIA];
  document.getElementById("s2-recipe-box").innerHTML = `
    <p><strong>${r.titulo}</strong></p>
    <p><em>Ingredientes:</em> ${r.ingredientes}</p>
    <p><em>Preparación:</em> ${r.pasos}</p>
  `;
}

document.getElementById("s2-save-note").addEventListener("click", () => {
  const texto = document.getElementById("s2-notepad").value.trim();
  if (!texto) return;
  localStorage.setItem("mercado_verde_nota", texto);
  document.getElementById("s2-ia-msg").innerHTML =
    "🤖 <strong>IA:</strong> Tu nota se guardó correctamente en el bloc de notas.";
});

// Controles IA Segmento 2 (Aplicar / Cambiar ingredientes / Descartar)
document.getElementById("s2-ia-apply").addEventListener("click", () => {
  const r = recetasIA[indiceRecetaIA];
  mostrarRecetaSeg2();
  const notepad = document.getElementById("s2-notepad");
  notepad.value = `${notepad.value ? notepad.value + "\n" : ""}Receta: ${r.titulo} (${r.ingredientes})`;
  document.getElementById("s2-ia-msg").innerHTML =
    `🤖 <strong>IA:</strong> Receta <strong>"${r.titulo}"</strong> aplicada y copiada a tu bloc de notas.`;
});

document.getElementById("s2-ia-modify").addEventListener("click", () => {
  indiceRecetaIA = (indiceRecetaIA + 1) % recetasIA.length;
  const r = recetasIA[indiceRecetaIA];
  document.getElementById("s2-ia-msg").innerHTML =
    `🤖 <strong>IA:</strong> Alternativa sugerida: <strong>${r.titulo}</strong> usando <em>${r.ingredientes}</em>. ¿Deseas aplicarla?`;
});

document.getElementById("s2-ia-dismiss").addEventListener("click", () => {
  document.getElementById("s2-ia-msg").innerHTML =
    "🤖 <strong>IA:</strong> Sugerencia descartada. Puedes escribir tus propias notas o buscar otro ingrediente cuando gustes.";
});

document.getElementById("s2-ia-next").addEventListener("click", () => {
  indiceRecetaIA = (indiceRecetaIA + 1) % recetasIA.length;
  const r = recetasIA[indiceRecetaIA];
  document.getElementById("s2-ia-msg").innerHTML =
    `🤖 <strong>IA:</strong> Nueva opción rápida: <strong>${r.titulo}</strong>. ¿La aplico ahora?`;
});

// =========================================================
// SEGMENTO 3: CONFIRMACIÓN, PASOS CON IA Y NOTIFICACIONES/REPORTES
// =========================================================
let pasoActual = 1;
const pasosTexto = {
  1: {
    titulo: "Paso 1 de 3: Elegir producto",
    instruccion: "Selecciona un producto fresco de la lista para añadirlo a tu pedido de forma segura:",
    ia: "Estás en el Paso 1. Elige tu producto en el cuadro izquierdo y presiona el botón amarillo 'Confirmar y avanzar'."
  },
  2: {
    titulo: "Paso 2 de 3: Revisar y confirmar",
    instruccion: "Verifica que el producto elegido sea correcto antes de finalizar tu compra.",
    ia: "Muy bien. Ahora revisa tu selección y presiona 'Confirmar y avanzar' para completar tu pedido."
  },
  3: {
    titulo: "Paso 3 de 3: Pedido confirmado",
    instruccion: "¡Listo! Tu pedido fue registrado correctamente y recibirás una notificación.",
    ia: "¡Excelente trabajo! Completaste todos los pasos sin complicaciones."
  }
};

function actualizarPasoSeg3() {
  const info = pasosTexto[pasoActual];
  document.getElementById("s3-step-indicator").textContent = info.titulo;
  document.getElementById("s3-step-instruction").textContent = info.instruccion;
  if (iaActiva.seg3) {
    document.getElementById("s3-ia-msg").innerHTML = `🤖 <strong>IA:</strong> ${info.ia}`;
  }
}

function agregarNotificacionSeg3(texto) {
  const ul = document.getElementById("s3-notifications-list");
  const li = document.createElement("li");
  li.textContent = `🔔 ${texto}`;
  ul.prepend(li);
}

document.getElementById("s3-confirm-step").addEventListener("click", () => {
  const prod = document.getElementById("s3-product-select").value;
  if (pasoActual < 3) {
    pasoActual++;
    actualizarPasoSeg3();
    agregarNotificacionSeg3(`Paso ${pasoActual - 1} confirmado (${prod}).`);
  } else {
    agregarNotificacionSeg3(`Pedido finalizado: ${prod}.`);
  }
});

document.getElementById("s3-prev-step").addEventListener("click", () => {
  if (pasoActual > 1) {
    pasoActual--;
    actualizarPasoSeg3();
  }
});

document.getElementById("s3-send-report").addEventListener("click", () => {
  const input = document.getElementById("s3-report-input");
  const texto = input.value.trim();
  if (!texto) return;
  agregarNotificacionSeg3(`Reporte enviado: "${texto}"`);
  input.value = "";
});

document.querySelectorAll('[data-seg="3"]').forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll('[data-seg="3"]').forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    if (tab.dataset.tab === "notificaciones") {
      document.getElementById("s3-report-input").focus();
    } else {
      actualizarPasoSeg3();
    }
  });
});

// Controles IA Segmento 3 (Sí, guíame / Repetir explicación / Seguir sin ayuda IA)
document.getElementById("s3-ia-guide").addEventListener("click", () => {
  iaActiva.seg3 = true;
  actualizarPasoSeg3();
});

document.getElementById("s3-ia-repeat").addEventListener("click", () => {
  iaActiva.seg3 = true;
  const info = pasosTexto[pasoActual];
  document.getElementById("s3-ia-msg").innerHTML = `🤖 <strong>IA (Repetición):</strong> ${info.ia}`;
});

document.getElementById("s3-ia-manual").addEventListener("click", () => {
  iaActiva.seg3 = false;
  document.getElementById("s3-ia-msg").innerHTML =
    "🖐️ <strong>Modo manual activo:</strong> La guía de IA está desactivada. Presiona 'Sí, guíame' si la necesitas de nuevo.";
});

// Inicializar Segmento 1 y cargar nota guardada de Segmento 2
renderSeg1Comparacion();
const notaGuardada = localStorage.getItem("mercado_verde_nota");
if (notaGuardada) {
  document.getElementById("s2-notepad").value = notaGuardada;
}
