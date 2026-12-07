import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createEarthMesh, createWireframeOverlay } from './earthFactory'

/**
 * Full-bleed, non-interactive, slowly-rotating earth used as a hero backdrop —
 * camera sits close to the surface so the glow fills the whole width of a
 * wide, short container rather than reading as a small floating badge.
 */
export default function AmbientEarth({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    camera.position.set(0, 0, 6.4)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      // No WebGL (old device, disabled GPU): skip the decorative globe rather than crash the page.
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    container.appendChild(renderer.domElement)

    const RADIUS = 5.6
    const group = new THREE.Group()
    group.rotation.x = 0.32
    group.position.y = -3.4
    scene.add(group)

    const earth = createEarthMesh(RADIUS, 72)
    group.add(earth)
    group.add(createWireframeOverlay(RADIUS, 32))

    function resize() {
      if (!container) return
      const { clientWidth, clientHeight } = container
      if (clientWidth === 0 || clientHeight === 0) return
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
    }
    resize()
    requestAnimationFrame(resize)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    let frameId: number
    function animate() {
      frameId = requestAnimationFrame(animate)
      if (!reduced) group.rotation.y += 0.0012
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose()
          const material = obj.material
          if (Array.isArray(material)) material.forEach((m) => m.dispose())
          else material?.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className={className} />
}
