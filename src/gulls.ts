import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import type { Scene } from '@babylonjs/core/scene'

// One draw for the whole flock. Local X runs along the wings, +Z to the beak.
// UV carries the bird number and the shade of each facet.
export function gulls(scene:Scene){
  const mesh=new Mesh('Mouettes',scene)
  const positions:number[]=[], indices:number[]=[], uvs:number[]=[]
  type Point=[number,number,number]
  for(let bird=0;bird<9;bird++){
    function face(a:Point,b:Point,c:Point,shade:number){
      const start=positions.length/3
      positions.push(...a,...b,...c)
      indices.push(start,start+1,start+2)
      uvs.push(bird,shade,bird,shade,bird,shade)
    }
    const beak:Point=[0,.03,.35],tail:Point=[0,0,-.36]
    for(const side of [-1,1]){
      const flank:Point=[side*.066,0,0],belly:Point=[0,-.065,.07]
      face(beak,flank,belly,.6)
      face(tail,flank,belly,.36)
      face(beak,flank,tail,.9)
      face([0,0,-.15],[side*.12,.02,-.39],tail,.44)
      const wrist:Point=[side*.48,.115,.14],elbow:Point=[side*.42,.09,-.09]
      const tip:Point=[side,.015,-.16],primary:Point=[side*.78,.065,-.015]
      face([0,0,.14],wrist,flank,.77)
      face(flank,wrist,elbow,.63)
      face(flank,elbow,[0,0,-.18],.49)
      face(wrist,primary,elbow,.51)
      face(elbow,primary,tip,.06)
    }
  }
  const data=new VertexData()
  Object.assign(data,{positions,indices,uvs})
  data.applyToMesh(mesh)
  mesh.alwaysSelectAsActiveMesh=true
  mesh.isPickable=false
  return mesh
}

export const flight = `
uniform float seconds;
varying float shade;
vec3 fly(vec3 point, float id) {
  float groupId = floor(id / 3.0);
  float i = mod(id, 3.0);
  float phase = seconds + 2.31 * id;
  float az = seconds * 0.058 - 0.48 + 2.0943951 * groupId + i * 0.128;
  float height = 0.189 + 0.024 * cos(i * 3.7) + 0.017 * sin(phase * 0.78);
  vec3 radial = vec3(sin(az), 0.0, cos(az));
  vec3 tangent = vec3(radial.z, 0.0, -radial.x);
  float bank = 0.22 * sin(phase * 0.95);
  float flap = smoothstep(0.0, 0.65, sin(phase * 1.12));
  float beat = phase * 14.5;
  float span = abs(point.x);
  point.y += bank * point.x + flap * (min(span, 0.48) * 0.53 * sin(beat)
           + max(span - 0.48, 0.0) * 0.78 * sin(beat - 0.72));
  point.x *= 1.0 - 0.16 * flap * abs(sin(beat));
  float course = 0.79 + 0.29 * sin(phase * 0.61);
  vec3 forward = tangent * cos(course) - radial * sin(course);
  vec3 wing = cross(vec3(0.,1.,0.), forward);
  vec3 body = wing * point.x + forward * point.z + vec3(0.,point.y,0.);
  shade = uv.y;
  return radial + vec3(0.,height,0.) + body * (0.037 - 0.004 * i);
}`
