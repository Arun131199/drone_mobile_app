/**
 * What a file really is, from its first bytes. The phone does not keep the type the server sends
 * with a download, and a file's name can be wrong.
 */
export const fileKind = (base64) => {
    if (base64.startsWith("/9j/")) return { ext: "jpg", mime: "image/jpeg", uti: "public.jpeg", photo: true };
    if (base64.startsWith("iVBORw0KGgo")) return { ext: "png", mime: "image/png", uti: "public.png", photo: true };
    if (base64.startsWith("UklGR")) return { ext: "webp", mime: "image/webp", uti: "org.webmproject.webp", photo: true };
    if (base64.startsWith("JVBERi")) return { ext: "pdf", mime: "application/pdf", uti: "com.adobe.pdf", photo: false };
    return null;
};
