import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { employeeStore } from "../stores/employeeStore";
import { Accordion, AccordionItem } from "../components/Accordion";
import { themeStore } from "../stores/themeStore";
import { tokenStore } from "../stores/tokenStore";
import { IMAGES } from "../assets";
import { FaMoon, FaUpload } from "react-icons/fa";
import { isValidEmail } from "../utils/helperFunctions";

type Employee = {
  id: string;
  name: string;
  email: string;
};

type Result = {
  giver: Employee;
  receiver: Employee;
};

type PreviousYearAssignment = {
  employeeName: string;
  employeeEmail: string;
  secretChildName: string;
  secretChildEmail: string;
};

const colors = [
  "#f8d7da",
  "#f5c6cb",
  "#ffeaa7",
  "#fd7e14",
  "#fff3cd",
  "#f8f9fa",
  "#dc3545",
  "#dc3545",
];

const StartGame: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<string>(currentYear.toString());
  const [shuffling, setShuffling] = useState<boolean>(false);
  const [results, setResults] = useState<Result[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFirstYear, setIsFirstYear] = useState<boolean>(false);
  const [importingPreviousYear, setImportingPreviousYear] = useState<boolean>(
    false
  );
  const [previousYearError, setPreviousYearError] = useState<string | null>(
    null
  );
  const [previousYearAssignments, setPreviousYearAssignments] = useState<
    PreviousYearAssignment[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const parsePreviousYearCSV = (file: File) => {
    setImportingPreviousYear(true);
    setPreviousYearError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const lines = content
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);

        if (lines.length < 2) {
          throw new Error("CSV file is empty or has only headers");
        }

        const delimiter = lines[0].includes("\t") ? "\t" : ",";
        const headers = lines[0].toLowerCase().split(delimiter);

        const expectedHeaders = [
          "employee_name",
          "employee_emailid",
          "secret_child_name",
          "secret_child_emailid",
        ];

        const hasAllHeaders = expectedHeaders.every((header) =>
          headers.some((h) => h.includes(header))
        );

        if (!hasAllHeaders) {
          throw new Error(
            "CSV format is invalid. Required columns: Employee_Name, Employee_EmailID, Secret_Child_Name, Secret_Child_EmailID"
          );
        }

        const assignments: PreviousYearAssignment[] = [];
        const errors: string[] = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(delimiter);
          if (values.length < 4) {
            errors.push(`Line ${i + 1}: Not enough columns`);
            continue;
          }

          const [
            employeeName,
            employeeEmail,
            secretChildName,
            secretChildEmail,
          ] = values.map((v) => v.trim());

          if (
            !employeeName ||
            !employeeEmail ||
            !secretChildName ||
            !secretChildEmail
          ) {
            errors.push(`Line ${i + 1}: Missing required fields`);
            continue;
          }

          if (!isValidEmail(employeeEmail)) {
            errors.push(`Line ${i + 1}: Invalid employee email format`);
            continue;
          }

          if (!isValidEmail(secretChildEmail)) {
            errors.push(`Line ${i + 1}: Invalid secret child email format`);
            continue;
          }

          assignments.push({
            employeeName,
            employeeEmail,
            secretChildName,
            secretChildEmail,
          });
        }

        if (assignments.length === 0) {
          throw new Error("No valid assignments found in the CSV file.");
        }

        setPreviousYearAssignments(assignments);

        if (errors.length > 0) {
          setPreviousYearError(
            `Imported ${assignments.length} assignments with ${
              errors.length
            } warnings: ${errors.join("; ")}`
          );
        } else {
          setPreviousYearError(
            `Successfully imported ${assignments.length} previous year assignments`
          );
          // setTimeout(() => setPreviousYearError(null), 3000);
        }
      } catch (error) {
        setPreviousYearError(
          error instanceof Error ? error.message : "Failed to parse CSV file"
        );
      } finally {
        setImportingPreviousYear(false);
      }
    };

    reader.onerror = () => {
      setPreviousYearError("Failed to read the file");
      setImportingPreviousYear(false);
    };

    reader.readAsText(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setPreviousYearError("Please select a CSV file");
      return;
    }

    parsePreviousYearCSV(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const assignSecretChildren = (): Result[] => {
    const employees = [...employeeStore.employees];

    if (employees.length < 2) {
      throw new Error("Need at least 2 employees to play Secret Santa");
    }

    if (employees.length % 2 !== 0) {
      throw new Error(
        "Odd number of employees. One person may remain unallocated. Please add one more employee or upload a CSV with an even count."
      );
    }

    let shuffled = [...employees];
    let valid = false;
    let attempts = 0;

    while (!valid && attempts < 50) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      shuffled = [shuffled[shuffled.length - 1], ...shuffled.slice(0, -1)];

      valid = true;

      if (previousYearAssignments.length > 0 && !isFirstYear) {
        for (let idx = 0; idx < employees.length; idx++) {
          const giver = employees[idx];
          const receiver = shuffled[idx];

          const wasPreviousAssignment = previousYearAssignments.some(
            (assignment) =>
              assignment.employeeEmail === giver.email &&
              assignment.secretChildEmail === receiver.email
          );

          if (wasPreviousAssignment || giver.id === receiver.id) {
            valid = false;
            break;
          }
        }
      }

      attempts++;
    }

    if (!valid) {
      throw new Error(
        "Could not find a valid assignment after several attempts. Try uploading a different CSV or adjusting constraints."
      );
    }

    return employees.map((emp, idx) => ({
      giver: emp,
      receiver: shuffled[idx],
    }));
  };

  const handleStart = () => {
    if (!year) return;

    try {
      setShuffling(true);
      setResults([]);

      setTimeout(() => {
        try {
          const finalResults = assignSecretChildren();
          setResults(finalResults);
        } catch (error) {
          setPreviousYearError(
            error instanceof Error
              ? error.message
              : "Failed to assign secret children"
          );
        } finally {
          setShuffling(false);
        }
      }, 5000);
    } catch (error) {
      setPreviousYearError(
        error instanceof Error ? error.message : "An error occurred"
      );
      setShuffling(false);
    }
  };

  const exportCSV = () => {
    if (results.length === 0) return;

    const header = [
      "Employee_Name",
      "Employee_EmailID",
      "Secret_Child_Name",
      "Secret_Child_EmailID",
    ].join("\t");

    const rows = results.map((pair) =>
      [
        pair.giver.name,
        pair.giver.email,
        pair.receiver.name,
        pair.receiver.email,
      ].join("\t")
    );

    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], {
      type: "text/tab-separated-values;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Secret-Santa-Game-Result-${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed p-4 sm:p-6"
      style={{ backgroundImage: `url(${IMAGES.background})` }}
    >
      <div className="backdrop-blur-lg bg-white/40 dark:bg-slate-900/50 rounded-2xl shadow-xl p-6 flex flex-col items-center">
        <div className="flex justify-between w-full mb-6 items-center">
          {/* <h1 className="text-xl sm:text-2xl font-bold">Secret Santa</h1> */}
          <div className="flex items-center gap-3">
            <img
              src={IMAGES.LOGO}
              alt="Logo"
              className="h-10 w-30 object-contain"
            />
            <h1 className="text-xl sm:text font-bold">Start Game</h1>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="px-3 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white"
            >
              Dashboard
            </button>
            <button
              onClick={() => themeStore.toggleTheme()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-500 hover:bg-gray-600 text-white"
            >
              <FaMoon /> Theme
            </button>
            <button
              onClick={() => tokenStore.clear()}
              className="px-3 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white"
            >
              Logout
            </button>
          </div>

          <div className="md:hidden relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="px-3 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white"
            >
              ⋮
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 shadow-lg rounded-xl flex flex-col">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 text-left"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => themeStore.toggleTheme()}
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 text-left"
                >
                  Theme
                </button>
                <button
                  onClick={() => tokenStore.clear()}
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 text-left"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="w-full max-w-md mb-6">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="firstYear"
              checked={isFirstYear}
              onChange={(e) => setIsFirstYear(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="firstYear" className="text-sm">
              This is the first year (no previous assignments)
            </label>
          </div>

          {!isFirstYear && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium">
                  Import {currentYear - 1} assignments:
                </span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm"
                >
                  <FaUpload /> Upload CSV
                </button>
              </div>

              <label htmlFor="csv-upload" className="sr-only">
                Upload CSV
              </label>
              <input
                id="csv-upload"
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".csv"
                className="hidden"
              />

              <p className="text-xs text-white-500 mt-1">
                Upload last year's Secret Santa assignments CSV
              </p>
            </div>
          )}
        </div>

        {importingPreviousYear && (
          <div className="mb-4 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="text-2xl mr-2"
            >
              🎅
            </motion.span>
            <span>Importing previous year assignments...</span>
          </div>
        )}

        {previousYearError && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              previousYearError.includes("Successfully")
                ? "bg-green-100 dark:bg-green-900/30"
                : "bg-red-100 dark:bg-red-900/30"
            }`}
          >
            {previousYearError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <span className="text-lg font-medium">Year: {year}</span>
          <button
            onClick={handleStart}
            disabled={
              shuffling ||
              (!isFirstYear && previousYearAssignments.length === 0)
            }
            className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            {shuffling ? "Shuffling..." : "Shuffle"}
          </button>
          {!shuffling && results.length !== 0 && (
            <button
              onClick={exportCSV}
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            >
              Export as CSV
            </button>
          )}
        </div>

        {shuffling && (
          <motion.div
            className="relative w-80 h-96 mt-10 mb-6 overflow-hidden"
            initial={{ scale: 1 }}
            animate={{
              rotate: [0, -5, 5, -3, 0],
              x: [0, -10, 10, -5, 0],
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              repeatType: "mirror",
            }}
            style={{
              backgroundImage: `url(${IMAGES.GIFT_BOX})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 flex flex-wrap justify-center items-center p-4">
              {employeeStore.employees.map((emp, idx) => (
                <motion.div
                  key={emp.id}
                  className="absolute bg-transparent shadow-lg p-2 rounded-md text-center font-medium"
                  style={{
                    width: "80px",
                    zIndex: idx + 1,
                    backgroundColor: colors[idx % colors.length],
                  }}
                  initial={{
                    x: Math.random() * 100 - 50,
                    y: Math.random() * 100 - 50,
                    rotate: Math.random() * 20 - 10,
                  }}
                  animate={{
                    x: [
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                    ],
                    y: [
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                      Math.random() * 100 - 50,
                    ],
                    rotate: [
                      Math.random() * 30 - 15,
                      Math.random() * 30 - 15,
                      Math.random() * 30 - 15,
                      Math.random() * 30 - 15,
                    ],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  }}
                >
                  {emp.name}
                </motion.div>
              ))}
            </div>

            <div className="absolute bottom-4 left-0 w-full flex flex-wrap justify-center gap-2 px-4">
              {employeeStore.employees.map((emp, idx) => (
                <motion.div
                  key={emp.id}
                  className="px-3 py-1 text-black font-semibold shadow-md"
                  style={{
                    backgroundColor: colors[idx % colors.length],
                    borderRadius: "8px",
                    opacity: 0.8,
                  }}
                  initial={{ y: 0, opacity: 0 }}
                  animate={{
                    y: [0, -60, -120, -180, -240, -300],
                    opacity: [0, 1, 0.8, 0.6, 0.4, 0],
                    scale: [0.8, 1, 1.1, 1.2, 1.3, 1.4],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: idx * 0.3,
                    times: [0, 0.2, 0.4, 0.6, 0.8, 1],
                  }}
                >
                  {emp.name}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        {!shuffling && results.length > 0 && (
          <motion.div
            className="w-full max-w-2xl mt-4 px-2 md:px-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-xl font-bold mb-4 text-center">
              Secret Santa Results for {year}
            </h2>
            <Accordion>
              {results.map((pair, idx) => (
                <AccordionItem
                  key={idx}
                  title={`${pair.giver.name} → ${pair.receiver.name}`}
                  className="mb-4"
                >
                  <div className="p-4 text-left">
                    <p>
                      <b>Employee: </b> {pair.giver.name} (MAIL:{" "}
                      {pair.giver.email}, ID: {pair.giver.id})
                    </p>
                    <p>
                      <b>Secret Child: </b> {pair.receiver.name} (MAIL:{" "}
                      {pair.receiver.email}, ID: {pair.receiver.id})
                    </p>
                  </div>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default StartGame;
