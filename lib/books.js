import booksData from '../data/books.json';

const SLUGS = {
  '1_Quiz_Question_bank.pdf': 'gk-question-bank',
  'QUIZ 2017-18.pdf': 'gk-quiz-2017-18',
  'Information Technology - 1 Year Set 1.pdf': 'it-year-1',
  'Thirukural-converted.pdf': 'thirukkural',
};

export const books = booksData.map((b, index) => ({
  ...b,
  id: SLUGS[b.file] || `book-${index + 1}`,
  pdfUrl: '/assets/' + encodeURIComponent(b.file),
}));

export function getBookById(bookId) {
  return books.find((b) => b.id === bookId) || null;
}
