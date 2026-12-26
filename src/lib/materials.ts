import { createClient } from "@/lib/supabase/client";

export interface LessonMaterial {
  name: string;
  url: string;
  type?: string;
  size?: number;
}

export const LESSON_MATERIALS_BUCKET = "lesson-materials";
export const MAX_MATERIAL_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export function parseLessonMaterials(
  rawMaterials: unknown,
  legacyPdfUrl?: string | null
): LessonMaterial[] {
  const list: LessonMaterial[] = [];

  if (Array.isArray(rawMaterials)) {
    for (const item of rawMaterials) {
      if (
        item &&
        typeof item === "object" &&
        typeof (item as { url?: unknown }).url === "string" &&
        (item as { url: string }).url.trim()
      ) {
        const m = item as {
          name?: unknown;
          url: string;
          type?: unknown;
          size?: unknown;
        };
        list.push({
          name:
            typeof m.name === "string" && m.name.trim()
              ? m.name.trim()
              : extractNameFromUrl(m.url),
          url: m.url.trim(),
          type: typeof m.type === "string" ? m.type : undefined,
          size: typeof m.size === "number" ? m.size : undefined,
        });
      }
    }
  }

  // Eski pdf_url bo'lsa va ro'yxatda hali yo'q bo'lsa qo'shib qo'yamiz
  if (
    legacyPdfUrl &&
    legacyPdfUrl.trim() &&
    !list.some((m) => m.url === legacyPdfUrl.trim())
  ) {
    list.push({
      name: extractNameFromUrl(legacyPdfUrl.trim()),
      url: legacyPdfUrl.trim(),
    });
  }

  return list;
}

export function extractNameFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const last = decodeURIComponent(u.pathname.split("/").pop() || "");
    if (last && last.length <= 80) {
      // Remove timestamp prefix like 1735000000000-filename.pdf
      return last.replace(/^\d{10,}-/, "") || "O'quv material";
    }
  } catch {
    // ignore
  }
  return "O'quv material";
}

export function isImageMaterial(name: string, type?: string): boolean {
  if (type && type.startsWith("image/")) return true;
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return ["jpg", "jpeg", "png", "webp", "gif", "bmp", "svg"].includes(ext);
}

export function getMaterialBadge(
  name: string,
  type?: string
): { label: string; className: string } {
  const ext = name.split(".").pop()?.toLowerCase() || "";

  if (ext === "pdf" || type === "application/pdf") {
    return {
      label: "PDF",
      className: "bg-error-container text-error",
    };
  }
  if (
    ["doc", "docx", "rtf", "odt"].includes(ext) ||
    type?.includes("word") ||
    type?.includes("document")
  ) {
    return {
      label: "WORD",
      className: "bg-secondary-container text-on-secondary-container",
    };
  }
  if (
    ["xls", "xlsx", "csv", "ods"].includes(ext) ||
    type?.includes("excel") ||
    type?.includes("spreadsheet")
  ) {
    return {
      label: "EXCEL",
      className: "bg-success-container text-success",
    };
  }
  if (
    ["ppt", "pptx", "odp"].includes(ext) ||
    type?.includes("presentation") ||
    type?.includes("powerpoint")
  ) {
    return {
      label: "SLAYD",
      className: "bg-warning-container text-warning",
    };
  }
  if (isImageMaterial(name, type)) {
    return {
      label: "RASM",
      className: "bg-secondary-container text-secondary",
    };
  }
  if (["zip", "rar", "7z"].includes(ext)) {
    return {
      label: "ARXIV",
      className: "bg-surface-container text-primary",
    };
  }
  if (ext === "txt") {
    return {
      label: "MATN",
      className: "bg-surface-container text-primary",
    };
  }
  return {
    label: "FAYL",
    className: "bg-surface-container text-primary",
  };
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function sanitizeFileName(fileName: string): string {
  const parts = fileName.split(".");
  const ext = parts.length > 1 ? "." + parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const base = parts
    .join(".")
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  return `${base || "material"}${ext}`;
}

export async function uploadLessonMaterialFile(
  file: File,
  courseSlug: string
): Promise<{ material?: LessonMaterial; error?: string }> {
  if (file.size > MAX_MATERIAL_SIZE_BYTES) {
    return {
      error: `"${file.name}" fayli 50 MB dan katta. Kichikroq fayl tanlang.`,
    };
  }

  const supabase = createClient();
  if (!supabase) {
    return { error: "Supabase bilan bog'lanishda xatolik." };
  }

  const safeSlug = courseSlug.replace(/[^a-z0-9-]/gi, "") || "umumiy";
  const safeName = sanitizeFileName(file.name);
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const filePath = `${safeSlug}/${uniquePrefix}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(LESSON_MATERIALS_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    if (
      uploadError.message.toLowerCase().includes("bucket") ||
      uploadError.message.toLowerCase().includes("not found")
    ) {
      return {
        error:
          "Fayl ombori hali yaratilmagan. Supabase SQL Editor da stage10_lesson_materials.sql kodini 1 marta Run qiling.",
      };
    }
    return { error: `Yuklashda xatolik (${file.name}): ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from(LESSON_MATERIALS_BUCKET)
    .getPublicUrl(filePath);

  return {
    material: {
      name: file.name,
      url: publicUrlData.publicUrl,
      type: file.type || undefined,
      size: file.size,
    },
  };
}
