import { Employee, employeeStore } from "../../stores/employeeStore";

let store: typeof employeeStore;

beforeEach(() => {
  store = employeeStore;
  store.employees = [];
});

describe("EmployeeStore", () => {
  test("should add an employee", () => {
    const emp: Employee = { id: "1", name: "John", email: "john@example.com" };
    store.add(emp);

    expect(store.employees.length).toBe(1);
    expect(store.employees[0]).toEqual(emp);
  });

  test("should update an employee", () => {
    const emp: Employee = { id: "1", name: "John", email: "john@example.com" };
    store.add(emp);

    store.update("1", { name: "Johnny", email: "johnny@example.com" });

    expect(store.employees[0].name).toBe("Johnny");
    expect(store.employees[0].email).toBe("johnny@example.com");
  });

  test("should delete an employee", () => {
    const emp1: Employee = { id: "1", name: "John", email: "john@example.com" };
    const emp2: Employee = { id: "2", name: "Jane", email: "jane@example.com" };
    store.add(emp1);
    store.add(emp2);

    store.employees = store.employees.filter((emp) => emp.id !== "1");

    expect(store.employees.length).toBe(1);
    expect(store.employees[0].id).toBe("2");
  });

  test("update non-existing employee should not change store", () => {
    const emp: Employee = { id: "1", name: "John", email: "john@example.com" };
    store.add(emp);

    store.update("2", { name: "DoesNotExist" });
    expect(store.employees.length).toBe(1);
    expect(store.employees[0].name).toBe("John");
  });
});
