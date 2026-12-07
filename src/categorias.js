export const CATEGORIAS = [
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

export function buscarCategoria(id) {
  return CATEGORIAS.find(c => c.id === id) || CATEGORIAS[CATEGORIAS.length - 1]
}
