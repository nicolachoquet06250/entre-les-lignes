import type { Scene } from '@babylonjs/core/scene'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { gulls, flight } from './gulls'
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

#ifdef GULLS
${flight}
#endif
void main() {
  vec3 point = position;
  #ifdef GULLS
  point = fly(position, uv.x);
  #endif
  vec2 yz = mat2(framing.x, framing.y, -framing.y, framing.x)
          * vec2(point.y, point.z * framing.z);
  vec4 direction = vec4(point.x, yz, 0.0);
  direction.xz = mat2(heading.x, heading.y, -heading.y, heading.x) * direction.xz;
  vec4 p = viewProjection * direction;
  #ifdef MULTIVIEW
  if (gl_ViewID_OVR == 1u) p = viewProjectionR * direction;
  #endif
  gl_Position = p.xyww;
  #ifdef GULLS
  gl_Position.z *= 0.99999;
  #endif
  // Babylon places +Z at u=0.75. Let the sampler wrap across the join,
  // keeping UV derivatives continuous for the mipmaps.
  skyUV = uv - vec2(0.25, 0.0);
}`

const fragmentSource = `
precision highp float;
uniform sampler2D coast;
uniform float seconds;
varying vec2 skyUV;
void main() {
  // The headland and the sails extend below the horizon in riviera-360.
  float u = fract(skyUV.x);
  float v = skyUV.y;
  float shore = smoothstep(0.535, 0.55, u) * (1.0 - smoothstep(0.756, 0.782, u));
  float edge = 0.509 + shore * 0.057;
  edge = max(edge, 0.509 + 0.048 * (1.0 - smoothstep(0.006, 0.013, abs(u - 0.287))));
  edge = max(edge, 0.529 - 1.65 * abs(u - 0.481));
  edge = max(edge, 0.522 - 1.45 * abs(u - 0.373));
  edge = max(edge, 0.520 - 1.45 * abs(u - 0.254));
  edge = max(edge, 0.514 - 1.45 * abs(u - 0.526));
  float water = smoothstep(edge, edge + 0.016, v) * (1.0 - smoothstep(0.83, 0.99, v));
  vec2 offset = vec2(0.);
  float light = 0.;
  if (water > 0.) {
    float x = 6.2831853 * skyUV.x;
    float t = seconds;
    float swell = sin(17.0*x + 243.0*v + 1.17*t);
    float ripple = sin(48.0*x - 586.0*v + 1.9*t + swell);
    float crest = sin(83.0*x + 925.0*v - 2.25*t + ripple);
    offset = water * vec2(0.00027 * ripple, 0.00092 * swell + 0.00048 * crest);
    light = water * (0.013 * ripple + 0.009 * swell + 0.105 * smoothstep(1.54, 2., crest + ripple));
  }
  gl_FragColor = texture2D(coast, skyUV + offset) + vec4(light * vec3(0.78,0.96,1.), 0.);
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
  const flock = gulls(scene)
  const uniforms = ['viewProjection', 'framing', 'heading', 'seconds']
  const birds = new ShaderMaterial('Vol', scene, { vertexSource, fragmentSource: `
    precision highp float;
    varying float shade;
    void main() {
      gl_FragColor = vec4(mix(vec3(.12,.19,.26), vec3(.83,.88,.90), shade), 1.);
    }` }, {attributes:['position','uv'], uniforms, defines:['#define GULLS']})
  birds.backFaceCulling = false
  flock.material = birds
  const material = new ShaderMaterial('Baie', scene, { vertexSource, fragmentSource }, {
    attributes: ['position', 'uv'], uniforms, samplers: ['coast'],
  })
  material.disableDepthWrite = true
  material.setTexture('coast', texture)
  dome.material = material
  const heading = new Vector2()
  const framing = new Vector3()

  let seconds = 0
  for (const shader of [material, birds]) {
    shader.setVector2('heading', heading)
    shader.setVector3('framing', framing)
  }
  return {
    frame(book: number, elevation: number, compact: boolean, yaw=0, elapsed=0) {
      // The book is viewed from above. Compose a wider view through its
      // window, then restore the undistorted sphere in rooms and in XR.
      const angle = book * (elevation - (compact ? 0.19 : 0.28))
      framing.set(Math.cos(angle), Math.sin(angle), 1 + 1.15 * book)
      heading.set(Math.cos(yaw),Math.sin(yaw))
      seconds += elapsed
      material.setFloat('seconds', seconds)
      birds.setFloat('seconds', seconds)
    },
    dispose() { flock.dispose(false, true); dome.dispose(false, true) },
  }
}
