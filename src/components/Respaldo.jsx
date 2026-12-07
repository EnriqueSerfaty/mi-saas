import { fechaHoy } from '../utils'
import { crearExcel } from '../excel'

const texto = (v) => v === undefined || typeof v === 'string'

function esValida(copia) {
  return Array.isArray(copia?.transacciones) && Array.isArray(copia?.clientes) &&
    copia.transacciones.every(t => Number.isFinite(t?.monto) && ['ingreso', 'egreso'].includes(t.tipo) &&
      [t.descripcion, t.categoria, t.fecha, t.medio, t.ambito].every(texto)) &&
    copia.clientes.every(c => c && [c.nombre, c.email, c.telefono].every(texto))
}

function descargar(archivo, nombre) {
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(archivo)
  enlace.download = nombre
  enlace.click()
  URL.revokeObjectURL(enlace.href)
}

function Respaldo({ transacciones, clientes, setTransacciones, setClientes }) {
  function guardar() {
    const archivo = new Blob([JSON.stringify({ transacciones, clientes }, null, 2)], { type: 'application/json' })
    descargar(archivo, `serfaty-hub-${fechaHoy()}.json`)
  }

  async function restaurar(e) {
    const input = e.target
    const archivo = input.files[0]
    if (!archivo) return
    let copia
    try {
      copia = JSON.parse(await archivo.text())
    } catch {
      copia = null
    }
    input.value = ''
    if (!esValida(copia)) return window.alert('Ese archivo no es una copia de seguridad válida. No se cambió nada.')
    if (!window.confirm(`Se van a reemplazar tus datos actuales por ${copia.transacciones.length} movimientos y ${copia.clientes.length} clientes. ¿Seguir?`)) return
    setTransacciones(copia.transacciones)
    setClientes(copia.clientes)
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">
      <h3 className="font-semibold text-gray-700 mb-1">Ver en Excel</h3>
      <p className="text-sm text-gray-500 mb-4">Una planilla ordenada con tus ingresos y gastos, para leer y revisar.</p>
      <button
        onClick={() => descargar(crearExcel(transacciones), `mis-movimientos-${fechaHoy()}.xlsx`)}
        className="w-full md:w-auto bg-green-700 text-white px-6 py-2 rounded-lg hover:bg-green-800 mb-6"
      >
        Descargar Excel
      </button>

      <h3 className="font-semibold text-gray-700 mb-1">Copia de seguridad</h3>
      <p className="text-sm text-gray-500 mb-4">Tus datos están solo en este dispositivo. Guardá una copia cada tanto.</p>
      <div className="flex flex-col md:flex-row gap-3">
        <button onClick={guardar} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
          Guardar copia
        </button>
        <label className="border border-gray-300 text-gray-600 px-6 py-2 rounded-lg text-center cursor-pointer hover:bg-gray-100">
          Restaurar copia
          <input type="file" accept=".json,application/json" onChange={restaurar} className="sr-only" />
        </label>
      </div>
    </div>
  )
}

export default Respaldo
