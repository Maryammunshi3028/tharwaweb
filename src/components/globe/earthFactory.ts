import * as THREE from 'three'
import { loadEarthLightsTexture } from './earthTexture'

/**
 * Builds a textured "earth at night" sphere. Returns immediately with a dark
 * placeholder material so the scene renders right away; swaps in the real
 * NASA texture once it loads (async, doesn't block first paint).
 */
export function createEarthMesh(radius: number, segments = 64) {
  const material = new THREE.MeshBasicMaterial({ color: 0x0b1120 })
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, segments), material)

  loadEarthLightsTexture()
    .then((texture) => {
      material.map = texture
      material.color.set(0xf3e6c8) // warm tint multiplied over the texture
      material.needsUpdate = true
    })
    .catch(() => {
      // texture failed to load (offline, blocked) — the dark placeholder stays
    })

  return mesh
}

export function createWireframeOverlay(radius: number, segments = 28) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.006, segments, Math.round(segments * 0.7)),
    new THREE.MeshBasicMaterial({ color: 0x5f93e0, wireframe: true, transparent: true, opacity: 0.08 }),
  )
}
