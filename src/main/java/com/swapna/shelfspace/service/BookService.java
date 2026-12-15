
package com.swapna.shelfspace.service;

import com.swapna.shelfspace.dto.BookRequest;
import com.swapna.shelfspace.entity.Book;
import com.swapna.shelfspace.repository.BookRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BookService {

    private final BookRepository repository;

    public BookService(BookRepository repository) {
        this.repository = repository;
    }

    public List<Book> getAll() {
        return repository.findAll();
    }

    public Book getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Book not found"));
    }

    public List<Book> search(String keyword) {
        return repository
                .findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
                        keyword, keyword);
    }

    @Transactional
    public Book create(BookRequest request) {

        Book book = new Book();

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn());
        book.setCategory(request.getCategory());
        book.setQuantity(request.getQuantity());
        book.setAvailableQuantity(request.getQuantity());

        return repository.save(book);
    }

    @Transactional
    public Book update(Long id, BookRequest request) {

        Book book = getById(id);

        int issued = book.getQuantity()
                - book.getAvailableQuantity();

        if (request.getQuantity() < issued) {
            throw new RuntimeException(
                    "Quantity cannot be less than issued copies");
        }

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn());
        book.setCategory(request.getCategory());
        book.setQuantity(request.getQuantity());
        book.setAvailableQuantity(
                request.getQuantity() - issued);

        return repository.save(book);
    }

    public void delete(Long id) {

        Book book = getById(id);

        if (!book.getQuantity()
                .equals(book.getAvailableQuantity())) {
            throw new RuntimeException(
                    "Cannot delete book while copies are issued");
        }

        repository.delete(book);
    }
}
