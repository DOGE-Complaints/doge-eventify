import _ from 'lodash';

export const EARTH_RADIUS = 6371;
export const oneDegreeOfLatitudeApproxKm = 111.13292;

export function deg2Rad(deg) {
  return deg * Math.PI / 180;
}

export function pythagorasEquirectangular(point1InDeg, point2InDeg) {
  const point1 = {
    lat: deg2Rad(point1InDeg.lat),
    lng: deg2Rad(point1InDeg.lng),
  };
  const point2 = {
    lat: deg2Rad(point2InDeg.lat),
    lng: deg2Rad(point2InDeg.lng),
  };
  const x = (point2.lng - point1.lng) * Math.cos((point1.lat + point2.lat) / 2);
  const y = point2.lat - point1.lat;

  return Math.sqrt(x * x + y * y) * EARTH_RADIUS;
}

export function findNearestPoint(target, points) {
  const distanceToPoint = point => pythagorasEquirectangular(point, target);

  return _.minBy(points, distanceToPoint);
}

export function getBoundsByCenterAndRadius({ lat, lng, radius }) {
  const finalRadius = radius || 30; // default 30km

  const latChange = finalRadius / oneDegreeOfLatitudeApproxKm;
  const lonChange = Math.abs(Math.cos(lat * (Math.PI / 180)));

  const sw = {
    lat: lat - latChange,
    lng: lng - lonChange,
  };
  const ne = {
    lat: lat + latChange,
    lng: lng + lonChange,
  };

  return {
    sw,
    ne,
    nw: {
      lat: ne.lat,
      lng: sw.lng,
    },
    se: {
      lat: sw.lat,
      lng: ne.lng,
    },
  };
}
