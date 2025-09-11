import React, { useState, useRef, useEffect } from "react";
import { tokenStore } from "../stores/tokenStore";
import { themeStore } from "../stores/themeStore";
import {
  FaEdit,
  FaTrash,
  FaFileExport,
  FaGamepad,
  FaMoon,
  FaSignOutAlt,
  FaUserPlus,
  FaEllipsisV,
  FaFileImport,
} from "react-icons/fa";
import { Employee, employeeStore } from "../stores/employeeStore";
import { IMAGES } from "../assets";
import {
  hasMinLength,
  isNotEmpty,
  isValidEmail,
} from "../utils/helperFunctions";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { observer } from "mobx-react-lite";

export const Dashboard: React.FC = observer(() => {
  const [employees, setEmployees] = useState<Employee[]>(
    employeeStore.employees
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [rowMenu, setRowMenu] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Update local state when store changes
  useEffect(() => {
    setEmployees(employeeStore.employees);
  }, [employeeStore.employees]);

  const handleImport = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const parseCSV = (file: File) => {
    setImporting(true);
    setImportError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      // Add timeout to show animation
      setTimeout(() => {
        try {
          const content = e.target?.result as string;
          const lines = content.split("\n");

          // Find header row and identify columns
          const headers = lines[0].toLowerCase().split(",");

          let nameIndex = -1;
          let emailIndex = -1;

          // Try to find the correct columns
          headers.forEach((header, index) => {
            if (header.includes("name") && nameIndex === -1) {
              nameIndex = index;
            } else if (header.includes("email") && emailIndex === -1) {
              emailIndex = index;
            }
          });

          // If we couldn't find standard headers, try to guess
          if (nameIndex === -1 || emailIndex === -1) {
            headers.forEach((header, index) => {
              if (
                nameIndex === -1 &&
                (header.includes("emp") || header.trim().length > 0)
              ) {
                nameIndex = index;
              } else if (emailIndex === -1 && header.includes("@")) {
                emailIndex = index;
              }
            });
          }

          // If still not found, use first two columns
          if (nameIndex === -1 && headers.length >= 1) nameIndex = 0;
          if (emailIndex === -1 && headers.length >= 2) emailIndex = 1;

          // Validate we have valid indices
          if (nameIndex === -1 || emailIndex === -1) {
            throw new Error(
              "CSV format is invalid. Could not find name and email columns."
            );
          }

          const newEmployees: Employee[] = [];
          const errors: string[] = [];

          // Process each line (skip header)
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue; // Skip empty lines

            const values = line.split(",").map((val) => val.trim());

            if (values.length <= Math.max(nameIndex, emailIndex)) {
              errors.push(`Line ${i + 1}: Not enough columns`);
              continue;
            }

            const name = values[nameIndex];
            const email = values[emailIndex];

            if (!name && !email) {
              continue; // Skip completely empty rows
            }

            if (!name) {
              errors.push(`Line ${i + 1}: Missing employee name`);
              continue;
            }

            if (!email) {
              errors.push(`Line ${i + 1}: Missing email for ${name}`);
              continue;
            }

            if (!isValidEmail(email)) {
              errors.push(`Line ${i + 1}: Invalid email format for ${name}`);
              continue;
            }

            // Check for duplicate emails
            if (
              newEmployees.some((emp) => emp.email === email) ||
              employeeStore.employees.some((emp) => emp.email === email)
            ) {
              errors.push(`Line ${i + 1}: Duplicate email ${email}`);
              continue;
            }

            // Use email as the unique identifier
            newEmployees.push({
              id: email, // Use email as ID
              name,
              email,
            });
          }

          if (newEmployees.length === 0) {
            throw new Error("No valid employees found in the CSV file.");
          }

          // Add new employees to the MobX store
          newEmployees.forEach((emp) => employeeStore.add(emp));

          // Show warnings if any
          if (errors.length > 0) {
            setImportError(
              `Imported ${newEmployees.length} employees with ${
                errors.length
              } warnings: ${errors.join("; ")}`
            );
          } else {
            setImportError(
              `Successfully imported ${newEmployees.length} employees`
            );
          }

          // Clear success message after 3 seconds
          if (errors.length === 0) {
            setTimeout(() => {
              setImportError(null);
            }, 3000);
          }
        } catch (error) {
          setImportError(
            error instanceof Error ? error.message : "Failed to parse CSV file"
          );
        } finally {
          setImporting(false);
        }
      }, 1000); // 1 second timeout to show animation
    };

    reader.onerror = () => {
      setImportError("Failed to read the file");
      setImporting(false);
    };

    reader.readAsText(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportError("Please select a CSV file");
      return;
    }

    parseCSV(file);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const exportCSV = () => {
    const header = "Employee_Name,Employee_EmailID\n";
    const rows = employeeStore.employees
      .map((e) => `${e.name},${e.email}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "employees.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    const e: any = {};

    if (
      !isNotEmpty(selected?.name || "") ||
      !hasMinLength(selected?.name || "", 3)
    ) {
      e.name = "Name must be at least 3 characters";
    }

    if (!isNotEmpty(selected?.email || "")) {
      e.email = "Email is required";
    } else if (!isValidEmail(selected?.email || "")) {
      e.email = "Invalid email";
    }

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    if (modalMode === "add") {
      // Use email as ID
      employeeStore.add({ ...selected!, id: selected!.email });
    } else if (modalMode === "edit" && selected) {
      employeeStore.update(selected.id, { ...selected });
    }

    setModalOpen(false);
    setSelected(null);
    setErrors({});
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed p-4 sm:p-6"
      style={{ backgroundImage: `url(${IMAGES.background})` }}
    >
      <div className="backdrop-blur-lg bg-white/40 dark:bg-slate-900/50 rounded-2xl shadow-xl p-4 sm:p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl sm:text-2xl font-bold">Employee Dashboard</h1>
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => {
                setModalMode("add");
                setSelected({ id: "", name: "", email: "" });
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white"
            >
              <FaUserPlus /> Add
            </button>
            <button
              onClick={handleImport}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white"
            >
              <FaFileImport /> Import
            </button>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white"
            >
              <FaFileExport /> Export
            </button>
            <button
              onClick={() => navigate("/start-game")}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              <FaGamepad /> Start Game
            </button>
            <button
              onClick={() => themeStore.toggleTheme()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-500 hover:bg-gray-600 text-white"
            >
              <FaMoon /> Theme
            </button>
            <button
              onClick={() => tokenStore.clear()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
          <div className="md:hidden relative">
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="p-2 rounded-full bg-gray-700 text-white"
            >
              <FaEllipsisV />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-lg shadow-lg p-2 flex flex-col gap-2 z-10">
                <button
                  onClick={() => {
                    setModalMode("add");
                    setSelected({ id: "", name: "", email: "" });
                    setModalOpen(true);
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaUserPlus /> Add
                </button>
                <button
                  onClick={() => {
                    handleImport();
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaFileImport /> Import
                </button>
                <button
                  onClick={() => {
                    exportCSV();
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaFileExport /> Export
                </button>
                <button
                  onClick={() => {
                    navigate("/start-game");
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaGamepad /> Start Game
                </button>
                <button
                  onClick={() => {
                    themeStore.toggleTheme();
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaMoon /> Theme
                </button>
                <button
                  onClick={() => {
                    tokenStore.clear();
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hidden file input for import */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".csv"
          className="hidden"
        />

        {/* Import status */}
        {importing && (
          <div className="mb-4 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="text-2xl mr-2"
            >
              🎅
            </motion.span>
            <span>Importing employees...</span>
          </div>
        )}

        {importError && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              importError.includes("Successfully")
                ? "bg-green-100 dark:bg-green-900/30"
                : "bg-red-100 dark:bg-red-900/30"
            }`}
          >
            {importError}
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl shadow-lg">
          {employeeStore.employees.length > 0 ? (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-300/60 dark:bg-slate-700/60 text-left">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employeeStore.employees.map((emp) => (
                  <tr
                    key={emp.email}
                    className="border-b border-slate-300 dark:border-slate-600 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                  >
                    <td className="p-3">{emp.name}</td>
                    <td className="p-3">{emp.email}</td>
                    <td className="p-3 flex gap-3">
                      <button
                        onClick={() => {
                          setModalMode("edit");
                          setSelected(emp);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium shadow-md"
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        onClick={() => employeeStore.delete(emp.id)}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium shadow-md"
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No employees found. Import a CSV file or add employees manually.
            </div>
          )}
        </div>

        {/* Mobile View */}
        <div className="md:hidden flex flex-col gap-3">
          {employeeStore.employees.length > 0 ? (
            employeeStore.employees.map((emp) => (
              <div
                key={emp.email}
                className="flex justify-between items-start p-3 rounded-xl bg-white/60 dark:bg-slate-800/70 shadow-md"
              >
                <div>
                  <p className="font-semibold">{emp.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {emp.email}
                  </p>
                </div>
                <div className="relative">
                  <button
                    onClick={() =>
                      setRowMenu((prev) =>
                        prev === emp.email ? null : emp.email
                      )
                    }
                    className="p-2 rounded-full bg-gray-700 text-white"
                  >
                    <FaEllipsisV />
                  </button>
                  {rowMenu === emp.email && (
                    <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-900 rounded-lg shadow-lg p-2 flex flex-col gap-2 z-10">
                      <button
                        onClick={() => {
                          setModalMode("edit");
                          setSelected(emp);
                          setModalOpen(true);
                          setRowMenu(null);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm"
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        onClick={() => {
                          employeeStore.delete(emp.id);
                          setRowMenu(null);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No employees found. Import a CSV file or add employees manually.
            </div>
          )}
        </div>

        {modalOpen && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-20">
            <div className="backdrop-blur-md bg-white/70 dark:bg-slate-900/80 p-6 rounded-2xl shadow-xl w-96">
              <h2 className="text-lg font-semibold mb-4">
                {modalMode === "add" ? "Add Employee" : "Update Employee"}
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={selected?.name || ""}
                  onChange={(e) =>
                    setSelected((prev) => ({ ...prev!, name: e.target.value }))
                  }
                  className="w-full border p-2 rounded-lg dark:bg-slate-700"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={selected?.email || ""}
                  onChange={(e) =>
                    setSelected((prev) => ({ ...prev!, email: e.target.value }))
                  }
                  className="w-full border p-2 rounded-lg dark:bg-slate-700"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
