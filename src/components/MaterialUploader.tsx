"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  formatFileSize,
  getMaterialBadge,
  uploadLessonMaterialFile,
  type LessonMaterial,
} from "@/lib/materials";

interface MaterialUploaderProps {
  courseSlug: string;
  materials: LessonMaterial[];
  onChange: (next: LessonMaterial[]) => void;
}

export default function MaterialUploader({
  courseSlug,
  materials,
  onChange,
}: MaterialUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    setUploading(true);

    const added: LessonMaterial[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const result = await uploadLessonMaterialFile(files[i], courseSlug);
      if (result.material) {
        added.push(result.material);
      } else if (result.error) {
        errors.push(result.error);
      }
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (added.length > 0) {
      onChange([...materials, ...added]);
    }
    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
  }

  function handleAddLink() {
    const url = linkUrl.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      setUploadError("Havola https:// bilan boshlanishi kerak.");
      return;
    }
    setUploadError(null);
    const name = linkName.trim() || "Tashqi material havolasi";
    onChange([...materials, { name, url }]);
    setLinkName("");
    setLinkUrl("");
    setShowLinkInput(false);
  }

  function handleRemove(index: number) {
    onChange(materials.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-surface-low border border-outline-variant">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="text-xs font-semibold text-primary block">
            Dars fayllari va materiallari (PDF, Word, Excel, Rasm, Kitob, ZIP)
          </label>
          <p className="text-[11px] text-on-surface-variant">
            Kompyuter yoki telefondan bir nechta fayl yuklashingiz mumkin (har
            biri 50 MB gacha)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-xs font-semibold cursor-pointer transition-colors"
          >
            {uploading ? "Yuklanmoqda..." : "+ Fayl yuklash"}
          </button>
          <button
            type="button"
            onClick={() => setShowLinkInput((v) => !v)}
            className="px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-primary hover:bg-surface text-xs font-semibold cursor-pointer transition-colors"
          >
            {showLinkInput ? "Yopish" : "+ Havola"}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-lg bg-error-container text-error text-xs font-medium">
          {uploadError}
        </div>
      )}

      {showLinkInput && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
          <input
            type="text"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            placeholder="Material nomi (masalan: Kitob PDF)"
            className="sm:col-span-5 px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-xs"
          />
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
            className="sm:col-span-5 px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-xs"
          />
          <button
            type="button"
            onClick={handleAddLink}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
          >
            Qo&apos;shish
          </button>
        </div>
      )}

      {materials.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          {materials.map((m, idx) => {
            const badge = getMaterialBadge(m.name, m.type);
            const sizeLabel = formatFileSize(m.size);
            return (
              <div
                key={`${m.url}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-lowest border border-outline-variant"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-primary hover:text-secondary truncate"
                  >
                    {m.name}
                  </a>
                  {sizeLabel && (
                    <span className="text-[10px] text-on-surface-variant shrink-0">
                      ({sizeLabel})
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="text-xs font-semibold text-error hover:underline shrink-0 cursor-pointer"
                >
                  O&apos;chirish
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
