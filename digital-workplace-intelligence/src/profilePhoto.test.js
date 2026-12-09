import test from "node:test";
import assert from "node:assert/strict";
import { MAX_PROFILE_PHOTO_BYTES, profilePhotoError } from "./profilePhoto.js";

test("profile photo accepts only bounded raster images", () => {
  assert.equal(profilePhotoError({ type: "image/png", size: 1024 }), null);
  assert.equal(profilePhotoError({ type: "image/svg+xml", size: 1024 }), "Choose a JPG, PNG, or WebP image.");
  assert.equal(profilePhotoError({ type: "image/jpeg", size: MAX_PROFILE_PHOTO_BYTES + 1 }), "Choose an image smaller than 5 MB.");
  assert.equal(profilePhotoError({ type: "image/webp", size: 0 }), "Choose a nonempty image.");
  assert.equal(profilePhotoError(null), "Choose a photo to preview.");
});
