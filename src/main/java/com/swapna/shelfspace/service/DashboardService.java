
package com.swapna.shelfspace.service;

import com.swapna.shelfspace.repository.BookRepository;
import com.swapna.shelfspace.repository.MemberRepository;
import com.swapna.shelfspace.repository.LoanRepository;
import org.springframework.stereotype.Service;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final LoanRepository loanRepository;

    public DashboardService(
            BookRepository bookRepository,
            MemberRepository memberRepository,
            LoanRepository loanRepository) {

        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
        this.loanRepository = loanRepository;
    }

    public Map<String, Long> getStatistics() {

        Map<String, Long> statistics = new LinkedHashMap<>();

        long totalBooks = bookRepository.count();

        long availableBooks = bookRepository.findAll()
                .stream()
                .mapToLong(Book -> Book.getAvailableQuantity())
                .sum();

        long issuedBooks = loanRepository
                .findByStatus("ISSUED").size();

        long totalMembers = memberRepository.count();

        statistics.put("totalBookTitles", totalBooks);
        statistics.put("totalAvailableCopies", availableBooks);
        statistics.put("totalIssuedBooks", issuedBooks);
        statistics.put("totalMembers", totalMembers);

        return statistics;
    }
}

