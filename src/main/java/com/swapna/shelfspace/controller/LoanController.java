
package com.swapna.shelfspace.controller;

import com.swapna.shelfspace.dto.LoanRequest;
import com.swapna.shelfspace.entity.Loan;
import com.swapna.shelfspace.entity.UserAccount;
import com.swapna.shelfspace.repository.UserAccountRepository;
import com.swapna.shelfspace.service.LoanService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService service;
    private final UserAccountRepository userAccountRepository;

    public LoanController(
            LoanService service,
            UserAccountRepository userAccountRepository) {

        this.service = service;
        this.userAccountRepository = userAccountRepository;
    }

    @GetMapping
    public List<Loan> getAllLoans() {
        return service.getAll();
    }

    @GetMapping("/member/{memberId}")
    public List<Loan> getMemberLoans(
            @PathVariable Long memberId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            return service.getByMember(memberId);
        }

        UserAccount account = userAccountRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "User account not found"));

        if (account.getMember() == null ||
                !account.getMember().getId().equals(memberId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another student's loans");
        }

        return service.getByMember(memberId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Loan issueBook(@Valid @RequestBody LoanRequest request) {
        return service.issue(request);
    }

    @PutMapping("/{loanId}/return")
    public Loan returnBook(@PathVariable Long loanId) {
        return service.returnBook(loanId);
    }
}

