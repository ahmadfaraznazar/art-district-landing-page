/**
 * Media uploads for the CRM.
 *
 * The old Nytro CRM posts every form document (passport, visa, payment proof,
 * booking form, …) to `media/upload`, where the API stores it on Cloudinary and
 * answers with the hosted URLs. Only that URL is saved on the record, so the
 * same helper backs every `type: "file"` field in the new frontend.
 */

import { crm } from "./client";

interface MediaUploadResponse {
  message?: string;
  urls?: string[];
  /** Some envelopes wrap the payload. */
  data?: { urls?: string[] };
}

/**
 * Upload one file and return its Cloudinary URL.
 *
 * @param file   File picked by the user.
 * @param place  Optional Cloudinary folder on the API side (defaults to `uploads`).
 */
export async function uploadCrmFile(file: File, place?: string): Promise<string> {
  const form = new FormData();
  // The API reads the file off `files` (multer `upload.array("files", 10)`).
  form.append("files", file);
  if (place) form.append("place", place);

  const res = await crm.upload<MediaUploadResponse>("media/upload", form);
  const url = res?.urls?.[0] ?? res?.data?.urls?.[0];

  if (!url) {
    throw new Error(res?.message || "Upload failed. Please try again.");
  }

  return url;
}
