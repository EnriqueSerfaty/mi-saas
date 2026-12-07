// Genera un .xlsx sin librerías: es un ZIP (sin comprimir) con unos pocos XML.
import { buscarCategoria } from './categorias.js'

const ENCABEZADO = 1, FECHA = 2, PESOS = 3

const escapar = (v) => String(v)
  // eslint-disable-next-line no-control-regex
  .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function celda(valor, estilo) {
  const s = estilo ? ` s="${estilo}"` : ''
  if (typeof valor === 'number') return `<c${s}><v>${valor}</v></c>`
  return `<c t="inlineStr"${s}><is><t>${escapar(valor ?? '')}</t></is></c>`
}

function hoja({ columnas, filas }) {
  const anchos = columnas.map(([, ancho], i) => `<col min="${i + 1}" max="${i + 1}" width="${ancho}" customWidth="1"/>`).join('')
  const titulos = `<row>${columnas.map(([titulo]) => celda(titulo, ENCABEZADO)).join('')}</row>`
  const cuerpo = filas.map(f => `<row>${f.map((v, i) => celda(v, v === '' ? 0 : columnas[i][2])).join('')}</row>`).join('')
  const rango = `A1:${String.fromCharCode(64 + columnas.length)}${filas.length + 1}`
  return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${anchos}</cols><sheetData>${titulos}${cuerpo}</sheetData><autoFilter ref="${rango}"/></worksheet>`
}

const ESTILOS = '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;$&quot; #,##0.00;-&quot;$&quot; #,##0.00"/></numFmts>' +
  '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
  '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2563EB"/></patternFill></fill></fills>' +
  '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
  '<cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="165" applyNumberFormat="1"/></cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'

function nombreMes(mes) {
  if (!mes) return 'Sin fecha'
  const texto = new Date(`${mes}-01T00:00:00`).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
  return texto[0].toUpperCase() + texto.slice(1)
}

const numeroDeFecha = (fecha) => (Date.parse(`${fecha}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 86400000
const redondear = (n) => Math.round(n * 100) / 100
const categoria = (t) => t.tipo === 'egreso' ? buscarCategoria(t.categoria).nombre : ''

function hojas(transacciones) {
  const ordenadas = [...transacciones].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))
  const meses = new Map()
  for (const t of ordenadas) {
    const mes = (t.fecha || '').slice(0, 7)
    if (!meses.has(mes)) meses.set(mes, { ingreso: 0, egreso: 0, categorias: {} })
    const m = meses.get(mes)
    m[t.tipo] += t.monto
    if (t.tipo === 'egreso') m.categorias[categoria(t)] = (m.categorias[categoria(t)] || 0) + t.monto
  }

  return [
    {
      nombre: 'Resumen por mes',
      columnas: [['Mes', 22], ['Cobraste', 18, PESOS], ['Gastaste', 18, PESOS], ['Te quedó', 18, PESOS]],
      filas: [...meses].map(([mes, m]) => [nombreMes(mes), redondear(m.ingreso), redondear(m.egreso), redondear(m.ingreso - m.egreso)]),
    },
    {
      nombre: 'En qué se fue',
      columnas: [['Mes', 22], ['Categoría', 44], ['Total', 18, PESOS]],
      filas: [...meses].flatMap(([mes, m]) => Object.entries(m.categorias)
        .sort((a, b) => b[1] - a[1])
        .map(([nombre, total]) => [nombreMes(mes), nombre, redondear(total)])),
    },
    {
      nombre: 'Movimientos',
      columnas: [['Fecha', 14, FECHA], ['Tipo', 10], ['Categoría', 44], ['Detalle', 40], ['Medio de pago', 18], ['Personal o negocio', 20], ['Monto', 18, PESOS]],
      filas: ordenadas.map(t => [
        t.fecha ? numeroDeFecha(t.fecha) : '',
        t.tipo === 'egreso' ? 'Gasto' : 'Ingreso',
        categoria(t),
        t.descripcion || '',
        t.medio || '',
        t.ambito === 'negocio' ? 'Negocio' : 'Personal',
        t.monto,
      ]),
    },
  ]
}

function crc32(bytes) {
  let crc = ~0
  for (const b of bytes) {
    crc ^= b
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1))
  }
  return ~crc >>> 0
}

function zip(archivos) {
  const partes = [], indice = []
  let posicion = 0
  const registro = (largo, campos) => {
    const vista = new DataView(new ArrayBuffer(largo))
    for (const [donde, bytes, valor] of campos) vista[bytes === 4 ? 'setUint32' : 'setUint16'](donde, valor, true)
    return new Uint8Array(vista.buffer)
  }
  for (const [ruta, contenido] of archivos) {
    const nombre = new TextEncoder().encode(ruta)
    const datos = new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${contenido}`)
    const crc = crc32(datos)
    const comunes = (d) => [[d, 2, 20], [d + 8, 2, 0x21], [d + 10, 4, crc], [d + 14, 4, datos.length], [d + 18, 4, datos.length], [d + 22, 2, nombre.length]]
    const local = registro(30, [[0, 4, 0x04034b50], ...comunes(4)])
    indice.push(registro(46, [[0, 4, 0x02014b50], [4, 2, 20], ...comunes(6), [42, 4, posicion]]), nombre)
    partes.push(local, nombre, datos)
    posicion += local.length + nombre.length + datos.length
  }
  const largoIndice = indice.reduce((acc, p) => acc + p.length, 0)
  const fin = registro(22, [[0, 4, 0x06054b50], [8, 2, archivos.length], [10, 2, archivos.length], [12, 4, largoIndice], [16, 4, posicion]])
  return new Blob([...partes, ...indice, fin], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export function crearExcel(transacciones) {
  const lista = hojas(transacciones)
  const tipo = 'application/vnd.openxmlformats-officedocument.spreadsheetml'
  const relacion = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const paquete = 'http://schemas.openxmlformats.org/package/2006'
  return zip([
    ['[Content_Types].xml', `<Types xmlns="${paquete}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipo}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${tipo}.styles+xml"/>${lista.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tipo}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<Relationships xmlns="${paquete}/relationships"><Relationship Id="rId1" Type="${relacion}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${relacion}"><sheets>${lista.map((h, i) => `<sheet name="${h.nombre}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${paquete}/relationships">${lista.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${relacion}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${lista.length + 1}" Type="${relacion}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', ESTILOS],
    ...lista.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hoja(h)]),
  ])
}
