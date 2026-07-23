import * as THREE from 'three'
import earthLightsUrl from '../../assets/earth-lights.jpg'

// NASA "Night Lights 2012 — The Black Marble" composite. NASA imagery is
// public domain (US federal government work) — safe to use directly, no
// license/attribution required, unlike arbitrary stock photography.
//
// Bundled locally rather than fetched from eoimages.gsfc.nasa.gov: NASA's
// image server doesn't send CORS headers, and WebGL refuses to upload a
// cross-origin image as a texture without them (a browser security rule,
// not an environment quirk) — so a live fetch fails silently. Serving it
// from our own origin sidesteps that entirely.

let cached: Promise<THREE.Texture> | null = null

export function loadEarthLightsTexture(): Promise<THREE.Texture> {
  if (cached) return cached
  const loader = new THREE.TextureLoader()
  cached = new Promise((resolve, reject) => {
    loader.load(
      earthLightsUrl,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 4
        resolve(texture)
      },
      undefined,
      reject,
    )
  })
  return cached
}
