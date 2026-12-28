// Reads pixel dimensions from MP4 and WebP headers, so CI needs no ffmpeg.

/** @returns {{width: number, height: number, animated: boolean}} */
export function webpInfo(buf) {
  if (buf.length < 30 || buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') {
    throw new Error('not a WebP file')
  }
  const type = buf.toString('latin1', 12, 16)
  if (type === 'VP8X') {
    return {
      width: buf.readUIntLE(24, 3) + 1,
      height: buf.readUIntLE(27, 3) + 1,
      animated: (buf[20] & 0x02) !== 0,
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

/** @returns {{width: number, height: number}} */
export function mp4Info(buf) {
  const top = [...boxes(buf, 0, buf.length)]
  if (top[0]?.type !== 'ftyp') throw new Error('not an MP4 file')
  const moov = top.find((b) => b.type === 'moov')
  if (!moov) throw new Error('MP4 has no moov box')
  for (const trak of boxes(buf, moov.start, moov.end)) {
    if (trak.type !== 'trak') continue
    const tkhd = find(buf, trak, 'tkhd')
    if (!tkhd || tkhd.end - tkhd.start < 84) continue
    // Width and height are the last two 16.16 fixed-point fields; audio tracks hold 0.
    const width = buf.readUInt32BE(tkhd.end - 8) / 65536
    const height = buf.readUInt32BE(tkhd.end - 4) / 65536
    if (width > 0 && height > 0) return { width, height }
  }
  throw new Error('MP4 has no video track')
}
