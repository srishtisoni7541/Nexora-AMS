
import { createContext, useCallback, useContext, useState } from "react";
import { createEmployeeService, deleteEmployeeService, getEmployeeByIdService, getEmployeesService, updateEmployeeService, updateEmployeeStatusService } from "../services/employee.service";



const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // FETCH EMPLOYEES
  const fetchEmployees = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const result = await getEmployeesService(params);

      // Controller returns { success, message, data: result }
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
    try {
      const result = await createEmployeeService(employeeData);
      const newEmployee = result?.data;

      if (newEmployee) {
        setEmployees((prev) => [newEmployee, ...prev]);
      }

      return result;
    } catch (err) {
      throw err;
    }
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

  // DELETE / ARCHIVE EMPLOYEE
  const deleteEmployee = async (id) => {
    const result = await deleteEmployeeService(id);

    // Backend archives the employee; remove from current list.
    setEmployees((prev) =>
      prev.filter((employee) => employee._id !== id)
    );

    return result;
  };

  return (
    <AdminContext.Provider
      value={{
        employees,
        loading,
        error,
        fetchEmployees,
        createEmployee,
        getEmployeeById,
        updateEmployee,
        updateEmployeeStatus,
        deleteEmployee,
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
