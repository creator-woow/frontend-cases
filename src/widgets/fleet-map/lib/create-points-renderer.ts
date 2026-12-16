import { Fleet, VehicleStatus } from 'entities/vehicle';
import { Camera } from 'shared/lib';

import { FRAGMENT_SHADER, VERTEX_SHADER } from './shaders';

const ALL_STATUSES_COUNT = 3;

const createShader = (
  gl: WebGLRenderingContext,
  type: number,
  source: string,
) => {
  const shader = gl.createShader(type);

  if (!shader) throw new Error('Could not create a shader');

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  return shader;
};

const createProgram = (gl: WebGLRenderingContext) => {
  const program = gl.createProgram();

  gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(
    program,
    createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER),
  );
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? 'Could not link shaders');

  return program;
};

interface DrawParams {
  fleet: Fleet;
  camera: Camera;
  pointSize: number;
  ratio: number;
  statuses: VehicleStatus[];
}

export const createPointsRenderer = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext('webgl', { antialias: false });

  if (!gl) return null;

  const program = createProgram(gl);
  const positionBuffer = gl.createBuffer();
  const statusBuffer = gl.createBuffer();
  const positionAttribute = gl.getAttribLocation(program, 'position');
  const statusAttribute = gl.getAttribLocation(program, 'status');
  const centerUniform = gl.getUniformLocation(program, 'center');
  const scaleUniform = gl.getUniformLocation(program, 'scale');
  const pointSizeUniform = gl.getUniformLocation(program, 'pointSize');
  const visibilityUniform = gl.getUniformLocation(program, 'visibility');

  gl.enable(gl.DEPTH_TEST);

  return {
    draw: ({ fleet, camera, pointSize, ratio, statuses }: DrawParams) => {
      const { x, y, zoom } = camera;
      const visibility = Array.from(
        { length: ALL_STATUSES_COUNT },
        (_, status) => (statuses.includes(status) ? 1 : 0),
      );

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, fleet.positions, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(positionAttribute);
      gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, statusBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, fleet.statuses, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(statusAttribute);
      gl.vertexAttribPointer(statusAttribute, 1, gl.UNSIGNED_BYTE, false, 0, 0);

      gl.uniform2f(centerUniform, x, y);
      gl.uniform2f(
        scaleUniform,
        (2 * zoom * ratio) / canvas.width,
        (-2 * zoom * ratio) / canvas.height,
      );
      gl.uniform1f(pointSizeUniform, pointSize * ratio);
      gl.uniform3fv(visibilityUniform, visibility);
      gl.drawArrays(gl.POINTS, 0, fleet.count);
    },
  };
};
