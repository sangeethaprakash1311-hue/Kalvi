import { notFound } from 'next/navigation';
import { getBookById } from '../../../../lib/books';
import BookReader from '../../../../components/BookReader';

export async function generateMetadata({ params }) {
  const { bookId } = await params;
  const book = getBookById(bookId);
  return { title: book ? `${book.title} — KALVI Reader` : 'Book Not Found — KALVI' };
}

export default async function ReadBookPage({ params }) {
  const { bookId } = await params;
  const book = getBookById(bookId);
  if (!book) notFound();
  return <BookReader book={book} />;
}
