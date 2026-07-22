export function bigintString(value: unknown) {
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "toString" in value && typeof value.toString === "function") {
    return value.toString();
  }
  if (typeof value === "number" && Number.isSafeInteger(value)) return `${value}`;
  return "unavailable";
}
