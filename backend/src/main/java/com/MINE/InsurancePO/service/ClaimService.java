package com.MINE.InsurancePO.service;

import com.MINE.InsurancePO.entity.Claim;
import com.MINE.InsurancePO.enums.ClaimStatus;
import com.MINE.InsurancePO.repository.ClaimRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;

    public ClaimService(ClaimRepository claimRepository) {
        this.claimRepository = claimRepository;
    }

    public Claim createClaim(Claim claim) {
        return claimRepository.save(claim);
    }

    public List<Claim> getAllClaims() {
        return claimRepository.findAll();
    }

    public Optional<Claim> getClaimById(Long id) {
        return claimRepository.findById(id);
    }

    public Optional<Claim> getClaimByNumber(String claimNumber) {
        return claimRepository.findByClaimNumber(claimNumber);
    }

    public Optional<Claim> updateClaimStatus(Long id, ClaimStatus status) {
        return claimRepository.findById(id).map(claim -> {
            claim.setStatus(status);
            return claimRepository.save(claim);
        });
    }

    public void deleteClaim(Long id) {
        claimRepository.deleteById(id);
    }
}