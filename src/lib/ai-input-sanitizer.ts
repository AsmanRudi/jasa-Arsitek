export function redactPersonalDetails(value: string) {
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email disamarkan]")
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, "[nomor telepon disamarkan]")
    .replace(/\b(?:nama saya|saya bernama|my name is|i am)\s+[\p{L}][\p{L}\s'.-]{1,60}(?=[,.;!?\n]|$)/giu, "[nama disamarkan]")
    .replace(/\b(?:alamat saya|alamat proyek|lokasi proyek|my address is|project address is)\s+[^,.;\n]{3,120}/giu, "[alamat disamarkan]");
}
