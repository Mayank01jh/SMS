import * as pdfjsLib from 'pdfjs-dist';

// Configure worker source to CDN or local fallback
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
}

/**
 * Converts a multi-page PDF File/Blob/URL into an array of page image data URLs.
 * Preserves exact page order and renders at high resolution.
 */
export async function convertPdfToImages(fileOrUrl, scale = 2.0) {
  let loadingTask;
  if (typeof fileOrUrl === 'string') {
    loadingTask = pdfjsLib.getDocument(fileOrUrl);
  } else {
    const arrayBuffer = await fileOrUrl.arrayBuffer();
    loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  }

  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const pages = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;

    const dataUrl = canvas.toDataURL('image/png');
    pages.push({
      pageNumber: pageNum,
      dataUrl,
      width: viewport.width / scale,
      height: viewport.height / scale
    });
  }

  return pages;
}
