// SPDX-License-Identifier: MIT
// SCENE.cbl on the GPU. One Stage is one WebGL context; it can hold any number
// of games, so a page full of them still needs only one.
import { compile } from '../third_party/cobgl/cobgl.js';
import { compileScene, TICKS_PER_SECOND } from './machine.js';

const VERTEX = `       IDENTIFICATION DIVISION.
       PROGRAM-ID. CORNERS.
       DATA DIVISION.
       LINKAGE SECTION.
       01 VERTEX.
          05 VERTEX-NO         PIC S9(9) COMP-5.
       01 CORNER.
          05 CORNER-X          COMP-1.
          05 CORNER-Y          COMP-1.
       PROCEDURE DIVISION USING VERTEX CORNER.
       PLACE-THE-CORNER.
           MOVE -1.0 TO CORNER-X CORNER-Y
           IF VERTEX-NO = 1
               MOVE 3.0 TO CORNER-X
           END-IF
           IF VERTEX-NO = 2
               MOVE 3.0 TO CORNER-Y
           END-IF
           GOBACK.
`;

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!this.gl) throw new Error('This browser has no WebGL 2, which the pictures need.');
    this.vertex = this.shader(this.gl.VERTEX_SHADER, compile(VERTEX).code);
  }
  shader(type, code) {
    const { gl } = this, s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('The graphics driver refused SCENE: ' + gl.getShaderInfoLog(s));
    return s;
  }
  // Throws a CobolError when SCENE.cbl is wrong.
  load(source, books, rules) {
    const { gl } = this, scene = compileScene(source, books, rules), p = gl.createProgram();
    const fragment = this.shader(gl.FRAGMENT_SHADER, scene.code);
    gl.attachShader(p, this.vertex); gl.attachShader(p, fragment); gl.linkProgram(p); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('The graphics driver refused SCENE: ' + gl.getProgramInfoLog(p));
    return new Scene(this, p, scene);
  }
}

class Scene {
  constructor(stage, program, { uniforms, samplers, linkage, code }) {
    const { gl } = this.stage = stage;
    this.program = program; this.code = code;
    this.uniforms = uniforms.map(u => ({ ...u, at: gl.getUniformLocation(program, u.id) }));
    this.textures = samplers.map((s, unit) => {
      const { fields } = linkage.find(r => r.name === s.name), dims = fields[0].dims;
      const width = dims.at(-1), height = dims.slice(0, -1).reduce((a, b) => a * b, 1), texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      return { at: gl.getUniformLocation(program, s.id), unit, texture, width, height, fields, texels: new Int32Array(width * height * 4) };
    });
  }
  draw(machine, width, height) {
    const { gl, canvas } = this.stage;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height);
    gl.useProgram(this.program);
    const screen = { SCREEN_W: width, SCREEN_H: height, CLOCK: machine.ticks / TICKS_PER_SECOND };
    for (const u of this.uniforms) gl[u.type === 'int' ? 'uniform1i' : 'uniform1f'](u.at, screen[u.id] ?? machine.L[u.id]);
    for (const t of this.textures) {
      t.fields.forEach((f, channel) => { const from = machine.L[f.id]; for (let i = 0; i < from.length; i++) t.texels[i * 4 + channel] = from[i]; });
      gl.activeTexture(gl.TEXTURE0 + t.unit); gl.bindTexture(gl.TEXTURE_2D, t.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32I, t.width, t.height, 0, gl.RGBA_INTEGER, gl.INT, t.texels);
      gl.uniform1i(t.at, t.unit);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  dispose() { const { gl } = this.stage; gl.deleteProgram(this.program); for (const t of this.textures) gl.deleteTexture(t.texture); }
}
