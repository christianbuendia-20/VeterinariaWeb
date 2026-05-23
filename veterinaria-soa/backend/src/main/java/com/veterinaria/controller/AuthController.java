package com.veterinaria.controller;

import com.veterinaria.dto.LoginRequest;
import com.veterinaria.dto.LoginResponse;
import com.veterinaria.dto.RegisterRequest;
import com.veterinaria.model.Usuario;
import com.veterinaria.repository.UsuarioRepository;
import com.veterinaria.security.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authManager;
    private final UserDetailsService    userDetailsService;
    private final JwtUtil               jwtUtil;
    private final UsuarioRepository     usuarioRepository;
    private final PasswordEncoder       passwordEncoder;

    /**
     * POST /api/auth/login
     * Endpoint público — devuelve JWT si las credenciales son correctas
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {

        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail()).orElseThrow();

        String token = jwtUtil.generateToken(userDetails, usuario.getRol().name());

        return ResponseEntity.ok(LoginResponse.builder()
                .token(token)
                .tipo("Bearer")
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .apellido(usuario.getApellido())
                .email(usuario.getEmail())
                .rol(usuario.getRol().name())
                .build());
    }

    /**
     * POST /api/auth/register
     * Solo ADMIN puede crear usuarios nuevos
     */
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {

        if (usuarioRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Ya existe un usuario con ese email"));
        }

        Usuario nuevo = Usuario.builder()
                .nombre(request.getNombre())
                .apellido(request.getApellido())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .rol(request.getRol())
                .activo(true)
                .build();

        usuarioRepository.save(nuevo);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("mensaje", "Usuario creado correctamente", "email", nuevo.getEmail(), "rol", nuevo.getRol()));
    }

    /**
     * GET /api/auth/me
     * Devuelve los datos del usuario autenticado en base al JWT
     */
    @GetMapping("/me")
    public ResponseEntity<?> me(java.security.Principal principal) {
        return usuarioRepository.findByEmail(principal.getName())
                .map(u -> ResponseEntity.ok(Map.of(
                        "id", u.getId(),
                        "nombre", u.getNombre(),
                        "apellido", u.getApellido(),
                        "email", u.getEmail(),
                        "rol", u.getRol()
                )))
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * GET /api/auth/usuarios
     * Solo ADMIN — lista todos los usuarios del sistema
     */
    @GetMapping("/usuarios")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Usuario>> listarUsuarios() {
        return ResponseEntity.ok(usuarioRepository.findAll());
    }
}
