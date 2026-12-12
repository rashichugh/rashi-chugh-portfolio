// Resume links are Google Drive viewer links only; never local files or downloads.
export function googleDriveResumeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.hostname !== "drive.google.com" || url.port || url.username || url.password) return null;
    const match = url.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)(?:\/view|\/preview)?\/?$/);
    const id = match?.[1] || (url.pathname === "/open" ? url.searchParams.get("id") : null);
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) return null;
    const viewer = new URL(`https://drive.google.com/file/d/${id}/view`);
    const resourceKey = url.searchParams.get("resourcekey");
    if (resourceKey) viewer.searchParams.set("resourcekey", resourceKey);
    return viewer.toString();
  } catch { return null; }
}
