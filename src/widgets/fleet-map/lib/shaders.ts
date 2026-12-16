export const VERTEX_SHADER = `
  attribute vec2 position;
  attribute float status;
  uniform vec2 center;
  uniform vec2 scale;
  uniform float pointSize;
  uniform vec3 visibility;
  varying vec3 color;

  void main() {
    bool isParked = status > 0.5 && status < 1.5;
    bool isBroken = status > 1.5;
    float isVisible = isBroken ? visibility.z : isParked ? visibility.y : visibility.x;

    color = isBroken
      ? vec3(0.83, 0.13, 0.11)
      : isParked ? vec3(0.49, 0.55, 0.61) : vec3(0.07, 0.35, 0.69);
    gl_Position = vec4((position - center) * scale, isBroken ? -0.5 : 0.0, 1.0);
    gl_PointSize = isVisible * pointSize * (isBroken ? 2.2 : 1.0);

    if (isVisible < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

export const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec3 color;

  void main() {
    if (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;

    gl_FragColor = vec4(color, 1.0);
  }
`;
