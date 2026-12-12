/**
 * Task 1 - Library Management System
 * Classes, constructors, access modifiers, readonly, parameter properties,
 * getters/setters, static members and interfaces.
 */

interface LibraryItem {
  readonly id: number;
  title: string;
  describe(): string;
}

class Book implements LibraryItem {
  private static nextId = 1;
  private static totalBooks = 0;

  readonly id: number;
  private _isBorrowed = false;
  private _year = 0;

  constructor(
    public title: string,
    public author: string,
    year: number,
    public readonly isbn?: string,
  ) {
    this.id = Book.nextId++;
    Book.totalBooks++;
    this.year = year; // goes through the setter, so an invalid year throws here too
  }

  get isAvailable(): boolean {
    return !this._isBorrowed;
  }

  get year(): number {
    return this._year;
  }

  set year(value: number) {
    const currentYear = new Date().getFullYear();
    if (value > currentYear || value < 1450) {
      throw new Error(`Invalid year ${value}: must be between 1450 and ${currentYear}.`);
    }
    this._year = value;
  }

  markBorrowed(): void {
    if (this._isBorrowed) {
      throw new Error(`"${this.title}" is already borrowed.`);
    }
    this._isBorrowed = true;
  }

  markReturned(): void {
    if (!this._isBorrowed) {
      throw new Error(`"${this.title}" is not borrowed.`);
    }
    this._isBorrowed = false;
  }

  describe(): string {
    const isbnPart = this.isbn ? `, ISBN ${this.isbn}` : "";
    const state = this.isAvailable ? "available" : "borrowed";
    return `#${this.id} ${this.title} by ${this.author} (${this._year})${isbnPart} – ${state}`;
  }

  static getTotalBooks(): number {
    return Book.totalBooks;
  }
}

class Member {
  static readonly MAX_BOOKS = 3;

  private borrowed: Book[] = [];

  constructor(
    public readonly memberId: number,
    public name: string,
  ) {}

  get borrowedCount(): number {
    return this.borrowed.length;
  }

  get borrowedBooks(): readonly Book[] {
    return this.borrowed;
  }

  addBorrowed(book: Book): void {
    if (this.borrowed.length >= Member.MAX_BOOKS) {
      throw new Error(`${this.name} cannot borrow more than ${Member.MAX_BOOKS} books`);
    }
    this.borrowed.push(book);
  }

  removeBorrowed(book: Book): void {
    const index = this.borrowed.indexOf(book);
    if (index === -1) {
      throw new Error(`${this.name} did not borrow "${book.title}"`);
    }
    this.borrowed.splice(index, 1);
  }
}

class Library {
  private books: Book[] = [];
  private members: Member[] = [];

  addBook(book: Book): void {
    this.books.push(book);
  }

  addMember(member: Member): void {
    this.members.push(member);
  }

  private findBook(bookId: number): Book {
    const book = this.books.find((item) => item.id === bookId);
    if (!book) {
      throw new Error(`Book with id ${bookId} was not found`);
    }
    return book;
  }

  private findMember(memberId: number): Member {
    const member = this.members.find((item) => item.memberId === memberId);
    if (!member) {
      throw new Error(`Member with id ${memberId} was not found`);
    }
    return member;
  }

  borrowBook(memberId: number, bookId: number): void {
    const member = this.findMember(memberId);
    const book = this.findBook(bookId);
    if (!book.isAvailable) {
      throw new Error(`"${book.title}" is already borrowed`);
    }
    member.addBorrowed(book);
    book.markBorrowed();
    console.log(`${member.name} borrowed "${book.title}"`);
  }

  returnBook(memberId: number, bookId: number): void {
    const member = this.findMember(memberId);
    const book = this.findBook(bookId);
    member.removeBorrowed(book);
    book.markReturned();
    console.log(`${member.name} returned "${book.title}"`);
  }

  listAvailable(): Book[] {
    return this.books.filter((book) => book.isAvailable);
  }
}

const library = new Library();

const cleanCode = new Book("Clean Code", "Robert Martin", 2008, "978-0132350884");
const pragmatic = new Book("The Pragmatic Programmer", "Andrew Hunt", 1999);
const refactoring = new Book("Refactoring", "Martin Fowler", 2018);
const sicp = new Book("Structure and Interpretation of Computer Programs", "Harold Abelson", 1985);

library.addBook(cleanCode);
library.addBook(pragmatic);
library.addBook(refactoring);
library.addBook(sicp);

const ahmed = new Member(1, "Ahmed");
const sara = new Member(2, "Sara");
library.addMember(ahmed);
library.addMember(sara);

console.log(cleanCode.describe());

library.borrowBook(ahmed.memberId, cleanCode.id);
library.borrowBook(ahmed.memberId, pragmatic.id);
library.borrowBook(ahmed.memberId, refactoring.id);

try {
  library.borrowBook(ahmed.memberId, sicp.id);
} catch (error) {
  if (error instanceof Error) {
    console.log(`Error: ${error.message}`);
  }
}

library.returnBook(ahmed.memberId, pragmatic.id);
library.borrowBook(sara.memberId, sicp.id);

console.log(`Available books: ${library.listAvailable().length}`);
console.log(`Total books created: ${Book.getTotalBooks()}`);

try {
  new Book("Bad Year", "Someone", 1300);
} catch (error) {
  if (error instanceof Error) {
    console.log(`Error: ${error.message}`);
  }
}

export {};
