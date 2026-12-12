/**
 * Task 2 - Bank Account System
 * extends, super, protected, override, ES #private fields, custom errors and instanceof.
 */

class InvalidAmountError extends Error {
  constructor(amount: number) {
    super(`Invalid amount: ${amount}. The amount must be greater than 0.`);
    this.name = "InvalidAmountError";
  }
}

class InsufficientFundsError extends Error {
  readonly needed: number;
  readonly available: number;

  constructor(needed: number, available: number) {
    super(`needed ${needed}, available ${available}`);
    this.name = "InsufficientFundsError";
    this.needed = needed;
    this.available = available;
  }
}

class BankAccount {
  private static nextNumber = 1001;

  readonly accountNumber: string;
  protected balance: number;
  public owner: string;
  #pin: string;
  private transactions: string[] = [];

  constructor(owner: string, initialBalance: number, pin: string) {
    this.accountNumber = `EG-${BankAccount.nextNumber++}`;
    this.owner = owner;
    if (initialBalance < 0) {
      throw new InvalidAmountError(initialBalance);
    }
    this.balance = initialBalance;
    this.#pin = pin;
  }

  get history(): readonly string[] {
    return this.transactions;
  }

  /** Read-only balance for the Bank aggregate; the field itself stays protected. */
  get currentBalance(): number {
    return this.balance;
  }

  verifyPin(pin: string): boolean {
    return this.#pin === pin;
  }

  protected log(message: string): void {
    this.transactions.push(message);
  }

  deposit(amount: number): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    this.balance += amount;
    this.log(`Deposit ${amount.toFixed(2)} -> ${this.balance.toFixed(2)}`);
  }

  withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    if (!this.verifyPin(pin)) {
      throw new Error("Invalid PIN");
    }
    if (amount > this.balance) {
      throw new InsufficientFundsError(amount, this.balance);
    }
    this.balance -= amount;
    this.log(`Withdraw ${amount.toFixed(2)} -> ${this.balance.toFixed(2)}`);
  }
}

class SavingsAccount extends BankAccount {
  private static readonly MAX_WITHDRAWALS = 3;
  private withdrawalsThisMonth = 0;

  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    private interestRate: number,
  ) {
    super(owner, initialBalance, pin);
  }

  addMonthlyInterest(): number {
    const interest = (this.balance * this.interestRate) / 12;
    this.deposit(interest);
    return interest;
  }

  override withdraw(amount: number, pin: string): void {
    if (this.withdrawalsThisMonth >= SavingsAccount.MAX_WITHDRAWALS) {
      throw new Error("SavingsAccount allows at most 3 withdrawals per month");
    }
    super.withdraw(amount, pin);
    this.withdrawalsThisMonth++;
  }
}

class CurrentAccount extends BankAccount {
  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    private overdraftLimit: number,
  ) {
    super(owner, initialBalance, pin);
  }

  override withdraw(amount: number, pin: string): void {
    if (amount <= 0) {
      throw new InvalidAmountError(amount);
    }
    if (!this.verifyPin(pin)) {
      throw new Error("Invalid PIN");
    }
    const lowestAllowed = -this.overdraftLimit;
    if (this.balance - amount < lowestAllowed) {
      throw new InsufficientFundsError(amount, this.balance + this.overdraftLimit);
    }
    this.balance -= amount;
    this.log(`Withdraw ${amount.toFixed(2)} (overdraft) -> ${this.balance.toFixed(2)}`);
  }
}

class Bank {
  private accounts = new Map<string, BankAccount>();

  openAccount(account: BankAccount): void {
    this.accounts.set(account.accountNumber, account);
  }

  private getAccount(accountNumber: string): BankAccount {
    const account = this.accounts.get(accountNumber);
    if (!account) {
      throw new Error(`Account ${accountNumber} was not found`);
    }
    return account;
  }

  transfer(fromNo: string, toNo: string, amount: number, pin: string): void {
    const from = this.getAccount(fromNo);
    const to = this.getAccount(toNo);
    from.withdraw(amount, pin);
    to.deposit(amount);
  }

  getTotalDeposits(): number {
    let total = 0;
    for (const account of this.accounts.values()) {
      total += account.currentBalance;
    }
    return total;
  }
}

const bank = new Bank();

const sara = new SavingsAccount("Sara", 10_000, "1234", 0.12);
const omar = new CurrentAccount("Omar", 2_000, "5678", 5_000);

bank.openAccount(sara);
bank.openAccount(omar);

console.log(`Opened ${sara.accountNumber} for Sara (Savings, 10,000 EGP)`);
console.log(`Opened ${omar.accountNumber} for Omar (Current, 2,000 EGP, overdraft 5,000)`);

bank.transfer(sara.accountNumber, omar.accountNumber, 1_500, "1234");
console.log(`Transfer 1,500 EGP ${sara.accountNumber} -> ${omar.accountNumber}: done`);

omar.withdraw(6_000, "5678");
console.log(`Omar withdrew 6,000 EGP -> balance ${omar.currentBalance.toFixed(0)} EGP`);

try {
  omar.withdraw(4_000, "5678");
} catch (error) {
  if (error instanceof InsufficientFundsError) {
    console.log(`InsufficientFunds: needed ${error.needed}, available ${error.available}`);
  } else if (error instanceof InvalidAmountError
) {
    console.log(`InvalidAmount: ${error.message}`);
  } else if (error instanceof Error) {
    console.log(`Unexpected: ${error.message}`);
  }
}
const interest = sara.addMonthlyInterest();
console.log(`Sara monthly interest added: ${interest.toFixed(0)} EGP`);

try {
  sara.withdraw(-50, "1234");
} catch (error) {
  if (error instanceof InvalidAmountError) {
    console.log(`InvalidAmount: ${error.message}`);
  }
}

console.log(`Total deposits in bank: ${bank.getTotalDeposits().toFixed(0)} EGP`);
console.log(`Sara history entries: ${sara.history.length}`);

export {};
