import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Trash2, User } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import { resolveImageUrl } from "../utils/helper";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

const ProfilePhotoSelector = ({ imageUrl = "", setImageUrl }) => {
  const [preview, setPreview] = useState(() => resolveImageUrl(imageUrl));
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setPreview(resolveImageUrl(imageUrl));
  }, [imageUrl]);

  const handleChoose = () => inputRef.current?.click();

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      toast.error("Image is too large. Maximum size is 5 MB.");
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const { data } = await axiosInstance.post(API_PATHS.AUTH.UPLOAD_IMAGE, formData);

      setImageUrl?.(data.imageUrl);
      setPreview(resolveImageUrl(data.imageUrl));
      toast.success("Photo uploaded");
    } catch (error) {
      setPreview(resolveImageUrl(imageUrl));
      toast.error(error.response?.data?.message || "Could not upload the image.");
    } finally {
      URL.revokeObjectURL(objectUrl);
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    setPreview("");
    setImageUrl?.("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-slate-400 shadow-sm">
          {preview ? (
            <img src={preview} alt="Profile preview" className="h-full w-full object-cover" />
          ) : (
            <User size={30} strokeWidth={1.6} />
          )}

          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-950/55">
              <Loader2 size={22} className="animate-spin text-white" />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleChoose}
          disabled={uploading}
          className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow-md transition hover:bg-brand-700 disabled:opacity-60"
          aria-label="Upload profile photo"
        >
          <Camera size={13} />
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800">Profile photo</p>
        <p className="mt-0.5 text-xs text-slate-500">JPG, PNG or WEBP · up to 5 MB</p>
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={handleChoose}
            disabled={uploading}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 disabled:opacity-60"
          >
            {preview ? "Change photo" : "Upload photo"}
          </button>
          {preview && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-rose-500 disabled:opacity-60"
            >
              <Trash2 size={12} /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoSelector;
