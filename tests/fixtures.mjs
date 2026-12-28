// Header-only buffers: enough for the parser, not playable media.
const box = (type, ...parts) => {
  const body = Buffer.concat(parts)
  const head = Buffer.alloc(8)
  head.writeUInt32BE(body.length + 8)
  head.write(type, 4, 'latin1')
  return Buffer.concat([head, body])
}

export function mp4(width, height, seconds = 3) {
  const mvhd = Buffer.alloc(100)
  mvhd.writeUInt32BE(1000, 12)
  mvhd.writeUInt32BE(seconds * 1000, 16)
  const tkhd = Buffer.alloc(84)
  tkhd.writeUInt32BE(width * 65536, 76)
  tkhd.writeUInt32BE(height * 65536, 80)
  const audio = box('trak', box('tkhd', Buffer.alloc(84)))
  return Buffer.concat([
    box('ftyp', Buffer.from('isom')),
    box('moov', box('mvhd', mvhd), audio, box('trak', box('tkhd', tkhd))),
  ])
}

export function webp(width, height, animated, seconds = 3) {
  const chunk = (type, body) => {
    const head = Buffer.alloc(8)
    head.write(type, 0, 'latin1')
    head.writeUInt32LE(body.length, 4)
    return Buffer.concat([head, body])
  }
  const info = Buffer.alloc(10)
  info[0] = animated ? 0x02 : 0
  info.writeUIntLE(width - 1, 4, 3)
  info.writeUIntLE(height - 1, 7, 3)
  const frame = Buffer.alloc(16)
  frame.writeUIntLE((seconds * 1000) / 2, 12, 3)
  const frames = animated ? [chunk('ANMF', frame), chunk('ANMF', frame)] : []
  const body = Buffer.concat([Buffer.from('WEBP'), chunk('VP8X', info), ...frames])
  return chunk('RIFF', body)
}
