import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { employeeStore } from "../stores/employeeStore";
import { Accordion, AccordionItem } from "../components/Accordion";
import { themeStore } from "../stores/themeStore";
import { tokenStore } from "../stores/tokenStore";
import { IMAGES } from "../assets";
import { FaMoon } from "react-icons/fa";

type Employee = {
  id: number | string;
  name: string;
  email: string;
};

type Result = {
  giver: Employee;
  receiver: Employee;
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
  const [shuffling, setShuffling] = useState<boolean>(true);
  const [results, setResults] = useState<Result[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const assignSecretChildren = (): Result[] => {
    const employees = [...employeeStore.employees];
    let shuffled = [...employees];
    let valid = false;
    let attempt = 0;

    while (!valid && attempt < 1000) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      valid = true;
      for (let idx = 0; idx < employees.length; idx++) {
        if (employees[idx].id === shuffled[idx].id) valid = false;
      }
      attempt++;
    }

    return employees.map((emp, idx) => ({
      giver: emp,
      receiver: shuffled[idx],
    }));
  };

  const handleStart = () => {
    if (!year) return;
    setShuffling(true);
    setResults([]);
    setTimeout(() => {
      const finalResults = assignSecretChildren();
      setShuffling(false);
      setResults(finalResults);
    }, 5000);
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
    link.setAttribute("download", `secret_santa_${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    handleStart();
  }, []);

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed p-4 sm:p-6"
      style={{ backgroundImage: `url(${IMAGES.background})` }}
    >
      <div className="backdrop-blur-lg bg-white/40 dark:bg-slate-900/50 rounded-2xl shadow-xl p-6 flex flex-col items-center">
        <div className="flex justify-between w-full mb-6 items-center">
          <h1 className="text-xl sm:text-2xl font-bold">Secret Santa</h1>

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

          {/* Mobile menu toggle */}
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

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          {/* <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-4 py-2 rounded-lg border dark:bg-slate-700 dark:text-white"
          >
            <option value="">Select Year</option>
            {[2023, 2024, 2025].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select> */}
          <span className="text-lg font-medium">Year: {year}</span>
          <button
            onClick={handleStart}
            disabled={shuffling}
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

        {/* Shuffling Animation */}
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

            {/* Bubbling Tags */}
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

        {/* Results Accordion */}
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
