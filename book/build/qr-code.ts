import QRCode from 'qrcode';

export function qrCodeSvg(url: string): string {
  const { modules } = QRCode.create([{ data: new TextEncoder().encode(url), mode: 'byte' }], {
    errorCorrectionLevel: 'M',
  });
  const commands: string[] = [];
  for (let row = 0; row < modules.size; row += 1) {
    let column = 0;
    while (column < modules.size) {
      if (modules.get(row, column) === 0) {
        column += 1;
        continue;
      }
      const start = column;
      while (column < modules.size && modules.get(row, column) !== 0) {
        column += 1;
      }
      const length = column - start;
      commands.push(`M${String(start)} ${String(row)}h${String(length)}v1h-${String(length)}z`);
    }
  }
  const size = String(modules.size);
  return `<svg aria-hidden="true" class="qr-code" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><path d="${commands.join('')}"/></svg>`;
}
