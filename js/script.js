/*
 * Función asincrónica que realiza una búsqueda de empleados en el servidor.
 * Toma la cadena ingresada por el usuario, la envía mediante una petición
 * POST en formato JSON y finalmente muestra los resultados en una tabla.
 */
async function buscarEmpleado() {
  // 1. Obtener y limpiar el valor de la caja de texto
  const cadena = document.getElementById("cadenaBusqueda").value.trim();

  // Validación: si el usuario no escribe nada, se muestra un aviso
  if (!cadena) {
    document.getElementById("respuesta").innerHTML =
      "Ingresa un nombre para buscar.";
    return; // Se detiene la ejecución para evitar la petición al servidor
  }

  /*
   * Se crea manualmente una Promesa utilizando XMLHttpRequest.
   * Esta promesa realizará una solicitud HTTP POST enviando un JSON
   * con la cadena de búsqueda, y resolverá o rechazará según la respuesta.
   */
  let myPromise = new Promise(function (resolve, reject) {
    let req = new XMLHttpRequest();
    req.open(
      "POST",
      "https://dawcampusjalpa2025.duckdns.org/examen2/api/empleados.php"
    );

    // Indicamos que el cuerpo de la solicitud será JSON
    req.setRequestHeader("Content-Type", "application/json;charset=UTF-8");

    // Evento que se ejecuta cuando llega una respuesta del servidor
    req.onload = function () {
      // Validación de estado HTTP exitoso
      if (req.status >= 200 && req.status < 300) {
        try {
          // Intentar convertir el texto recibido a un objeto JSON
          resolve(JSON.parse(req.responseText));
        } catch (error) {
          // La respuesta no era JSON válido
          reject(new Error("La respuesta JSON no es válida"));
        }
      } else {
        // Respuesta válida, pero con error HTTP del lado del servidor, fallos de red, servidor no disponible.
        reject(new Error("Error HTTP " + req.status));
      }
    };

    // Se ejecuta si hay fallos de red, CORS o no se pudo establecer conexión
    req.onerror = function () {
      reject(new Error("Error de red o CORS"));
    };

    // Enviamos al servidor un objeto convertido a JSON
    req.send(JSON.stringify({ cadenaBusqueda: cadena }));
  });

  /**
   * Se espera la resolución de la promesa anterior mediante await.
   * Si se obtiene respuesta válida se procesa, de lo contrario se captura el error.
   */
  try {
    const data = await myPromise;

    console.log(data); // Impresión en consola para depuración

    // Si el servidor envía un mensaje de error, se muestra en pantalla
    if (data.mensaje) {
      document.getElementById(
        "respuesta"
      ).innerHTML = `<span style='color:red;'>${data.mensaje}</span>`;
    } else {
      // Construcción dinámica de una tabla con los empleados recibidos
      let html = `
      <table class='table table-striped mt-3'>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Teléfono</th>
            <th>Email</th>
            <th>Salario</th>
          </tr>
        </thead>
        <tbody>
      `;

      /* Recorrer el arreglo de resultados y generar filas
       * <td>${emp.id}</td> donde ${} indica que se reemplazara con el valor correspondiente de emp
       */
      data.resultados.forEach((emp) => {
        html += `
          <tr>
            <td>${emp.id}</td>
            <td>${emp.nombre}</td>
            <td>${emp.telefono}</td>
            <td>${emp.email}</td>
            <td>${emp.salario}</td>
          </tr>
        `;
      });

      html += `</tbody></table>`;

      // Mostrar la tabla generada en el contenedor 'respuesta'
      document.getElementById("respuesta").innerHTML = html;
    }
  } catch (error) {
    // Si ocurre cualquier tipo de error, se muestra en pantalla
    document.getElementById("respuesta").innerHTML = "Error: " + error.message;
  }
}
