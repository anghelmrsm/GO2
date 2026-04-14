import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from 'react-native-maps';
import { Colors } from '../theme/colors';

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#757575' }] },
  { featureType: 'administrative.country', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#181818' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#2c2c2c' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#8a8a8a' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#373737' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3c3c3c' }] },
  { featureType: 'road.highway.controlled_access', elementType: 'geometry', stylers: [{ color: '#4e4e4e' }] },
  { featureType: 'transit', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d3d3d' }] },
];

const DEFAULT_REGION = {
  latitude: 45.9432,
  longitude: 24.9668,
  latitudeDelta: 5,
  longitudeDelta: 5,
};

interface Coord {
  latitude: number;
  longitude: number;
}

interface MapBackgroundProps {
  departureCoord?: Coord | null;
  destinationCoord?: Coord | null;
  routeCoords?: Coord[];
  intermediateStops?: Coord[];
  accentColor?: string;
  markers?: { coord: Coord; title?: string; color?: string }[];
  children?: React.ReactNode;
  onMapPress?: (coord: Coord) => void;
  showsUserLocation?: boolean;
}

export default function MapBackground({
  departureCoord,
  destinationCoord,
  routeCoords = [],
  intermediateStops = [],
  accentColor = Colors.driver,
  markers = [],
  children,
  onMapPress,
  showsUserLocation = false,
}: MapBackgroundProps) {
  const region = departureCoord
    ? {
        latitude: destinationCoord
          ? (departureCoord.latitude + destinationCoord.latitude) / 2
          : departureCoord.latitude,
        longitude: destinationCoord
          ? (departureCoord.longitude + destinationCoord.longitude) / 2
          : departureCoord.longitude,
        latitudeDelta: destinationCoord
          ? Math.abs(departureCoord.latitude - destinationCoord.latitude) * 1.5 + 0.5
          : 0.5,
        longitudeDelta: destinationCoord
          ? Math.abs(departureCoord.longitude - destinationCoord.longitude) * 1.5 + 0.5
          : 0.5,
      }
    : DEFAULT_REGION;

  return (
    <View style={styles.container}>
      <MapView
        testID="map-background"
        style={StyleSheet.absoluteFillObject}
        customMapStyle={DARK_MAP_STYLE}
        region={region}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        showsCompass={false}
        showsTraffic={false}
        showsBuildings={false}
        showsIndoors={false}
        showsPointsOfInterest={false}
        onPress={(e) => onMapPress?.(e.nativeEvent.coordinate)}
      >
        {departureCoord && (
          <Marker
            coordinate={departureCoord}
            title="Plecare"
            pinColor={accentColor}
          />
        )}
        {destinationCoord && (
          <Marker
            coordinate={destinationCoord}
            title="Destinație"
            pinColor={Colors.error}
          />
        )}
        {intermediateStops.map((stop, idx) => (
          <Marker
            key={`stop-${idx}`}
            coordinate={stop}
            title={`Oprire ${idx + 1}`}
            pinColor={Colors.warning}
          />
        ))}
        {markers.map((m, idx) => (
          <Marker
            key={`marker-${idx}`}
            coordinate={m.coord}
            title={m.title}
            pinColor={m.color || accentColor}
          />
        ))}
        {routeCoords.length > 1 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor={accentColor}
            strokeWidth={4}
          />
        )}
      </MapView>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.trueBlack,
  },
});
