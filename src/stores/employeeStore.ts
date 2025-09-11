import { makeAutoObservable } from "mobx";

export type Employee = {
  id: string;
  name: string;
  email: string;
  menuOpen?: boolean;
};

class EmployeeStore {
  employees: Employee[] = [];

  constructor() {
    makeAutoObservable(this);
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem("employees");
      if (stored) {
        this.employees = JSON.parse(stored);
      } else {
        this.employees = [
          {
            id: "hamish.murray@acme.com",
            name: "Hamish Murray",
            email: "hamish.murray@acme.com",
          },
          {
            id: "layla.graham@acme.com",
            name: "Layla Graham",
            email: "layla.graham@acme.com",
          },
          {
            id: "matthew.king@acme.com",
            name: "Matthew King",
            email: "matthew.king@acme.com",
          },
          {
            id: "benjamin.collins@acme.com",
            name: "Benjamin Collins",
            email: "benjamin.collins@acme.com",
          },
        ];
        this.saveToStorage();
      }
    } catch (error) {
      console.error("Failed to load employees from storage:", error);
      this.employees = [];
    }
  }

  // Save employees to localStorage
  saveToStorage() {
    try {
      localStorage.setItem("employees", JSON.stringify(this.employees));
    } catch (error) {
      console.error("Failed to save employees to storage:", error);
    }
  }

  add(e: Employee) {
    // Check if employee with this email already exists
    if (this.employees.some((emp) => emp.email === e.email)) {
      throw new Error(`Employee with email ${e.email} already exists`);
    }

    this.employees.push(e);
    this.saveToStorage();
  }

  addMultiple(employees: Employee[]) {
    employees.forEach((emp) => {
      // Skip if employee with this email already exists
      if (!this.employees.some((existing) => existing.email === emp.email)) {
        this.employees.push(emp);
      }
    });
    this.saveToStorage();
  }

  update(id: string, data: Partial<Employee>) {
    const index = this.employees.findIndex((emp) => emp.id === id);
    if (index !== -1) {
      // If email is being updated, ensure it's unique
      if (data.email && data.email !== id) {
        if (
          this.employees.some(
            (emp) => emp.email === data.email && emp.id !== id
          )
        ) {
          throw new Error(`Employee with email ${data.email} already exists`);
        }

        this.employees[index] = {
          ...this.employees[index],
          ...data,
          id: data.email,
        };
      } else {
        this.employees[index] = { ...this.employees[index], ...data };
      }
      this.saveToStorage();
    }
  }

  delete(id: string) {
    this.employees = this.employees.filter((emp) => emp.id !== id);
    this.saveToStorage();
  }

  clear() {
    this.employees = [];
    this.saveToStorage();
  }

  findByEmail(email: string): Employee | undefined {
    return this.employees.find((emp) => emp.email === email);
  }
}

export const employeeStore = new EmployeeStore();
