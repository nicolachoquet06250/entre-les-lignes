import type { Scene } from '@babylonjs/core/scene'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import panorama from './riviera-360.jpg'

// Use a direction (w=0) so neither walking nor the distance between XR
// eyes moves the horizon. Keep all fragments on the far clip plane.
const vertexSource = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 viewProjection;
#ifdef MULTIVIEW
uniform mat4 viewProjectionR;
#endif
uniform vec3 framing;
uniform vec2 heading;
varying vec2 skyUV;

void main() {
  vec2 yz = mat2(framing.x, framing.y, -framing.y, framing.x)
          * vec2(position.y, position.z * framing.z);
  vec4 direction = vec4(position.x, yz, 0.0);
  direction.xz = mat2(heading.x, heading.y, -heading.y, heading.x) * direction.xz;
  vec4 p = viewProjection * direction;
  #ifdef MULTIVIEW
  if (gl_ViewID_OVR == 1u) p = viewProjectionR * direction;
  #endif
  gl_Position = p.xyww;
  // Babylon places +Z at u=0.75. Let the sampler wrap across the join,
  // keeping UV derivatives continuous for the mipmaps.
  skyUV = uv - vec2(0.25, 0.0);
}`

const fragmentSource = `
precision highp float;
uniform sampler2D coast;
varying vec2 skyUV;
void main() {
  gl_FragColor = texture2D(coast, skyUV);
}`

export function createSky(scene: Scene) {
  const dome = CreateSphere('Riviera 360°', {
    diameter: 2, segments: 62, sideOrientation: Mesh.BACKSIDE,
  }, scene)
  dome.infiniteDistance = true
  dome.alwaysSelectAsActiveMesh = true
  dome.isPickable = false
  dome.applyFog = false

  const texture = new Texture(panorama, scene, false, false, Texture.TRILINEAR_SAMPLINGMODE)
  texture.wrapU = Texture.WRAP_ADDRESSMODE
  texture.wrapV = Texture.CLAMP_ADDRESSMODE
  const material = new ShaderMaterial('Baie', scene, { vertexSource, fragmentSource }, {
    attributes: ['position', 'uv'], uniforms: ['viewProjection', 'framing', 'heading'], samplers: ['coast'],
  })
  material.disableDepthWrite = true
  material.setTexture('coast', texture)
  dome.material = material
  const heading = new Vector2()
  const framing = new Vector3()

  return {
    frame(book: number, elevation: number, compact: boolean, yaw=0) {
      // The book is viewed from above. Compose a wider view through its
      // window, then restore the undistorted sphere in rooms and in XR.
      const angle = book * (elevation - (compact ? 0.19 : 0.28))
      framing.set(Math.cos(angle), Math.sin(angle), 1 + 1.15 * book)
      material.setVector2('heading', heading.set(Math.cos(yaw),Math.sin(yaw)))
      material.setVector3('framing', framing)
    },
    dispose() { dome.dispose(false, true) },
  }
}
