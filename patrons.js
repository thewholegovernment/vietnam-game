import { resident } from './people.js'
import { characterMaterial } from './portrait.js'
import { litMaterial } from './evening.js'
import { ease } from './motion.js'

// One visitor walks up the lane, pauses by the table and goes on.
// Drive the stride from distance so speeding up the clock cannot slide the feet.
export function visitor() {
  const phase = { value: 0 },
    stride = { value: 0 }
  const mat = litMaterial(characterMaterial())
  const before = mat.onBeforeCompile
  mat.customProgramCacheKey = () => 'cafe-visitor'
  mat.onBeforeCompile = (shader, r) => {
    before.call(mat, shader, r)
    shader.uniforms.stepPhase = phase
    shader.uniforms.stride = stride
    shader.vertexShader =
      'uniform float stepPhase, stride;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      float leg=sign(position.x);
      float cycle=sin(stepPhase)*leg;
      float lower=1.-smoothstep(.05,.88,position.y);
      transformed.z+=stride*lower*(cycle*.27-leg*.08);
      transformed.y+=stride*(lower*.078*max(0.,leg*cos(stepPhase))+.021*(1.-lower)*cos(2.*stepPhase));
      transformed.x+=.014*sin(stepPhase)*stride;
      transformed.z+=smoothstep(1.21,1.62,position.y)*.021*sin(stepPhase*.21);
      #include <project_vertex>`,
      )
  }
  const guest = resident(7, 'vendor', mat)
  return {
    guest,
    walk(t) {
      const approach = ease(t, 7.5, 8.6),
        depart = ease(t, 12, 13.1)
      stride.value = 1 - approach + depart
      const d = t - (t - 8.05) * approach + (t - 12.55) * depart
      phase.value = 5.74 * d
      guest.position.set(-0.68 + 0.41 * (approach - depart), 0, 12.56 - 1.06 * d)
      guest.rotation.y = Math.PI - (approach - depart) * 1.4
      guest.visible = guest.position.z > -11
      guest.updateMatrixWorld(true)
    },
  }
}
