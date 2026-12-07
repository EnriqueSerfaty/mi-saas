import { useState } from 'react'
import { formatearMonto, fechaHoy } from '../utils'
import { buscarCategoria } from '../categorias'

const FILTROS = [['todos', 'Todo'], ['personal', 'Personal'], ['negocio', 'Negocio']]

function moverMes(mes, pasos) {
  const [anio, numero] = mes.split('-').map(Number)
  return claveMes(new Date(anio, numero - 1 + pasos, 1))
}

function claveMes(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function nombreMes(mes, conAnio = true) {
  return new Date(`${mes}-01T00:00:00`).toLocaleDateString('es-AR', { month: 'long', ...(conAnio && { year: 'numeric' }) })
}

const sumar = (lista) => lista.reduce((acc, t) => acc + t.monto, 0)

function comparar(actual, anterior, mesAnterior) {
  const diferencia = Math.round((actual - anterior) * 100) / 100
  if (diferencia === 0) return `Igual que en ${mesAnterior}`
  return `${diferencia > 0 ? '▲' : '▼'} ${formatearMonto(Math.abs(diferencia))} ${diferencia > 0 ? 'más' : 'menos'} que en ${mesAnterior}`
}

function Dashboard({ transacciones }) {
  const [mes, setMes] = useState(() => fechaHoy().slice(0, 7))
  const [filtro, setFiltro] = useState('todos')

  // Lo cargado antes de separar personal y negocio cuenta como personal
  const visibles = transacciones.filter(t => filtro === 'todos' || (t.ambito || 'personal') === filtro)
  const delMes = (m, tipo) => visibles.filter(t => t.tipo === tipo && t.fecha?.startsWith(m))

  const anterior = moverMes(mes, -1)
  const gastos = delMes(mes, 'egreso')
  const gastosAntes = delMes(anterior, 'egreso')
  const cobrado = sumar(delMes(mes, 'ingreso'))
  const gastado = sumar(gastos)
  const quedo = cobrado - gastado
  const sinFecha = visibles.filter(t => !t.fecha).length

  const porCategoria = (lista) => lista.reduce((acc, g) => {
    const { id } = buscarCategoria(g.categoria)
    acc[id] = (acc[id] || 0) + g.monto
    return acc
  }, {})
  const ahora = porCategoria(gastos)
  const antes = porCategoria(gastosAntes)
  const categorias = Object.keys({ ...ahora, ...antes }).sort((a, b) => (ahora[b] || 0) - (ahora[a] || 0))
  const mayor = Math.max(0, ...Object.values(ahora))

  const tarjetas = [
    ['Cobraste', cobrado, 'text-green-600'],
    ['Gastaste', gastado, 'text-red-500'],
    ['Te quedó', quedo, quedo >= 0 ? 'text-blue-600' : 'text-red-600'],
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Resumen</h2>

      <div className="flex items-center justify-between bg-white rounded-xl shadow p-2 mb-3">
        <button onClick={() => setMes(anterior)} aria-label="Mes anterior" className="px-4 py-2 text-xl text-gray-600">‹</button>
        <span className="font-semibold text-gray-700 first-letter:uppercase">{nombreMes(mes)}</span>
        <button onClick={() => setMes(moverMes(mes, 1))} aria-label="Mes siguiente" className="px-4 py-2 text-xl text-gray-600">›</button>
      </div>

      <div className="flex gap-2 mb-4">
        {FILTROS.map(([valor, texto]) => (
          <button
            key={valor}
            aria-pressed={filtro === valor}
            onClick={() => setFiltro(valor)}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium ${filtro === valor ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}
          >
            {texto}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tarjetas.map(([titulo, valor, color]) => (
          <div key={titulo} className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-gray-500 mb-1">{titulo}</p>
            <p className={`text-2xl font-bold ${color}`}>{formatearMonto(valor)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow p-6 mt-4">
        <h3 className="font-semibold text-gray-700">En qué se fue</h3>
        {gastos.length > 0 && gastosAntes.length > 0 && (
          <p className="text-sm text-gray-500">{comparar(gastado, sumar(gastosAntes), nombreMes(anterior, false))}</p>
        )}
        {gastos.length === 0 && <p className="text-gray-400 text-center py-6">No hay gastos en este mes</p>}
        {gastos.length > 0 && categorias.map(id => {
          const c = buscarCategoria(id)
          const total = ahora[id] || 0
          return (
            <div key={id} className="mt-4">
              <div className="flex justify-between gap-3 text-sm text-gray-700">
                <span>{c.icono} {c.nombre.split(' (')[0]}</span>
                <span className="whitespace-nowrap">
                  <strong>{formatearMonto(total)}</strong> · {Math.round(total / gastado * 100)}%
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded mt-1">
                <div className="h-2 bg-blue-600 rounded" style={{ width: `${total / mayor * 100}%` }} />
              </div>
              {gastosAntes.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">{comparar(total, antes[id] || 0, nombreMes(anterior, false))}</p>
              )}
            </div>
          )
        })}
      </div>

      {sinFecha > 0 && (
        <p className="text-sm text-gray-500 mt-3">
          Hay {sinFecha} movimiento(s) cargados antes sin fecha: no entran en el resumen mensual.
        </p>
      )}
    </div>
  )
}

export default Dashboard
