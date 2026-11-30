export function normalizeAbstractText(text) {
  return text
    .replace(/\\,(?=\d{3}(?:\D|$))/g, ",")
    .replace(/\\,/g, " ")
    .replace(/\\%/g, "%")
    .replace(/\\kappa/g, "κ")
    .replace(/\\ln/g, "ln")
    .replace(/\\cdot/g, "·")
    .replace(/\\mathrm\{([^}]+)\}/g, "$1")
    .replace(/(\d)\\log/g, "$1 log")
    .replace(/\\log/g, "log")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/--/g, "–")
    .replace(/(^|[^\w])-(?=\d)/g, "$1−")
    .replace(/(\w)\+(\w)/g, "$1 + $2")
    .replace(/\s*([=<>])\s*/g, "$1")
    .replace(/\s+%/g, "%")
    .replace(/\s+/g, " ")
    .trim();
}
