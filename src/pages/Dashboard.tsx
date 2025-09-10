import React, { useState } from "react";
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
} from "react-icons/fa";
import { Employee, employeeStore } from "../stores/employeeStore";
import { IMAGES } from "../assets";
import {
  hasMinLength,
  isNotEmpty,
  isValidEmail,
} from "../utils/helperFunctions";
import { useNavigate } from "react-router-dom";

export const Dashboard: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(
    employeeStore.employees
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [rowMenu, setRowMenu] = useState<number | null>(null);
  const navigate = useNavigate();

  const exportCSV = () => {
    const header = "Employee_ID,Employee_Name,Employee_EmailID\n";
    const rows = employees
      .map((e) => `${e.id},${e.name},${e.email}`)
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
      setEmployees((prev) => [...prev, { ...selected!, id: Date.now() }]);
    } else if (modalMode === "edit" && selected) {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === selected.id ? { ...selected } : emp))
      );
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
                setSelected({ id: 0, name: "", email: "" });
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white"
            >
              <FaUserPlus /> Add
            </button>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white"
            >
              <FaFileExport /> Export
            </button>
            <button
              onClick={() => navigate("/start-game")}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white"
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
                    setSelected({ id: 0, name: "", email: "" });
                    setModalOpen(true);
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaUserPlus /> Add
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
                    alert("Start Game clicked");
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

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl shadow-lg">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-300/60 dark:bg-slate-700/60 text-left">
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr
                  key={emp.id}
                  className="border-b border-slate-300 dark:border-slate-600 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                >
                  <td className="p-3">{emp.id}</td>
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
                      onClick={() =>
                        setEmployees((prev) =>
                          prev.filter((e) => e.id !== emp.id)
                        )
                      }
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium shadow-md"
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden flex flex-col gap-3">
          {employees.map((emp) => (
            <div
              key={emp.id}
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
                    setRowMenu((prev: number | null) =>
                      prev === emp.id ? null : Number(emp.id)
                    )
                  }
                  className="p-2 rounded-full bg-gray-700 text-white"
                >
                  <FaEllipsisV />
                </button>
                {rowMenu === emp.id && (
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
                        setEmployees((prev) =>
                          prev.filter((e) => e.id !== emp.id)
                        );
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
          ))}
        </div>

        {/* Add / Edit Modal */}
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
};
