import { useState, useRef } from 'react'
import { formatearMonto, leerMonto, fechaHoy } from '../utils'

const CATEGORIAS = [
  { id: 'super', icono: '🛒', nombre: 'Supermercado y almacén' },
  { id: 'comida', icono: '🍔', nombre: 'Comida afuera y delivery' },
  { id: 'transporte', icono: '🚌', nombre: 'Transporte y nafta' },
  { id: 'vivienda', icono: '🏠', nombre: 'Alquiler y expensas' },
  { id: 'servicios', icono: '💡', nombre: 'Servicios (luz, gas, agua, internet, celular)' },
  { id: 'salud', icono: '💊', nombre: 'Salud y farmacia' },
  { id: 'educacion', icono: '📚', nombre: 'Educación' },
  { id: 'ropa', icono: '👕', nombre: 'Ropa y calzado' },
  { id: 'cuidado', icono: '💈', nombre: 'Cuidado personal' },
  { id: 'hogar', icono: '🔧', nombre: 'Hogar y arreglos' },
  { id: 'ocio', icono: '🎉', nombre: 'Salidas y ocio' },
  { id: 'suscripciones', icono: '📺', nombre: 'Suscripciones' },
  { id: 'mascotas', icono: '🐶', nombre: 'Mascotas' },
  { id: 'familia', icono: '🎁', nombre: 'Familia y regalos' },
  { id: 'impuestos', icono: '🧾', nombre: 'Impuestos y deudas' },
  { id: 'trabajo', icono: '🧰', nombre: 'Trabajo (repuestos e insumos)' },
  { id: 'otros', icono: '📦', nombre: 'Otros' },
]

const MEDIOS = ['Efectivo', 'Débito', 'Crédito', 'Transferencia', 'Billetera virtual']

const campo = 'border border-gray-300 rounded-lg px-4 py-2 w-full bg-white'

function buscarCategoria(id) {
  return CATEGORIAS.find(c => c.id === id) || CATEGORIAS[CATEGORIAS.length - 1]
}

function tituloDia(fecha) {
  if (!fecha) return 'Sin fecha'
  if (fecha === fechaHoy()) return 'Hoy'
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

function Gastos({ transacciones, setTransacciones }) {
  const [monto, setMonto] = useState('')
  const [categoria, setCategoria] = useState('')
  const [fecha, setFecha] = useState(fechaHoy)
  const [medio, setMedio] = useState(MEDIOS[0])
  const [ambito, setAmbito] = useState('personal')
  const [nota, setNota] = useState('')
  const [error, setError] = useState('')
  const campoMonto = useRef(null)

  function agregar(e) {
    e.preventDefault()
    const valor = leerMonto(monto)
    if (!valor) {
      campoMonto.current.focus()
      return setError('Falta el monto: escribilo en el primer casillero, "¿Cuánto gastaste?"')
    }
    if (!categoria) return setError('Elegí una categoría')
    setTransacciones([...transacciones, {
      descripcion: nota.trim() || buscarCategoria(categoria).nombre,
      monto: valor,
      tipo: 'egreso',
      categoria,
      fecha: fecha || fechaHoy(),
      medio,
      ambito,
    }])
    setMonto('')
    setCategoria('')
    setNota('')
    setError('')
  }

  function eliminar(gasto) {
    if (!window.confirm(`¿Borrar "${gasto.descripcion}" de ${formatearMonto(gasto.monto)}?`)) return
    setTransacciones(transacciones.filter(t => t !== gasto))
  }

  // Los egresos cargados antes no tienen fecha: quedan al final como "Sin fecha"
  const gastos = transacciones
    .filter(t => t.tipo === 'egreso')
    .reverse()
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))

  const dias = [...new Set(gastos.map(g => g.fecha || ''))]

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Gastos</h2>

      <form onSubmit={agregar} className="bg-white rounded-xl shadow p-4 md:p-6 mb-6 flex flex-col gap-3">
        <label className="font-semibold text-gray-700">
          ¿Cuánto gastaste?
          <input
            ref={campoMonto}
            autoFocus
            className={`${campo} text-2xl font-bold mt-2 border-2 border-blue-600`}
            inputMode="decimal"
            placeholder="$ 0"
            aria-label="Monto"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {CATEGORIAS.map(c => (
            <button
              type="button"
              key={c.id}
              aria-pressed={categoria === c.id}
              onClick={() => setCategoria(c.id)}
              className={`flex flex-col items-center rounded-lg border p-2 text-xs leading-tight ${categoria === c.id ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600'}`}
            >
              <span className="text-2xl">{c.icono}</span>
              {c.nombre.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className={campo} type="date" aria-label="Fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <select className={campo} aria-label="Medio de pago" value={medio} onChange={(e) => setMedio(e.target.value)}>
            {MEDIOS.map(m => <option key={m}>{m}</option>)}
          </select>
          <select className={campo} aria-label="Personal o negocio" value={ambito} onChange={(e) => setAmbito(e.target.value)}>
            <option value="personal">Personal</option>
            <option value="negocio">Negocio</option>
          </select>
        </div>

        {medio === 'Crédito' && (
          <p className="text-sm text-gray-500">Anotá cada compra acá y no cargues después el pago del resumen.</p>
        )}

        <input className={campo} placeholder="Nota (opcional)" value={nota} onChange={(e) => setNota(e.target.value)} />

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium">
          Anotar gasto
        </button>
      </form>

      {gastos.length === 0 && (
        <p className="bg-white rounded-xl shadow text-gray-400 text-center py-8">Sin gastos aún</p>
      )}

      {dias.map(dia => {
        const delDia = gastos.filter(g => (g.fecha || '') === dia)
        return (
          <div key={dia} className="mb-4">
            <div className="flex justify-between px-1 mb-2 text-sm font-semibold text-gray-600">
              <span className="first-letter:uppercase">{tituloDia(dia)}</span>
              <span>{formatearMonto(delDia.reduce((acc, g) => acc + g.monto, 0))}</span>
            </div>
            <div className="bg-white rounded-xl shadow">
              {delDia.map((g, i) => {
                const c = buscarCategoria(g.categoria)
                return (
                  <div key={i} className="flex items-center gap-3 px-4 md:px-6 py-3 border-b last:border-0">
                    <span className="text-2xl">{c.icono}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 break-words">{g.descripcion}</p>
                      <p className="text-sm text-gray-400">
                        {[c.nombre.split(' (')[0], g.medio, g.ambito === 'negocio' && 'Negocio'].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className="font-bold text-red-500 whitespace-nowrap">{formatearMonto(g.monto)}</span>
                    <button onClick={() => eliminar(g)} aria-label={`Borrar ${g.descripcion}`} className="text-gray-400 hover:text-red-500 p-2">✕</button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Gastos
