export function formatearMonto(numero) {
  return numero.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: Number.isInteger(numero) ? 0 : 2
  })
}

// Acepta formato argentino ("12.500,50") y también "12500.50". Devuelve 0 si no es un monto.
export function leerMonto(texto) {
  let limpio = texto.replace(/[$\s]/g, '')
  if (limpio.includes(',')) limpio = limpio.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) limpio = limpio.replace(/\./g, '')
  const numero = Number(limpio)
  return Number.isFinite(numero) && numero > 0 ? numero : 0
}

export function fechaHoy() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}