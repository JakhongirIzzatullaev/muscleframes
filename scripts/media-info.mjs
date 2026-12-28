// Reads dimensions and duration from MP4 and WebP headers, so CI needs no ffmpeg.

/** Total time of all frames, in seconds. */
function webpSeconds(buf) {
  let ms = 0
  for (let pos = 12; pos + 8 <= buf.length; ) {
    const size = buf.readUInt32LE(pos + 4)
    if (pos + 8 + size > buf.length) throw new Error('truncated WebP file')
    if (buf.toString('latin1', pos, pos + 4) === 'ANMF') ms += buf.readUIntLE(pos + 20, 3)
    pos += 8 + size + (size % 2)
  }
  return ms / 1000
}

/** @returns {{width: number, height: number, animated: boolean, seconds?: number}} */
export function webpInfo(buf) {
  if (buf.length < 30 || buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') {
    throw new Error('not a WebP file')
  }
  const type = buf.toString('latin1', 12, 16)
  if (type === 'VP8X') {
    const animated = (buf[20] & 0x02) !== 0
    return {
      width: buf.readUIntLE(24, 3) + 1,
      height: buf.readUIntLE(27, 3) + 1,
      animated,
      ...(animated && { seconds: webpSeconds(buf) }),
    }
  }
  if (type === 'VP8L') {
    const bits = buf.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1, animated: false }
  }
  if (type === 'VP8 ') {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, animated: false }
  }
  throw new Error('unknown WebP chunk')
}

function* boxes(buf, start, end) {
  let pos = start
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos)
    const type = buf.toString('latin1', pos + 4, pos + 8)
    let header = 8
    if (size === 1) {
      if (pos + 16 > end) throw new Error('truncated MP4 box')
      size = Number(buf.readBigUInt64BE(pos + 8))
      header = 16
    } else if (size === 0) {
      size = end - pos
    }
    if (size < header || pos + size > end) throw new Error('truncated MP4 box')
    yield { type, start: pos + header, end: pos + size }
    pos += size
  }
}

const find = (buf, parent, type) => [...boxes(buf, parent.start, parent.end)].find((b) => b.type === type)

/** @returns {{width: number, height: number, seconds: number}} */
export function mp4Info(buf) {
  const top = [...boxes(buf, 0, buf.length)]
  if (top[0]?.type !== 'ftyp') throw new Error('not an MP4 file')
  const moov = top.find((b) => b.type === 'moov')
  if (!moov) throw new Error('MP4 has no moov box')
  const mvhd = find(buf, moov, 'mvhd')
  if (!mvhd || mvhd.end - mvhd.start < 32) throw new Error('MP4 has no duration')
  const long = buf[mvhd.start] === 1
  const timescale = buf.readUInt32BE(mvhd.start + (long ? 20 : 12))
  const duration = long ? Number(buf.readBigUInt64BE(mvhd.start + 24)) : buf.readUInt32BE(mvhd.start + 16)
  if (!timescale) throw new Error('MP4 has no duration')

  for (const trak of boxes(buf, moov.start, moov.end)) {
    if (trak.type !== 'trak') continue
    const tkhd = find(buf, trak, 'tkhd')
    if (!tkhd || tkhd.end - tkhd.start < 84) continue
    // Width and height are the last two 16.16 fixed-point fields; audio tracks hold 0.
    const width = buf.readUInt32BE(tkhd.end - 8) / 65536
    const height = buf.readUInt32BE(tkhd.end - 4) / 65536
    if (width > 0 && height > 0) return { width, height, seconds: duration / timescale }
  }
  throw new Error('MP4 has no video track')
}
