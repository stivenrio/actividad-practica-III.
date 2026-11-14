// Evento 1: al hacer clic en una clase, muestra cuál seleccionaste.
document.querySelectorAll("td").forEach((celda) => {
  celda.addEventListener("click", () => {
    document.getElementById("mensaje").textContent =
      "Seleccionaste la clase: " + celda.textContent;
  });
});

// Evento 2: al hacer doble clic en el título, cambia su color.
document.getElementById("titulo").addEventListener("dblclick", (evento) => {
  evento.currentTarget.style.color =
    evento.currentTarget.style.color === "crimson" ? "#174ea6" : "crimson";
});

// Evento 3: al pasar el mouse por una clase, muestra una indicación.
document.querySelectorAll("td").forEach((celda) => {
  celda.addEventListener("mouseover", () => {
    document.getElementById("mensaje").textContent =
      "Estás mirando: " + celda.textContent;
  });
});

// Evento 4: al retirar el mouse de una clase, cambia el mensaje.
document.querySelectorAll("td").forEach((celda) => {
  celda.addEventListener("mouseout", () => {
    document.getElementById("mensaje").textContent =
      "Haz clic en una clase para ver un mensaje.";
  });
});

// Evento 5: el botón muestra un saludo.
document.getElementById("saludo").addEventListener("click", () => {
  alert("¡Hola! Este es mi horario semanal.");
});

// Los botones de la galería cargan imágenes en el iframe.
document.querySelectorAll(".imagen-btn").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.getElementById("visor").src = boton.dataset.imagen;
  });
});
