
import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

import {
  createEmployeeService,
  deleteEmployeeService,
  getEmployeeByIdService,
  getEmployeesService,
  updateEmployeeService,
  updateEmployeeStatusService,
} from "../services/employee.service";

import {
  getManagersService,
  getManagerByIdService,
  updateManagerService,
  updateManagerStatusService,
  deleteManagerService,
} from "../services/manager.service";

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  // EMPLOYEE STATE
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // MANAGER STATE
  const [managers, setManagers] = useState([]);
  const [managerLoading, setManagerLoading] = useState(false);
  const [managerError, setManagerError] = useState(null);
  const [managerPagination, setManagerPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  // FETCH EMPLOYEES
  const fetchEmployees = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const result = await getEmployeesService(params);
      const data = result?.data;

      const employeeList = Array.isArray(data)
        ? data
        : data?.employees ?? data?.results ?? [];

      setEmployees(employeeList);
      return result;
    } catch (err) {
      setError(err.message || "Failed to fetch employees");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // CREATE EMPLOYEE
  const createEmployee = async (employeeData) => {
    const result = await createEmployeeService(employeeData);
    const newEmployee = result?.data;

    if (newEmployee) {
      setEmployees((prev) => [newEmployee, ...prev]);
    }

    return result;
  };

  // GET EMPLOYEE BY ID
  const getEmployeeById = async (id) => {
    const result = await getEmployeeByIdService(id);
    return result?.data;
  };

  // UPDATE EMPLOYEE
  const updateEmployee = async (id, employeeData) => {
    const result = await updateEmployeeService(id, employeeData);
    const updatedEmployee = result?.data;

    if (updatedEmployee) {
      setEmployees((prev) =>
        prev.map((employee) =>
          employee._id === id ? updatedEmployee : employee
        )
      );
    }

    return result;
  };

  // UPDATE EMPLOYEE STATUS
  const updateEmployeeStatus = async (id, isActive) => {
    const result = await updateEmployeeStatusService(id, isActive);
    const updatedEmployee = result?.data;

    if (updatedEmployee) {
      setEmployees((prev) =>
        prev.map((employee) =>
          employee._id === id ? updatedEmployee : employee
        )
      );
    }

    return result;
  };

  // DELETE EMPLOYEE
  const deleteEmployee = async (id) => {
    const result = await deleteEmployeeService(id);

    setEmployees((prev) =>
      prev.filter((employee) => employee._id !== id)
    );

    return result;
  };

  // FETCH MANAGERS
  const fetchManagers = useCallback(async (params = {}) => {
    try {
      setManagerLoading(true);
      setManagerError(null);

      const result = await getManagersService(params);
      const data = result?.data;

      setManagers(data?.managers || []);
      setManagerPagination(
        data?.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        }
      );

      return result;
    } catch (err) {
      setManagerError(err.message || "Failed to fetch managers");
      throw err;
    } finally {
      setManagerLoading(false);
    }
  }, []);

  // GET MANAGER BY ID
  const getManagerById = async (id) => {
    const result = await getManagerByIdService(id);
    return result?.data;
  };

  // UPDATE MANAGER
  const updateManager = async (id, managerData) => {
    const result = await updateManagerService(id, managerData);
    const updatedManager = result?.data;

    if (updatedManager) {
      setManagers((prev) =>
        prev.map((manager) =>
          manager._id === id ? updatedManager : manager
        )
      );
    }

    return result;
  };

  // UPDATE MANAGER STATUS
  const updateManagerStatus = async (id, isActive) => {
    const result = await updateManagerStatusService(id, isActive);
    const updatedManager = result?.data;

    if (updatedManager) {
      setManagers((prev) =>
        prev.map((manager) =>
          manager._id === id ? updatedManager : manager
        )
      );
    }

    return result;
  };

  // DELETE MANAGER
  const deleteManager = async (id) => {
    const result = await deleteManagerService(id);

    setManagers((prev) =>
      prev.filter((manager) => manager._id !== id)
    );

    return result;
  };

  return (
    <AdminContext.Provider
      value={{
        // EMPLOYEE
        employees,
        loading,
        error,
        fetchEmployees,
        createEmployee,
        getEmployeeById,
        updateEmployee,
        updateEmployeeStatus,
        deleteEmployee,

        // MANAGER
        managers,
        managerLoading,
        managerError,
        managerPagination,
        fetchManagers,
        getManagerById,
        updateManager,
        updateManagerStatus,
        deleteManager,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }

  return context;
};
