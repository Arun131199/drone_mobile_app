const CLOUD_NAME = "dqkapkcxe";
const UPLOAD_PRESET = "vayuratha_profile";

export const uploadToCloudinary = async (localUri) => {
  const formData = new FormData();
  const filename = localUri.split("/").pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : "image/jpeg";

  formData.append("file", { uri: localUri, name: filename || "photo.jpg", type });
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error("The photo could not be uploaded. Please try again");
  }

  return data.secure_url;
};