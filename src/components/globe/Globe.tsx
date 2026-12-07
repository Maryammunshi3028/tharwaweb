import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { latLngToVector3, makeGlowTexture } from './sphereUtils'
import { createEarthMesh, createWireframeOverlay } from './earthFactory'

const RADIUS = 2.1
const HUB = { name: 'Doha', lat: 25.28, lng: 51.53 }
const EXPANSION_CITIES = [
  { name: 'Dubai', lat: 25.2, lng: 55.27 },
  { name: 'Riyadh', lat: 24.7, lng: 46.7 },
  { name: 'Kuwait City', lat: 29.3, lng: 47.9 },
  { name: 'Muscat', lat: 23.6, lng: 58.5 },
]

function makeMarker(lat: number, lng: number, color: string, scale: number, glow: THREE.Texture) {
  const material = new THREE.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false })
  const sprite = new THREE.Sprite(material)
  sprite.position.copy(latLngToVector3(lat, lng, RADIUS))
  sprite.scale.setScalar(scale)
  return sprite
}

function makeArc(fromLat: number, fromLng: number, toLat: number, toLng: number, color: string) {
  const start = latLngToVector3(fromLat, fromLng, RADIUS)
  const end = latLngToVector3(toLat, toLng, RADIUS)
  const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS * 1.35)
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
  const points = curve.getPoints(48)
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })
  const line = new THREE.Line(geometry, material)

  const pulseGeo = new THREE.SphereGeometry(0.035, 8, 8)
  const pulseMat = new THREE.MeshBasicMaterial({ color })
  const pulse = new THREE.Mesh(pulseGeo, pulseMat)

  return { line, pulse, curve }
}

export default function Globe({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 0, 5.4)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      // No WebGL (old device, disabled GPU): skip the decorative globe rather than crash the page.
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableZoom = false
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.4
    controls.minPolarAngle = Math.PI / 2 - 0.6
    controls.maxPolarAngle = Math.PI / 2 + 0.6

    const group = new THREE.Group()
    scene.add(group)

    group.add(createEarthMesh(RADIUS))
    group.add(createWireframeOverlay(RADIUS))

    const glow = makeGlowTexture()
    group.add(makeMarker(HUB.lat, HUB.lng, '#b8992f', 0.28, glow))
    EXPANSION_CITIES.forEach((c) => group.add(makeMarker(c.lat, c.lng, '#3a5699', 0.18, glow)))

    const arcs = EXPANSION_CITIES.map((c) => {
      const arc = makeArc(HUB.lat, HUB.lng, c.lat, c.lng, '#b8992f')
      group.add(arc.line, arc.pulse)
      return arc
    })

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
    const clock = new THREE.Clock()
    function animate() {
      frameId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      if (!reduced) {
        group.rotation.y += 0.0022
        arcs.forEach((arc, i) => {
          const t = (elapsed * 0.25 + i * 0.22) % 1
          const point = arc.curve.getPoint(t)
          arc.pulse.position.copy(point)
          arc.pulse.scale.setScalar(0.3 + Math.sin(t * Math.PI) * 0.7)
        })
      }

      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      controls.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry?.dispose()
          const material = obj.material
          if (Array.isArray(material)) material.forEach((m) => m.dispose())
          else material?.dispose()
        }
      })
      glow.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className={className} />
}
