import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookService } from './services/book.service';
import { Book } from './models/book.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  books: Book[] = [];
  bookForm: FormGroup;
  editingBookId: number | null = null;
  showForm = false;

  constructor(private bookService: BookService, private fb: FormBuilder) {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: ['', Validators.required],
      publicationDate: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.bookService.getBooks().subscribe(books => this.books = books);
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  onSubmit(): void {
    if (this.bookForm.valid) {
      const bookData = this.bookForm.value;
      if (this.editingBookId) {
        this.bookService.updateBook(this.editingBookId, bookData).subscribe(() => {
          this.loadBooks();
          this.toggleForm();
        });
      } else {
        this.bookService.createBook(bookData).subscribe(() => {
          this.loadBooks();
          this.toggleForm();
        });
      }
    }
  }

  editBook(book: Book): void {
    this.editingBookId = book.id ?? null;
    this.bookForm.patchValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publicationDate: new Date(book.publicationDate).toISOString().split('T')[0]
    });
    this.showForm = true;
  }

  deleteBook(id: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.deleteBook(id).subscribe(() => this.loadBooks());
    }
  }

  resetForm(): void {
    this.bookForm.reset();
    this.editingBookId = null;
  }
}
