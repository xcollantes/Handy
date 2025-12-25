import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { commands, type ModelInfo } from "@/bindings";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface AddCustomModelProps {
  onModelAdded: (model: ModelInfo) => void;
  onCancel: () => void;
  onError?: (error: string) => void;
}

const AddCustomModel: React.FC<AddCustomModelProps> = ({
  onModelAdded,
  onCancel,
  onError,
}) => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [path, setPath] = useState("");
  const [engineType, setEngineType] = useState<"whisper" | "parakeet">(
    "whisper",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; path?: string }>({});

  // Auto-detect engine type when path changes.
  const handlePathChange = (newPath: string) => {
    setPath(newPath);
    setErrors((prev) => ({ ...prev, path: undefined }));

    // Auto-detect engine type based on path
    if (newPath.toLowerCase().includes("parakeet")) {
      setEngineType("parakeet");
    }

    // Auto-fill name if empty
    if (!name && newPath) {
      const fileName = newPath.split(/[/\\]/).pop() || "";
      const baseName = fileName.replace(/\.(bin|onnx|ggml)$/i, "");
      if (baseName) {
        setName(baseName);
      }
    }
  };

  const validate = (): boolean => {
    const newErrors: { name?: string; path?: string } = {};

    if (!name.trim()) {
      newErrors.name = t("modelSelector.customModelNameRequired");
    }

    if (!path.trim()) {
      newErrors.path = t("modelSelector.customModelPathRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await commands.addCustomModel(name.trim(), path.trim(), engineType);

      if (result.status === "ok") {
        onModelAdded(result.data);
      } else {
        const errorMsg = t("modelSelector.customModelError", {
          error: result.error,
        });
        setErrors({ path: errorMsg });
        onError?.(errorMsg);
      }
    } catch (err) {
      const errorMsg = t("modelSelector.customModelError", {
        error: String(err),
      });
      setErrors({ path: errorMsg });
      onError?.(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      <div className="text-sm font-medium text-text/80 border-b border-mid-gray/20 pb-2 mb-3">
        {t("modelSelector.addCustomModel")}
      </div>

      {/* Model Name */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-text/70">
          {t("modelSelector.customModelName")}
        </label>
        <Input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder={t("modelSelector.customModelNamePlaceholder")}
          className="w-full"
          disabled={isSubmitting}
        />
        {errors.name && (
          <p className="text-xs text-red-400">{errors.name}</p>
        )}
      </div>

      {/* Model Path */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-text/70">
          {t("modelSelector.customModelPath")}
        </label>
        <Input
          type="text"
          value={path}
          onChange={(e) => handlePathChange(e.target.value)}
          placeholder={t("modelSelector.customModelPathPlaceholder")}
          className="w-full"
          disabled={isSubmitting}
        />
        <p className="text-xs text-text/50">
          Enter the full path to your model file (.bin, .onnx) or directory
        </p>
        {errors.path && (
          <p className="text-xs text-red-400">{errors.path}</p>
        )}
      </div>

      {/* Engine Type */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-text/70">
          {t("modelSelector.customModelEngineType")}
        </label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="engineType"
              value="whisper"
              checked={engineType === "whisper"}
              onChange={() => setEngineType("whisper")}
              disabled={isSubmitting}
              className="accent-logo-primary"
            />
            <span className="text-sm">
              {t("modelSelector.customModelEngineWhisper")}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="engineType"
              value="parakeet"
              checked={engineType === "parakeet"}
              onChange={() => setEngineType("parakeet")}
              disabled={isSubmitting}
              className="accent-logo-primary"
            />
            <span className="text-sm">
              {t("modelSelector.customModelEngineParakeet")}
            </span>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2 border-t border-mid-gray/20">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          {t("modelSelector.cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? t("common.loading") : t("modelSelector.addModel")}
        </Button>
      </div>
    </form>
  );
};

export default AddCustomModel;

