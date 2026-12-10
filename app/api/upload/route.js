import crypto from "crypto";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { fail, handleError } from "@/lib/api";

const MAX_CHARS = 4_000_000; // ~3 MB image once base64 is decoded

// Receives an image as a data URL (already resized in the browser) and stores it on Cloudinary
export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);

    const { image } = await req.json().catch(() => ({}));
    if (typeof image !== "string" || !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(image)) {
      return fail("Please choose a PNG, JPG, WEBP or GIF image.");
    }
    if (image.length > MAX_CHARS) return fail("Image is too large. Please pick one under 3 MB.");

    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;

    // shortcut: without Cloudinary keys the compressed image is stored inline in MongoDB; set the keys before deploying
    if (!cloud || !key || !secret) return NextResponse.json({ url: image }, { status: 200 });

    const folder = `packo/${user._id}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto
      .createHash("sha1")
      .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
      .digest("hex");

    const form = new FormData();
    form.append("file", image);
    form.append("api_key", key);
    form.append("timestamp", String(timestamp));
    form.append("folder", folder);
    form.append("signature", signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      console.log("Cloudinary upload failed", data);
      return fail("Image upload failed. Please try again.", 502);
    }
    return NextResponse.json({ url: data.secure_url }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
