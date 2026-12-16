import {
  fitBounds,
  getTilesIds,
  latLng2Tile,
  tile2LatLng,
  meters2ScreenPixels,
} from 'google-map-react/utils';
import GoogleMap from './GoogleMap';
import Marker from './Marker';

export const utils = {
  fitBounds,
  getTilesIds,
  latLng2Tile,
  tile2LatLng,
  meters2ScreenPixels,
};
export { Marker };
export default GoogleMap;
