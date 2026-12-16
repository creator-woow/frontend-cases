const MODERN_ENCODING = 'utf-8';
const LEGACY_ENCODING = 'windows-1252';

const decode = (bytes: Uint8Array, encoding: string, fatal = false) => ({
  text: new TextDecoder(encoding, { fatal }).decode(bytes),
  encoding,
});

export const readText = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer());

  if (bytes[0] === 0xff && bytes[1] === 0xfe) return decode(bytes, 'utf-16le');

  try {
    return decode(bytes, MODERN_ENCODING, true);
  } catch {
    return decode(bytes, LEGACY_ENCODING);
  }
};
