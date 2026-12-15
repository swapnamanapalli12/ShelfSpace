
package com.swapna.shelfspace.service;

import com.swapna.shelfspace.dto.MemberRequest;
import com.swapna.shelfspace.entity.Member;
import com.swapna.shelfspace.repository.MemberRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MemberService {

    private final MemberRepository repository;

    public MemberService(MemberRepository repository) {
        this.repository = repository;
    }

    public List<Member> getAll() {
        return repository.findAll();
    }

    public Member getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Member not found"));
    }

    public Member create(MemberRequest request) {

        if (repository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        Member member = new Member();

        member.setFullName(request.getFullName());
        member.setEmail(request.getEmail());
        member.setPhone(request.getPhone());
        member.setRole("STUDENT");

        return repository.save(member);
    }

    public Member update(Long id, MemberRequest request) {

        Member member = getById(id);

        repository.findByEmail(request.getEmail()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new RuntimeException("Email already in use");
            }
        });

        member.setFullName(request.getFullName());
        member.setEmail(request.getEmail());
        member.setPhone(request.getPhone());

        return repository.save(member);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }
}
