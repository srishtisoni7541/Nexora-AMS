
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getMyTodayAttendance,
  getMyAttendanceHistory,
  checkIn as checkInAPI,
  checkOut as checkOutAPI,
  startLunch as startLunchAPI,
  endLunch as endLunchAPI,
  trackLocation as trackLocationAPI,
} from "../services/attendance.service";

const AttendanceContext = createContext(null);

export const AttendanceProvider = ({ children }) => {
  const [attendance, setAttendance] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------
  // ERROR HELPER
  // --------------------------------

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.message ||
    "Something went wrong";

  // --------------------------------
  // FETCH TODAY'S ATTENDANCE
  // --------------------------------

  const fetchTodayAttendance = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyTodayAttendance();

      setAttendance(data);

      return data;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------
  // GET CURRENT LOCATION
  // --------------------------------

  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(
          new Error("Geolocation is not supported by this browser")
        );
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
        },
        (error) => {
          let message = "Unable to get your location";

          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = "Location permission denied. Please allow location access.";
              break;

            case error.POSITION_UNAVAILABLE:
              message = "Your current location is unavailable.";
              break;

            case error.TIMEOUT:
              message = "Location request timed out. Please try again.";
              break;

            default:
              message = error.message || message;
          }

          reject(new Error(message));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  // --------------------------------
  // COMMON ACTION HANDLER
  // --------------------------------

  const performAction = useCallback(
    async (callback) => {
      try {
        setActionLoading(true);
        setError("");

        const result = await callback();

        // Refresh attendance after successful action
        await fetchTodayAttendance();

        return result;
      } catch (err) {
        setError(getErrorMessage(err));
        throw err;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchTodayAttendance]
  );

  // --------------------------------
  // EMPLOYEE CHECK-IN
  // --------------------------------

  const checkIn = useCallback(
    async (officeId) => {
      if (!officeId) {
        throw new Error("Assigned office not found");
      }

      return performAction(async () => {
        const location = await getCurrentLocation();

        return checkInAPI({
          officeId,
          ...location,
        });
      });
    },
    [performAction, getCurrentLocation]
  );

  // --------------------------------
  // EMPLOYEE CHECK-OUT
  // --------------------------------

  const checkOut = useCallback(async () => {
    return performAction(async () => {
      const location = await getCurrentLocation();

      return checkOutAPI(location);
    });
  }, [performAction, getCurrentLocation]);

  // --------------------------------
  // START LUNCH
  // --------------------------------

  const startLunch = useCallback(async () => {
    return performAction(async () => {
      const location = await getCurrentLocation();

      return startLunchAPI(location);
    });
  }, [performAction, getCurrentLocation]);

  // --------------------------------
  // END LUNCH
  // --------------------------------

  const endLunch = useCallback(async () => {
    return performAction(async () => {
      const location = await getCurrentLocation();

      return endLunchAPI(location);
    });
  }, [performAction, getCurrentLocation]);

  // --------------------------------
  // TRACK EMPLOYEE LOCATION
  // --------------------------------

  const trackEmployeeLocation = useCallback(async () => {
    try {
      const location = await getCurrentLocation();

      const result = await trackLocationAPI(location);

      // Refresh attendance if backend automatically checks out
      if (result?.status === "checked_out") {
        await fetchTodayAttendance();
      }

      return result;
    } catch (err) {
      console.error(
        "Location tracking failed:",
        getErrorMessage(err)
      );

      throw err;
    }
  }, [getCurrentLocation, fetchTodayAttendance]);

  // --------------------------------
  // ATTENDANCE HISTORY
  // --------------------------------

  const fetchAttendanceHistory = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyAttendanceHistory(params);

        const records = Array.isArray(data)
          ? data
          : data?.records || data?.attendance || [];

        setHistory(records);

        return data;
      } catch (err) {
        setError(getErrorMessage(err));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // --------------------------------
  // INITIAL ATTENDANCE FETCH
  // --------------------------------

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      return;
    }

    fetchTodayAttendance().catch(() => {});
  }, [fetchTodayAttendance]);

  // --------------------------------
  // CONTEXT VALUE
  // --------------------------------

  const value = {
    attendance,
    history,

    loading,
    actionLoading,
    error,

    fetchTodayAttendance,
    fetchAttendanceHistory,

    getCurrentLocation,

    checkIn,
    checkOut,
    startLunch,
    endLunch,

    trackEmployeeLocation,
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
};

// --------------------------------
// CUSTOM HOOK
// --------------------------------

export const useAttendance = () => {
  const context = useContext(AttendanceContext);

  if (!context) {
    throw new Error(
      "useAttendance must be used inside AttendanceProvider"
    );
  }

  return context;
};
