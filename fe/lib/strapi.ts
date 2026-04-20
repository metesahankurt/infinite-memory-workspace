const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

export interface StrapiImage {
  id: number;
  url: string;
  width: number;
  height: number;
  name: string;
}

export interface Memory {
  id: number;
  documentId: string;
  title: string | null;
  story: string | null;
  image: StrapiImage;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryListResponse {
  data: Memory[];
  meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number } };
}

export function getStrapiImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${STRAPI_URL}${url}`;
}

export async function fetchMemories(): Promise<Memory[]> {
  const res = await fetch(
    `${STRAPI_URL}/api/memories?populate=image&sort=createdAt:desc`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch memories");
  const json: MemoryListResponse = await res.json();
  return json.data;
}

export async function createMemory(formData: FormData): Promise<Memory> {
  // First upload the image
  const imageFile = formData.get("image") as File;
  const uploadForm = new FormData();
  uploadForm.append("files", imageFile);

  const uploadRes = await fetch(`${STRAPI_URL}/api/upload`, {
    method: "POST",
    body: uploadForm,
  });
  if (!uploadRes.ok) throw new Error("Image upload failed");
  const uploaded = await uploadRes.json();
  const imageId = uploaded[0].id;

  // Then create the memory entry
  const posX = parseFloat(formData.get("positionX") as string) || 0;
  const posY = parseFloat(formData.get("positionY") as string) || 0;

  const res = await fetch(`${STRAPI_URL}/api/memories?populate=image`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        title: (formData.get("title") as string) || null,
        image: imageId,
        positionX: posX,
        positionY: posY,
        publishedAt: new Date().toISOString(),
      },
    }),
  });
  if (!res.ok) throw new Error("Failed to create memory");
  const json = await res.json();
  return json.data;
}

export async function updateMemoryStory(
  documentId: string,
  story: string,
  title: string
): Promise<Memory> {
  const res = await fetch(`${STRAPI_URL}/api/memories/${documentId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: { story, title } }),
  });
  if (!res.ok) throw new Error("Failed to update memory");
  const json = await res.json();
  return json.data;
}
