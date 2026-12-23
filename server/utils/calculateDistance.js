const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const earthRadius = 6371000;

  const toRadians = (degree) => (degree * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

export const validateCoordinates = ({
  latitude,
  longitude,
  accuracy,
}) => {
  if (
    latitude === undefined ||
    longitude === undefined ||
    accuracy === undefined ||
    latitude === null ||
    longitude === null ||
    accuracy === null ||
    latitude === "" ||
    longitude === "" ||
    accuracy === ""
  ) {
    throw new Error("Latitude, longitude and accuracy are required");
  }

  const lat = Number(latitude);
  const lng = Number(longitude);
  const gpsAccuracy = Number(accuracy);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error("Invalid latitude");
  }

  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw new Error("Invalid longitude");
  }

  if (!Number.isFinite(gpsAccuracy) || gpsAccuracy < 0) {
    throw new Error("Invalid GPS accuracy");
  }

  return {
    latitude: lat,
    longitude: lng,
    accuracy: gpsAccuracy,
  };
};

export const validateGeofence = ({
  employeeLatitude,
  employeeLongitude,
  accuracy,
  office,
  companyPolicy,
}) => {
  const employeeLocation = validateCoordinates({
    latitude: employeeLatitude,
    longitude: employeeLongitude,
    accuracy,
  });

  if (!office || !companyPolicy) {
    throw new Error("Office or company policy not found");
  }

  if (!office.isActive || office.isDeleted === true) {
    throw new Error("Office is inactive");
  }

  if (!companyPolicy.geofencePolicy?.enabled) {
    throw new Error("Geofencing is disabled");
  }

  const maxAccuracy =
    companyPolicy.geofencePolicy.maxGpsAccuracy ?? 50;

  // GPS accuracy debugging
  console.log("GPS ACCURACY DEBUG:", {
    receivedAccuracy: employeeLocation.accuracy,
    maxAllowedAccuracy: maxAccuracy,
  });

  // Validate GPS accuracy
  if (employeeLocation.accuracy > maxAccuracy) {
    throw new Error(
      `GPS accuracy is ${employeeLocation.accuracy}m. Maximum allowed accuracy is ${maxAccuracy}m. Please wait for a better GPS signal and try again.`
    );
  }

  const radius =
    office.radius ??
    companyPolicy.geofencePolicy.defaultRadius;

  if (!Number.isFinite(radius) || radius <= 0) {
    throw new Error("Invalid geofence radius");
  }

  if (
    !office.location ||
    !Number.isFinite(Number(office.location.latitude)) ||
    !Number.isFinite(Number(office.location.longitude))
  ) {
    throw new Error("Invalid office coordinates");
  }

  const distance = calculateDistance(
    Number(office.location.latitude),
    Number(office.location.longitude),
    employeeLocation.latitude,
    employeeLocation.longitude
  );

  return {
    isInside: distance <= radius,
    distance: Math.round(distance),
    radius,
    accuracy: employeeLocation.accuracy,
    employeeLocation,
  };
};