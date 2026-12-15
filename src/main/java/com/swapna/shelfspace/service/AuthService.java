
package com.swapna.shelfspace.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.swapna.shelfspace.dto.RegisterRequest;
import com.swapna.shelfspace.entity.Member;
import com.swapna.shelfspace.entity.UserAccount;
import com.swapna.shelfspace.repository.MemberRepository;
import com.swapna.shelfspace.repository.UserAccountRepository;

@Service
public class AuthService {

    private final MemberRepository memberRepository;
    private final UserAccountRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            MemberRepository memberRepository,
            UserAccountRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Member register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (memberRepository.findByEmail(email).isPresent()
                || userRepository.existsByEmail(email)) {

            throw new IllegalArgumentException(
                    "Email is already registered");
        }

        Member member = new Member();

        member.setFullName(request.getFullName());
        member.setEmail(email);
        member.setPhone(request.getPhone());
        member.setRole("STUDENT");

        Member savedMember = memberRepository.save(member);

        UserAccount account = new UserAccount();

        account.setEmail(email);
        account.setPasswordHash(
                passwordEncoder.encode(request.getPassword()));
        account.setRole("STUDENT");
        account.setMember(savedMember);

        userRepository.save(account);

        return savedMember;
    }
}

