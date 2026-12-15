
package com.swapna.shelfspace.service;

import com.swapna.shelfspace.dto.LoanRequest;
import com.swapna.shelfspace.entity.Book;
import com.swapna.shelfspace.entity.Loan;
import com.swapna.shelfspace.entity.Member;
import com.swapna.shelfspace.repository.BookRepository;
import com.swapna.shelfspace.repository.LoanRepository;
import com.swapna.shelfspace.repository.MemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LoanService {

    private static final double FINE_PER_DAY = 5.0;

    private final LoanRepository loanRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;

    public LoanService(
            LoanRepository loanRepository,
            BookRepository bookRepository,
            MemberRepository memberRepository) {

        this.loanRepository = loanRepository;
        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
    }

    public List<Loan> getAll() {
        return loanRepository.findAll();
    }

    public List<Loan> getByMember(Long memberId) {
        return loanRepository.findByMemberId(memberId);
    }

    @Transactional
    public Loan issue(LoanRequest request) {

        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() ->
                        new RuntimeException("Book not found"));

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() ->
                        new RuntimeException("Member not found"));

        if (book.getAvailableQuantity() <= 0) {
            throw new RuntimeException("Book is not available");
        }

        if (!request.getDueDate().isAfter(LocalDate.now())) {
            throw new RuntimeException("Invalid due date");
        }

        book.setAvailableQuantity(
                book.getAvailableQuantity() - 1);

        bookRepository.save(book);

        Loan loan = new Loan();

        loan.setBook(book);
        loan.setMember(member);
        loan.setIssueDate(LocalDate.now());
        loan.setDueDate(request.getDueDate());
        loan.setStatus("ISSUED");
        loan.setFine(0.0);

        return loanRepository.save(loan);
    }

    @Transactional
    public Loan returnBook(Long loanId) {

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() ->
                        new RuntimeException("Loan not found"));

        if ("RETURNED".equals(loan.getStatus())) {
            throw new RuntimeException("Book already returned");
        }

        LocalDate today = LocalDate.now();

        loan.setReturnDate(today);
        loan.setStatus("RETURNED");

        long lateDays = Math.max(
                0,
                ChronoUnit.DAYS.between(
                        loan.getDueDate(), today));

        loan.setFine(lateDays * FINE_PER_DAY);

        Book book = loan.getBook();

        book.setAvailableQuantity(
                book.getAvailableQuantity() + 1);

        bookRepository.save(book);

        return loanRepository.save(loan);
    }
}
