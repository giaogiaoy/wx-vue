// Words data module
import wordsData from "./data/words.json";

export default wordsData;

// Export individual parts for convenience
export const books = wordsData.books || [];

// Helper functions
export function getBookById(id) {
  return books.find((book) => book.id === id);
}

export function getAllWords() {
  return books.reduce((allWords, book) => {
    return allWords.concat(book.words || []);
  }, []);
}

export function getWordsByBookId(bookId) {
  const book = getBookById(bookId);
  return book ? book.words || [] : [];
}
