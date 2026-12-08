/* ============================================================
   CONFIGURACIÓN DEL REGALO  💗
   Aquí puedes cambiar fotos, textos y música sin tocar el resto.
   ============================================================ */
window.REGALO = {
  nombre: "Barbi",

  /* ---- FOTOS ----
     Para reemplazarlas: sustituye los archivos img/foto1.jpg y img/foto2.jpg
     (o cambia las rutas "src" de abajo).
     "posicion" controla qué parte de la foto se ve dentro del marco
     (por ejemplo "50% 30%" = centrado y un poco hacia arriba). */
  fotos: [
    {
      src: "img/foto1.jpg",
      alt: "Barbi sonriendo con sus lentes",
      posicion: "50% 30%",
      leyenda: "Tu mirada, tu esencia ✨"
    },
    {
      src: "img/foto2.jpg",
      alt: "Barbi con un vestido rojo brillante",
      posicion: "50% 15%",
      leyenda: "Siempre brillando 🌹"
    }
  ],

  /* ---- MÚSICA ----
     Por defecto suena una cajita de música instrumental (Cumpleaños feliz)
     generada en el navegador. Si prefieres tu propia canción,
     pon el archivo en la carpeta audio/ y escribe su ruta aquí,
     por ejemplo: "audio/cancion.mp3" */
  musicaArchivo: "",

  /* ---- MENSAJE ---- */
  titulo: "¡Feliz cumpleaños, Barbi! 💗",
  mensaje: [
    "Hoy es un día especial porque celebramos la vida de una persona increíble. Quiero desearte muchísima felicidad, que nunca te falten motivos para sonreír y que cada uno de tus sueños encuentre el camino para hacerse realidad.",
    "Espero que esta nueva etapa de tu vida venga llena de momentos inolvidables, personas bonitas, nuevas aventuras y muchísimas bendiciones.",
    "Nunca olvides lo valiosa y especial que eres. Sigue siendo esa persona única, con esa esencia que te hace diferente. Mereces cosas preciosas, días maravillosos y todo lo bonito que la vida pueda ofrecerte.",
    "Gracias por ser una linda persona. Espero que hoy sonrías muchísimo y que guardes este pequeño detalle como un recuerdo especial."
  ],
  despedida: "¡Disfruta muchísimo tu día, Barbi! 🎂🌷💗",

  fraseFinal: "Un pequeño detalle para una persona especial. Nunca dejes de brillar, Barbi. 💗"
};
