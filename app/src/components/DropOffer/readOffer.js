// Lit le texte d'une offre déposée : texte glissé depuis une autre page, fichier .txt / .md, ou PDF.
// pdf.js n'est chargé qu'au dépôt d'un PDF (il pèse lourd et la plupart des visiteurs n'en ont pas besoin).

const MAX = 8000; // même limite que l'API de l'IA

async function readPdf(file) {
  const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  GlobalWorkerOptions.workerSrc = worker.default;
  const pdf = await getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 6); i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map(it => it.str).join(' '));
  }
  return pages.join('\n');
}

export async function readOffer(dataTransfer) {
  const file = dataTransfer.files?.[0];
  if (file) {
    const name = file.name.toLowerCase();
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) return clean(await readPdf(file));
    if (file.type.startsWith('text/') || /\.(txt|md|markdown)$/.test(name)) return clean(await file.text());
    throw new Error('format');
  }
  const text = dataTransfer.getData('text/plain');
  if (text) return clean(text);
  throw new Error('vide');
}

function clean(text) {
  const t = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!t) throw new Error('vide');
  return t.slice(0, MAX);
}
