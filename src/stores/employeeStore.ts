import { makeAutoObservable } from "mobx";

export type Employee = {
  id: string | number;
  name: string;
  email: string;
  menuOpen?: boolean;
};

class EmployeeStore {
  employees: Employee[] = [
    { id: 1, name: "Hamish Murray", email: "hamish.murray@acme.com" },
    { id: 2, name: "Layla Graham", email: "layla.graham@acme.com" },
    { id: 3, name: "Matthew King", email: "matthew.king@acme.com" },
    { id: 4, name: "Benjamin Collins", email: "benjamin.collins@acme.com" },
    { id: 5, name: "Isabella Scott", email: "isabella.scott@acme.com" },
    { id: 6, name: "Charlie Ross", email: "charlie.ross@acme.com" },
    { id: 7, name: "Hamish Murray", email: "hamish.murray.sr@acme.com" },
    { id: 8, name: "Piper Stewart", email: "piper.stewart@acme.com" },
    { id: 9, name: "Spencer Allen", email: "spencer.allen@acme.com" },
    { id: 10, name: "Charlie Wright", email: "charlie.wright@acme.com" },
    { id: 11, name: "Hamish Murray", email: "hamish.murray.jr@acme.com" },
    { id: 12, name: "Charlie Ross", email: "charlie.ross.jr@acme.com" },
    { id: 13, name: "Ethan Murray", email: "ethan.murray@acme.com" },
    { id: 14, name: "Matthew King", email: "matthew.king.jr@acme.com" },
    { id: 15, name: "Mark Lawrence", email: "mark.lawrence@acme.com" },
  ];

  constructor() {
    makeAutoObservable(this);
  }

  add(e: Employee) {
    this.employees.push(e);
  }

  update(id: string | number, data: Partial<Employee>) {
    this.employees = this.employees.map((emp) =>
      emp.id === id ? { ...emp, ...data } : emp
    );
  }

  delete(id: string | number) {
    this.employees = this.employees.filter((emp) => emp.id !== id);
  }

  clear() {
    this.employees = [];
  }
}

export const employeeStore = new EmployeeStore();
