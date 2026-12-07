import { useState } from 'react'
import { formatearMonto, leerMonto, fechaHoy } from '../utils'

const campo = 'border border-gray-300 rounded-lg px-4 py-2 w-full bg-white'

function Ingresos({ transacciones, setTransacciones }) {
  const [descripcion, setDescripcion] = useState('')
  const [monto, setMonto] = useState('')
  const [fecha, setFecha] = useState(fechaHoy)
  const [ambito, setAmbito] = useState('personal')
  const [error, setError] = useState('')

  function agregar(e) {
    e.preventDefault()
    const valor = leerMonto(monto)
    if (!valor) return setError('Falta el monto: escribilo en "¿Cuánto cobraste?"')
    setTransacciones([...transacciones, {
      descripcion: descripcion.trim() || 'Ingreso',
      monto: valor,
      tipo: 'ingreso',
      fecha: fecha || fechaHoy(),
      ambito,
    }])
    setMonto('')
    setDescripcion('')
    setError('')
  }

  function eliminar(ingreso) {
    if (!window.confirm(`¿Borrar "${ingreso.descripcion}" de ${formatearMonto(ingreso.monto)}?`)) return
    setTransacciones(transacciones.filter(t => t !== ingreso))
  }

  const ingresos = transacciones
    .filter(t => t.tipo === 'ingreso')
    .reverse()
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Ingresos</h2>

      <form onSubmit={agregar} className="bg-white rounded-xl shadow p-4 md:p-6 mb-6 flex flex-col gap-3">
        <label className="font-semibold text-gray-700">
          ¿Cuánto cobraste?
          <input
            className={`${campo} text-2xl font-bold mt-2 border-2 border-blue-600`}
            inputMode="decimal"
            placeholder="$ 0"
            aria-label="Monto"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
        </label>
        <input className={campo} placeholder="¿De qué? (ej: arreglo, sueldo)" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className={campo} type="date" aria-label="Fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <select className={campo} aria-label="Personal o negocio" value={ambito} onChange={(e) => setAmbito(e.target.value)}>
            <option value="personal">Personal</option>
            <option value="negocio">Negocio</option>
          </select>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium">
          Anotar ingreso
        </button>
      </form>

      <div className="bg-white rounded-xl shadow">
        {ingresos.length === 0 && (
          <p className="text-gray-400 text-center py-8">Sin ingresos aún</p>
        )}
        {ingresos.map((t, i) => (
          <div key={i} className="flex items-center gap-3 px-4 md:px-6 py-3 border-b last:border-0">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 break-words">{t.descripcion}</p>
              <p className="text-sm text-gray-400">
                {[t.fecha ? t.fecha.split('-').reverse().join('/') : 'Sin fecha', t.ambito === 'negocio' && 'Negocio'].filter(Boolean).join(' · ')}
              </p>
            </div>
            <span className="font-bold text-green-600 whitespace-nowrap">+{formatearMonto(t.monto)}</span>
            <button onClick={() => eliminar(t)} aria-label={`Borrar ${t.descripcion}`} className="text-gray-400 hover:text-red-500 p-2">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Ingresos
