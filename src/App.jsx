import { useState } from "react";

export default function App() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [monto, setMonto] = useState("");
  const [concepto, setConcepto] = useState("");
  const [fecha, setFecha] = useState("");
  const [link, setLink] = useState("");
  const [preview, setPreview] = useState({
    clienteId: null,
    tono: null,
    texto: ""
  });


  const [clientes, setClientes] = useState(() => {
    const data = localStorage.getItem("clientes");
    return data ? JSON.parse(data) : [];
  });

  const cambiarEstado = (id, nuevoEstado) => {
    const actualizados = clientes.map(c =>
      c.id === id ? { ...c, estado: nuevoEstado } : c
    );

    setClientes(actualizados);
    localStorage.setItem("clientes", JSON.stringify(actualizados));
  };

  const guardarCliente = () => {
    if (!nombre || !telefono || !monto) {
      alert("Completá nombre, teléfono y monto");
      return;
    }

    const nuevo = {
      id: Date.now(),
      nombre,
      telefono,
      monto,
      concepto,
      fecha,
      link,
      estado: "pendiente"
    };


    const actualizados = [...clientes, nuevo];
    setClientes(actualizados);
    localStorage.setItem("clientes", JSON.stringify(actualizados));

    // limpiar
    setNombre("");
    setTelefono("");
    setMonto("");
    setConcepto("");
    setFecha("");
    setLink("");
  };

  const eliminarCliente = (id) => {
    const filtrados = clientes.filter(c => c.id !== id);
    setClientes(filtrados);
    localStorage.setItem("clientes", JSON.stringify(filtrados));
  };

  const generarMensaje = (c, tono = "amable") => {
    const conceptoTexto = c.concepto?.trim() ? `de ${c.concepto}` : "";
    const fechaTexto = c.fecha ? `\nVencimiento: ${c.fecha}.` : "";

    const emoji = {
      amable: "😊",
      recordatorio: "🔔",
      firme: "⚠️"
    };

    if (tono === "amable") {
      return `Hola ${c.nombre}! ${emoji.amable}
        Te recuerdo el pago ${conceptoTexto} por $${c.monto}.${fechaTexto} Podés abonarlo acá: ${c.link || ""}¡Gracias!`;
    }

    if (tono === "recordatorio") {
      return `Hola ${c.nombre}, Te escribo para recordarte que el pago ${conceptoTexto} por $${c.monto} está pendiente.${fechaTexto} Podés abonarlo acá: ${c.link || ""}`;
    }

    if (tono === "firme") {
      return `Hola ${c.nombre}, El pago ${conceptoTexto} por $${c.monto} se encuentra vencido.${fechaTexto} Te pido regularizarlo a la brevedad. Link de pago: ${c.link || ""}`;
    }
  };

  const cobrarCliente = (c, tono = "amable") => {
    const mensaje = generarMensaje(c, tono);
    const url = `https://wa.me/${c.telefono}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank");
  };

  const verPreview = (c, tono) => {
    const mensaje = generarMensaje(c, tono);

    setPreview({
      clienteId: c.id,
      tono,
      texto: mensaje
    });
  };

  const enviarMensajeEditado = (telefono, texto) => {
    const url = `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex justify-center">
      <div className="w-full max-w-4xl">

        <h1 className="text-2xl font-bold mb-4 text-center">
          💸 CobrApp - CRM de Cobros
        </h1>

        {/* FORMULARIO */}
        <div className="bg-white p-4 rounded-xl shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-3">

          <input className="input" placeholder="Nombre"
            value={nombre} onChange={e => setNombre(e.target.value)} />

          <input className="input" placeholder="Teléfono (549...)"
            value={telefono} onChange={e => setTelefono(e.target.value)} />

          <input className="input" placeholder="Monto"
            value={monto} onChange={e => setMonto(e.target.value)} />

          <input className="input" placeholder="Concepto"
            value={concepto} onChange={e => setConcepto(e.target.value)} />

          <input className="input" placeholder="Fecha"
            value={fecha} onChange={e => setFecha(e.target.value)} />

          <input className="input" placeholder="Alias o link de pago"
            value={link} onChange={e => setLink(e.target.value)} />

          <button
            onClick={guardarCliente}
            className="col-span-1 md:col-span-2 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
          >
            Guardar cliente
          </button>
        </div>

        {/* LISTA */}
        <div className="grid gap-4">
          {clientes.map(c => (
            <div key={c.id} className="bg-white p-4 rounded-xl shadow">

              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className={`font-bold ${c.estado === "pagado" ? "line-through text-gray-400" : ""}`}>
                    {c.nombre}
                  </p>
                  <p className="text-sm text-gray-500">${c.monto} - {c.concepto}</p>
                  <p className="text-xs text-gray-400">{c.fecha}</p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${c.estado === "pagado"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                      }`}
                  >
                    {c.estado === "pagado" ? "Pagado" : "Pendiente"}
                  </span>
                </div>

                <button
                  onClick={() => eliminarCliente(c.id)}
                  className="text-red-500 text-sm"
                >
                  Eliminar
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  disabled={c.estado === "pagado"}
                  onClick={() => verPreview(c, "amable")}
                  className={`btn ${c.estado === "pagado"
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-green-500"
                    }`}
                >
                  😊 Cobrar
                </button>

                <button
                  disabled={c.estado === "pagado"}
                  onClick={() => verPreview(c, "recordatorio")}
                  className={`btn ${c.estado === "pagado"
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-yellow-500"
                    }`}
                >
                  🔔 Recordar
                </button>

                <button
                  disabled={c.estado === "pagado"}
                  onClick={() => verPreview(c, "firme")}
                  className={`btn ${c.estado === "pagado"
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-red-500"
                    }`}
                >
                  ⚠️ Firme
                </button>

                {c.estado === "pendiente" ? (
                  <button
                    onClick={() => cambiarEstado(c.id, "pagado")}
                    className="btn bg-blue-500"
                  >
                    Marcar pagado
                  </button>
                ) : (
                  <button
                    onClick={() => cambiarEstado(c.id, "pendiente")}
                    className="btn bg-gray-500"
                  >
                    Volver a pendiente
                  </button>
                )}
              </div>


              {preview.clienteId === c.id && (
                <div className="mt-3 p-3 bg-gray-100 rounded-lg text-sm whitespace-pre-line">

                  <p className="mb-2 font-semibold">Vista previa:</p>
                  <p className="text-xs text-gray-500 mb-1">Podés editar el mensaje antes de enviarlo</p>

                  <textarea
                    value={preview.texto}
                    onChange={(e) =>
                      setPreview({ ...preview, texto: e.target.value })
                    }
                    className="w-full p-2 border rounded-lg text-sm whitespace-pre-line"
                    rows={6}
                  />

                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => enviarMensajeEditado(c.telefono, preview.texto)}
                      className="btn bg-green-600"
                    >
                      Enviar por WhatsApp
                    </button>

                    <button
                      onClick={() => navigator.clipboard.writeText(preview.texto)}
                      className="btn bg-gray-500"
                    >
                      Copiar
                    </button>
                    <button
                      onClick={() => setPreview({ clienteId: null })}
                      className="text-xs text-gray-400 mt-1"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}