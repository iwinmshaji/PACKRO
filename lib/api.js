import mongoose from "mongoose";
import { NextResponse } from "next/server";

export const isId = (id) => mongoose.isValidObjectId(id);

export const fail = (message, status = 400) => NextResponse.json({ message }, { status });

// Turns thrown errors into a JSON response; Mongoose validation errors become 400s
export function handleError(err) {
  if (err?.name === "ValidationError" || err?.name === "CastError") {
    const first = err.errors ? Object.values(err.errors)[0]?.message : err.message;
    return fail(first || "Invalid data", 400);
  }
  console.log(err);
  return fail("Something went wrong. Please try again.", 500);
}

// Keep only the listed keys from a request body
export const pick = (body, keys) =>
  Object.fromEntries(keys.filter((k) => body?.[k] !== undefined).map((k) => [k, body[k]]));
