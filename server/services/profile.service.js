
import sharp from "sharp";

export const compressProfileImage = async (fileBuffer) => {
  const compressedBuffer = await sharp(fileBuffer)
    .rotate()
    .resize({
      width: 400,
      height: 400,
      fit: "cover",
      withoutEnlargement: true,
    })
    .webp({
      quality: 70,
      effort: 5,
    })
    .toBuffer();

  return {
    data: compressedBuffer,
    contentType: "image/webp",
  };
};
