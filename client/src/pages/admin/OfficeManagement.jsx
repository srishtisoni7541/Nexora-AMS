import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import {
  MapPin,
  Plus,
  Search,
  Pencil,
  Trash2,
  Building2,
  Navigation,
  X,
  Save,
  LoaderCircle,
  LocateFixed,
} from "lucide-react";

import {
  getOffices,
  createOffice,
  updateOffice,
  updateOfficeStatus,
  deleteOffice,
} from "../../services/office.service";

import { showSuccess, showError, getFriendlyError } from "../../utils/toast";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

const officeMarkerIcon = L.divIcon({
  className: "office-location-marker",
  html: `
    <div style="
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #2563eb;
      color: white;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 2px 8px rgba(0,0,0,.35);
      font-size: 17px;
    ">
      <span style="transform: rotate(45deg);">📍</span>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

const defaultCenter = [23.2599, 77.4126];

const emptyForm = {
  name: "",
  address: "",
  latitude: "",
  longitude: "",
  radius: 100,
};

function getFullAddress(properties = {}) {
  const parts = [
    properties.name,
    properties.housenumber,
    properties.street,
    properties.locality,
    properties.suburb,
    properties.district,
    properties.city_district,
    properties.city,
    properties.county,
    properties.state,
    properties.postcode,
    properties.country,
  ];

  return [
    ...new Set(parts.filter(Boolean).map((item) => String(item).trim())),
  ].join(", ");
}

// Map click handler
function LocationPicker({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

// Automatically zoom map to selected coordinates
function MapFlyTo({ position }) {
  const map = useMap();

  useEffect(() => {
    if (
      !position ||
      !Number.isFinite(position[0]) ||
      !Number.isFinite(position[1])
    ) {
      return;
    }

    const timer = setTimeout(() => {
      map.invalidateSize();

      map.flyTo(position, 18, {
        animate: true,
        duration: 1.5,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [position?.[0], position?.[1], map]);

  return null;
}

function OfficeManagement() {
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [suggestions, setSuggestions] = useState([]);
  const [searchingAddress, setSearchingAddress] = useState(false);

  const selectedAddressRef = useRef("");

  // Load offices
  const loadOffices = async () => {
    try {
      setLoading(true);

      const result = await getOffices({ search });

      setOffices(result.offices || []);
    } catch (error) {
      showError(getFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffices();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "address") {
      selectedAddressRef.current = "";
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,

      ...(name === "address"
        ? {
            latitude: "",
            longitude: "",
          }
        : {}),
    }));
  };

  // Address autocomplete using Photon API
  useEffect(() => {
    const address = form.address.replace(/\s+/g, " ").trim();

    if (address.length < 3 || !showForm) {
      setSuggestions([]);
      setSearchingAddress(false);
      return;
    }

    if (selectedAddressRef.current === address) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setSearchingAddress(true);

        const params = new URLSearchParams({
          q: address,
          limit: "15",
          lang: "en",

          // Bhopal location bias
          lat: "23.2504",
          lon: "77.4653",
          zoom: "16",
          location_bias_scale: "0.1",

          // Search settings
          countrycode: "IN",
          dedupe: "0",
        });

        const url = `https://photon.komoot.io/api/?${params.toString()}`;

        console.log("Photon Search URL:", url);

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Photon API Error: ${response.status}`);
        }

        const data = await response.json();

        console.log("Photon Search Results:", data.features);

        setSuggestions(data.features || []);

        if (!data.features?.length) {
          console.log("No locations found for:", address);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Photon Search Failed:", error);
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchingAddress(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.address, showForm]);

  // Select autocomplete result
  const handleAddressSelect = (location) => {
    const coordinates = location?.geometry?.coordinates;

    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      showError("Unable to fetch coordinates for this address.");
      return;
    }

    // Photon format: [longitude, latitude]
    const longitude = Number(coordinates[0]);
    const latitude = Number(coordinates[1]);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      showError("Invalid location coordinates.");
      return;
    }

    const finalAddress = getFullAddress(location.properties || {});

    selectedAddressRef.current = finalAddress;

    setForm((previous) => ({
      ...previous,
      address: finalAddress || previous.address,
      latitude: latitude.toFixed(7),
      longitude: longitude.toFixed(7),
    }));

    setSuggestions([]);
  };

  // Reverse geocoding for map click and marker drag
  const selectLocation = async ({ latitude, longitude }) => {
    const lat = Number(latitude);
    const lon = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      showError("Invalid map coordinates.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      latitude: lat.toFixed(7),
      longitude: lon.toFixed(7),
    }));

    setSuggestions([]);

    try {
      const params = new URLSearchParams({
        lat: String(lat),
        lon: String(lon),
        lang: "en",
      });

      const response = await fetch(
        `https://photon.komoot.io/reverse/?${params.toString()}`,
      );

      if (!response.ok) {
        throw new Error(`Reverse geocoding failed (${response.status})`);
      }

      const data = await response.json();

      const properties = data.features?.[0]?.properties;

      const address = properties ? getFullAddress(properties) : "";

      if (address) {
        selectedAddressRef.current = address;

        setForm((previous) => ({
          ...previous,
          address,
        }));
      }
    } catch (error) {
      console.error("Reverse geocoding error:", error);
    }
  };

  // Open create form
  const openCreateForm = () => {
    setEditingId(null);
    selectedAddressRef.current = "";
    setForm(emptyForm);
    setSuggestions([]);
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (office) => {
    setEditingId(office._id);
    selectedAddressRef.current = "";

    setForm({
      name: office.name || "",
      address: office.address || "",
      latitude: office.location?.latitude ?? "",
      longitude: office.location?.longitude ?? "",
      radius: office.radius ?? 100,
    });

    setSuggestions([]);
    setShowForm(true);
  };

  // Close modal
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setSuggestions([]);
    selectedAddressRef.current = "";
  };

  // Submit office
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.latitude === "" || form.longitude === "") {
      showError(
        "Please select an address suggestion or choose a point on the map.",
      );
      return;
    }

    if (!form.name.trim()) {
      showError("Please enter an office name.");
      return;
    }

    if (!form.address.trim()) {
      showError("Please enter an office address.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      radius: Number(form.radius),
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateOffice(editingId, payload);
        showSuccess("Office updated successfully.");
      } else {
        await createOffice(payload);
        showSuccess("Office created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setSuggestions([]);
      selectedAddressRef.current = "";

      await loadOffices();
    } catch (error) {
      showError(getFriendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  // Activate / Deactivate office
  const handleStatus = async (office) => {
    try {
      await updateOfficeStatus(office._id, !office.isActive);

      showSuccess(
        office.isActive
          ? "Office deactivated successfully."
          : "Office activated successfully.",
      );

      await loadOffices();
    } catch (error) {
      showError(getFriendlyError(error));
    }
  };

  // Delete office
  const handleDelete = async (office) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${office.name}?`,
    );

    if (!confirmed) return;

    try {
      await deleteOffice(office._id);

      showSuccess("Office deleted successfully.");

      await loadOffices();
    } catch (error) {
      showError(getFriendlyError(error));
    }
  };

  // Selected map position
  const selectedPosition =
    form.latitude !== "" &&
    form.longitude !== "" &&
    Number.isFinite(Number(form.latitude)) &&
    Number.isFinite(Number(form.longitude))
      ? [Number(form.latitude), Number(form.longitude)]
      : null;
  return (
    <div className="mobile-page min-h-screen bg-slate-50">
      <div className="mobile-container mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <div className="mobile-flex mb-6">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-600 sm:text-sm">
              <Building2 size={17} />
              ORGANIZATION SETTINGS
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Office Locations
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage office addresses and configure attendance geofences.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="mobile-full-width flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Office
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Offices
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {offices.length}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Configured locations
                </p>
              </div>

              <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                <Building2 size={25} />
              </div>
            </div>
          </div>

          <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Active Offices
                </p>
                <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                  {offices.filter((office) => office.isActive).length}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Available for attendance
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600">
                <MapPin size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <div className="mobile-card mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative w-full max-w-lg">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search office name or address..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>
        </div>

        {/* OFFICE LIST */}
        <div className="mobile-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-5 sm:px-6">
            <h3 className="font-bold text-slate-900">All Office Locations</h3>
            <p className="mt-1 text-xs text-slate-500">
              Office locations configured for your organization
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading offices...
            </div>
          ) : offices.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Building2 size={27} />
              </div>

              <p className="mt-4 font-semibold text-slate-800">
                No offices found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Add your first office location to configure attendance.
              </p>

              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Add your first office
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {offices.map((office) => (
                <div
                  key={office._id}
                  className="mobile-flex mobile-stack gap-4 p-4 transition hover:bg-slate-50/70 sm:p-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                      <MapPin size={22} />
                    </div>

                    <div className="mobile-card min-w-0">
                      <h4 className="break-words font-semibold text-slate-900">
                        {office.name}
                      </h4>

                      <p className="mt-1 break-words text-sm text-slate-500">
                        {office.address || "No address added"}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          Radius: {office.radius} metres
                        </span>

                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            office.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {office.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* OFFICE ACTIONS */}
                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => openEditForm(office)}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      title="Edit office"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatus(office)}
                      className="mobile-full-width rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {office.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(office)}
                      className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50"
                      title="Delete office"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-sm sm:items-center sm:p-5">
          <div className="my-auto max-h-[calc(100dvh-16px)] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:max-h-[95vh] sm:rounded-3xl">
            {/* MODAL HEADER */}
            <div className="mobile-flex gap-3 bg-gradient-to-r from-slate-950 to-blue-950 px-4 py-5 sm:px-6 sm:py-6 md:px-8">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
                  <Building2 size={15} />
                  Office Configuration
                </div>

                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  {editingId ? "Edit Office Location" : "Create New Office"}
                </h2>

                <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                  Configure office details and attendance geofence.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="shrink-0 rounded-xl bg-white/10 p-2.5 text-white hover:bg-white/20 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-slate-50 p-3 sm:p-5 md:p-8"
            >
              {/* FORM GRID */}
              <div className="mobile-form-grid">
                {/* OFFICE DETAILS */}
                <div className="min-w-0 space-y-4">
                  {/* BASIC INFORMATION */}
                  <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-5">
                      <h3 className="font-bold text-slate-900">
                        Basic Information
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Enter the name and address of this office.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-semibold text-slate-700">
                          Office Name *
                        </label>

                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          placeholder="e.g. Head Office"
                          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                        />
                      </div>

                      {/* ADDRESS */}
                      <div className="relative">
                        <label className="text-sm font-semibold text-slate-700">
                          Office Address *
                        </label>

                        <div className="relative mt-2">
                          <MapPin
                            size={18}
                            className="absolute left-3 top-4 text-slate-400"
                          />

                          <textarea
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            rows={3}
                            required
                            placeholder="Start typing your office address..."
                            className="w-full resize-none rounded-xl border border-slate-200 py-3 pl-10 pr-10 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                          />

                          {searchingAddress && (
                            <LoaderCircle
                              size={17}
                              className="absolute right-3 top-3 animate-spin text-blue-600"
                            />
                          )}
                        </div>

                        {/* AUTOCOMPLETE */}
                        {suggestions.length > 0 && (
                          <div className="absolute left-0 right-0 top-full z-[1100] mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-72">
                            {suggestions.map((location, index) => {
                              const properties = location.properties || {};
                              const fullAddress = getFullAddress(properties);

                              return (
                                <button
                                  key={`${location.geometry?.coordinates?.join(",")}-${index}`}
                                  type="button"
                                  onClick={() => handleAddressSelect(location)}
                                  className="flex w-full items-start gap-3 border-b border-slate-100 p-3 text-left hover:bg-blue-50 sm:p-4"
                                >
                                  <MapPin
                                    size={19}
                                    className="mt-1 shrink-0 text-blue-600"
                                  />

                                  <div className="min-w-0">
                                    <p className="break-words text-sm font-semibold text-slate-800">
                                      {properties.name ||
                                        properties.street ||
                                        "Location"}
                                    </p>

                                    <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                                      {fullAddress}
                                    </p>

                                    <p className="mt-1 text-[11px] text-blue-600">
                                      {properties.postcode || "PIN unavailable"}
                                      {" • "}
                                      {properties.type || "Location"}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <p className="mt-2 text-xs text-slate-400">
                          Type at least 3 characters and select a suggested
                          address to fetch coordinates automatically.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* GEOFENCE */}
                  <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-5">
                      <h3 className="font-bold text-slate-900">
                        Geofence Settings
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Define the allowed attendance marking area.
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Geofence Radius (metres) *
                      </label>

                      <input
                        type="number"
                        name="radius"
                        min="10"
                        max="1000"
                        value={form.radius}
                        onChange={handleChange}
                        required
                        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                      />

                      <p className="mt-2 text-xs text-slate-400">
                        Allowed range: 10 to 1000 metres.
                      </p>
                    </div>

                    {/* COORDINATES */}
                    <div className="mobile-form-grid mt-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-600">
                          Latitude
                        </label>
                        <input
                          value={form.latitude}
                          readOnly
                          required
                          placeholder="Not selected"
                          className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-600"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-600">
                          Longitude
                        </label>
                        <input
                          value={form.longitude}
                          readOnly
                          required
                          placeholder="Not selected"
                          className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-600"
                        />
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                      <Navigation size={16} className="mr-2 inline" />
                      Select an address suggestion or click on the map. The blue
                      circle previews the attendance geofence.
                    </div>
                  </div>
                </div>

                {/* MAP */}
                <div className="mobile-card min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
                  <div className="mobile-flex mb-4 gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900">
                        Pin Office Location
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Select an address or click directly on the map.
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      Live Preview
                    </span>
                  </div>

                  <div className="h-[280px] overflow-hidden rounded-2xl border border-slate-200 sm:h-[360px] lg:h-[420px]">
                    <MapContainer
                      center={selectedPosition || defaultCenter}
                      zoom={selectedPosition ? 18 : 12}
                      scrollWheelZoom
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      <MapFlyTo position={selectedPosition} />

                      <LocationPicker onSelect={selectLocation} />

                      {selectedPosition && (
                        <>
                          <Marker
                            position={selectedPosition}
                            icon={officeMarkerIcon}
                            draggable={true}
                            eventHandlers={{
                              dragend: (event) => {
                                const position = event.target.getLatLng();

                                selectLocation({
                                  latitude: position.lat,
                                  longitude: position.lng,
                                });
                              },
                            }}
                          />

                          <Circle
                            center={selectedPosition}
                            radius={Number(form.radius) || 100}
                            pathOptions={{
                              color: "#2563eb",
                              fillColor: "#3b82f6",
                              fillOpacity: 0.2,
                              weight: 2,
                            }}
                          />
                        </>
                      )}
                    </MapContainer>
                  </div>

                  {/* SELECTED COORDINATES */}
                  <div className="mt-4 flex min-w-0 items-start gap-3 rounded-xl bg-slate-50 p-3">
                    <div className="shrink-0 rounded-lg bg-white p-2 text-blue-600 shadow-sm">
                      <LocateFixed size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700">
                        {selectedPosition
                          ? "Office coordinates selected"
                          : "Waiting for location"}
                      </p>

                      <p className="mt-1 break-all text-xs leading-5 text-slate-500">
                        {selectedPosition
                          ? `${form.latitude}, ${form.longitude}`
                          : "Search an address above or click on the map to set the office coordinates."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FORM ACTIONS */}
              <div className="mobile-flex mobile-stack mt-6 gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="mobile-full-width rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="mobile-full-width flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Office"
                      : "Create Office"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OfficeManagement;
