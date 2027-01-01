export function triggerBlobDownload(res, fallbackFilename) {
  const blob = res.data;
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = getFilenameFromHeader(res, fallbackFilename);
  link.click();

  URL.revokeObjectURL(url);
}

function getFilenameFromHeader(res, fallbackFilename) {
  const disposition = res.headers?.["content-disposition"];

  if (!disposition) {
    return fallbackFilename;
  }

  const match = disposition.match(/filename="?([^"]+)"?/);

  if (match && match[1]) {
    return match[1];
  }

  return fallbackFilename;
}
