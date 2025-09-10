import { handleRequest } from "./handleRequest";

export const uploadSecretSantaCSV = async (
  file: File,
  setProgress?: (percent: number) => void
) => {
  const formData = new FormData();
  formData.append("file", file);

  return handleRequest("/secretSantaUpload", {
    method: "POST",
    body: formData,
    onProgress: (p) => {
      setProgress?.(p);
    },
  });
};
