import _ from 'lodash';

const roundFinalValue = value => _.round(value, 3);

export const dialogParams = {
  maxY: 42,
  minScale: 0.78,
};

export const backdropParams = {
  maxOpacity: 0.45,
};

export const getNormalizedValue = value =>
  _.clamp(roundFinalValue(value), 0, 1);

export const customValuesInterpolation = (value1, value2, t, clamp = false) => {
  const progress = getNormalizedValue(t);
  const computedValue = value2 * progress + value1 * (1 - progress);
  const value = roundFinalValue(computedValue);
  return clamp ? _.clamp(value, ...[value1, value2].sort()) : value;
};

export const yInterpolation = t =>
  customValuesInterpolation(-dialogParams.maxY, 0, t);

export const scaleInterpolation = t =>
  customValuesInterpolation(dialogParams.minScale, 1, t);

export const dialogInterpolation = (t, isLeaving = false) => {
  const y = isLeaving ? yInterpolation(t) : '0.0';
  const scale = isLeaving ? '1.0' : scaleInterpolation(t);
  // perspective(1px) - fix font smooth
  const transform = `
    perspective(1px)
    translate3d(0, ${y}px, 0)
    scale(${scale})
  `;

  return {
    opacity: getNormalizedValue(t),
    WebkitTransform: transform,
    transform,
    WebkitWillChange: 'transform',
    willChange: 'transform',
  };
};

export const backdropInterpolation = t => ({
  opacity: customValuesInterpolation(0, backdropParams.maxOpacity, t, true),
});
