package com.eventintelligence.service;

import com.eventintelligence.dto.AuthLoginRequestDTO;
import com.eventintelligence.dto.AuthRegisterRequestDTO;
import com.eventintelligence.dto.AuthResponseDTO;
import com.eventintelligence.dto.UserProfileDTO;
import com.eventintelligence.entity.Role;
import com.eventintelligence.entity.User;
import com.eventintelligence.exception.DuplicateResourceException;
import com.eventintelligence.exception.ResourceNotFoundException;
import com.eventintelligence.exception.UnauthorizedException;
import com.eventintelligence.mapper.EventMapper;
import com.eventintelligence.repository.UserRepository;
import com.eventintelligence.security.CustomUserDetailsService;
import com.eventintelligence.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final EventMapper eventMapper;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            EventMapper eventMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.eventMapper = eventMapper;
    }

    public AuthResponseDTO register(AuthRegisterRequestDTO request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with email '" + normalizedEmail + "' already exists");
        }

        // Standard self-registration always assigns USER unless explicitly seeded/granted
        Role assignedRole = Role.USER;
        if ("ADMIN".equalsIgnoreCase(request.getRole())) {
            // Restrict public self-elevation to USER for security hygiene
            assignedRole = Role.USER;
        }

        User user = new User(
                request.getName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                assignedRole);

        User saved = userRepository.save(user);
        UserDetails userDetails = userDetailsService.loadUserByUsername(saved.getEmail());
        String token = jwtService.generateToken(userDetails, saved.getRole().name(), saved.getName());
        return new AuthResponseDTO(token, eventMapper.toUserProfileDTO(saved));
    }

    public AuthResponseDTO login(AuthLoginRequestDTO request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));
        } catch (AuthenticationException ex) {
            throw new UnauthorizedException("Invalid email or password");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails, user.getRole().name(), user.getName());
        return new AuthResponseDTO(token, eventMapper.toUserProfileDTO(user));
    }

    public UserProfileDTO getProfile(String email) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found"));
        return eventMapper.toUserProfileDTO(user);
    }
}
