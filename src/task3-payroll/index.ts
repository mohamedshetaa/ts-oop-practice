/**
 * Task 3 - Employee Payroll System
 * abstract classes, polymorphism, multiple interfaces, enums, generic classes,
 * static factory methods and method overloading.
 */

enum Department {
  Engineering,
  HR,
  Sales,
  Operations,
}

enum EmployeeType {
  FullTime = "FULL_TIME",
  PartTime = "PART_TIME",
  Contractor = "CONTRACTOR",
}

interface Entity {
  readonly id: number;
}

interface Payable {
  calculatePay(): number;
}

interface Printable {
  toReport(): string;
}

interface FullTimeData {
  type: EmployeeType.FullTime;
  name: string;
  department: Department;
  monthlySalary: number;
  bonus?: number;
}

interface PartTimeData {
  type: EmployeeType.PartTime;
  name: string;
  department: Department;
  hoursWorked: number;
  hourlyRate: number;
}

interface ContractorData {
  type: EmployeeType.Contractor;
  name: string;
  department: Department;
  projectFee: number;
}

type EmployeeData = FullTimeData | PartTimeData | ContractorData;

abstract class Employee implements Entity, Payable, Printable {
  private static nextId = 1;

  readonly id: number;

  constructor(
    public name: string,
    public department: Department,
  ) {
    this.id = Employee.nextId++;
  }

  abstract readonly type: EmployeeType;

  abstract calculatePay(): number;

  toReport(): string {
    const pay = this.calculatePay().toFixed(2);
    return `${this.id} | ${this.name} | ${Department[this.department]} | ${pay} EGP`;
  }

  static create(data: EmployeeData): Employee {
    switch (data.type) {
      case EmployeeType.FullTime:
        return new FullTimeEmployee(data.name, data.department, data.monthlySalary, data.bonus ?? 0);
      case EmployeeType.PartTime:
        return new PartTimeEmployee(data.name, data.department, data.hoursWorked, data.hourlyRate);
      case EmployeeType.Contractor:
        return new Contractor(data.name, data.department, data.projectFee);
      default: {
        const unreachable: never = data;
        throw new Error(`Unknown employee type: ${String(unreachable)}`);
      }
    }
  }
}

class FullTimeEmployee extends Employee {
  readonly type = EmployeeType.FullTime;

  constructor(
    name: string,
    department: Department,
    private monthlySalary: number,
    private bonus: number,
  ) {
    super(name, department);
  }

  calculatePay(): number {
    const gross = this.monthlySalary + this.bonus;
    return gross - gross * 0.1;
  }
}

class PartTimeEmployee extends Employee {
  readonly type = EmployeeType.PartTime;

  constructor(
    name: string,
    department: Department,
    private hoursWorked: number,
    private hourlyRate: number,
  ) {
    super(name, department);
  }

  calculatePay(): number {
    const regularHours = Math.min(this.hoursWorked, 120);
    const overtimeHours = Math.max(0, this.hoursWorked - 120);
    return regularHours * this.hourlyRate + overtimeHours * this.hourlyRate * 1.5;
  }
}

class Contractor extends Employee {
  readonly type = EmployeeType.Contractor;

  constructor(
    name: string,
    department: Department,
    private projectFee: number,
  ) {
    super(name, department);
  }

  calculatePay(): number {
    return this.projectFee;
  }

  override toReport(): string {
    return `${super.toReport()} (external)`;
  }
}

class Repository<T extends Entity> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  remove(id: number): void {
    this.items = this.items.filter((item) => item.id !== id);
  }

  getAll(): T[] {
    return [...this.items];
  }

  filter(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }

  find(id: number): T | undefined;
  find(predicate: (item: T) => boolean): T | undefined;
  find(arg: number | ((item: T) => boolean)): T | undefined {
    if (typeof arg === "number") {
      return this.items.find((item) => item.id === arg);
    }
    return this.items.find(arg);
  }
}

class Payroll {
  constructor(private readonly repository: Repository<Employee>) {}

  totalPayroll(): number {
    return this.repository.getAll().reduce((sum, employee) => sum + employee.calculatePay(), 0);
  }

  payrollByDepartment(): Map<Department, number> {
    const totals = new Map<Department, number>();
    for (const employee of this.repository.getAll()) {
      const current = totals.get(employee.department) ?? 0;
      totals.set(employee.department, current + employee.calculatePay());
    }
    return totals;
  }

  highestPaid(): Employee {
    const employees = this.repository.getAll();
    if (employees.length === 0) {
      throw new Error("No employees in the repository");
    }
    return employees.reduce((best, employee) =>
      employee.calculatePay() > best.calculatePay() ? employee : best,
    );
  }
}

const repository = new Repository<Employee>();

const employees: EmployeeData[] = [
  { type: EmployeeType.FullTime, name: "Mona", department: Department.Engineering, monthlySalary: 28_000, bonus: 2_000 },
  { type: EmployeeType.FullTime, name: "Karim", department: Department.Sales, monthlySalary: 9_000, bonus: 1_333.33 },
  { type: EmployeeType.Contractor, name: "Youssef", department: Department.Engineering, projectFee: 40_000 },
  { type: EmployeeType.PartTime, name: "Nour", department: Department.HR, hoursWorked: 100, hourlyRate: 120 },
  { type: EmployeeType.PartTime, name: "Hoda", department: Department.Operations, hoursWorked: 140, hourlyRate: 100 },
  { type: EmployeeType.FullTime, name: "Tarek", department: Department.Operations, monthlySalary: 14_350 },
];

for (const data of employees) {
  repository.add(Employee.create(data));
}

for (const employee of repository.getAll()) {
  console.log(employee.toReport());
}

const payroll = new Payroll(repository);

console.log(`Total payroll: ${payroll.totalPayroll().toFixed(2)} EGP`);

const byDepartment = payroll.payrollByDepartment();
const departmentLine = [...byDepartment.entries()]
  .map(([department, total]) => `${Department[department]}: ${total.toFixed(2)}`)
  .join(" · ");
console.log(departmentLine);

const top = payroll.highestPaid();
console.log(`Highest paid: ${top.name} (${top.calculatePay().toFixed(2)} EGP)`);

const byId = repository.find(3);
console.log(`find(3) -> ${byId ? byId.name : "not found"}`);

const mona = repository.find((employee) => employee.name === "Mona");
console.log(`find(name = Mona) -> ${mona ? mona.toReport() : "not found"}`);

console.log(`Engineering staff: ${repository.filter((e) => e.department === Department.Engineering).length}`);

export {};
