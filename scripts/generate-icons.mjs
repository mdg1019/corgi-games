import fs from 'node:fs'
import path from 'node:path'
import png2icons from 'png2icons'

const inputPath = path.resolve('assets/corgi.png')
const icoPath = path.resolve('assets/corgi.ico')
const icnsPath = path.resolve('assets/corgi.icns')

if (!fs.existsSync(inputPath)) {
  throw new Error(`Missing source icon: ${inputPath}`)
}

const source = fs.readFileSync(inputPath)

const ico = png2icons.createICO(source, png2icons.BICUBIC, 0, false, false)
if (!ico) {
  throw new Error('Failed to generate .ico from assets/corgi.png')
}
fs.writeFileSync(icoPath, ico)

const icns = png2icons.createICNS(source, png2icons.BICUBIC, 0)
if (!icns) {
  throw new Error('Failed to generate .icns from assets/corgi.png')
}
fs.writeFileSync(icnsPath, icns)

console.log(`Generated icons:\n- ${icoPath}\n- ${icnsPath}`)
