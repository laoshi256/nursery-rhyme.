/* Rainseed Studio · dependency-free ZIP writer (STORE method, UTF-8 names) */
(function (global) {
  'use strict';

  var CRC_TABLE = null;

  function getCrcTable() {
    if (CRC_TABLE) return CRC_TABLE;
    CRC_TABLE = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var c = n;
      for (var k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      CRC_TABLE[n] = c >>> 0;
    }
    return CRC_TABLE;
  }

  function crc32(bytes) {
    var table = getCrcTable();
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i += 1) {
      crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 0xFF];
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function dosDateTime(date) {
    var year = Math.max(1980, date.getFullYear());
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var seconds = date.getSeconds();
    return {
      time: ((hours & 0x1F) << 11) | ((minutes & 0x3F) << 5) | ((seconds >> 1) & 0x1F),
      date: (((year - 1980) & 0x7F) << 9) | ((month & 0x0F) << 5) | (day & 0x1F)
    };
  }

  async function toBytes(data) {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (typeof data === 'string') return new TextEncoder().encode(data);
    if (data && typeof data.arrayBuffer === 'function') return new Uint8Array(await data.arrayBuffer());
    if (data && data.buffer instanceof ArrayBuffer) {
      return new Uint8Array(data.buffer, data.byteOffset || 0, data.byteLength);
    }
    throw new TypeError('Unsupported ZIP entry data');
  }

  function checkEntryName(rawName) {
    var name = String(rawName === undefined || rawName === null ? '' : rawName).replace(/\\/g, '/');
    if (!name || name.charAt(0) === '/' || name.indexOf('../') >= 0 || name.indexOf('/..') >= 0 || /^[A-Za-z]:/.test(name) || name.indexOf(':') >= 0 || name.indexOf('\0') >= 0) {
      throw new Error('Unsafe ZIP entry path: ' + name);
    }
    return name;
  }

  async function create(entries) {
    if (!Array.isArray(entries) || !entries.length) throw new TypeError('ZIP entries must be a non-empty array');
    var encoder = new TextEncoder();
    var stamp = dosDateTime(new Date());
    var parts = [];
    var central = [];
    var seen = {};
    var offset = 0;
    var count = 0;

    for (var i = 0; i < entries.length; i += 1) {
      var entry = entries[i] || {};
      var name = checkEntryName(entry.name);
      if (seen[name]) throw new Error('Duplicate ZIP entry: ' + name);
      seen[name] = true;
      var data = await toBytes(entry.data);
      var nameBytes = encoder.encode(name);
      var crc = crc32(data);
      var size = data.length;

      var localHeader = new Uint8Array(30 + nameBytes.length);
      var local = new DataView(localHeader.buffer);
      local.setUint32(0, 0x04034B50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true);
      local.setUint16(10, stamp.time, true);
      local.setUint16(12, stamp.date, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, size, true);
      local.setUint32(22, size, true);
      local.setUint16(26, nameBytes.length, true);
      local.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);
      parts.push(localHeader, data);

      var centralHeader = new Uint8Array(46 + nameBytes.length);
      var cent = new DataView(centralHeader.buffer);
      cent.setUint32(0, 0x02014B50, true);
      cent.setUint16(4, 20, true);
      cent.setUint16(6, 20, true);
      cent.setUint16(8, 0x0800, true);
      cent.setUint16(10, 0, true);
      cent.setUint16(12, stamp.time, true);
      cent.setUint16(14, stamp.date, true);
      cent.setUint32(16, crc, true);
      cent.setUint32(20, size, true);
      cent.setUint32(24, size, true);
      cent.setUint16(28, nameBytes.length, true);
      cent.setUint16(30, 0, true);
      cent.setUint16(32, 0, true);
      cent.setUint16(34, 0, true);
      cent.setUint16(36, 0, true);
      cent.setUint32(38, 0, true);
      cent.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);
      central.push(centralHeader);

      offset += localHeader.length + size;
      count += 1;
    }

    var centralSize = 0;
    for (var c = 0; c < central.length; c += 1) centralSize += central[c].length;
    var end = new Uint8Array(22);
    var eocd = new DataView(end.buffer);
    eocd.setUint32(0, 0x06054B50, true);
    eocd.setUint16(4, 0, true);
    eocd.setUint16(6, 0, true);
    eocd.setUint16(8, count, true);
    eocd.setUint16(10, count, true);
    eocd.setUint32(12, centralSize, true);
    eocd.setUint32(16, offset, true);
    eocd.setUint16(20, 0, true);

    return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
  }

  global.RainseedZip = { create: create, crc32: crc32 };
})(window);
